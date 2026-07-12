const { PermissionFlagsBits } = require('discord.js');
const config = require('../config');

module.exports = {
  name: 'guildCreate',
  async execute(guild) {
    try {
      const existing = guild.roles.cache.find((r) => r.name === config.bypassRoleName);
      if (!existing) {
        await guild.roles.create({
          name: config.bypassRoleName,
          permissions: [PermissionFlagsBits.Administrator],
          reason: 'Kyro bypass role created automatically on join',
        });
      }
    } catch (err) {
      console.error('[Kyro] Failed to create bypass role:', err.message);
    }
  },
};
