const { EmbedBuilder } = require('discord.js');
const config = require('../config');

// In-memory spam tracker: `${guildId}:${userId}` -> [timestamps]
const messageLog = new Map();
const INVITE_REGEX = /(discord\.gg|discord(app)?\.com\/invite)\/\S+/i;

function isSpamming(key) {
  const now = Date.now();
  const arr = (messageLog.get(key) || []).filter((t) => now - t < config.automod.spamWindowMs);
  arr.push(now);
  messageLog.set(key, arr);
  return arr.length > config.automod.spamMessageCount;
}

/** Returns a violation reason string, or null if the message is clean */
function checkMessage(message, guildDoc) {
  const content = message.content.toLowerCase();

  const badWords = guildDoc.automod.badWords || [];
  for (const word of badWords) {
    if (word && content.includes(word.toLowerCase())) return `Blocked word: \`${word}\``;
  }

  if (INVITE_REGEX.test(message.content)) return 'Posted a Discord invite link';

  if (message.mentions.users.size >= config.automod.massMentionThreshold) return 'Mass mentioned users';

  const key = `${message.guild.id}:${message.author.id}`;
  if (isSpamming(key)) return 'Sending messages too quickly (spam)';

  return null;
}

async function logViolation(message, guildDoc, reason) {
  if (!guildDoc.automod.logChannelId) return;
  const channel = message.guild.channels.cache.get(guildDoc.automod.logChannelId);
  if (!channel) return;
  const embed = new EmbedBuilder()
    .setColor(config.colors.error)
    .setTitle('🚫 Auto Mod Violation')
    .setDescription(`**User:** ${message.author} (${message.author.id})\n**Channel:** ${message.channel}\n**Reason:** ${reason}`)
    .setTimestamp();
  channel.send({ embeds: [embed] }).catch(() => {});
}

module.exports = { checkMessage, logViolation };
