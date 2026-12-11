# LLM Wiki Schema — Lazada Learning

This vault is a persistent, compounding knowledge base about the Lazada e-commerce platform — how it works, how to sell and grow on it, its tools, policies, algorithms, and ecosystem. The LLM (Claude Code) maintains the wiki layer entirely. The human curates sources and asks questions.

---

## Directory Layout

```
raw/          Immutable source documents. Never modify. Subdirs by type are fine.
  assets/     Downloaded images referenced by raw files.
wiki/         LLM-generated markdown. All pages here are owned and maintained by the LLM.
  index.md    Master catalog of all wiki pages (updated on every ingest).
  log.md      Append-only activity log (ingest / query / lint entries).
  overview.md High-level synthesis — the "state of the wiki" summary.
summarize/    LLM-generated code examples derived from ingested sources. Updated on every relevant ingest.
  lazada-oauth.ts   Full OAuth workflow in TypeScript (typed).
  lazada-oauth.js   Same workflow in JavaScript (CommonJS).
CLAUDE.md     This file — the schema and instructions. Co-evolve as needed.
```

---

## Page Types

| Type | Naming convention | Purpose |
|---|---|---|
| **Source summary** | `wiki/sources/<slug>.md` | One page per ingested raw source |
| **Entity** | `wiki/entities/<name>.md` | A seller, brand, tool, person, platform feature |
| **Concept** | `wiki/concepts/<slug>.md` | A topic, strategy, metric, or mechanism |
| **Comparison** | `wiki/comparisons/<slug>.md` | Side-by-side analysis of two or more things |
| **Overview** | `wiki/overview.md` | Rolling synthesis of everything in the wiki |

Create subdirectories (`wiki/sources/`, `wiki/entities/`, `wiki/concepts/`, `wiki/comparisons/`) as needed when the first page of that type is created.

---

## Page Frontmatter

Every wiki page should start with YAML frontmatter:

```yaml
---
title: <human-readable title>
type: source | entity | concept | comparison | overview
tags: [<relevant tags>]
sources: [<list of raw source slugs that inform this page>]
updated: YYYY-MM-DD
---
```

---

## Ingest Workflow

When the user drops a source into `raw/` and says to process it:

1. **Read** the source file (and any referenced images, separately if needed).
2. **Discuss** key takeaways with the user — what's new, what's surprising, what contradicts prior wiki content.
3. **Write** a source summary page at `wiki/sources/<slug>.md`.
4. **Update** relevant entity and concept pages across the wiki. A single source may touch 5–15 pages — this is expected.
5. **Update** `wiki/overview.md` if the source shifts the overall picture.
6. **Update** `wiki/index.md` — add the new source page and any new entity/concept pages created.
7. **Append** to `wiki/log.md` with the format: `## [YYYY-MM-DD] ingest | <Source Title>`.
8. **Update** `summarize/` files if the source contains workflow or API information — add or revise functions, types, and comments to reflect new knowledge. Update the "อัปเดตล่าสุด" date and sources list at the top of each file.

When updating existing pages, note contradictions explicitly: `> **Contradicts:** [[other-page]] which claims X`.

---

## Query Workflow

When the user asks a question:

1. Read `wiki/index.md` to identify relevant pages.
2. Read those pages (and follow links as needed).
3. Synthesize an answer with wiki citations: `[[page-name]]`.
4. If the answer is substantive and reusable, offer to file it as a new wiki page (concept or comparison).
5. If filed, update `wiki/index.md` and append to `wiki/log.md`: `## [YYYY-MM-DD] query | <Question or page title>`.

---

## Lint Workflow

When the user asks for a health check on the wiki:

1. Scan for contradictions between pages.
2. Identify orphan pages (no inbound links from other wiki pages).
3. Find important concepts mentioned in multiple pages but lacking their own page.
4. Flag stale claims that may have been superseded by newer sources.
5. Suggest new questions or sources that would fill obvious gaps.
6. Append to `wiki/log.md`: `## [YYYY-MM-DD] lint | Health check`.

---

## Cross-Referencing

- Use Obsidian wiki-link syntax: `[[page-name]]` (filename without `.md`, without path prefix).
- Link liberally. When a concept or entity is first mentioned on a page, link it.
- If a linked page doesn't exist yet, create it as a stub with a `pending` note at the top.

---

## Domain Focus

This wiki covers the **Lazada ecosystem** (Southeast Asia e-commerce):

- Lazada Seller Center — listings, SKUs, pricing, inventory
- LazMall vs marketplace sellers
- Lazada advertising — Sponsored Solutions, keyword targeting, ROI
- Fulfillment — Fulfilled by Lazada (FBL) vs self-ship
- Campaigns — 11.11, 12.12, flash sales, vouchers
- Algorithms — ranking, search, recommended
- Analytics — traffic, conversion, GMV, CTR, ROAS
- Competitive landscape — Shopee, TikTok Shop, Zalora, local players
- Regional nuances — TH, ID, PH, MY, SG, VN markets

Expand or adjust this list as the wiki grows and the user's focus becomes clearer.

---

## Conventions

- Write pages in clear, structured markdown. Use `##` for sections, tables for comparisons.
- Keep source summaries factual; keep concept pages analytical.
- Always date your log entries. Never edit past log entries — only append.
- When in doubt about where something belongs, file it and note the ambiguity in the page.
