const config = require('../config');
const { EmbedBuilder } = require('discord.js');
const { getGuild } = require('./db');
const { applyPlaceholders } = require('./placeholders');

function xpNeededFor(level) {
  return config.leveling.xpNeeded(Math.max(1, level));
}

/** Adds text XP to a user doc, returns true if leveled up */
async function addTextXp(userDoc, amount) {
  userDoc.textXp += amount;
  const needed = xpNeededFor(userDoc.textLevel + 1);
  let leveledUp = false;
  while (userDoc.textXp >= needed) {
    userDoc.textXp -= needed;
    userDoc.textLevel += 1;
    leveledUp = true;
  }
  return leveledUp;
}

async function addVoiceXp(userDoc, seconds) {
  const xp = Math.floor((seconds / 60) * config.leveling.xpPerVoiceMinute);
  if (xp <= 0) return false;
  userDoc.voiceXpSeconds += seconds;
  let needed = xpNeededFor(userDoc.voiceLevel + 1);
  let remainingXp = xp;
  // simple accumulation model: reuse text-style xp pool stored implicitly via seconds->xp on the fly
  let currentXp = userDoc.get('voiceXpPool') || 0;
  currentXp += remainingXp;
  let leveledUp = false;
  while (currentXp >= needed) {
    currentXp -= needed;
    userDoc.voiceLevel += 1;
    needed = xpNeededFor(userDoc.voiceLevel + 1);
    leveledUp = true;
  }
  userDoc.set('voiceXpPool', currentXp);
  return leveledUp;
}

async function announceLevelUp(member, level) {
  const guildDoc = await getGuild(member.guild.id);
  if (!guildDoc.levelChannelId) return;
  const channel = member.guild.channels.cache.get(guildDoc.levelChannelId);
  if (!channel) return;

  const text = applyPlaceholders(guildDoc.levelUpMessage, {
    member,
    user: member.user,
    guild: member.guild,
    level,
  });
  channel.send({ content: text }).catch(() => {});

  // level role rewards
  const rewardRoleId = guildDoc.levelRewards?.get?.(String(level));
  if (rewardRoleId) {
    const role = member.guild.roles.cache.get(rewardRoleId);
    if (role) member.roles.add(role).catch(() => {});
  }
}

module.exports = { xpNeededFor, addTextXp, addVoiceXp, announceLevelUp };
