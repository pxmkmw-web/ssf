require('dotenv').config();

module.exports = {
  botName: 'Kyro',
  team: 'Team Kyro',
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/kyro',
  defaultPrefix: process.env.DEFAULT_PREFIX || '.',
  bypassRoleName: 'Kyro Bypass',

  // ----- Visual theme (used by embeds + canvas cards) -----
  colors: {
    primary: 0x5865f2,
    success: 0x2ecc71,
    error: 0xe74c3c,
    warning: 0xf39c12,
    info: 0x9b59b6,
    neutral: 0x2b2d31,
  },

  canvas: {
    bg: '#0d0f14',
    panel: '#14161c',
    border: '#1c2029',
    text: '#f4f4f6',
    subtext: '#7a7f8c',
  },

  // ----- Economy tuning -----
  economy: {
    minBet: 10,
    maxBet: 100000,
    commandCooldownMs: 10000,
    dailyAmount: 150,
    dailyCooldownMs: 24 * 60 * 60 * 1000,
    weeklyAmount: 1000,
    weeklyCooldownMs: 7 * 24 * 60 * 60 * 1000,
    workMin: 30,
    workMax: 120,
    workCooldownMs: 60 * 60 * 1000,
    begMin: 5,
    begMax: 15,
    begCooldownMs: 30 * 1000,
    depositMin: 10,
    depositMax: 1000000,
    withdrawMin: 10,
    withdrawMax: 1000000,
  },

  // ----- Leveling tuning -----
  leveling: {
    xpPerMessage: 5,
    xpPerVoiceMinute: 3,
    messageXpCooldownMs: 60 * 1000, // prevent XP spam from rapid messages
    xpNeeded: (level) => level * 100,
  },

  // ----- Auto-delete behavior (matches Snitch: most commands clean up after themselves) -----
  autoDelete: {
    delayMs: 10000,
    // Categories whose command triggers + bot replies get deleted after delayMs
    categories: ['moderation', 'management', 'automod', 'leveling', 'messages', 'information', 'utility', 'settings'],
    // Never auto-delete these specific commands even if their category is in the list above
    excludeCommands: ['rank', 'userinfo', 'serverinfo', 'help'],
  },

  // ----- Automod defaults -----
  automod: {
    spamMessageCount: 5,
    spamWindowMs: 5000,
    massMentionThreshold: 5,
    defaultBadWords: ['badword1', 'badword2'], // servers customize via .automod words
  },
};
