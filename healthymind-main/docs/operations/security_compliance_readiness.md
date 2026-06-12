# Security Operations & Compliance Readiness

## 1. Security Operations (SecOps) (Phase 7)
**Continuous Scanning**:
- **Images**: Trivy/AWS Inspector scans for vulnerabilities in every Docker build. High/Critical vulnerabilities block the pipeline.
- **Secrets**: `gitleaks` integrated into GitHub Actions to prevent credential leakage.
- **Dependencies**: Snyk monitoring for Node.js package vulnerabilities.

**Incident Response (SecOps Workflow)**:
1. **Detection**: AWS GuardDuty detects suspicious API activity (e.g., IAM enumeration).
2. **Alerting**: PagerDuty "Security Alert" level (P0).
3. **Isolation**: Automated Revocation of compromised IAM session or pod isolation via NetworkPolicy.
4. **Analysis**: Investigation of CloudTrail and CloudWatch Logs.

**Periodic Testing**:
- **Pentesting**: Semi-annual external penetration test of top 10 OWASP vulnerabilities.
- **Static Analysis (SAST)**: SonarQube integrated into CI/CD.

## 2. Compliance Readiness (SOC 2 / ISO 27001) (Phase 9)
**Required Audit Trails**:
- **Audit Logs**: Every write operation in the DB and every access to AWS Secrets Manager is logged with `ActorID`, `Timestamp`, and `Operation`.
- **Change Management**: All infra changes must be via PR, approved by 2 engineers, and pass all automated checks.
- **Access Control**: Bi-weekly review of IAM roles and "Offboarding" checklist for engineers.

**Compliance Checklist**:
- [ ] **Encryption**: All data encrypted at rest (AES-256) and in transit (TLS 1.2+).
- [ ] **Logging**: 1-year retention of security logs.
- [ ] **Backups**: Verified restore test performed monthly.
- [ ] **Risk Assessment**: Documented annual review of system threats.
- [ ] **SOPs**: Documented Standard Operating Procedures for deployments and incidents.
