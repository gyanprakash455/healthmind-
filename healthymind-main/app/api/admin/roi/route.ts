import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * PUBLIC ROI SNAPSHOT ENGINE
 * 
 * Provides deterministic ROI calculations for universities.
 * Accessible without authentication to support marketing flows.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const studentCount = parseInt(searchParams.get("students") || "10000", 10);
  const counselorCount = parseInt(searchParams.get("counselors") || "12", 10);
  
  // Enterprise-grade ROI Calculation Engine
  // 1. Triage Efficiency: 42% reduction in counselor time
  const triageEfficiency = 0.42;
  // 2. Retention Impact: 1.2% of at-risk students are retained who would otherwise drop out
  const retentionImprovementRate = 0.012;
  // 3. Avg. Annual Tuition Value (INR)
  const avgTuition = 250000;
  
  // Derived metrics
  const estimatedDivertedDropouts = Math.floor(studentCount * retentionImprovementRate);
  const totalSavings = estimatedDivertedDropouts * avgTuition;
  
  // Tiered Pricing Simulation
  let pricePerStudent = 4.5;
  if (studentCount > 20000) pricePerStudent = 3.2;
  else if (studentCount > 5000) pricePerStudent = 3.8;
  
  const platformCost = studentCount * pricePerStudent;
  const roiMultiplier = (totalSavings / platformCost).toFixed(1);

  const counselorHoursSaved = counselorCount * 20 * 0.42; // 20 hours/week * efficiency

  const data = {
    studentCount,
    counselorCount,
    totalSavings,
    divertedDropouts: estimatedDivertedDropouts,
    platformCost,
    roiMultiplier: parseFloat(roiMultiplier),
    counselorEfficiency: Math.round(triageEfficiency * 100),
    hoursSavedPerWeek: Math.round(counselorHoursSaved),
    updatedAt: new Date().toISOString()
  };

  return NextResponse.json(data);
}
