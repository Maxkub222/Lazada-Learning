---
title: "OAuth Authorization — Lazada Open Platform"
type: concept
tags: [oauth, access-token, refresh-token, authorization, api, developer]
sources: [open-platform-oauth, open-platform-generate-access-token]
updated: 2026-12-10
---

# OAuth Authorization — Lazada Open Platform

กระบวนการ **Authorization** ของ [[lazada-open-platform]] ใช้มาตรฐาน OAuth 2.0 แบบ "code-for-token" เพื่อให้ developer ได้รับ Access Token สำหรับเรียก Lazada Open API

---

## กระบวนการหลัก (Basic Flow)

```
1. Developer สร้าง Authorization URL
        ↓
2. Seller เปิด URL → เลือกประเทศ/site
        ↓
3. Seller Login ด้วย email/password
        ↓
4. Seller กด "Authorize"
        ↓
5. Browser redirect กลับ → ได้ authorization code (อายุ 30 นาที)
        ↓
6. Developer เรียก GenerateAccessToken API → ได้ Access Token
```

### Authorization URL รูปแบบ

```
https://auth.lazada.com/oauth/authorize
  ?response_type=code
  &force_auth=true
  &redirect_uri=${callback_url}
  &client_id=${appkey}
```

**Parameters:**

| Parameter | Required | หมายเหตุ |
|---|---|---|
| `client_id` | ใช่ | APP KEY จาก App Console |
| `redirect_uri` | ใช่ | ต้องตรงกับ callback URL ที่ตั้งค่าใน app |
| `response_type` | ใช่ | ค่าคงที่ `code` |
| `state` | ไม่ | Custom value — จะถูก return กลับมาพร้อม code |

---

## Access Token

- **อายุ:** 10 วัน (864,000 วินาที)
- **scope:** ใช้ได้กับร้านเดียวที่ authorize เท่านั้น
- **ไม่สามารถ:** ใช้ token จาก APPKEY หนึ่งกับ APPKEY อื่น

### Token Response Fields

| Field | ตัวอย่าง | ความหมาย |
|---|---|---|
| `access_token` | `50000201f12d...` | Token สำหรับเรียก API |
| `expires_in` | 864000 | วินาทีที่เหลือก่อน expire |
| `refresh_token` | `50001201e12p...` | Token สำหรับขอ Access Token ใหม่ |
| `refresh_expires_in` | 4320000 | วินาทีที่เหลือก่อน Refresh Token expire |
| `country` | `sg` | ประเทศที่ seller เลือกตอน authorize |
| `country_user_info` | array | ข้อมูลร้านในแต่ละประเทศ |

---

## Refresh Token

- **อายุ:** 50 วัน (4,320,000 วินาที)
- **วิธีใช้:** เรียก RefreshAccessToken API ก่อนที่ Access Token จะ expire
- **ข้อจำกัด:** Refresh Token ไม่สามารถ refresh ตัวเองได้ — เมื่อ expire ต้องให้ seller authorize ใหม่ทั้งหมด
- **ข้อยกเว้น ASA:** Local stores ที่ใช้ ASA — Refresh Token **ใช้ไม่ได้** เพราะอายุ Access Token ผูกกับ subscription ใน Service Market

---

## ตัวเลือก Site ในขั้นตอน Authorization

| ตัวเลือก | ใช้สำหรับ |
|---|---|
| Singapore / Malaysia / Indonesia / Philippines / Thailand / Vietnam | ร้านในประเทศนั้น ๆ โดยเฉพาะ |
| Crossborder | Cross-border stores — 1 token ครอบทุก 6 ประเทศ |
| Lazada Choice - SG\MY\ID\PH\TH\VN | ร้านประเภท Choice |

---

## GenerateAccessToken API

**Endpoint:** `POST https://auth.lazada.com/rest/auth/token/create`

**Parameters ที่ต้องส่ง (นอกจาก common parameters):**

| Parameter | Required | หมายเหตุ |
|---|---|---|
| `code` | ใช่ | Authorization code จาก callback URL |
| `uuid` | ไม่ | **ไม่มีผล — ห้ามใช้** |

**Common parameters ที่ทุก API ต้องมี:** `app_key`, `timestamp`, `sign_method`, `sign`

**สาเหตุ InvalidCode error:**
- Code ถูกใช้ไปแล้ว — **แต่ละ code ใช้ได้ครั้งเดียวเท่านั้น**
- Code หมดอายุ (เกิน 30 นาที)
- `client_id` ตอน authorize ไม่ตรงกับ `app_key` ตอนเรียก API

ดูรายละเอียด API เต็มได้ที่ [[open-platform-generate-access-token]]

---

## ข้อควรระวัง / Best Practices

1. **เรียก GenerateAccessToken ภายใน 30 นาที** หลังได้รับ authorization code
2. **Code ใช้ได้ครั้งเดียว** — ถ้า error ต้องให้ seller authorize ใหม่เพื่อขอ code ใหม่
3. **ตั้งระบบ refresh อัตโนมัติ** ก่อน Access Token expire (ทุก 10 วัน)
4. **แจ้ง seller** ล่วงหน้าก่อน Refresh Token expire (50 วัน) เพื่อทำ re-authorization
5. **ตรวจสอบ redirect_uri** ต้องตรงกัน 100% กับที่ตั้งค่าใน App Console
6. **QR code login ไม่รองรับ** ในขั้นตอน authorization — ต้องใช้ email/password เท่านั้น

---

## ดูเพิ่มเติม

- [[lazada-open-platform]] — ภาพรวมของ Open Platform และนโยบาย authorization ทั้ง 3 แบบ
- [[open-platform-oauth]] — Authorization flow และ 3 นโยบาย (ABA/ALA/ASA)
- [[open-platform-generate-access-token]] — API reference เต็มสำหรับ GenerateAccessToken
