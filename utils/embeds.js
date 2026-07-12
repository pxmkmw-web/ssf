const { EmbedBuilder } = require('discord.js');
const config = require('../config');

function baseEmbed(color) {
  return new EmbedBuilder().setColor(color).setTimestamp();
}

/** Green bar: successful action (daily claimed, deposit, withdraw, ticket closed, etc.) */
function successEmbed({ title, description, thumbnail, footer }) {
  const e = baseEmbed(config.colors.success).setTitle(title).setDescription(description);
  if (thumbnail) e.setThumbnail(thumbnail);
  if (footer) e.setFooter({ text: footer });
  return e;
}

/** Orange bar: rewards / notable results (weekly claimed, deposit) */
function rewardEmbed({ title, description, thumbnail, footer }) {
  const e = baseEmbed(config.colors.warning).setTitle(title).setDescription(description);
  if (thumbnail) e.setThumbnail(thumbnail);
  if (footer) e.setFooter({ text: footer });
  return e;
}

/** Red bar: errors, cooldowns, permission issues */
function errorEmbed({ title, description, footer }) {
  const e = baseEmbed(config.colors.error).setTitle(`❌ ${title}`).setDescription(description);
  if (footer) e.setFooter({ text: footer });
  return e;
}

/** Purple bar: neutral info / cooldown notices */
function infoEmbed({ title, description, footer }) {
  const e = baseEmbed(config.colors.info).setTitle(title).setDescription(description);
  if (footer) e.setFooter({ text: footer });
  return e;
}

function insufficientPermissions(missingPerm) {
  return infoEmbed({
    title: '🛑 Insufficient Permissions',
    description: `You are missing the following permissions: \`${missingPerm}\``,
  });
}

function cooldownEmbed(secondsLeft, commandName = 'this command') {
  return infoEmbed({
    title: '⏳ Cooldown Active',
    description: `Please wait **${secondsLeft}** more second(s) before using ${commandName}.`,
  });
}

module.exports = {
  successEmbed,
  rewardEmbed,
  errorEmbed,
  infoEmbed,
  insufficientPermissions,
  cooldownEmbed,
};
