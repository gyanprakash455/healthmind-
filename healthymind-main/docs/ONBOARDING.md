# Engineer Onboarding Guide (30-Min Quickstart)

Welcome to MindCampus. This guide helps you understand how to build and operate this battle-tested system.

## 1. Core Philosophy: The Golden Path
To maintain distributed correctness and safety, we follow the **Golden Path** for all features:
1. **Repository Layer**: Always use repositories for DB access. They enforce tenant isolation automatically.
2. **Event-Driven**: Never perform long-running work (AI, Notifications) in an API route. Publish an event.
3. **Transactional Outbox**: For critical side effects, use `OutboxService.enqueue` within a DB transaction.

## 2. Architecture Map (Simplified)
```mermaid
graph LR
    API[API Routes] --> Repo[Repositories]
    Repo --> DB[(Supabase DB)]
    Repo --> Outbox[Outbox Table]
    Outbox -- Async Relay --> Bus[Event Bus]
    Bus --> AI[AI Service]
    Bus --> Notify[Notification Service]
    Bus --> DLQ[Dead Letter Vault]
```

## 3. How to add a New Feature
1. **Define the Domain**: Add your entity to `lib/domain`.
2. **Create Repository**: Implement a repository in `lib/repositories` (remember to call `TenantContext.assert()`).
3. **Handle Events**: If async work is needed, add an event handler in `lib/core/events/handlers`.
4. **Boot**: Register your handler in `lib/core/boot.ts`.

## 4. Emergency Operations
- **System Toggles**: Use `CriticalToggles` to disable WAL or Auto-Remediation if they misbehave.
- **DLQ Recovery**: Permanently failed events are in `event_dlq` table. Review the `reason` before replaying.

## 5. Local Setup
```bash
npm install
npm run dev
```
Check `http://localhost:3000/api/health` to verify all systems (Redis, DB, AI) are connected.
