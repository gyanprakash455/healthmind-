# AWS Production Service Architectures

## 1. Amazon RDS for PostgreSQL (Phase 4)
**Configuration**:
- **Instance Type**: `db.m6g.xlarge` (ARM64 optimized).
- **Multi-AZ**: Enabled (Automatic failover to synchronous standby in different AZ).
- **Storage**: EBS-optimized IOPS (GP3) with 10,000 IOPS.
- **Read Replicas**:
    - **Region A**: 2 replicas for read scaling.
    - **Region B**: 1 cross-region replica for disaster recovery.
- **Failover Strategy**:
    - Intra-region: RDS handles failover in < 60s via DNS record update.
    - Inter-region: Manual or automated (Route53 health check) promotion of Region B replica.
- **Backups**: 35-day retention with PITR; Daily snapshots exported to cross-region S3.

## 2. Amazon ElastiCache for Redis (Phase 3)
**Configuration**:
- **Engine**: Redis 7.0 with Cluster Mode Enabled.
- **Node Type**: `cache.m6g.large`.
- **Topology**: 3 shards, 2 replicas per shard (spread across 3 AZs).
- **Replication**:
    - Global Datastore enabled to replicate from `us-east-1` to `eu-west-1`.
- **Eviction Policy**: `allkeys-lru` for caching, but `volatile-lru` for rate-limiting keys with TTL.
- **Circuit Breaker Consistency**: Shared state via Redis Pub/Sub across the cluster. If the OpenAI API is blocked in one AZ, the state propagates instantly to all pods.

## 3. Amazon SQS (Phase 5: Event System)
**Choice**: **SQS FIFO** for absolute event ordering and idempotency.
**Design**:
- **Main Queue**: `mindcampus-events.fifo`.
- **Dead Letter Queue (DLQ)**: `mindcampus-events-dlq.fifo` (Alerts triggered on `ApproximateNumberOfMessagesVisible > 0`).
- **Visibility Timeout**: 30 seconds (matches Next.js serverless function timeout).
- **Redrive Policy**: Max 5 attempts before moving to DLQ.
- **Event Flow**:
    1. App publishes `SagaEvent` with `MessageGroupId` = `tenant_id`.
    2. Consumer pods process events.
    3. On success, message deleted. On failure, message returns to queue for retry.

## 4. Security & Secrets (Phase 8)
- **AWS Secrets Manager**: Integrated with K8s via **Secret Store CSI Driver**.
- **TLS**: ACM (AWS Certificate Manager) certificates attached to ALB.
- **IAM**: Pods use OIDC-linked IAM roles (IRSA) to access SQS and Secrets Manager without long-lived credentials.
