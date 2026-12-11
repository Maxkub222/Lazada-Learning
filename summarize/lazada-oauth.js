/**
 * Lazada Open Platform — OAuth Workflow (JavaScript)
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

const { createHmac } = require("crypto");

// ─── Constants ────────────────────────────────────────────────────────────────

const AUTH_BASE = "https://auth.lazada.com";
const REST_BASE = "https://auth.lazada.com/rest";

// ─── Step 1: สร้าง Authorization URL ─────────────────────────────────────────

/**
 * สร้าง URL ที่ต้องส่งให้ seller เปิดในเบราว์เซอร์เพื่อ authorize
 *
 * @param {object} creds   - { appKey, appSecret, callbackUrl }
 * @param {string} [state] - optional custom value
 * @returns {string}
 */
function buildAuthUrl(creds, state) {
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
 * ดึง authorization code จาก callback URL
 * ตัวอย่าง: https://yoursite.com/callback?code=0_100132_Cl3Vm...
 *
 * @param {string} callbackUrl
 * @returns {string}
 */
function extractCode(callbackUrl) {
  const url = new URL(callbackUrl);
  const code = url.searchParams.get("code");
  if (!code) throw new Error("ไม่พบ code ใน callback URL");
  return code;
}

// ─── Signing ──────────────────────────────────────────────────────────────────

/**
 * คำนวณ signature (HMAC-SHA256)
 *
 * @param {string} appSecret
 * @param {string} apiPath
 * @param {Record<string, string>} params
 * @returns {string}
 */
function computeSign(appSecret, apiPath, params) {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}${params[k]}`)
    .join("");
  const message = `${apiPath}${sorted}`;
  return createHmac("sha256", appSecret).update(message).digest("hex").toUpperCase();
}

function buildCommonParams(appKey) {
  return {
    app_key: appKey,
    timestamp: Date.now().toString(),
    sign_method: "sha256",
  };
}

// ─── Step 3: แลก code เป็น Access Token ──────────────────────────────────────

/**
 * เรียก GenerateAccessToken API
 *
 * @param {object} creds - { appKey, appSecret, callbackUrl }
 * @param {string} code  - authorization code จาก callback
 * @returns {Promise<object>} TokenResponse
 */
async function generateAccessToken(creds, code) {
  const apiPath = "/auth/token/create";
  const params = {
    ...buildCommonParams(creds.appKey),
    code,
  };
  params.sign = computeSign(creds.appSecret, apiPath, params);

  const url = new URL(`${REST_BASE}${apiPath}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), { method: "POST" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const body = await res.json();
  if (body.code !== "0") {
    throw new Error(`Lazada API error: ${body.message} (${body.code})`);
  }
  return body;
}

// ─── Step 4: Refresh Access Token ────────────────────────────────────────────

/**
 * ขอ access_token ใหม่ด้วย refresh_token
 *
 * @param {object} creds        - { appKey, appSecret }
 * @param {string} refreshToken
 * @returns {Promise<object>} TokenResponse
 */
async function refreshAccessToken(creds, refreshToken) {
  const apiPath = "/auth/token/refresh";
  const params = {
    ...buildCommonParams(creds.appKey),
    refresh_token: refreshToken,
  };
  params.sign = computeSign(creds.appSecret, apiPath, params);

  const url = new URL(`${REST_BASE}${apiPath}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), { method: "POST" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const body = await res.json();
  if (body.code !== "0") {
    throw new Error(`Refresh error: ${body.message} (${body.code})`);
  }
  return body;
}

// ─── TokenManager — จัดการ lifecycle อัตโนมัติ ───────────────────────────────

const REFRESH_BUFFER_SECS = 86_400; // refresh ก่อน expire 1 วัน

/**
 * จัดการ token lifecycle สำหรับร้านหนึ่ง ๆ
 */
class TokenManager {
  /**
   * @param {object} creds        - { appKey, appSecret, callbackUrl }
   * @param {object} initialToken - TokenResponse จาก generateAccessToken
   */
  constructor(creds, initialToken) {
    this.creds = creds;
    this.token = initialToken;
    this._timer = null;
    this._scheduleRefresh();
  }

  get accessToken() {
    return this.token.access_token;
  }

  get refreshToken() {
    return this.token.refresh_token;
  }

  /** true ถ้า refresh_token ใกล้หมดอายุ (เหลือน้อยกว่า 7 วัน) */
  get needsReauth() {
    return this.token.refresh_expires_in < 7 * 86_400;
  }

  _scheduleRefresh() {
    if (this._timer) clearTimeout(this._timer);
    const delayMs = Math.max(0, this.token.expires_in - REFRESH_BUFFER_SECS) * 1_000;
    this._timer = setTimeout(() => this._doRefresh(), delayMs);
  }

  async _doRefresh() {
    try {
      this.token = await refreshAccessToken(this.creds, this.token.refresh_token);
      this._scheduleRefresh();
    } catch (err) {
      console.error("Token refresh failed:", err);
    }
  }

  dispose() {
    if (this._timer) clearTimeout(this._timer);
  }
}

// ─── Exports ──────────────────────────────────────────────────────────────────

module.exports = {
  buildAuthUrl,
  extractCode,
  generateAccessToken,
  refreshAccessToken,
  TokenManager,
};

// ─── ตัวอย่างการใช้งาน ────────────────────────────────────────────────────────

/*
const { buildAuthUrl, extractCode, generateAccessToken, TokenManager } = require("./lazada-oauth");

const creds = {
  appKey: "100132",
  appSecret: "YOUR_APP_SECRET",
  callbackUrl: "https://yoursite.com/lazada/callback",
};

// Step 1: ส่ง URL ให้ seller เปิด
const authUrl = buildAuthUrl(creds, "session-id-123");
console.log("Auth URL:", authUrl);

// Step 2-3: จัดการ callback
app.get("/lazada/callback", async (req, res) => {
  const code = extractCode(req.url);
  const tokenData = await generateAccessToken(creds, code);

  // Step 4: จัดการ token lifecycle
  const manager = new TokenManager(creds, tokenData);
  console.log("Access Token:", manager.accessToken);
  console.log("Seller:", tokenData.country_user_info[0]?.seller_id);

  if (manager.needsReauth) {
    console.warn("Refresh token ใกล้หมดอายุ — ต้องให้ seller authorize ใหม่");
  }
});
*/
