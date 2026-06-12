# Cost Optimization & Estimation (Phase 11)

## 1. Estimated Monthly Cost (US-East-1)

| Service | Small (Startup) | Medium (Growth) | Enterprise (Scale) |
| :--- | :--- | :--- | :--- |
| **Amazon EKS** | $73 | $73 | $73 |
| **Compute (EC2/Fargate)** | $150 (3 Nodes) | $600 (10 Nodes) | $2,500+ (Spot Mix) |
| **Amazon RDS** | $80 (db.t4g) | $450 (db.m6g) | $1,800+ (Multi-Region) |
| **Amazon ElastiCache** | $40 | $200 | $800 |
| **CloudFront/Data Transfer**| $50 | $300 | $1,500+ |
| **SQS / Secrets Manager** | $20 | $100 | $500 |
| **TOTAL (Est.)** | **~$413/mo** | **~$1,723/mo** | **~$7,173/mo** |

## 2. Cost Drivers
- **Inter-AZ Data Transfer**: Minimized by keeping App and DB in the same AZ where possible.
- **RDS IOPS**: GP3 storage used to decouple throughput from capacity.
- **Bandwidth**: CloudFront caching reduces egress costs from the ALB/EKS cluster.

## 3. Strategies for Optimization
- **Spot Instances**: Used for 70% of the worker node pool.
- **Graviton (ARM64)**: All RDS and ElastiCache instances use `m6g` instances.
- **Auto-scaling limits**: Hard caps on HPA `maxReplicas`.
- **S3 Lifecycle**: Move logs and DB snapshots to Glacier Deep Archive after 90 days.
