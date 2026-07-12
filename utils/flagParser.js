/** Splits args into { flags: {key: value}, rest: [remaining words] } based on key:value tokens */
function parseFlags(args) {
  const flags = {};
  const rest = [];
  for (const arg of args) {
    const match = /^(\w+):(.+)$/.exec(arg);
    if (match) flags[match[1].toLowerCase()] = match[2];
    else rest.push(arg);
  }
  return { flags, rest };
}

/** Parses "15s" / "30s" / "2m" into seconds. Returns null if invalid. */
function parseTimeToken(token) {
  const match = /^(\d+)(s|m|h)$/.exec((token || '').toLowerCase());
  if (!match) return null;
  const num = parseInt(match[1], 10);
  const mult = { s: 1, m: 60, h: 3600 }[match[2]];
  return num * mult;
}

module.exports = { parseFlags, parseTimeToken };
