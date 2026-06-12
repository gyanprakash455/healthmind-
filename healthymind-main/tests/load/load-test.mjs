/**
 * Load Test Script for MindCampus
 * Run with: node tests/load/load-test.mjs
 * 
 * Simulates 100-1000 concurrent users hitting core API endpoints.
 */

const BASE_URL = process.env.LOAD_TEST_URL || "http://localhost:3001";
const CONCURRENT_USERS = parseInt(process.env.LOAD_TEST_USERS || "100", 10);
const DURATION_SECONDS = parseInt(process.env.LOAD_TEST_DURATION || "30", 10);

const ENDPOINTS = [
  { method: "GET", path: "/api/health", weight: 3 },
  { method: "GET", path: "/api/metrics", weight: 1 },
  { method: "POST", path: "/api/mood", weight: 5, body: JSON.stringify({ mood: 4, label: "Good", note: "Load test" }) },
];

let totalRequests = 0;
let totalErrors = 0;
let latencies = [];

async function makeRequest(endpoint) {
  const url = `${BASE_URL}${endpoint.path}`;
  const start = Date.now();

  try {
    const opts = { method: endpoint.method, signal: AbortSignal.timeout(10000) };
    if (endpoint.body) {
      opts.headers = { "Content-Type": "application/json" };
      opts.body = endpoint.body;
    }

    const response = await fetch(url, opts);
    const latency = Date.now() - start;
    latencies.push(latency);
    totalRequests++;

    if (!response.ok && response.status !== 429) {
      totalErrors++;
    }
  } catch (err) {
    totalErrors++;
    totalRequests++;
  }
}

function pickEndpoint() {
  const totalWeight = ENDPOINTS.reduce((a, e) => a + e.weight, 0);
  let r = Math.random() * totalWeight;
  for (const ep of ENDPOINTS) {
    r -= ep.weight;
    if (r <= 0) return ep;
  }
  return ENDPOINTS[0];
}

async function runUser(durationMs) {
  const end = Date.now() + durationMs;
  while (Date.now() < end) {
    await makeRequest(pickEndpoint());
    // Random delay 50-500ms between requests
    await new Promise((r) => setTimeout(r, 50 + Math.random() * 450));
  }
}

async function main() {
  console.log(`\n🚀 Load Test: ${CONCURRENT_USERS} users for ${DURATION_SECONDS}s against ${BASE_URL}\n`);

  const durationMs = DURATION_SECONDS * 1000;
  const users = Array.from({ length: CONCURRENT_USERS }, () => runUser(durationMs));

  await Promise.all(users);

  // Results
  const sorted = latencies.sort((a, b) => a - b);
  const avg = sorted.length > 0 ? sorted.reduce((a, b) => a + b, 0) / sorted.length : 0;
  const p50 = sorted[Math.floor(sorted.length * 0.5)] || 0;
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
  const p99 = sorted[Math.floor(sorted.length * 0.99)] || 0;
  const rps = totalRequests / DURATION_SECONDS;
  const errorRate = totalRequests > 0 ? ((totalErrors / totalRequests) * 100).toFixed(2) : "0.00";

  console.log(`\n📊 Results:`);
  console.log(`   Total Requests:  ${totalRequests}`);
  console.log(`   Errors:          ${totalErrors} (${errorRate}%)`);
  console.log(`   RPS:             ${rps.toFixed(1)}`);
  console.log(`   Avg Latency:     ${avg.toFixed(0)}ms`);
  console.log(`   P50 Latency:     ${p50}ms`);
  console.log(`   P95 Latency:     ${p95}ms`);
  console.log(`   P99 Latency:     ${p99}ms`);
  console.log();

  // Exit with error if error rate > 5%
  if (parseFloat(errorRate) > 5) {
    console.error("❌ FAIL: Error rate exceeds 5%");
    process.exit(1);
  }
  console.log("✅ PASS: Load test completed within thresholds\n");
}

main();
