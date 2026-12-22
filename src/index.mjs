#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const READ_ONLY_OPEN_WORLD_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

export async function runApifyActor(actorSlug, input, fetchImpl = fetch) {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: 'Missing APIFY_TOKEN environment variable. Create a free token at https://console.apify.com/settings/integrations.',
        },
      ],
    };
  }

  const url = `https://api.apify.com/v2/acts/spotless_instrument~${actorSlug}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}&memory=512&timeout=120`;
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: `Apify Actor ${actorSlug} failed with HTTP ${res.status}: ${body.slice(0, 500)}`,
        },
      ],
    };
  }

  const items = await res.json();
  return {
    content: [{ type: 'text', text: JSON.stringify(items, null, 2) }],
  };
}

export function createServer() {
  const server = new McpServer({
    name: 'apify-agent-toolkit',
    version: '1.1.0',
  });

  server.registerTool(
    'analyze_hiring_signals',
    {
      title: 'Analyze Company Hiring & Buying Signals',
      description:
        'Extract live open roles, hiring velocity score (0-100), expanding departments, tech stack, and B2B buying intent from Greenhouse, Lever, Ashby, Workable & SmartRecruiters ATS boards.',
      inputSchema: {
        companies: z
          .array(z.string())
          .min(1)
          .describe('Company slugs or domains, e.g. ["stripe", "linear.app", "figma"]'),
        keywords: z
          .array(z.string())
          .optional()
          .describe('Optional keywords to match in job titles, e.g. ["ai", "security"]'),
        maxJobsPerCompany: z.number().int().min(1).max(200).optional().default(25),
        includeDescriptions: z.boolean().optional().default(false),
      },
      annotations: READ_ONLY_OPEN_WORLD_ANNOTATIONS,
    },
    async (args) => runApifyActor('hiring-buying-signals-radar', args),
  );

  server.registerTool(
    'audit_domain_due_diligence',
    {
      title: 'Audit Domain Tech Stack, Pricing & Security',
      description:
        'Audit company domains in one call: 27+ tech stack signatures, /pricing tiers, live DNS/MX/SPF/DMARC security score (0-100), llms.txt AI readiness, and public contacts.',
      inputSchema: {
        domains: z
          .array(z.string())
          .min(1)
          .describe('Domains to audit, e.g. ["stripe.com", "linear.app"]'),
        checkPricing: z.boolean().optional().default(true),
        checkDnsSecurity: z.boolean().optional().default(true),
        checkAiReadiness: z.boolean().optional().default(true),
      },
      annotations: READ_ONLY_OPEN_WORLD_ANNOTATIONS,
    },
    async (args) => runApifyActor('domain-saas-due-diligence-api', args),
  );

  server.registerTool(
    'extract_web_pdf_markdown',
    {
      title: 'Extract Clean Markdown & Tables from Web/PDF',
      description:
        'Convert web pages, docs, and PDFs into clean, token-optimized Markdown, structured JSON tables, and overlapping RAG chunks.',
      inputSchema: {
        urls: z.array(z.string().url()).min(1).describe('Web or PDF URLs to extract'),
        extractTables: z.boolean().optional().default(true),
        extractLinks: z.boolean().optional().default(false),
        chunkSizeChars: z.number().int().min(200).max(20000).optional().default(2000),
        maxMarkdownChars: z.number().int().min(500).max(200000).optional().default(50000),
      },
      annotations: READ_ONLY_OPEN_WORLD_ANNOTATIONS,
    },
    async (args) => runApifyActor('web-pdf-to-llm-extractor', args),
  );

  server.registerTool(
    'fetch_sec_edgar_filings',
    {
      title: 'Fetch SEC EDGAR 10-K, 8-K & Form 4 Filings',
      description:
        'Fetch structured US public company SEC EDGAR filings (10-K, 10-Q, 8-K, Form 4 insider trading), direct sec.gov links, and 30-day insider/material-event counts.',
      inputSchema: {
        tickers: z
          .array(z.string())
          .min(1)
          .describe('US stock tickers or CIKs, e.g. ["AAPL", "NVDA", "MSFT"]'),
        forms: z.array(z.string()).optional().default(['10-K', '10-Q', '8-K', '4']),
        maxFilingsPerCompany: z.number().int().min(1).max(100).optional().default(15),
      },
      annotations: READ_ONLY_OPEN_WORLD_ANNOTATIONS,
    },
    async (args) => runApifyActor('sec-edgar-filings-insider-radar', args),
  );

  server.registerTool(
    'query_latam_tenders_retail',
    {
      title: 'Query LATAM Public Tenders & Retail Prices',
      description:
        'Query Latin America public procurement tenders (Colombia SECOP II, Argentina Datos.gob.ar) and live VTEX or Shopify LATAM retail SKU prices and discounts.',
      inputSchema: {
        mode: z.enum(['secop_tenders', 'argentina_open_data', 'vtex_retail', 'shopify_retail']),
        query: z.string().min(1).describe('Search keyword, e.g. "software" or "notebook"'),
        storeDomains: z
          .array(z.string())
          .optional()
          .describe('Store domains for vtex_retail or shopify_retail modes'),
        minBudget: z.number().optional().describe('Minimum budget filter for secop_tenders (COP)'),
        limit: z.number().int().min(1).max(100).optional().default(20),
      },
      annotations: READ_ONLY_OPEN_WORLD_ANNOTATIONS,
    },
    async (args) => runApifyActor('latam-tenders-retail-radar', args),
  );

  return server;
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());
if (isMain) {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
