import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import test from 'node:test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runApifyActor } from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverEntry = path.resolve(__dirname, '../src/index.mjs');

function sendRpcMessages(messages, envOverrides = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [serverEntry], {
      env: { ...process.env, APIFY_TOKEN: '', ...envOverrides },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', () => {
      const lines = stdout
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => JSON.parse(l));
      resolve({ lines, stderr });
    });

    for (const msg of messages) {
      child.stdin.write(`${JSON.stringify(msg)}\n`);
    }
    child.stdin.end();
  });
}

test('exposes all 5 MCP tools with explicit boolean annotations', async () => {
  const { lines } = await sendRpcMessages([
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'test-suite', version: '1.0.0' },
      },
    },
    { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} },
  ]);

  const listResp = lines.find((m) => m.id === 2);
  assert.ok(listResp?.result?.tools, 'tools/list should return tools array');

  const expectedTools = [
    'analyze_hiring_signals',
    'audit_domain_due_diligence',
    'extract_web_pdf_markdown',
    'fetch_sec_edgar_filings',
    'query_latam_tenders_retail',
  ];

  const names = listResp.result.tools.map((t) => t.name);
  assert.deepEqual(names, expectedTools);

  for (const tool of listResp.result.tools) {
    assert.equal(tool.annotations?.readOnlyHint, true, `${tool.name} readOnlyHint`);
    assert.equal(tool.annotations?.destructiveHint, false, `${tool.name} destructiveHint`);
    assert.equal(tool.annotations?.idempotentHint, true, `${tool.name} idempotentHint`);
    assert.equal(tool.annotations?.openWorldHint, true, `${tool.name} openWorldHint`);
  }
});

test('all 5 tools return a clean isError message when APIFY_TOKEN is unset', async () => {
  const toolCalls = [
    { name: 'analyze_hiring_signals', arguments: { companies: ['stripe'] } },
    { name: 'audit_domain_due_diligence', arguments: { domains: ['stripe.com'] } },
    { name: 'extract_web_pdf_markdown', arguments: { urls: ['https://apify.com'] } },
    { name: 'fetch_sec_edgar_filings', arguments: { tickers: ['AAPL'] } },
    { name: 'query_latam_tenders_retail', arguments: { mode: 'secop_tenders', query: 'software' } },
  ];

  const messages = [
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'test-suite', version: '1.0.0' },
      },
    },
    ...toolCalls.map((tc, i) => ({
      jsonrpc: '2.0',
      id: i + 10,
      method: 'tools/call',
      params: tc,
    })),
  ];

  const { lines } = await sendRpcMessages(messages);
  for (let i = 0; i < toolCalls.length; i++) {
    const resp = lines.find((m) => m.id === i + 10);
    assert.equal(resp?.result?.isError, true, `${toolCalls[i].name} should flag isError`);
    assert.match(resp.result.content[0].text, /Missing APIFY_TOKEN/);
  }
});

test('runApifyActor sends expected payload and parses dataset items', async () => {
  const prev = process.env.APIFY_TOKEN;
  process.env.APIFY_TOKEN = 'test_token_123';
  try {
    let capturedUrl = '';
    let capturedBody = '';
    const mockFetch = async (url, opts) => {
      capturedUrl = url;
      capturedBody = opts.body;
      return {
        ok: true,
        status: 200,
        json: async () => [{ ticker: 'AAPL', recentForm4Count30d: 4 }],
      };
    };

    const res = await runApifyActor('sec-edgar-filings-insider-radar', { tickers: ['AAPL'] }, mockFetch);
    assert.match(capturedUrl, /spotless_instrument~sec-edgar-filings-insider-radar/);
    assert.match(capturedUrl, /memory=512/);
    assert.equal(capturedBody, JSON.stringify({ tickers: ['AAPL'] }));
    assert.equal(res.isError, undefined);
    assert.match(res.content[0].text, /"ticker": "AAPL"/);
  } finally {
    process.env.APIFY_TOKEN = prev ?? '';
  }
});
