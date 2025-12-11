type EventProperties = Record<string, any>;

/**
 * Tracks a user action or event.
 * In a production environment, this would send data to an analytics provider (e.g., Mixpanel, GA4).
 */
export const trackEvent = (eventName: string, properties?: EventProperties) => {
  const timestamp = new Date().toISOString();
  console.log(`[Analytics] ${timestamp} - ${eventName}`, properties ? properties : '');
  
  // Example of how one might implement a backend call:
  /*
  fetch('/api/analytics/event', {
    method: 'POST',
    body: JSON.stringify({ eventName, properties, timestamp }),
    headers: { 'Content-Type': 'application/json' }
  });
  */
};