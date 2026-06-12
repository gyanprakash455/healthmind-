# Production Rollout & Release Strategy

## 1. Progressive Rollout (Phase 1.1)
To minimize the "Blast Radius" of any deployment, we use a weighted traffic shift:

| Stage | Traffic % | Duration | Success Criteria |
| :--- | :--- | :--- | :--- |
| **Canary** | 5% | 30 Mins | Error Rate < 0.1%, Latency P95 < 200ms |
| **Early Adopters** | 25% | 2 Hours | SLOs maintained, Log volume normal |
| **Global Expansion**| 50% | 4 Hours | No spike in PagerDuty incidents |
| **Full Release** | 100% | Persistent | Final validation of business metrics |

## 2. Canary Deployment (Phase 1.2)
- **Tooling**: AWS ALB Weighted Target Groups + ArgoCD Rollouts.
- **Comparison**: Grafana "Canary vs. Stable" dashboard compares real-time 5xx errors and response times.
- **Rollback**: Instant DNS/ALB switch back to "Stable" target group if any threshold is exceeded.

## 3. Shadow Testing (Phase 1.3)
- **Method**: Use Istio VirtualService `mirror` to duplicate production traffic to a versioned shadow pod.
- **Impact**: Shadow results are discarded; zero impact on the user.
- **Goal**: Validate how new AI logic handles real-world payloads before exposing it to users.

## 4. Release Engineering (Phase 3)
- **Feature Flags**: Managed via **Statsig** or **LaunchDarkly**.
    - `% Rollout`: Enable premium AI features for 10% of users.
    - `Per-Tenant`: Enable experimental features for Beta tenants only.
- **Safe Pipelines**:
    - `Pre-flight checks`: Integration tests must pass in Staging.
    - `Post-deploy sanity`: Automated `/api/health` and `/api/auth` checks after every pod replacement.
- **Version Monitoring**: Tag every metric with `app_version` to correlate performance degradation with specific releases.
