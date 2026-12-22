# Apify Agent Toolkit — MCP Server (Hiring Signals, Domain Audit, SEC EDGAR, PDF-to-LLM, LATAM)

[![M8ven Verified](https://m8ven.ai/badge/mcp/lukaskin17-apify-agent-toolkit-xvg4p8?variant=verified&v=3f7eb1f38ca495ed339724d3002a13d5)](https://m8ven.ai/mcp/lukaskin17-apify-agent-toolkit-xvg4p8?s=readme)

A lightweight, runnable **Model Context Protocol (MCP) server** implemented in Node.js (`src/index.mjs`) using `@modelcontextprotocol/sdk` over `stdio`, plus Docker support (`Dockerfile`), ready-to-import n8n workflows, and Python/Node integration examples.

It exposes **5 browserless, structured intelligence tools** backed by fast Pay-Per-Event Apify Actors:

| MCP Tool | Description | Backing Apify Actor |
|---|---|---|
| `analyze_hiring_signals` | Live open roles, hiring velocity score (0–100), expanding departments & tech stack across Greenhouse, Lever, Ashby, Workable & SmartRecruiters | [hiring-buying-signals-radar](https://apify.com/spotless_instrument/hiring-buying-signals-radar) |
| `audit_domain_due_diligence` | 1-call domain audit: 27+ tech stack signatures, `/pricing` tiers, live DNS/MX/SPF/DMARC security score (0–100), `llms.txt` readiness & contacts | [domain-saas-due-diligence-api](https://apify.com/spotless_instrument/domain-saas-due-diligence-api) |
| `extract_web_pdf_markdown` | Convert web pages, docs & PDFs into token-optimized Markdown, structured JSON tables & overlapping RAG chunks | [web-pdf-to-llm-extractor](https://apify.com/spotless_instrument/web-pdf-to-llm-extractor) |
| `fetch_sec_edgar_filings` | Official US public company SEC EDGAR `10-K`, `10-Q`, `8-K` & Form 4 insider signals with direct `sec.gov` links | [sec-edgar-filings-insider-radar](https://apify.com/spotless_instrument/sec-edgar-filings-insider-radar) |
| `query_latam_tenders_retail` | Colombia SECOP II public tenders, Argentina `datos.gob.ar`, plus live VTEX & Shopify LATAM SKU price/discount radar | [latam-tenders-retail-radar](https://apify.com/spotless_instrument/latam-tenders-retail-radar) |

---

## Architecture & Implementation

- **MCP Server entrypoint:** [`src/index.mjs`](src/index.mjs) (`@modelcontextprotocol/sdk` + `zod` schema validation + `StdioServerTransport`)
- **Container build:** [`Dockerfile`](Dockerfile) (`node:22-alpine`, entrypoint `node src/index.mjs`)
- **Required environment variable:** `APIFY_TOKEN` (free monthly credits available at https://console.apify.com/settings/integrations)

---

## Run Locally (Node.js)

```bash
git clone https://github.com/lukaskin17/apify-agent-toolkit.git
cd apify-agent-toolkit
npm install
APIFY_TOKEN="apify_api_YOUR_TOKEN" npm start
```

## Run with Docker

```bash
docker build -t apify-agent-toolkit-mcp .
docker run -i --rm -e APIFY_TOKEN="apify_api_YOUR_TOKEN" apify-agent-toolkit-mcp
```

## Configure in Claude Desktop / Cursor / Windsurf

Add this server (running [`src/index.mjs`](src/index.mjs) directly or via Docker) to your MCP client configuration:

```json
{
  "mcpServers": {
    "apify-agent-toolkit": {
      "command": "node",
      "args": ["/absolute/path/to/apify-agent-toolkit/src/index.mjs"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

Or via Docker:

```json
{
  "mcpServers": {
    "apify-agent-toolkit": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "APIFY_TOKEN", "apify-agent-toolkit-mcp"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

---

## Bonus: Importable n8n Workflows & SDK Examples

- **n8n Templates (`n8n/`):** 5 ready-to-import workflows (`01` through `05`) for daily hiring alerts, DMARC lead qualification, RAG extraction, SEC EDGAR insider watchlists, and LATAM tenders.
- **Python & Node.js quickstarts:** [`examples/python/quickstart.py`](examples/python/quickstart.py) and [`examples/node/quickstart.mjs`](examples/node/quickstart.mjs).
- **AI Catalog / `llms.txt`:** https://gentle-recipe-53c1.lucasamadei.workers.dev/llms.txt

---

## License

MIT
