const { getGuild } = require('../utils/db');
const { buildMessageFromConfig } = require('../utils/buildEmbedFromConfig');

module.exports = {
  name: 'guildMemberUpdate',
  async execute(oldMember, newMember) {
    const startedBoosting = !oldMember.premiumSince && newMember.premiumSince;
    if (!startedBoosting) return;

    const guildDoc = await getGuild(newMember.guild.id);
    if (!guildDoc.boostChannelId) return;
    const channel = newMember.guild.channels.cache.get(guildDoc.boostChannelId);
    if (!channel) return;

    const payload = buildMessageFromConfig(guildDoc.boostEmbed, { member: newMember, user: newMember.user, guild: newMember.guild });
    channel.send(payload).catch(() => {});
  },
};
