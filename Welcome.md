# Lazada Learning Wiki

A personal knowledge base about the Lazada e-commerce ecosystem, built using the LLM Wiki pattern.

## How it works

- **You** drop sources into `raw/` and ask questions
- **Claude Code** reads, summarizes, cross-references, and maintains all pages in `wiki/`
- **Obsidian** is your reading interface — use graph view to explore connections

## Getting started

1. Drop a source file into `raw/` (article, PDF, transcript, notes)
2. Tell Claude Code: *"ingest raw/filename"*
3. Claude will discuss key takeaways, write a summary page, and update relevant wiki pages
4. Browse the results in Obsidian, follow links, check the graph

## Key files

| File | Purpose |
|---|---|
| [wiki/index.md](wiki/index.md) | Catalog of all wiki pages |
| [wiki/log.md](wiki/log.md) | Activity history |
| [wiki/overview.md](wiki/overview.md) | High-level synthesis |
| [CLAUDE.md](CLAUDE.md) | Schema and instructions for Claude |

## Wiki structure

```
raw/          Your source documents (immutable)
  assets/     Downloaded images
wiki/
  sources/    One summary per ingested source
  entities/   Sellers, brands, tools, platform features
  concepts/   Topics, strategies, metrics, mechanisms
  comparisons/ Side-by-side analyses
```
