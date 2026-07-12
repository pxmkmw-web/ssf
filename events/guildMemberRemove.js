const { getGuild } = require('../utils/db');
const { buildMessageFromConfig } = require('../utils/buildEmbedFromConfig');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member) {
    const guildDoc = await getGuild(member.guild.id);
    if (!guildDoc.leaveChannelId) return;
    const channel = member.guild.channels.cache.get(guildDoc.leaveChannelId);
    if (!channel) return;

    const payload = buildMessageFromConfig(guildDoc.leaveEmbed, { member, user: member.user, guild: member.guild });
    channel.send(payload).catch(() => {});
  },
};
