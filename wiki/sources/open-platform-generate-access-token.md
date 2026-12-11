---
title: "Lazada Open Platform — GenerateAccessToken API Reference"
type: source
tags: [open-platform, api, access-token, oauth, generate-token, developer]
sources: [open-platform-generate-access-token]
updated: 2026-12-10
---

# Lazada Open Platform — GenerateAccessToken API Reference

**แหล่งที่มา:** Lazada Open Platform API Docs
**URL:** https://open.lazada.com/apps/doc/api?path=%2Fauth%2Ftoken%2Fcreate
**วันที่นำเข้า:** 2026-12-10

---

## บทสรุป

เอกสาร API reference สำหรับ **GenerateAccessToken** (`/auth/token/create`) — API ที่ใช้แลก authorization code เป็น Access Token ต่อเนื่องจากกระบวนการ OAuth ใน [[open-platform-oauth]]

---

## ข้อมูล API

| รายการ | ค่า |
|---|---|
| Method | GET / POST |
| Path | `/auth/token/create` |
| Endpoint | `https://auth.lazada.com/rest` |
| Authorization | ไม่ต้องใส่ access_token |

---

## Common Parameters (ทุก API ต้องมี)

| Parameter | Type | Required | หมายเหตุ |
|---|---|---|---|
| `app_key` | String | ใช่ | APP KEY จาก Open Platform Console |
| `timestamp` | String | ใช่ | Unix timestamp (ms) ต้องอยู่ภายใน ±7,200 วินาที (2 ชั่วโมง) จาก UTC |
| `sign_method` | String | ใช่ | อัลกอริธึม HMAC เช่น `sha256` |
| `sign` | String | ใช่ | Signature สำหรับยืนยัน request |
| `access_token` | String | ไม่ | ไม่จำเป็นสำหรับ API นี้ |

---

## Parameters (เฉพาะ API นี้)

| Parameter | Type | Required | หมายเหตุ |
|---|---|---|---|
| `code` | String | ใช่ | Authorization code จาก callback URL |
| `uuid` | String | ไม่ | **ไม่มีผล — ห้ามใช้** |

---

## Response Parameters

| Field                | Type          | หมายเหตุ                                                  |
| -------------------- | ------------- | --------------------------------------------------------- |
| `access_token`       | String        | Token สำหรับเรียก API                                     |
| `expires_in`         | Number/String | วินาทีที่เหลือก่อน access_token หมดอายุ                   |
| `refresh_token`      | String        | Token สำหรับขอ access_token ใหม่                          |
| `refresh_expires_in` | String        | วินาทีที่เหลือก่อน refresh_token หมดอายุ                  |
| `country`            | String        | รหัสประเทศ (sg/my/ph/th/id/vn)                            |
| `country_user_info`  | Object[]      | ข้อมูลร้านค้าในแต่ละประเทศ                                |
| `account_platform`   | String        | เสมอเป็น `seller_center`                                  |
| `account`            | String        | Email ที่ seller ใช้ login                                |
| `account_id`         | String        | **เป็น null เสมอ** เมื่อ account_platform = seller_center |

---

## Error Codes

| Error Code | ความหมาย | วิธีแก้ |
|---|---|---|
| `MissingParameter` | ไม่มี parameter `sign` | ตรวจสอบ request signature |
| `IncompleteSignature` | Signature ไม่ตรงมาตรฐาน Lazop | ตรวจสอบวิธีการ sign |
| `InvalidCode` | Authorization code ไม่ถูกต้อง | ดูรายละเอียดด้านล่าง |

**สาเหตุของ InvalidCode:**
1. Code มาจาก URL ที่ผิด ไม่ใช่ callback URL
2. **Code ถูกใช้ไปแล้ว** — แต่ละ code ใช้ได้แค่ **ครั้งเดียว**
3. Code หมดอายุ — ใช้ได้แค่ **30 นาที** หลังได้รับ
4. ใช้ endpoint ผิด
5. `client_id` ตอน authorize กับ `app_key` ตอนเรียก API ไม่ตรงกัน

---

## ตัวอย่าง Code (Java)

```java
LazopClient client = new LazopClient(url, appkey, appSecret);
LazopRequest request = new LazopRequest();
request.setApiName("/auth/token/create");
request.addApiParameter("code", "0_100132_2DL4DV3jcU1UOT7WGI1A4rY91");
LazopResponse response = client.execute(request);
System.out.println(response.getBody());
```

---

## ดูเพิ่มเติม

- [[oauth-authorization]] — กระบวนการ OAuth และ token management ภาพรวม
- [[open-platform-oauth]] — Authorization flow และ 3 นโยบาย (ABA/ALA/ASA)
