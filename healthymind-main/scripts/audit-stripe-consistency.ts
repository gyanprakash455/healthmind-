import { BillingReconciliation } from "../lib/stripe/reconciliation";
import { Logger } from "../lib/logger";

/**
 * Stripe Consistency Audit Script
 * Manual entry point to trigger reconciliation and report findings.
 */
async function main() {
  Logger.info("[Audit] Starting manual Stripe consistency audit...");
  
  const startTime = Date.now();
  const result = await BillingReconciliation.run();
  const duration = (Date.now() - startTime) / 1000;

  console.log("\n--- STRIPE CONSISTENCY AUDIT REPORT ---");
  console.log(`Run at: ${result.runAt}`);
  console.log(`Duration: ${duration}s`);
  console.log(`Subscriptions Checked: ${result.checked}`);
  console.log(`Mismatches Found: ${result.mismatches}`);
  console.log(`Fixed: ${result.fixed}`);
  
  if (result.errors.length > 0) {
    console.error("\nERRORS ENCOUNTERED:");
    result.errors.forEach(err => console.error(`- ${err}`));
    process.exit(1);
  } else {
    console.log("\nAudit completed successfully with NO errors.");
    process.exit(0);
  }
}

main().catch(err => {
  console.error("Fatal audit error:", err);
  process.exit(1);
});
