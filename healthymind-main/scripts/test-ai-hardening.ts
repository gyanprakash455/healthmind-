import { AIAnalyzer } from "../lib/ai/analyzer";
import { AIMonitor } from "../lib/ai/monitor";
import { ModelRegistry } from "../lib/ai/model-version";

async function main() {
  console.log("--- AI Hardening Verification ---");

  // 1. Test AIAnalyzer (Normal flow)
  console.log("\n1. Testing AIAnalyzer (Normal)...");
  try {
    const result = await AIAnalyzer.analyze("I am feeling a bit stressed about my upcoming exams but overall I am happy.");
    console.log("Result:", JSON.stringify(result, null, 2));
  } catch (e) {
    console.log("AIAnalyzer failed as expected (if no API key)");
  }

  // 2. Check Monitor
  console.log("\n2. Checking AIMonitor Snapshot...");
  const snapshot = AIMonitor.getSnapshot();
  console.log(JSON.stringify(snapshot, null, 2));

  // 3. Check Model Registry
  console.log("\n3. Checking Recent Inferences...");
  const inferences = ModelRegistry.getRecentInferences(5);
  console.log(`Recorded inferences: ${inferences.length}`);

  console.log("\n--- Verification Complete ---");
}

main().catch(console.error);
