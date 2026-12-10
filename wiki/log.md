# Activity Log

Append-only record of all wiki operations. Format: `## [YYYY-MM-DD] <type> | <title>`
Types: `ingest`, `query`, `lint`, `setup`

---

## [2026-12-11] ingest | Lazada Open Platform — GenerateAccessToken API Reference

นำเข้า API reference สำหรับ `/auth/token/create`
- สร้าง `wiki/sources/open-platform-generate-access-token.md`
- อัปเดต `wiki/concepts/oauth-authorization.md` — เพิ่ม API details และ InvalidCode causes
- อัปเดต `wiki/index.md`

---

## [2026-12-10] ingest | Lazada Open Platform — Authorization Guide

นำเข้าเอกสาร Lazada Open Platform OAuth 2.0 authorization guide
- สร้าง `wiki/sources/open-platform-oauth.md`
- สร้าง `wiki/concepts/lazada-open-platform.md`
- สร้าง `wiki/concepts/oauth-authorization.md`
- อัปเดต `wiki/overview.md` และ `wiki/index.md`

---

## [2026-12-10] setup | Wiki initialized

Initialized LLM Wiki structure for Lazada Learning vault.
- Created `raw/assets/`, `wiki/` directories
- Wrote `CLAUDE.md` schema
- Created `wiki/index.md` and `wiki/log.md`
- Created `wiki/overview.md` stub
