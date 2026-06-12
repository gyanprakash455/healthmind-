# Business, FinOps & Billing Governance

## 1. Business Metrics Dashboard (Phase 4)
**Tooling**: PostHog (Product) + Grafana (Performance).
- **DAU/MAU**: Real-time tracking of active user growth.
- **Retention Rate**: Cohort analysis of user return visits.
- **Conversion Rate**: Free-to-Premium tier transition percentage.
- **Revenue per Tenant**: Correlate infrastructure cost with tenant subscription revenue.
- **Feature Usage**: Top 5 most used AI interventions vs least used.

## 2. FinOps: Cost Governance (Phase 5)
**Monitoring**:
- **Cost per Tenant**: Tag AWS resources with `TenantID` (where possible) or estimate based on request volume.
- **Cost per Feature**: Monitor compute/token costs for AI features vs standard dashboard usage.
- **Real-time Alerts**: CloudWatch Billing alarm triggers if projected spend exceeds monthly budget by 20%.

**Optimization**:
- **Right-sizing**: Weekly review of VPA (Vertical Pod Autoscaler) recommendations to trim over-provisioned memory.
- **Caching**: 90%+ hit ratio for public content to minimize egress costs.

## 3. Billing Enforcement (Phase 6)
**Usage Enforcement Logic**:
- **Hard Quotas**: Block API requests if tenant exceeds monthly token limit (Enforced via Redis-backed middleware).
- **Graceful Throttling**: Switch to "Basic Mode" (no AI) when usage is at 105% of limit, rather than hard block.
- **Middleware Integration**:
    ```typescript
    if (tenant.usage > tenant.limit) {
      throw new BillingError('Quota Exceeded', 402);
    }
    ```

**Customer Notifications**:
- **Usage Alerts**: Email/In-app notification at 80%, 90%, and 100% usage.
- **Billing Events**: Automatic notification of successful/failed Stripe payments.
- **Transparency**: A "Billing Dashboard" for each tenant showing real-time usage vs limits.
