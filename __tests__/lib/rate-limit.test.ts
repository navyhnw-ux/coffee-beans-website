import { checkRateLimit, recordFailedAttempt, clearAttempts, getAttemptCount } from '@/lib/rate-limit';

describe('Rate Limit', () => {
  beforeEach(() => {
    // Clear all attempts before each test
    const testIps = ['192.168.1.1', '192.168.1.2', '192.168.1.3'];
    testIps.forEach(ip => clearAttempts(ip));
  });

  describe('checkRateLimit', () => {
    it('should allow first attempt', () => {
      const result = checkRateLimit('192.168.1.1');
      expect(result.allowed).toBe(true);
      expect(result.retryAfter).toBeUndefined();
    });

    it('should allow attempts under limit', () => {
      const ip = '192.168.1.2';
      for (let i = 0; i < 4; i++) {
        recordFailedAttempt(ip);
      }
      const result = checkRateLimit(ip);
      expect(result.allowed).toBe(true);
    });

    it('should block after max attempts', () => {
      const ip = '192.168.1.3';
      for (let i = 0; i < 5; i++) {
        recordFailedAttempt(ip);
      }
      const result = checkRateLimit(ip);
      expect(result.allowed).toBe(false);
      expect(result.retryAfter).toBeGreaterThan(0);
    });
  });

  describe('recordFailedAttempt', () => {
    it('should increment attempt count', () => {
      const ip = '192.168.1.1';
      expect(getAttemptCount(ip)).toBe(0);
      recordFailedAttempt(ip);
      expect(getAttemptCount(ip)).toBe(1);
      recordFailedAttempt(ip);
      expect(getAttemptCount(ip)).toBe(2);
    });
  });

  describe('clearAttempts', () => {
    it('should clear all attempts for an IP', () => {
      const ip = '192.168.1.1';
      recordFailedAttempt(ip);
      recordFailedAttempt(ip);
      expect(getAttemptCount(ip)).toBe(2);
      clearAttempts(ip);
      expect(getAttemptCount(ip)).toBe(0);
    });
  });
});
