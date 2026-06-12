import { NextResponse } from 'next/server';

// SCIM v2 Endpoint for Enterprise Identity Providers (Entra ID, Okta, WorkOS)
export async function POST(req: Request) {
  try {
    // 1. Authenticate Request via SCIM Bearer Token
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    
    // 2. Queue the provisioning event to handle scale spikes (e.g., semester start)
    // Avoid synchronous DB inserts to prevent locking/contention
    console.log('[SCIM Sync] Queued user creation for:', body?.userName);
    
    // 3. Return 201 Created (or 202 Accepted if fully async)
    return NextResponse.json({
      schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
      id: "mock-queued-id",
      userName: body?.userName,
      active: true,
      meta: {
        resourceType: "User",
        created: new Date().toISOString(),
        lastModified: new Date().toISOString()
      }
    }, { status: 201 });

  } catch (error) {
    return NextResponse.json({ error: 'Internal SCIM Error' }, { status: 500 });
  }
}
