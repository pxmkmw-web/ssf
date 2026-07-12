const { PermissionFlagsBits } = require('discord.js');
const { insufficientPermissions } = require('./embeds');

/**
 * Checks if the message author has the given permission in the guild.
 * If not, replies with the standard Insufficient Permissions embed and returns false.
 */
async function requirePermission(message, permissionFlag, permissionLabel) {
  if (!message.member.permissions.has(permissionFlag)) {
    await message.reply({ embeds: [insufficientPermissions(permissionLabel)] });
    return false;
  }
  return true;
}

module.exports = { requirePermission, PermissionFlagsBits };
