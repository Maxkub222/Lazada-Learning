---
title: "Lazada Open Platform — Workflow Summary"
updated: 2026-12-11
sources: [open-platform-oauth, open-platform-generate-access-token]
---

# Lazada Open Platform — ลำดับการทำงาน

ไฟล์นี้สรุปลำดับขั้นตอนที่ได้จากการ ingest sources ทั้งหมด
อัปเดตอัตโนมัติเมื่อมี source ใหม่เข้ามา

---

## ภาพรวม Flow

```
[Developer]                          [Lazada]                    [Seller]
     │                                   │                           │
     │ 1. buildAuthUrl()                 │                           │
     │──────────────────────────────────>│                           │
     │                                   │                           │
     │ 2. ส่ง URL ให้ seller             │                           │
     │───────────────────────────────────────────────────────────>   │
     │                                   │  3. เปิด URL / เลือก site │
     │                                   │<──────────────────────────│
     │                                   │  4. Login Seller Center   │
     │                                   │<──────────────────────────│
     │                                   │  5. กด Authorize          │
     │                                   │<──────────────────────────│
     │ 6. callback URL + ?code=xxx       │                           │
     │<──────────────────────────────────│                           │
     │                                   │                           │
     │ 7. generateAccessToken(code)      │                           │
     │──────────────────────────────────>│                           │
     │ 8. { access_token, refresh_token }│                           │
     │<──────────────────────────────────│                           │
     │                                   │                           │
     │ 9. [ทุก 10 วัน] refreshAccessToken│                           │
     │──────────────────────────────────>│                           │
     │ 10. access_token ใหม่             │                           │
     │<──────────────────────────────────│                           │
     │                                   │                           │
     │ [ทุก 50 วัน] ต้องให้ seller      │                           │
     │ authorize ใหม่ทั้งหมด (ตั้งแต่ข้อ 2)                        │
```

---

## ขั้นตอนที่ 1 — เลือกนโยบาย Authorization

ก่อนเริ่ม ต้องรู้ว่า app ของคุณอยู่นโยบายไหน:

| นโยบาย | ชื่อย่อ | สังเกตจาก | ขั้นตอนพิเศษ |
|---|---|---|---|
| Allow Binding user to Authorize | **ABA** | Account ประเภท Self-Developed | ต้อง add seller เข้า whitelist ก่อน |
| Allow Login user to Authorize | **ALA** | B2B developer, app ยังเป็น test | ไม่มี |
| Allow Subscribers to Authorize | **ASA** | Enterprise Commercial app ที่ live แล้ว | Seller ต้อง subscribe ใน Service Market ก่อน |

> **หมายเหตุ:** ALA จะถูกบังคับเปลี่ยนเป็น ASA อัตโนมัติเมื่อ app ขอ release

---

## ขั้นตอนที่ 2 — สร้าง Authorization URL

```js
// endpoint: https://auth.lazada.com/oauth/authorize
const url = new URL("https://auth.lazada.com/oauth/authorize");
url.searchParams.set("response_type", "code");
url.searchParams.set("force_auth",    "true");
url.searchParams.set("redirect_uri",  "https://yoursite.com/callback"); // ต้องตรงกับ App Console
url.searchParams.set("client_id",     "YOUR_APP_KEY");

// ส่ง url.toString() ให้ seller เปิดในเบราว์เซอร์
```

**Seller จะเห็น:**
1. หน้าเลือก Site (SG / MY / TH / ID / PH / VN / Crossborder)
2. หน้า Login Seller Center (ต้องใช้ email/password เท่านั้น — QR code ไม่รองรับ)
3. หน้ากด Authorize

---

## ขั้นตอนที่ 3 — รับ Authorization Code จาก Callback

หลัง seller กด Authorize → browser redirect กลับมาที่ `redirect_uri` พร้อม `code`

```
https://yoursite.com/callback?code=0_100132_Cl3VmMr6W6YC6cx6swxFAZ0l825
```

```js
const code = new URL(req.url).searchParams.get("code");
// ⚠ code ใช้ได้ครั้งเดียว และหมดอายุใน 30 นาที
```

---

## ขั้นตอนที่ 4 — แลก Code เป็น Access Token

เรียก `POST https://auth.lazada.com/rest/auth/token/create`

**ทุก request ต้องมี signature (HMAC-SHA256):**

```js
const crypto = require("crypto");

function sign(appSecret, apiPath, params) {
  // 1. เรียง params ตาม key (alphabetical)
  // 2. ต่อสตริง: apiPath + key1+val1 + key2+val2 + ...
  // 3. HMAC-SHA256(appSecret, string) → uppercase hex
  const sorted = Object.keys(params).sort().map(k => `${k}${params[k]}`).join("");
  return crypto.createHmac("sha256", appSecret)
               .update(`${apiPath}${sorted}`)
               .digest("hex")
               .toUpperCase();
}

const apiPath = "/auth/token/create";
const params  = {
  app_key:     "YOUR_APP_KEY",
  timestamp:   Date.now().toString(),   // ต้องอยู่ภายใน ±2 ชั่วโมง จาก UTC
  sign_method: "sha256",
  code:        code,                    // จาก callback
};
params.sign = sign("YOUR_APP_SECRET", apiPath, params);

// POST to https://auth.lazada.com/rest/auth/token/create
// (ใส่ params เป็น query string)
```

**Response ที่ได้:**

```json
{
  "access_token":       "50000201f12d...",
  "expires_in":         864000,
  "refresh_token":      "50001201e12p...",
  "refresh_expires_in": 4320000,
  "country":            "sg",
  "country_user_info": [
    { "country": "sg", "seller_id": "1152180742", "short_code": "SGLYT0OS" }
  ],
  "account_platform": "seller_center",
  "account":          "seller@example.com",
  "account_id":       null
}
```

> **Cross-border sellers:** `country_user_info` จะมีหลายรายการ (ทุกประเทศพร้อมกัน)

---

## ขั้นตอนที่ 5 — จัดการ Token Lifecycle

| Token | อายุ | ต้องทำอะไร |
|---|---|---|
| `access_token` | 10 วัน (864,000 วินาที) | Refresh ทุก 9 วัน ผ่าน RefreshAccessToken API |
| `refresh_token` | 50 วัน (4,320,000 วินาที) | แจ้ง seller ล่วงหน้า ให้ทำ authorize ใหม่ก่อนหมด |

```js
// Refresh access_token ก่อนหมดอายุ
// POST https://auth.lazada.com/rest/auth/token/refresh

const refreshParams = {
  app_key:       "YOUR_APP_KEY",
  timestamp:     Date.now().toString(),
  sign_method:   "sha256",
  refresh_token: storedRefreshToken,
};
refreshParams.sign = sign("YOUR_APP_SECRET", "/auth/token/refresh", refreshParams);
```

> **ข้อยกเว้น ASA Local Stores:** `refresh_token` ใช้ไม่ได้
> อายุของ `access_token` ผูกกับ subscription ใน Service Market

---

## Error ที่พบบ่อย

| Error | สาเหตุ | วิธีแก้ |
|---|---|---|
| `InvalidCode` | Code ใช้ไปแล้ว / เกิน 30 นาที / APP KEY ไม่ตรง | ให้ seller authorize ใหม่ |
| `MissingParameter` | ไม่มี `sign` | ตรวจสอบ signing function |
| `IncompleteSignature` | Sign ผิดรูปแบบ | ตรวจสอบ sort และ HMAC |
| Redirect uri mismatch | `redirect_uri` ไม่ตรง App Console | แก้ URL ให้ตรง 100% |
| Whitelist error (ABA) | Seller ไม่ได้อยู่ใน whitelist | เพิ่มใน App Console |

---

## ไฟล์ที่เกี่ยวข้อง

| ไฟล์ | เนื้อหา |
|---|---|
| `summarize/lazada-oauth.ts` | TypeScript พร้อม types และ TokenManager class |
| `summarize/lazada-oauth.js` | JavaScript (CommonJS) |
| `wiki/concepts/oauth-authorization.md` | อธิบายเชิง concept |
| `wiki/concepts/lazada-open-platform.md` | ภาพรวม Open Platform |
