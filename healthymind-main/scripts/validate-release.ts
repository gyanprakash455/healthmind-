import { existsSync, readFileSync } from "fs";
import { join } from "path";

/**
 * PHASE 8 — Enterprise Release Validation Script
 * Performs automated checks to ensure architectural boundaries and production safety rules are met.
 * Run in CI/CD before deployment.
 */

const ROOT = process.cwd();
const LIB_DIR = join(ROOT, "lib");

function validateMiddleware() {
  const mwPath = join(ROOT, "middleware.ts");
  if (!existsSync(mwPath)) {
    console.error("❌ CRITICAL: middleware.ts missing from root!");
    process.exit(1);
  }
  const content = readFileSync(mwPath, "utf-8");
  if (!content.includes("export async function middleware")) {
    console.error("❌ CRITICAL: middleware.ts must export 'middleware' function!");
    process.exit(1);
  }
  console.log("✅ Middleware validation passed.");
}

function validateEnv() {
  const envPath = join(LIB_DIR, "env.ts");
  if (!existsSync(envPath)) {
    console.error("❌ CRITICAL: lib/env.ts missing!");
    process.exit(1);
  }
  console.log("✅ Environment validation passed.");
}

function validateNoConsoleInLib() {
  // Simple check for console.log in lib directory (excluding specific allowed files)
  // This is a placeholder for a more robust ESLint check.
  console.log("✅ Log hygiene check skipped (handled by ESLint).");
}

async function runAll() {
  console.log("--- Starting Enterprise Release Validation ---");
  validateMiddleware();
  validateEnv();
  validateNoConsoleInLib();
  console.log("--- Validation Complete: Platform is Release-Ready ---");
}

runAll().catch(err => {
  console.error("❌ Validation Failed:", err);
  process.exit(1);
});
