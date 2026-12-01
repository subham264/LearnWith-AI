import { incrWithWindow } from "../services/redis.service.js";

export const createRateLimiter = ({
  name = "api",
  windowSec = Number(process.env.RATE_LIMIT_WINDOW_SEC) || 60,
  maxRequests = 30,
} = {}) => {
  return async (req, res, next) => {
    try {
      const identity = req.userId
        ? `user:${req.userId}`
        : `ip:${req.ip || req.headers["x-forwarded-for"] || "unknown"}`;

      const key = `learnwithai:rl:${name}:${identity}`;
      const { count, ttlRemaining } = await incrWithWindow(key, windowSec);
      const remaining = Math.max(0, maxRequests - count);

      res.setHeader("X-RateLimit-Limit", String(maxRequests));
      res.setHeader("X-RateLimit-Remaining", String(remaining));
      res.setHeader("X-RateLimit-Reset", String(ttlRemaining));

      if (count > maxRequests) {
        res.setHeader("Retry-After", String(ttlRemaining));
        return res.status(429).json({
          message: `Rate limit exceeded. Please wait ${ttlRemaining}s before trying again.`,
          retryAfterSec: ttlRemaining,
          limit: maxRequests,
        });
      }

      next();
    } catch (error) {
      console.error("Rate limiter error:", error);
      // Fail open so transient cache issues never block users
      next();
    }
  };
};

export const generateNotesLimiter = createRateLimiter({
  name: "generate-notes",
  windowSec: Number(process.env.RATE_LIMIT_WINDOW_SEC) || 60,
  maxRequests: Number(process.env.RATE_LIMIT_GENERATE_MAX) || 10,
});

export const tutorLimiter = createRateLimiter({
  name: "ask-tutor",
  windowSec: Number(process.env.RATE_LIMIT_WINDOW_SEC) || 60,
  maxRequests: Number(process.env.RATE_LIMIT_TUTOR_MAX) || 25,
});
