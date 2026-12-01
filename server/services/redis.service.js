import { createClient } from "redis";
import crypto from "crypto";

export const CACHE_POLICIES = {
  TUTOR_TTL_SEC: Number(process.env.CACHE_TTL_TUTOR) || 3600,
  NOTES_TTL_SEC: Number(process.env.CACHE_TTL_NOTES) || 7200,
  SESSION_TTL_SEC: Number(process.env.CACHE_TTL_SESSION) || 86400,
};

const memoryStore = new Map();
const memoryCounters = new Map();

let redisClient = null;
let redisReady = false;

const initRedis = async () => {
  if (!process.env.REDIS_URL || redisClient) return;

  try {
    redisClient = createClient({ url: process.env.REDIS_URL });
    redisClient.on("error", (err) => {
      if (redisReady) {
        console.warn("Redis connection lost, using in-memory fallback:", err.message);
      }
      redisReady = false;
    });
    redisClient.on("ready", () => {
      redisReady = true;
      console.log("Redis connected");
    });
    await redisClient.connect();
  } catch (err) {
    console.warn("Redis unavailable, using in-memory fallback:", err.message);
    redisReady = false;
  }
};

initRedis();

const pruneMemoryKey = (store, key) => {
  const entry = store.get(key);
  if (!entry) return null;
  if (entry.expiresAt && Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry;
};

export const buildCacheKey = (prefix, payload) => {
  const hash = crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex")
    .slice(0, 24);
  return `learnwithai:${prefix}:${hash}`;
};

export const cacheGet = async (key) => {
  if (redisReady && redisClient) {
    try {
      const raw = await redisClient.get(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      // fall through to memory
    }
  }
  const entry = pruneMemoryKey(memoryStore, key);
  return entry ? entry.value : null;
};

export const cacheSet = async (key, value, ttlSeconds = CACHE_POLICIES.TUTOR_TTL_SEC) => {
  if (redisReady && redisClient) {
    try {
      await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
      return;
    } catch {
      // fall through to memory
    }
  }
  memoryStore.set(key, {
    value,
    expiresAt: ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null,
  });
};

export const cacheDel = async (key) => {
  if (redisReady && redisClient) {
    try {
      await redisClient.del(key);
    } catch {
      // ignore
    }
  }
  memoryStore.delete(key);
};

export const incrWithWindow = async (key, windowSeconds) => {
  if (redisReady && redisClient) {
    try {
      const count = await redisClient.incr(key);
      if (count === 1) {
        await redisClient.expire(key, windowSeconds);
      }
      const ttl = await redisClient.ttl(key);
      return { count, ttlRemaining: ttl > 0 ? ttl : windowSeconds };
    } catch {
      // fall through to memory
    }
  }

  const existing = pruneMemoryKey(memoryCounters, key);
  if (!existing) {
    const expiresAt = Date.now() + windowSeconds * 1000;
    memoryCounters.set(key, { count: 1, expiresAt });
    return { count: 1, ttlRemaining: windowSeconds };
  }

  existing.count += 1;
  const ttlRemaining = Math.max(1, Math.ceil((existing.expiresAt - Date.now()) / 1000));
  return { count: existing.count, ttlRemaining };
};

export const setSessionData = async (sessionId, data, ttlSeconds = CACHE_POLICIES.SESSION_TTL_SEC) =>
  cacheSet(`learnwithai:session:${sessionId}`, data, ttlSeconds);

export const getSessionData = async (sessionId) =>
  cacheGet(`learnwithai:session:${sessionId}`);

export const getRedisStatus = () => ({
  mode: redisReady ? "redis" : "memory-fallback",
  connected: redisReady,
});
