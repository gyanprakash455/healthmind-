# 📖 SRE Runbooks & Incident Response

This document contains standard operating procedures (SOPs) for the MindCampus SaaS platform.

## 🚨 Incident Severity Levels
| Level | Impact | Response Time |
|-------|--------|---------------|
| **SEV-0** | Global Outage / Multi-region failure | < 15 mins |
| **SEV-1** | Single Region Outage / Critical Feature Down | < 30 mins |
| **SEV-2** | Degraded performance / Non-critical feature failure | < 2 hours |
| **SEV-3** | Minor issue / Cosmetic bug | Next business day |

---

## 🛠️ Runbook: Redis Failure
**Symptom:** Logs show `[ResilientRedis] primary failure` or increased latency.
1. **Verify:** Check Upstash dashboard for region-wide outages.
2. **Action:** The system should automatically failover to `in-memory` mode.
3. **Manual Check:** If failover didn't occur, manually set `isRedisDown = true` in config.
4. **Resolution:** Once Upstash is green, verify `[ResilientRedis] Connection restored` in logs.

## 🛠️ Runbook: DB Outage / Latency
**Symptom:** `504 Gateway Timeout` on API routes.
1. **Verify:** Check Supabase health status.
2. **Action:** Enable "Read-Only" mode via Feature Flag `ff:db:read_only` if Primary is down.
3. **Action:** Traffic should auto-route to EU replica.
4. **Restore:** Promote Replica to Primary if outage > 60 mins.

## 🛠️ Runbook: Stripe Webhook Failures
**Symptom:** `AlertManager` triggers `payment_failure`.
1. **Verify:** Check `/api/stripe/reprocess` endpoint for failed events.
2. **Action:** Trigger `POST /api/stripe/reprocess` to manually re-run failed webhooks.
3. **Action:** Check Stripe Dashboard for signature mismatches.

## 🛠️ Runbook: AI Service Timeout
**Symptom:** AI insights showing "Service temporarily degraded".
1. **Action:** Verify OpenAI/Anthropic status.
2. **Action:** Check `AIMonitor` for cost/quota spikes.
3. **Strategy:** System will use "Naive Analysis" fallback automatically.

---

## 📞 Escalation Workflow
1. **Trigger:** Automated Alert (PagerDuty/Slack).
2. **Initial Responder:** On-call Engineer (Tier 1).
3. **Escalation:** If SEV-0/1 unresolved in 30 mins, escalate to Principal Architect.
4. **Communication:** Post status updates to `status.mindcampus.io` every 30 mins during SEV-0.
