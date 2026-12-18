"""Quickstart examples for calling the 5 Apify Intelligence Actors from Python.

Install:
    pip install apify-client

Run:
    export APIFY_TOKEN="apify_api_..."
    python examples/python/quickstart.py
"""
import os
from apify_client import ApifyClient

token = os.environ.get("APIFY_TOKEN")
if not token:
    raise SystemExit("Set APIFY_TOKEN environment variable first.")

client = ApifyClient(token)

# 1. Hiring & Buying Signals Radar (ATS Jobs)
run = client.actor("spotless_instrument/hiring-buying-signals-radar").call(
    run_input={"companies": ["stripe", "figma"], "keywords": ["ai", "security"], "maxJobsPerCompany": 10},
    memory_mbytes=512,
)
for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print("[HIRING]", item.get("input"), "roles:", item.get("totalOpenRoles"), "score:", item.get("hiringVelocityScore"))

# 2. Domain & SaaS Due-Diligence API
run = client.actor("spotless_instrument/domain-saas-due-diligence-api").call(
    run_input={"domains": ["stripe.com", "linear.app"]},
    memory_mbytes=512,
)
for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print("[DOMAIN]", item.get("domain"), "stack:", item.get("techStack"), "secScore:", item.get("dnsSecurity", {}).get("securityScore"))

# 3. Web & PDF-to-LLM Markdown Extractor
run = client.actor("spotless_instrument/web-pdf-to-llm-extractor").call(
    run_input={"urls": ["https://docs.apify.com/platform/actors"], "chunkSizeChars": 2000},
    memory_mbytes=512,
)
for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print("[EXTRACT]", item.get("title"), "tokens:", item.get("estimatedTokens"), "chunks:", len(item.get("chunks", [])))

# 4. SEC EDGAR Filings & Insider Radar
run = client.actor("spotless_instrument/sec-edgar-filings-insider-radar").call(
    run_input={"tickers": ["AAPL", "NVDA"], "forms": ["10-K", "8-K", "4"], "maxFilingsPerCompany": 5},
    memory_mbytes=512,
)
for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print("[SEC]", item.get("ticker"), "Form4(30d):", item.get("recentForm4Count30d"), "8K(30d):", item.get("recent8kCount30d"))

# 5. LATAM Public Tenders & Retail Radar
run = client.actor("spotless_instrument/latam-tenders-retail-radar").call(
    run_input={"mode": "secop_tenders", "query": "software", "limit": 5},
    memory_mbytes=512,
)
for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print("[LATAM]", item.get("title"), item.get("budget"), item.get("currency"))
