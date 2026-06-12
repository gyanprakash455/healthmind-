# SRE Operations Manual

## 1. SLO Enforcement System (Phase 2)
**Tooling**: Grafana SLO Plugin + Prometheus.
- **Error Budget tracking**: 43.2 minutes / month.
- **Burn Rate Alerts**:
    - **Fast Burn**: Notify PagerDuty if 10% of budget consumed in 1 hour.
    - **Slow Burn**: Notify Slack if 50% of budget consumed in 5 days.
- **Enforcement Rules**:
    - If Budget < 5%: CI/CD pipeline automatically blocks non-critical deployments.
    - If SLO violated: Feature "Graceful Degradation" kicks in (e.g., switch to simpler AI models).

## 2. Team & Incident Management (Phase 10)
**On-Call Rotation**:
- **Primary**: DevOps Engineer (24/7 weekly rotation).
- **Secondary**: Backend Engineer (escalation).
- **Tooling**: PagerDuty (Schedule + Escalation).

**Incident Severity Levels**:
- **P0 (Emergency)**: Site Down / Data Breach. Immediate bridge, CEO/CTO notified.
- **P1 (Critical)**: Major feature broken (e.g., Payments failing). 30-min response.
- **P2 (Major)**: Degraded performance for specific tenants. 4-hour response.

**Postmortem Culture**:
- Required for all P0/P1 incidents.
- Blameless focus on **Root Cause Analysis (RCA)**.
- Mandatory "Action Items" with owners and due dates.

## 3. Game Day / Incident Drills (Phase 8)
**Failure Simulations (Quarterly)**:
1. **Redis Chaos**: Wipe Redis cache to test cold-start performance and DB saturation.
2. **AZ Outage**: Kill all pods in one AWS Availability Zone to verify HPA re-balancing.
3. **API Latency**: Inject 2s delay to external Stripe API to verify circuit breaker trip and fallback UI.

**Metrics tracked**:
- **MTTD (Mean Time to Detect)**: Goal < 2 mins.
- **MTTR (Mean Time to Resolve)**: Goal < 15 mins.
- **MTBF (Mean Time Between Failures)**: Monitor growth over time.
