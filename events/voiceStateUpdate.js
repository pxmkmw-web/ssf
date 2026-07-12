const { ChannelType, PermissionFlagsBits } = require('discord.js');
const { getUser, getGuild } = require('../utils/db');
const { addVoiceXp, announceLevelUp } = require('../utils/leveling');
const TempVoiceChannel = require('../database/models/TempVoiceChannel');
const { buildTempVcWelcomeEmbed } = require('../utils/tempVcWelcome');

// In-memory: userId -> join timestamp (for voice XP tracking)
const voiceSessions = new Map();

module.exports = {
  name: 'voiceStateUpdate',
  async execute(oldState, newState) {
    const userId = newState.id || oldState.id;
    const guild = newState.guild || oldState.guild;
    const key = `${guild.id}:${userId}`;

    const wasInChannel = !!oldState.channelId;
    const isInChannel = !!newState.channelId;

    // ----- Voice XP tracking -----
    if (!wasInChannel && isInChannel) {
      voiceSessions.set(key, Date.now());
    } else if (wasInChannel && !isInChannel) {
      const start = voiceSessions.get(key);
      voiceSessions.delete(key);
      if (start) {
        const seconds = Math.floor((Date.now() - start) / 1000);
        if (seconds >= 30) {
          const userDoc = await getUser(userId, guild.id);
          const leveledUp = await addVoiceXp(userDoc, seconds);
          await userDoc.save();
          if (leveledUp) {
            const member = await guild.members.fetch(userId).catch(() => null);
            if (member) await announceLevelUp(member, userDoc.voiceLevel);
          }
        }
      }
    }

    // ----- TempVC: create on joining the hub -----
    const guildDoc = await getGuild(guild.id);
    if (guildDoc.tempVoice.hubChannelId && newState.channelId === guildDoc.tempVoice.hubChannelId) {
      await createTempChannel(guild, newState.member, guildDoc);
    }

    // ----- TempVC: delete when empty -----
    if (wasInChannel && oldState.channelId !== newState.channelId) {
      const oldChannel = oldState.channel;
      if (oldChannel && oldChannel.members.size === 0) {
        const temp = await TempVoiceChannel.findOne({ channelId: oldChannel.id });
        if (temp) {
          await oldChannel.delete().catch(() => {});
          await TempVoiceChannel.deleteOne({ channelId: oldChannel.id });
        }
      }
    }
  },
};

async function createTempChannel(guild, member, guildDoc) {
  const channelName = guildDoc.tempVoice.nameTemplate.replace('{username}', member.user.username);

  const channel = await guild.channels.create({
    name: channelName,
    type: ChannelType.GuildVoice,
    parent: guildDoc.tempVoice.categoryId || undefined,
    permissionOverwrites: [
      { id: member.id, allow: [PermissionFlagsBits.ManageChannels, PermissionFlagsBits.MoveMembers] },
    ],
  });

  await TempVoiceChannel.create({ guildId: guild.id, channelId: channel.id, ownerId: member.id });
  await member.voice.setChannel(channel).catch(() => {});

  channel.send({ content: `${member}`, embeds: [buildTempVcWelcomeEmbed(member, channelName)] }).catch(() => {});
}
