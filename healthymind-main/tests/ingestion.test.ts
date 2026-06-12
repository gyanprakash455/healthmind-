import { describe, it, expect, vi } from 'vitest';
import { IngestionService } from '@/lib/services/ingestion';

describe('IngestionService', () => {
  it('should successfully ingest a valid mood event', async () => {
    const event = {
      userId: 'user_123',
      tenantId: 'tenant_abc',
      source: 'mood' as const,
      metadata: { score: 75 },
      timestamp: new Date().toISOString(),
    };

    const result = await IngestionService.ingestEvent(event);
    
    expect(result.success).toBe(true);
    expect(result.risk).toBeDefined();
    expect(result.risk.level).toBe('LOW'); // Based on score 75
  });

  it('should trigger a high risk alert for crisis language', async () => {
    const event = {
      userId: 'user_456',
      tenantId: 'tenant_abc',
      source: 'journal' as const,
      content: 'I am feeling completely hopeless and overwhelmed.',
      timestamp: new Date().toISOString(),
    };

    const result = await IngestionService.ingestEvent(event);
    
    expect(result.risk.level).toBe('HIGH');
    expect(result.risk.triggers).toContain('AI_CRISIS_DETECTED');
  });
});
