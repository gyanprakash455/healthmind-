import { AutomatedChaosRunner } from "../lib/chaos/automated-runner";
import { Logger } from "../lib/logger";

/**
 * CI/CD Chaos Simulation Script
 * Triggers a short burst of failures to verify system resilience in staging.
 */
async function main() {
  Logger.info("[Chaos] Starting CI/CD chaos simulation...");
  
  const experimentName = `CI_PIPELINE_${process.env.GITHUB_RUN_ID || 'LOCAL'}`;
  const targets = ["api", "database", "ai_inference", "redis", "queue_backlog"];
  
  try {
    // 1. Single Component Failures
    await AutomatedChaosRunner.runExperiment(experimentName, targets);
    
    // 2. Compound Failure Scenario: Redis + DB Latency
    Logger.info("[Chaos] Injecting compound failure: Redis + Database...");
    await AutomatedChaosRunner.runCompoundExperiment(experimentName + "_COMPOUND", ["redis", "database"]);
    
    // In a real pipeline, we would wait and verify SLOs remain within bounds
    Logger.info("[Chaos] Mini-experiment triggered. Verifying baseline resilience...");
    
    const metrics = await AutomatedChaosRunner.getResilienceMetrics();
    console.log("Resilience Metrics:", JSON.stringify(metrics, null, 2));

    if (metrics.critical_path_success_rate < 1.0) {
      throw new Error(`CRITICAL PATH FAILURE: ${metrics.critical_path_success_rate * 100}% success rate is below 100% requirement!`);
    }

    if (metrics.recovery_success_rate < 0.95) {
      throw new Error(`RESILIENCE FAILURE: Overall recovery rate ${metrics.recovery_success_rate * 100}% is below 95% threshold!`);
    }

    Logger.info("[Chaos] Simulation passed. System recovered gracefully.");
    process.exit(0);
  } catch (err) {
    Logger.error("[Chaos] Simulation FAILED", err);
    process.exit(1);
  }
}

main();
