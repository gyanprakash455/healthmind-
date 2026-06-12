import { NextResponse } from "next/server";
import { withContext } from "@/lib/api-guard";
import { MaturityEngine } from "@/lib/ops/maturity-engine";

export async function GET() {
  return withContext(async () => {
    try {
      const maturity = await MaturityEngine.getGlobalMaturity();
      
      return NextResponse.json({
        ok: true,
        maturity,
        timestamp: new Date().toISOString(),
        version: "5.0.0-enterprise"
      });
    } catch (error: any) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
  });
}
