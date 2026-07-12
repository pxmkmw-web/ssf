const { EmbedBuilder } = require('discord.js');
const { getUser, getGuild } = require('../utils/db');
const { addTextXp, announceLevelUp } = require('../utils/leveling');
const { checkMessage, logViolation } = require('../utils/automod');
const { runWithAutoDelete } = require('../utils/autoDelete');
const { errorEmbed, cooldownEmbed } = require('../utils/embeds');
const { checkCooldown } = require('../utils/cooldown');
const AutoResponder = require('../database/models/AutoResponder');
const { buildMessageFromConfig } = require('../utils/buildEmbedFromConfig');
const { isCategoryDisabled } = require('../utils/categoryToggle');
const config = require('../config');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;

    const guildDoc = await getGuild(message.guild.id);
    const userDoc = await getUser(message.author.id, message.guild.id);

    // ----- AFK: remove own AFK status on any message -----
    if (userDoc.isAfk) {
      userDoc.isAfk = false;
      userDoc.afkReason = undefined;
      await userDoc.save();
      message.reply({ content: `👋 Welcome back, ${message.author}! I've removed your AFK status.` }).catch(() => {});
    }

    // ----- AFK: notify if mentioning an AFK user -----
    for (const mentioned of message.mentions.users.values()) {
      if (mentioned.bot) continue;
      const mentionedDoc = await getUser(mentioned.id, message.guild.id);
      if (mentionedDoc.isAfk) {
        message.reply({ content: `💤 **${mentioned.username}** is AFK: ${mentionedDoc.afkReason || 'AFK'}` }).catch(() => {});
        if (mentionedDoc.afkDmOnMention) {
          mentioned.send(`You were mentioned by ${message.author.tag} in **${message.guild.name}**: ${message.url}`).catch(() => {});
        }
      }
    }

    const ignored = guildDoc.ignoredChannels.includes(message.channel.id);

    // ----- Media channel protection -----
    if (guildDoc.mediaChannels.includes(message.channel.id) && !message.member.permissions.has('ManageMessages')) {
      const violation = checkMediaViolation(message);
      if (violation) {
        await message.delete().catch(() => {});
        const embed = new EmbedBuilder()
          .setColor(config.colors.info)
          .setTitle('⚠️ Media Channel Protection')
          .setDescription(`🚫 ${message.author}, this channel is restricted to media only. Please only send allowed types!\n\n**Allowed:** Images, Videos\n**Blocked:** ${violation}`);
        message.channel.send({ embeds: [embed] }).then((m) => setTimeout(() => m.delete().catch(() => {}), 8000));
        return;
      }
    }

    // ----- Automod -----
    if (guildDoc.automod.enabled && !ignored) {
      const reason = checkMessage(message, guildDoc);
      if (reason) {
        await message.delete().catch(() => {});
        await logViolation(message, guildDoc, reason);
        await applyAutomodAction(message, guildDoc, reason);
        return;
      }
    }

    // ----- Leveling: text XP (only outside ignored channels, with cooldown) -----
    if (!ignored) {
      const now = Date.now();
      const lastXp = userDoc.lastMessageXpAt ? userDoc.lastMessageXpAt.getTime() : 0;
      if (now - lastXp >= config.leveling.messageXpCooldownMs) {
        userDoc.lastMessageXpAt = new Date();
        userDoc.messagesTotal += 1;
        const leveledUp = await addTextXp(userDoc, config.leveling.xpPerMessage);
        await userDoc.save();
        if (leveledUp) await announceLevelUp(message.member, userDoc.textLevel);
      } else {
        userDoc.messagesTotal += 1;
        await userDoc.save();
      }
    }

    // ----- Auto-responder (never auto-deletes the trigger; bot reply respects its own autoDelete setting) -----
    if (!ignored) {
      const lowerContent = message.content.toLowerCase();
      const responders = await AutoResponder.find({ guildId: message.guild.id });
      for (const responder of responders) {
        if (lowerContent.includes(responder.trigger)) {
          const payload = buildMessageFromConfig(responder, { member: message.member, user: message.author, guild: message.guild });
          message.reply(payload).then((sent) => {
            if (responder.autoDelete) {
              setTimeout(() => sent.delete().catch(() => {}), responder.deleteAfterSeconds * 1000);
            }
          }).catch(() => {});
          break;
        }
      }
    }

    // ----- Command parsing -----
    const prefix = guildDoc.prefix || config.defaultPrefix;
    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/\s+/);
    const commandName = args.shift().toLowerCase();
    const command = client.commands.get(commandName) || client.commands.get(client.aliases.get(commandName));
    if (!command) return;

    if (guildDoc.disabledCommands.includes(commandName)) return;
    if (!command.neverDisable && isCategoryDisabled(guildDoc, command.category, message.channel.id)) return;
    if (ignored) return;

    // ----- Economy: flat 10s anti-spam cooldown on top of any command-specific cooldown -----
    if (command.category === 'economy' && !command.neverDisable) {
      const secondsLeft = checkCooldown(`economy:${message.author.id}:${command.name}`, config.economy.commandCooldownMs);
      if (secondsLeft) {
        return message.reply({ embeds: [cooldownEmbed(secondsLeft, `\`.${command.name}\``)] });
      }
    }

    try {
      await runWithAutoDelete(message, command, args, client, { guildDoc, userDoc });
    } catch (err) {
      console.error(`[Kyro] Error running command ${commandName}:`, err);
      message.reply({ embeds: [errorEmbed({ title: 'Command Error', description: 'Something went wrong running that command.' })] }).catch(() => {});
    }
  },
};

function checkMediaViolation(message) {
  const hasImageOrVideo = message.attachments.some((a) => a.contentType?.startsWith('image/') || a.contentType?.startsWith('video/'));
  if (hasImageOrVideo) return null;

  const hasNonMediaAttachment = message.attachments.size > 0;
  if (hasNonMediaAttachment) return 'Files';

  if (message.content && message.content.trim().length > 0) return 'Text';

  return null;
}

async function applyAutomodAction(message, guildDoc, reason) {
  const action = guildDoc.automod.action;
  try {
    if (action === 'warn') {
      const userDoc = await getUser(message.author.id, message.guild.id);
      userDoc.warns.push({ moderatorId: message.client.user.id, reason: `[Automod] ${reason}` });
      await userDoc.save();
    } else if (action === 'mute') {
      await message.member.timeout(10 * 60 * 1000, `Automod: ${reason}`).catch(() => {});
    } else if (action === 'ban') {
      await message.member.ban({ reason: `Automod: ${reason}` }).catch(() => {});
    }
  } catch {
    // ignore action failures (missing perms etc.)
  }
}
