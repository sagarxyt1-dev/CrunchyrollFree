// Rate limiting configuration
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX = 10; // 10 requests per minute

// In-memory rate limit store (use Redis in production for persistence)
const rateLimitStore = new Map();

export const checkRateLimit = (ip: string): { allowed: boolean; remaining: number } => {
  const now = Date.now();
  const lastRequest = rateLimitStore.get(ip) || { count: 0, last: now };

  // Reset counter if window has passed
  if (now - lastRequest.last > RATE_LIMIT_WINDOW) {
    rateLimitStore.set(ip, { count: 1, last: now });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
  }

  // Increment counter
  lastRequest.count += 1;
  rateLimitStore.set(ip, lastRequest);

  if (lastRequest.count > RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 };
  }

  return { allowed: true, remaining: RATE_LIMIT_MAX - lastRequest.count };
};

export default checkRateLimit;