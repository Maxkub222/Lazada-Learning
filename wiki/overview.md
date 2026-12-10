---
title: Overview
type: overview
sources: [open-platform-oauth]
updated: 2026-12-10
---

# Lazada Learning — Overview

*หน้านี้เป็นการสังเคราะห์ภาพรวมของ wiki ทั้งหมด อัปเดตเมื่อมีการนำเข้าข้อมูลใหม่*

---

## สถานะปัจจุบัน

Wiki เพิ่งเริ่มต้น มีแหล่งข้อมูลแรกเกี่ยวกับ **Lazada Open Platform** (ด้านเทคนิค/developer) ยังไม่มีข้อมูลเกี่ยวกับ seller operations โดยตรง

---

## สิ่งที่รู้แล้ว

### Lazada Open Platform & API Integration

Lazada เปิด API ผ่าน [[lazada-open-platform]] ให้ developer เข้าถึงข้อมูล seller โดยใช้ OAuth 2.0 มาตรฐาน โดยมีระบบ authorization 3 ระดับ:

- **ABA** — สำหรับระบบภายในองค์กร whitelist จำกัด 60 ร้าน
- **ALA** — สำหรับ B2B developer ในช่วง testing
- **ASA** — สำหรับ app ที่ go-live แล้ว ต้องซื้อ subscription ใน Service Market ก่อน

Token management เป็นจุดสำคัญที่ต้องดูแล — Access Token อายุสั้นแค่ 10 วัน และ Refresh Token 50 วัน ต้องมีระบบ refresh อัตโนมัติ

---

## คำถามที่ยังเปิดอยู่

- แหล่งข้อมูล seller operations (listing, pricing, inventory) ยังไม่ถูก ingest
- กลไก search ranking ของ Lazada ทำงานอย่างไร?
- LazMall กับ marketplace seller แตกต่างกันอย่างไรในทางปฏิบัติ?
- กลยุทธ์ ad spend ที่เหมาะสมสำหรับ Sponsored Solutions คืออะไร?
- Campaign ใหญ่ (11.11, 12.12) ส่งผลต่อเศรษฐกิจของ seller อย่างไร?

---

## ช่องว่างที่ยังขาด

- Seller Center operations (listing, SKU, pricing, inventory)
- Lazada Advertising / Sponsored Solutions
- Fulfillment — FBL vs self-ship
- Campaign mechanics
- Search & recommendation algorithm
- Regional nuances (TH, ID, PH, MY, SG, VN)
