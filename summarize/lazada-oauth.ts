/**
 * Lazada Open Platform — OAuth Workflow
 *
 * อัปเดตล่าสุด: 2026-12-11
 * Sources: open-platform-oauth, open-platform-generate-access-token
 *
 * ลำดับการทำงาน:
 *   1. buildAuthUrl()        — สร้าง URL ให้ seller เปิดเพื่อ authorize
 *   2. extractCode()         — ดึง code จาก callback URL
 *   3. generateAccessToken() — แลก code เป็น access_token
 *   4. TokenManager          — จัดการ refresh อัตโนมัติก่อน expire
 */

import { createHmac } from "crypto";

// ─── Types ───────────────────────────────────────────────────────────────────

export type LazadaCountry = "sg" | "my" | "th" | "id" | "ph" | "vn" | "cb";

export interface CountryUserInfo {
  country: LazadaCountry;
  user_id: string;
  seller_id: string;
  short_code: string;
}

/** Response จาก GenerateAccessToken และ RefreshAccessToken */
export interface TokenResponse {
  access_token: string;
  expires_in: number;           // วินาที (ปกติ 864000 = 10 วัน)
  refresh_token: string;
  refresh_expires_in: number;   // วินาที (ปกติ 4320000 = 50 วัน)
  country: LazadaCountry;
  country_user_info: CountryUserInfo[];
  account_platform: "seller_center";
  account: string;
  account_id: string | null;    // เสมอ null เมื่อ account_platform = seller_center
  code: "0";
  request_id: string;
}

export interface AppCredentials {
  appKey: string;
  appSecret: string;
  callbackUrl: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const AUTH_BASE = "https://auth.lazada.com";
const REST_BASE = "https://auth.lazada.com/rest";

// ─── Step 1: สร้าง Authorization URL ─────────────────────────────────────────

/**
 * สร้าง URL ที่ต้องส่งให้ seller เปิดในเบราว์เซอร์เพื่อ authorize
 *
 * ลำดับ: buildAuthUrl → ส่ง URL ให้ seller → seller login → กด Authorize
 *        → browser redirect กลับมาที่ callbackUrl พร้อม ?code=xxx
 *
 * @param creds   APP KEY และ callback URL จาก App Console
 * @param state   optional — ค่า custom ที่จะถูก return กลับมาพร้อม code
 */
export function buildAuthUrl(creds: AppCredentials, state?: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    force_auth: "true",
    redirect_uri: creds.callbackUrl,
    client_id: creds.appKey,
  });
  if (state) params.set("state", state);
  return `${AUTH_BASE}/oauth/authorize?${params.toString()}`;
}

// ─── Step 2: ดึง code จาก callback URL ───────────────────────────────────────

/**
 * ดึง authorization code จาก callback URL ที่ seller ถูก redirect มา
 * ตัวอย่าง callback: https://yoursite.com/callback?code=0_100132_Cl3Vm...
 *
 * ข้อควรระวัง:
 * - code ใช้ได้ครั้งเดียวเท่านั้น
 * - code หมดอายุใน 30 นาที
 */
export function extractCode(callbackUrl: string): string {
  const url = new URL(callbackUrl);
  const code = url.searchParams.get("code");
  if (!code) throw new Error("ไม่พบ code ใน callback URL");
  return code;
}

// ─── Signing ──────────────────────────────────────────────────────────────────

/**
 * คำนวณ signature สำหรับ Lazada Open API
 *
 * อัลกอริธึม:
 *   1. เรียง params ตาม key (alphabetical)
 *   2. ต่อสตริง: apiPath + key1 + val1 + key2 + val2 + ...
 *   3. HMAC-SHA256(appSecret, string ข้างต้น)
 *   4. Uppercase hex
 */
function sign(
  appSecret: string,
  apiPath: string,
  params: Record<string, string>
): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}${params[k]}`)
    .join("");
  const message = `${apiPath}${sorted}`;
  return createHmac("sha256", appSecret).update(message).digest("hex").toUpperCase();
}

/** สร้าง common parameters ที่ทุก API ต้องมี */
function buildCommonParams(appKey: string): Record<string, string> {
  return {
    app_key: appKey,
    timestamp: Date.now().toString(),
    sign_method: "sha256",
  };
}

// ─── Step 3: แลก code เป็น Access Token ──────────────────────────────────────

/**
 * เรียก GenerateAccessToken API เพื่อแลก authorization code เป็น access_token
 *
 * ต้องเรียกภายใน 30 นาทีหลังได้รับ code
 * หาก InvalidCode error → ให้ seller authorize ใหม่เพื่อขอ code ใหม่
 *
 * @param creds   APP KEY + APP Secret
 * @param code    Authorization code จาก callback
 */
export async function generateAccessToken(
  creds: AppCredentials,
  code: string
): Promise<TokenResponse> {
  const apiPath = "/auth/token/create";
  const params = {
    ...buildCommonParams(creds.appKey),
    code,
  };
  params["sign"] = sign(creds.appSecret, apiPath, params);

  const url = new URL(`${REST_BASE}${apiPath}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), { method: "POST" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const body = await res.json();
  if (body.code !== "0") {
    throw new Error(`Lazada API error: ${body.message} (${body.code})`);
  }
  return body as TokenResponse;
}

// ─── Step 4: Refresh Access Token ────────────────────────────────────────────

/**
 * ขอ access_token ใหม่ด้วย refresh_token ก่อนที่จะหมดอายุ
 *
 * ข้อควรระวัง:
 * - refresh_token ใช้ได้ 50 วัน หลังจากนั้นต้องให้ seller authorize ใหม่ทั้งหมด
 * - ASA Local Stores: refresh_token ใช้ไม่ได้ — อายุผูกกับ subscription
 */
export async function refreshAccessToken(
  creds: AppCredentials,
  refreshToken: string
): Promise<TokenResponse> {
  const apiPath = "/auth/token/refresh";
  const params = {
    ...buildCommonParams(creds.appKey),
    refresh_token: refreshToken,
  };
  params["sign"] = sign(creds.appSecret, apiPath, params);

  const url = new URL(`${REST_BASE}${apiPath}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), { method: "POST" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const body = await res.json();
  if (body.code !== "0") {
    throw new Error(`Refresh error: ${body.message} (${body.code})`);
  }
  return body as TokenResponse;
}

// ─── TokenManager — จัดการ lifecycle อัตโนมัติ ───────────────────────────────

/**
 * จัดการ token lifecycle สำหรับร้านหนึ่ง ๆ
 *
 * - auto-refresh access_token ก่อน expire (buffer 1 วัน)
 * - แจ้งเตือนเมื่อ refresh_token ใกล้หมดอายุ
 */
export class TokenManager {
  private token: TokenResponse;
  private creds: AppCredentials;
  private refreshTimer?: ReturnType<typeof setTimeout>;

  /** Buffer ก่อน expire ที่จะ refresh (วินาที) */
  private static REFRESH_BUFFER_SECS = 86_400; // 1 วัน

  constructor(creds: AppCredentials, initialToken: TokenResponse) {
    this.creds = creds;
    this.token = initialToken;
    this.scheduleRefresh();
  }

  get accessToken(): string {
    return this.token.access_token;
  }

  get refreshToken(): string {
    return this.token.refresh_token;
  }

  /** วินาทีที่เหลือก่อน refresh_token หมดอายุ */
  get refreshTokenSecsRemaining(): number {
    return this.token.refresh_expires_in;
  }

  /** true ถ้า refresh_token ใกล้หมดอายุ (เหลือน้อยกว่า 7 วัน) */
  get needsReauth(): boolean {
    return this.token.refresh_expires_in < 7 * 86_400;
  }

  private scheduleRefresh(): void {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    const delayMs =
      Math.max(0, this.token.expires_in - TokenManager.REFRESH_BUFFER_SECS) * 1_000;
    this.refreshTimer = setTimeout(() => this.doRefresh(), delayMs);
  }

  private async doRefresh(): Promise<void> {
    try {
      this.token = await refreshAccessToken(this.creds, this.token.refresh_token);
      this.scheduleRefresh();
    } catch (err) {
      console.error("Token refresh failed:", err);
      // ถ้า refresh ล้มเหลว ต้องให้ seller authorize ใหม่
    }
  }

  dispose(): void {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
  }
}

// ─── ตัวอย่างการใช้งาน ────────────────────────────────────────────────────────

/*
const creds: AppCredentials = {
  appKey: "100132",
  appSecret: "YOUR_APP_SECRET",
  callbackUrl: "https://yoursite.com/lazada/callback",
};

// Step 1: สร้าง URL และส่งให้ seller เปิด
const authUrl = buildAuthUrl(creds, "user-session-id-123");
console.log("ส่ง URL นี้ให้ seller เปิด:", authUrl);

// Step 2: หลัง seller authorize แล้ว server จะได้รับ callback
app.get("/lazada/callback", async (req, res) => {
  const code = extractCode(req.url);  // ดึง code จาก query string

  // Step 3: แลก code เป็น token (ต้องทำภายใน 30 นาที)
  const tokenData = await generateAccessToken(creds, code);

  // Step 4: เก็บ token และจัดการ refresh อัตโนมัติ
  const manager = new TokenManager(creds, tokenData);

  // ใช้ accessToken เรียก API อื่น ๆ
  console.log("Access Token:", manager.accessToken);
  console.log("Seller ID:", tokenData.country_user_info[0]?.seller_id);

  // แจ้งเตือนถ้า refresh_token ใกล้หมด
  if (manager.needsReauth) {
    console.warn("⚠ Refresh token ใกล้หมดอายุ — ต้องให้ seller authorize ใหม่");
  }
});
*/
