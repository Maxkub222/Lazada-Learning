---
title: "Lazada Open Platform"
type: concept
tags: [open-platform, api, developer, oauth, integration]
sources: [open-platform-oauth]
updated: 2026-12-10
---

# Lazada Open Platform

**Lazada Open Platform** คือระบบ API ของ Lazada ที่เปิดให้นักพัฒนา (developer) ภายนอกสามารถเข้าถึงและจัดการข้อมูลของ seller ได้ผ่านโปรแกรม เช่น ดึงข้อมูลสินค้า, คำสั่งซื้อ, สต็อก, หรืออัปเดตข้อมูลต่าง ๆ แบบอัตโนมัติ

---

## ภาพรวม

- **มาตรฐาน:** OAuth 2.0 (code-for-token model)
- **Service Address:** https://auth.lazada.com/ (ใช้ร่วมกันทุกประเทศ)
- **ประเทศที่รองรับ:** SG, MY, TH, ID, PH, VN + Cross-border

Developer ต้องสร้าง app ใน App Console ก่อน จากนั้น seller จะ authorize ให้ app เข้าถึงข้อมูลของตน โดยระบบจะออก **Access Token** มาเป็นกุญแจในการเรียก API

---

## นโยบาย Authorization 3 แบบ

ดูรายละเอียดได้ที่ [[oauth-authorization]]

| นโยบาย | ชื่อย่อ | ใช้กับ | ข้อจำกัด |
|---|---|---|---|
| Allow Binding user to Authorize | ABA | Self-Developed app | Whitelist ไม่เกิน 60 ร้าน |
| Allow Login user to Authorize | ALA | B2B developer (test app) | จะถูกเปลี่ยนเป็น ASA ตอน go live |
| Allow Subscribers to Authorize | ASA | Enterprise Commercial (live app) | Local stores ต้อง subscribe ก่อน |

---

## Token Lifecycle

```
Authorization Code (อายุ 30 นาที)
    ↓ GenerateAccessToken API
Access Token (อายุ 10 วัน)
    ↓ RefreshAccessToken API (ก่อน expire)
Access Token ใหม่
    ↓ หลัง Refresh Token หมดอายุ (50 วัน)
ต้องให้ seller authorize ใหม่ทั้งหมด
```

**ข้อควรระวัง:**
- Access Token แต่ละอันใช้ได้กับร้านเดียวเท่านั้น
- Token จาก APPKEY หนึ่งใช้แทน APPKEY อื่นไม่ได้
- ASA Local Stores: Refresh Token ใช้ไม่ได้ — อายุผูกกับ subscription

---

## Cross-border Advantage

ร้านประเภท **Cross-border** สามารถ authorize ครั้งเดียวแล้วได้ Access Token ที่ใช้ได้ทั้ง 6 ประเทศพร้อมกัน โดยเลือก "Crossborder" ในขั้นตอน Select Site ระบบจะ return `country_user_info` เป็น array หลายรายการ

---

## ดูเพิ่มเติม

- [[oauth-authorization]] — รายละเอียดกระบวนการ OAuth และ token management
- [[open-platform-oauth]] — บทสรุปเอกสารต้นฉบับ
