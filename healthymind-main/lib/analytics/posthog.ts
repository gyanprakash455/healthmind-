export function trackEvent(event: string, properties?: Record<string, unknown>) {
  return { event, properties };
}
