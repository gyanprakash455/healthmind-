/**
 * PHASE X2 — Chaos Test Scenario Runner
 * Run: node tests/chaos/chaos-scenario.mjs
 *
 * Simulates 1000 concurrent users with random dependency failures.
 */

const BASE_URL = process.env.CHAOS_TEST_URL || "http://localhost:3001";
const USERS = parseInt(process.env.CHAOS_USERS || "1000", 10);
const DURATION_S = parseInt(process.env.CHAOS_DURATION || "60", 10);

const ENDPOINTS = [
  { method: "GET", path: "/api/health", weight: 5, critical: true },
  { method: "GET", path: "/api/metrics", weight: 2, critical: false },
  { method: "POST", path: "/api/mood", weight: 3, body: '{"mood":3,"label":"Test"}', critical: false },
];

let stats = { total: 0, success: 0, errors: 0, timeouts: 0, latencies: [] };

async function hitEndpoint(ep) {
  const start = Date.now();
  try {
    const opts = { method: ep.method, signal: AbortSignal.timeout(10000) };
    if (ep.body) { opts.headers = { "Content-Type": "application/json" }; opts.body = ep.body; }
    const res = await fetch(`${BASE_URL}${ep.path}`, opts);
    const latency = Date.now() - start;
    stats.latencies.push(latency);
    stats.total++;
    res.ok || res.status === 429 ? stats.success++ : stats.errors++;
  } catch (err) {
    stats.total++;
    if (err.name === "TimeoutError" || err.name === "AbortError") { stats.timeouts++; }
    else { stats.errors++; }
  }
}

function pick() {
  const tw = ENDPOINTS.reduce((a, e) => a + e.weight, 0);
  let r = Math.random() * tw;
  for (const ep of ENDPOINTS) { r -= ep.weight; if (r <= 0) return ep; }
  return ENDPOINTS[0];
}

async function runUser(durationMs) {
  const end = Date.now() + durationMs;
  while (Date.now() < end) {
    await hitEndpoint(pick());
    await new Promise((r) => setTimeout(r, 50 + Math.random() * 200));
  }
}

async function main() {
  console.log(`\n🔥 Chaos Test: ${USERS} users × ${DURATION_S}s against ${BASE_URL}`);
  console.log(`   Set CHAOS_ENABLED=true on server for failure injection\n`);

  const users = Array.from({ length: USERS }, () => runUser(DURATION_S * 1000));
  
  // Progress reporter
  const progressInterval = setInterval(() => {
    const errorRate = stats.total > 0 ? ((stats.errors / stats.total) * 100).toFixed(1) : "0.0";
    process.stdout.write(`\r  📊 Reqs: ${stats.total} | ✅ ${stats.success} | ❌ ${stats.errors} | ⏱ ${stats.timeouts} | Err: ${errorRate}%`);
  }, 2000);

  await Promise.all(users);
  clearInterval(progressInterval);

  // Final report
  const sorted = stats.latencies.sort((a, b) => a - b);
  const avg = sorted.length ? sorted.reduce((a, b) => a + b, 0) / sorted.length : 0;
  const p50 = sorted[Math.floor(sorted.length * 0.5)] || 0;
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
  const p99 = sorted[Math.floor(sorted.length * 0.99)] || 0;
  const errorRate = stats.total > 0 ? (((stats.errors + stats.timeouts) / stats.total) * 100).toFixed(2) : "0.00";
  const rps = (stats.total / DURATION_S).toFixed(1);

  console.log(`\n\n📊 CHAOS TEST RESULTS`);
  console.log(`${"─".repeat(40)}`);
  console.log(`   Total Requests:   ${stats.total}`);
  console.log(`   Successful:       ${stats.success}`);
  console.log(`   Errors:           ${stats.errors}`);
  console.log(`   Timeouts:         ${stats.timeouts}`);
  console.log(`   Error Rate:       ${errorRate}%`);
  console.log(`   RPS:              ${rps}`);
  console.log(`   Avg Latency:      ${avg.toFixed(0)}ms`);
  console.log(`   P50 Latency:      ${p50}ms`);
  console.log(`   P95 Latency:      ${p95}ms`);
  console.log(`   P99 Latency:      ${p99}ms`);

  // Recovery assessment
  console.log(`\n🏥 Recovery Assessment:`);
  if (parseFloat(errorRate) < 1) {
    console.log("   ✅ EXCELLENT — System maintained <1% error rate under chaos");
  } else if (parseFloat(errorRate) < 5) {
    console.log("   ⚠️  ACCEPTABLE — System maintained <5% error rate under chaos");
  } else {
    console.log("   ❌ DEGRADED — Error rate exceeded 5% under chaos conditions");
    process.exit(1);
  }
}

main();
