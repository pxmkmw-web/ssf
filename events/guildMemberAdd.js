const { getGuild } = require('../utils/db');
const { buildMessageFromConfig } = require('../utils/buildEmbedFromConfig');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    const guildDoc = await getGuild(member.guild.id);

    if (guildDoc.autoroleId) {
      const role = member.guild.roles.cache.get(guildDoc.autoroleId);
      if (role) await member.roles.add(role).catch(() => {});
    }

    if (guildDoc.welcomeChannelId) {
      const channel = member.guild.channels.cache.get(guildDoc.welcomeChannelId);
      if (channel) {
        const payload = buildMessageFromConfig(guildDoc.welcomeEmbed, { member, user: member.user, guild: member.guild });
        channel.send(payload).catch(() => {});
      }
    }
  },
};
