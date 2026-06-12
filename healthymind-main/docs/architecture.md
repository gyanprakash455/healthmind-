# MindCampus Architecture Guide

## System Principles
1. **Provable Isolation**: No code executes without a verified `tenantId`.
2. **Exactly-Once Execution**: Durable registries and outbox patterns prevent duplicate side effects.
3. **Deterministic Convergence**: Device sync uses version vectors and stable tie-breakers.
4. **Resilience by Default**: Every external call is guarded by a circuit breaker and SLA watchdog.

## Data Flow: Journal Entry Example
1. **User Submits**: `POST /api/journal`.
2. **Repository**: `JournalRepository.create` saves to DB AND enqueues `journal.created` to `event_outbox` in ONE transaction.
3. **Outbox Processor**: Detects the event and publishes it to the `EventBus`.
4. **AI Handler**: `AIAnalyzer` performs sentiment analysis (using Cost-Aware model selection).
5. **Crisis Handler**: If risk detected, `CrisisEscalationService` is triggered on the **High-Priority Path**.
6. **Side Effects**: Notification is sent via `NotificationDispatcher`, which checks the `SideEffectRegistry` to ensure exactly-once delivery.

## Resilience Layers
- **L1 (Local)**: Circuit Breakers and Retry Logic.
- **L2 (Distributed)**: Redis-backed Execution Guards.
- **L3 (SRE)**: Auto-Remediation and Predictive Failure detection.
- **L4 (Disaster Recovery)**: WAL Replay and Multi-Region failover.

## Observability
- **Dashboards**: Track `error_rate`, `latency`, and `sla_violations`.
- **Alerts**: Terminal failures in DLQ trigger `CRITICAL` paged alerts.
- **Audit**: All AI inferences and tenant access attempts are logged for compliance.
