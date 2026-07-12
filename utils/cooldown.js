const cooldowns = new Map();

/** Returns seconds left on cooldown, or 0 if not on cooldown (and starts a new one). */
function checkCooldown(key, durationMs) {
  const now = Date.now();
  const expires = cooldowns.get(key);
  if (expires && expires > now) {
    return Math.ceil((expires - now) / 1000);
  }
  cooldowns.set(key, now + durationMs);
  return 0;
}

module.exports = { checkCooldown };
