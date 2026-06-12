# MindCampus Disaster Recovery & Multi-Region Strategy

This document outlines the architecture for Phase AF (Disaster Recovery) and Phase AG (Multi-Region Scalability) for the MindCampus SaaS platform.

## 1. Global Architecture (Multi-Region)

The system is designed for active-passive or active-active (read) region replication.

### 🗺️ Regions
- **Primary:** `us-east-1` (North Virginia) - Main writes, DB primary.
- **Secondary:** `eu-central-1` (Frankfurt) - Read replica, standby for failover.
- **Cache:** Upstash Global Redis (replicated across 5+ regions).

### 📡 Traffic Routing (Geo-Routing)
Traffic is routed via Vercel Edge Middleware or Cloudflare Workers based on:
1. **Geo-Location:** Users are routed to the nearest region for static assets and edge functions.
2. **Health Check:** If the primary region's `/api/health` returns 5xx, traffic is diverted to the secondary region.

---

## 2. Data Replication (Supabase/PostgreSQL)

### 🔄 DB Replication
- **Supabase Multi-Region:** Primary DB in US, Read Replica in EU.
- **Point-in-Time Recovery (PITR):** Enabled for 30-day lookback.
- **Backups:** Daily logical backups exported to encrypted S3 buckets in a 3rd region (`ap-southeast-1`).

### 📦 Cache Sync
- **Upstash Redis:** Global database ensures that feature flags, rate limits, and circuit states are consistent globally within <50ms.

---

## 3. Failover Procedure (Phase AF2)

In the event of a primary region outage:

1. **Detection:** Monitoring (Prometheus/Grafana) detects >10% error spike or health check failure.
2. **Trigger:** `AlertDelivery` dispatches to Slack/Email.
3. **Redirection:** Vercel Edge config updated to point all traffic to EU secondary region.
4. **Promotion:** Supabase EU read-replica is promoted to Primary (Automatic if using managed failover, or Manual via script).
5. **Re-routing:** Database connection strings updated via environment variable propagation.

---

## 4. Recovery Plan (Phase AF1)

### 📋 DB Restore Procedure
1. Stop all application traffic (activate Feature Flag `global:maintenance`).
2. Identify the last healthy PITR snapshot.
3. Initiate Supabase Restore to a new temporary instance.
4. Verify data integrity (User counts, Tenant counts).
5. Switch connection strings to the new instance.
6. Re-enable traffic.

---

## 5. Deployment Topology

```mermaid
graph TD
    User((User)) --> Edge[Vercel Edge / Geo Routing]
    
    subgraph "Region: US-East-1 (Primary)"
        AppUS[App Instances]
        DB_PRI[Supabase Primary DB]
    end
    
    subgraph "Region: EU-Central-1 (Standby)"
        AppEU[App Instances]
        DB_SEC[Supabase Read Replica]
    end
    
    subgraph "Global Layer"
        Redis[(Upstash Global Redis)]
        S3[(Encrypted Backups)]
    end
    
    Edge -- Default --> AppUS
    Edge -- Fallback --> AppEU
    AppUS --> DB_PRI
    AppEU --> DB_SEC
    DB_PRI -- Sync --> DB_SEC
    DB_PRI -- Backup --> S3
    AppUS & AppEU <--> Redis
```
