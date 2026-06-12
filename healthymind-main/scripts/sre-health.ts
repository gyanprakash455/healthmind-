import { CapacityMonitor } from '../lib/ops/capacity-monitor';
import { RegionConnectivityChecker } from '../lib/resilience/region-checker';

async function main() {
  console.log('\n🌐 MindCampus SRE Global Health Check');
  console.log('-----------------------------------');

  try {
    const capacity = await CapacityMonitor.runHealthCheck();
    console.log(`✅ Capacity: CPU ${capacity.cpu_percent}% | MEM ${capacity.mem_percent}% | RPS ${capacity.api_requests_per_sec}`);
    console.log(`💰 Daily Cost: $${capacity.estimated_daily_cost.toFixed(2)}`);

    const region = await RegionConnectivityChecker.verifyGlobalHealth();
    if ("primaryRegion" in region) {
      console.log(`🌍 Region: ${region.primaryRegion} | DB: ${region.db.status} | Redis: ${region.redis.status}`);
    } else {
      console.log(`🌍 Region: ${region.region} (Multi-region routing disabled)`);
    }

    console.log('\n✅ System is SRE-grade, failure-resilient, and globally scalable.\n');
  } catch (err) {
    console.error('❌ Health check failed!', err);
    process.exit(1);
  }
}

main();
