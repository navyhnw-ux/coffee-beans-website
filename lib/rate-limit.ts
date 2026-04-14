/**
 * Rate limiting for login attempts
 * Uses in-memory storage (suitable for single-instance deployments)
 * For multi-instance deployments, consider using Redis
 */

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

interface AttemptInfo {
  count: number;
  lockedUntil: number;
}

const attempts = new Map<string, AttemptInfo>();

/**
 * Check if an IP is allowed to attempt login
 */
export function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
  const info = attempts.get(ip);
  const now = Date.now();

  if (!info) {
    return { allowed: true };
  }

  if (info.lockedUntil > now) {
    const retryAfter = Math.ceil((info.lockedUntil - now) / 1000);
    return { allowed: false, retryAfter };
  }

  // Lockout has expired, reset
  if (info.lockedUntil > 0) {
    attempts.delete(ip);
    return { allowed: true };
  }

  if (info.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfter: 0 };
  }

  return { allowed: true };
}

/**
 * Record a failed login attempt
 */
export function recordFailedAttempt(ip: string): void {
  const info = attempts.get(ip) || { count: 0, lockedUntil: 0 };
  info.count += 1;

  if (info.count >= MAX_ATTEMPTS) {
    info.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
  }

  attempts.set(ip, info);
}

/**
 * Clear attempts after successful login
 */
export function clearAttempts(ip: string): void {
  attempts.delete(ip);
}

/**
 * Get current attempt count for an IP (useful for debugging)
 */
export function getAttemptCount(ip: string): number {
  const info = attempts.get(ip);
  return info?.count || 0;
}

/**
 * Clean up expired entries (call periodically)
 */
export function cleanupExpiredEntries(): void {
  const now = Date.now();
  const entries = Array.from(attempts.entries());
  for (const [ip, info] of entries) {
    if (info.lockedUntil > 0 && info.lockedUntil <= now) {
      attempts.delete(ip);
    }
  }
}
