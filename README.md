# Apify AI Agent & n8n Intelligence Toolkit (MCP + Workflows + Python/JS)

Ready-to-use **MCP server configs** (Claude Desktop, Cursor, Windsurf), **importable n8n workflow templates**, and **Python/Node.js scripts** for 5 fast, browserless, Pay-Per-Event data intelligence APIs on the Apify Store.

- **Zero brittle headless browsers** — direct official JSON/DNS/document endpoints (512 MB, fast Standby HTTP mode).
- **Pay-Per-Event (`$0.01–$0.02/event`)** — zero charge for misses or empty results; free monthly Apify credits cover testing.
- **Live AI Directory / `llms.txt`:** https://gentle-recipe-53c1.lucasamadei.workers.dev/llms.txt

---

## Live APIs & Actors

| Tool | Best For | Pricing (Pay-Per-Event) | Apify Store |
|---|---|---|---|
| **Hiring & Buying Signals Radar** | Live open jobs, hiring velocity (0–100), expanding departments & tech stack across Greenhouse, Lever, Ashby, Workable & SmartRecruiters | `$0.02 / company` | [Open Actor](https://apify.com/spotless_instrument/hiring-buying-signals-radar) |
| **Domain & SaaS Due-Diligence API** | 1-call audit: 27+ tech stack signatures, `/pricing` tiers, DNS/MX/SPF/DMARC security score, `llms.txt` readiness & contacts | `$0.02 / domain` | [Open Actor](https://apify.com/spotless_instrument/domain-saas-due-diligence-api) |
| **Web & PDF-to-LLM Markdown Extractor** | Convert HTML & PDFs into token-optimized Markdown, structured JSON tables & overlapping RAG chunks | `$0.01 / document` | [Open Actor](https://apify.com/spotless_instrument/web-pdf-to-llm-extractor) |
| **SEC EDGAR Filings & Insider Radar** | Official US public company `10-K`, `10-Q`, `8-K` & Form 4 insider signals with direct `sec.gov` document links | `$0.02 / company` | [Open Actor](https://apify.com/spotless_instrument/sec-edgar-filings-insider-radar) |
| **LATAM Public Tenders & Retail Radar** | Colombia SECOP II tenders, Argentina `datos.gob.ar`, plus live VTEX & Shopify LATAM SKU price/discount tracking | `$0.02 / query` | [Open Actor](https://apify.com/spotless_instrument/latam-tenders-retail-radar) |

---

## 1. Plug Into Claude Desktop, Cursor or Windsurf (MCP)

Copy [`mcp/claude-desktop-config.json`](mcp/claude-desktop-config.json) into your MCP settings and replace `YOUR_APIFY_TOKEN`:

```json
{
  "mcpServers": {
    "apify-intel-toolkit": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server",
        "--actors",
        "spotless_instrument/hiring-buying-signals-radar,spotless_instrument/domain-saas-due-diligence-api,spotless_instrument/web-pdf-to-llm-extractor,spotless_instrument/sec-edgar-filings-insider-radar,spotless_instrument/latam-tenders-retail-radar"
      ],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

Once connected, ask Claude/Cursor:
- *"Check hiring velocity and expanding engineering departments at Stripe, Linear, and Figma."*
- *"Audit stripe.com and linear.app for tech stack, pricing model, DMARC security, and llms.txt."*
- *"Fetch the latest 10-K, 8-K, and 30-day Form 4 insider trading counts for AAPL and NVDA."*

---

## 2. Importable n8n Workflow Templates

Import any file from [`n8n/`](n8n/) directly into n8n (**Workflows → Import from File**):

1. [`n8n/01-b2b-hiring-buying-signals-slack-crm.json`](n8n/01-b2b-hiring-buying-signals-slack-crm.json) — Daily ATS buying-intent monitor for outbound SDRs & VCs.
2. [`n8n/02-domain-dmarc-cybersecurity-lead-qualifier.json`](n8n/02-domain-dmarc-cybersecurity-lead-qualifier.json) — Qualifies B2B domains missing DMARC/SPF or running target SaaS stacks.
3. [`n8n/03-web-pdf-to-rag-markdown-chunks.json`](n8n/03-web-pdf-to-rag-markdown-chunks.json) — Converts URLs & PDFs into clean Markdown, JSON tables & RAG chunks.
4. [`n8n/04-sec-edgar-insider-form4-8k-alerts.json`](n8n/04-sec-edgar-insider-form4-8k-alerts.json) — Daily watchlist monitor for SEC `8-K` material events & Form 4 insider filings.
5. [`n8n/05-latam-secop-tenders-and-vtex-price-monitor.json`](n8n/05-latam-secop-tenders-and-vtex-price-monitor.json) — Monitors Colombia SECOP II public tenders and LATAM VTEX/Shopify discounts.

---

## 3. Direct HTTP (Standby Mode), Python & Node.js

- Python examples: [`examples/python/quickstart.py`](examples/python/quickstart.py)
- Node.js examples: [`examples/node/quickstart.mjs`](examples/node/quickstart.mjs)

```bash
# Example: real-time Standby HTTP call (replace YOUR_APIFY_TOKEN)
curl -X POST "https://spotless-instrument--domain-saas-due-diligence-api.apify.actor/run" \
  -H "Authorization: Bearer YOUR_APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"domains": ["stripe.com", "linear.app"]}'
```

---

## License

MIT — Templates, MCP configs, and integration scripts are free to use and modify.
