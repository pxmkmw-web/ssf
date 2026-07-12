const { EmbedBuilder } = require('discord.js');
const config = require('../config');

function buildTempVcWelcomeEmbed(member, channelName) {
  return new EmbedBuilder()
    .setColor(config.colors.primary)
    .setTitle(`🔊 Welcome to ${channelName}`)
    .setDescription(
      `${member}, this is your personal voice channel. You have full control over it using the commands below — ` +
      'just type them in this channel\'s chat. The channel will be automatically deleted once everyone leaves.'
    )
    .addFields(
      { name: '.vcname <name>', value: 'Rename your channel', inline: true },
      { name: '.vclimit <0-99>', value: 'Set a user limit (0 = unlimited)', inline: true },
      { name: '.vclock', value: 'Prevent new members from joining', inline: true },
      { name: '.vcunlock', value: 'Allow anyone to join again', inline: true },
      { name: '.vckick @user', value: 'Remove someone from your channel', inline: true },
      { name: '.vcclaim', value: 'Claim ownership if the owner leaves', inline: true },
    )
    .setFooter({ text: `${config.botName} · TempVC` })
    .setTimestamp();
}

module.exports = { buildTempVcWelcomeEmbed };
