/**
 * Quickstart for calling any of the 5 Apify Intelligence Actors via Standby HTTP Mode (zero dependencies, Node 18+).
 *
 * Run:
 *   APIFY_TOKEN="apify_api_..." node examples/node/quickstart.mjs
 */

const token = process.env.APIFY_TOKEN;
if (!token) {
  console.error('Set APIFY_TOKEN environment variable first.');
  process.exit(1);
}

async function callStandby(actorSlug, body) {
  const res = await fetch(`https://spotless-instrument--${actorSlug}.apify.actor/run`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${actorSlug} HTTP ${res.status}: ${await res.text()}`);
  return res.json();
}

const hiring = await callStandby('hiring-buying-signals-radar', {
  companies: ['stripe'],
  keywords: ['ai'],
  maxJobsPerCompany: 5,
});
console.log('Hiring Signals:', JSON.stringify(hiring, null, 2).slice(0, 600));

const sec = await callStandby('sec-edgar-filings-insider-radar', {
  tickers: ['AAPL'],
  forms: ['10-K', '8-K', '4'],
  maxFilingsPerCompany: 5,
});
console.log('SEC EDGAR:', JSON.stringify(sec, null, 2).slice(0, 600));
