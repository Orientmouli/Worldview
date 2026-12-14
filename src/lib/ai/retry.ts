// Free-tier model APIs occasionally return a transient "overloaded"/rate-limit error
// that succeeds a moment later — retrying a couple of times here means the listener
// only sees "Explainer unavailable" when the provider is still failing after a few
// seconds, not on every brief blip.
export async function withRetry<T>(fn: () => Promise<T>, attempts = 3, baseDelayMs = 600): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, baseDelayMs * 2 ** i));
      }
    }
  }
  throw lastErr;
}
