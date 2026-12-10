---
title: "Lazada Open Platform — Authorization Guide"
type: source
tags: [open-platform, oauth, api, developer, access-token, authorization]
sources: [open-platform-oauth]
updated: 2026-12-10
---

# Lazada Open Platform — Authorization Guide

**แหล่งที่มา:** Lazada Open Platform Documentation (Alibaba)
**URL:** https://open.lazada.com/apps/doc/doc?nodeId=10777&docId=108260
**วันที่นำเข้า:** 2026-12-10

---

## บทสรุป

เอกสารนี้อธิบายกระบวนการ **OAuth 2.0 Authorization** ของ Lazada Open Platform สำหรับนักพัฒนา (developer) ที่ต้องการเข้าถึงข้อมูลของ seller ผ่าน API เช่น ข้อมูลสินค้า คำสั่งซื้อ และอื่น ๆ โดย Lazada ใช้โมเดล **"code-for-token"** และมีนโยบาย authorization ถึง 3 แบบ

---

## Service Address

| ประเทศ | URL |
|---|---|
| ทุกประเทศ (SG/MY/TH/VN/ID/PH) | https://auth.lazada.com/ |

---

## 3 นโยบาย Authorization

Lazada แบ่งนโยบายตามประเภทของ developer account ดังนี้:

### 1. ABA — Allow Binding user to Authorize
- **ใช้กับ:** App ที่สร้างโดย account ประเภท "Self-Developed" (Enterprise/Individual)
- **ลักษณะ:** App ใช้ได้เฉพาะภายในกลุ่ม/บริษัทเดียวกัน หรือร้านพันธมิตรที่กำหนดไว้
- **ข้อจำกัด:** จำกัด **ไม่เกิน 60 ร้าน** ต้องเพิ่ม seller เข้า whitelist ก่อน
- **วิธีเพิ่ม whitelist:** ใส่ Seller ID (short code), email, password, และ country ของร้านนั้น ๆ

### 2. ALA — Allow Login user to Authorize
- **ใช้กับ:** App ที่สร้างโดย account ประเภท B2B developer
- **ลักษณะ:** Seller สามารถ authorize ได้เลย ไม่มีข้อกำหนดพิเศษ
- **ข้อควรระวัง:** นโยบายนี้มีแค่ในช่วง **test status** เท่านั้น เมื่อ app ขอ release จะถูกเปลี่ยนเป็น ASA โดยอัตโนมัติ และไม่สามารถย้อนกลับได้

### 3. ASA — Allow Subscribers to Authorize
- **ใช้กับ:** App ประเภท Enterprise Commercial ที่ online แล้ว
- **ลักษณะ:** Seller ต้อง **สมัครสมาชิก (subscribe)** ใน Lazada Service Market ของแต่ละประเทศก่อน จึงจะ authorize ได้
- **ร้าน Cross-border:** ยังไม่เปิดใช้ระบบ subscription — ให้ใช้ flow แบบ ALA แทน
- **ข้อสำคัญ:** Refresh Token **ใช้ไม่ได้** สำหรับ local stores ที่ใช้ ASA เพราะอายุ Access Token ผูกกับระยะเวลา subscription ไม่ใช่ fixed time

---

## กระบวนการ Authorization พื้นฐาน (ALA / ASA Cross-border)

```
Authorization URL:
https://auth.lazada.com/oauth/authorize?response_type=code&force_auth=true
  &redirect_uri=${callback_url}&client_id=${appkey}
```

### ขั้นตอน

1. **เปิด Authorization URL** — เติม `redirect_uri` และ `client_id` (APP KEY)
2. **เลือก Site** — Seller เลือกประเทศของร้าน หรือ "Crossborder" สำหรับทุกประเทศพร้อมกัน
3. **Login Seller Center** — Seller login ด้วย email/password (QR code ไม่รองรับ)
4. **กด Authorize** — ระบบ redirect กลับมาพร้อม `code` parameter
5. **แลก Code เป็น Access Token** — เรียก GenerateAccessToken API ภายใน **ครึ่งชั่วโมง**

**ตัวอย่าง callback URL ที่ได้รับ:**
```
https://www.lazada.com/?code=0_100132_Cl3VmMr6W6YC6cx6swxFAZ0l825
```

---

## Token Information

| Field | อายุ | หมายเหตุ |
|---|---|---|
| `access_token` | 10 วัน (864,000 วินาที) | ใช้เรียก API; แต่ละ token ใช้ได้กับร้านเดียวเท่านั้น; ต่าง APPKEY ใช้แทนกันไม่ได้ |
| `refresh_token` | 50 วัน (4,320,000 วินาที) | ใช้ขอ Access Token ใหม่ก่อน expire; Refresh Token เองไม่สามารถ refresh ได้ |

**สำคัญ:** หลัง Refresh Token หมดอายุ ต้องให้ seller ทำ authorization กระบวนการใหม่ทั้งหมด

### Response fields หลัก

| Field | ความหมาย |
|---|---|
| `country` | ประเทศที่ seller เลือกตอน authorize (sg/my/th/id/ph/vn/cb) |
| `country_user_info` | array ข้อมูลร้านในแต่ละประเทศ — มีหลายรายการในกรณี cross-border |
| `country_user_info.seller_id` | Seller ID ของร้านในประเทศนั้น |
| `country_user_info.short_code` | Short code ของร้าน (เช่น `SGLYT0OS`) |

---

## กระบวนการ ABA (Whitelist)

1. ไปที่ App Console → App Management → คลิก "Manage"
2. เลื่อนลงล่างสุด → คลิก "Add" ในส่วน "Authorized Seller Whitelist"
3. กรอก: Seller ID (short code จาก Seller Center → Settings), Email, Password, Country
4. Seller เปิด Authorization URL และทำตาม basic flow ได้เลย

---

## กระบวนการ ASA (Subscription)

**Service Market URLs ของแต่ละประเทศ:**

| ประเทศ | URL |
|---|---|
| Vietnam | https://marketplace.lazada.vn |
| Singapore | https://marketplace.lazada.sg |
| Philippines | https://marketplace.lazada.com.ph |
| Malaysia | https://marketplace.lazada.com.my |
| Thailand | https://marketplace.lazada.co.th |
| Indonesia | https://marketplace.lazada.co.id |

**ขั้นตอน:** Seller ค้นหา service → เลือก version/ระยะเวลา → กด "Authorized use" หรือ "Buy it now" → ยืนยัน → authorize ผ่านหน้าเว็บที่ redirect มา

---

## FAQ / ปัญหาที่พบบ่อย

| ปัญหา | สาเหตุ | วิธีแก้ |
|---|---|---|
| "Missing parameter" error | Error ของ browser ในครั้งแรก | ห้ามปิด browser ให้กลับไปที่ auth URL แล้วทำใหม่ |
| Seller whitelist error | Seller ไม่ได้อยู่ใน whitelist ของ app | เพิ่ม seller เข้า whitelist ใน App Console |
| Redirect ไป Seller Center แทน | Seller login ไว้แล้วก่อนหน้า หรือใช้ QR code | เปิด incognito browser แล้ว authorize ใหม่ |
| "Redirect uri does not match" | `redirect_uri` ไม่ตรงกับ callback URL ใน app | แก้ `redirect_uri` ใน authorization URL ให้ตรง |
