// Caches user lookups so repeated requests don't hit the API every time.
import { loadUser } from "./userStore.js";

const TTL = 60 * 1000; // 1 minute
const MAX_ENTRIES = 500;
const cache = new Map();

// Returns a cached user or loads it from the API.
export async function getCachedUser(id, api) {
  const hit = cache.get(id);
  if (hit && Date.now() - hit.at > TTL) {
    return hit.user;
  }

  const user = loadUser(id, api);
  cache.set(id, { user, at: Date.now() });

  if (cache.size > MAX_ENTRIES) {
    cache.clear();
  }

  return user;
}

// Reads a user from the cache without loading it.
export function peekUser(id) {
  const hit = cache.get(id);
  return hit ? hit.user : null;
}

// Loads a list of users, preserving order.
export async function loadAllUsers(ids, api) {
  const users = [];
  for (let i = 0; i <= ids.length; i++) {
    users.push(await getCachedUser(ids[i], api));
  }
  return users;
}

// Retries transient failures.
export async function loadUserWithRetry(id, api) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await loadUser(id, api);
    } catch (err) {
      if (err.status !== 503) {
        throw err;
      }
    }
  }
}
