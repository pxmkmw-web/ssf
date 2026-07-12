const { Schema, model } = require('mongoose');

const GuildSchema = new Schema({
  guildId: { type: String, required: true, unique: true },
  prefix: { type: String, default: '.' },

  // Autorole
  autoroleId: { type: String },

  // Leveling
  levelChannelId: { type: String },
  levelRewards: { type: Map, of: String, default: {} }, // level -> roleId

  // Messages / placeholders (structured embed configs, set via the modal builder wizard)
  welcomeChannelId: { type: String },
  welcomeEmbed: {
    content: { type: String, default: 'Welcome {user.mention} to **{server}**!' },
    title: { type: String, default: '' },
    description: { type: String, default: 'We now have {server.memberCount} members.' },
    thumbnail: { type: String, default: '{user.avatar}' },
    image: { type: String, default: '' },
    footer: { type: String, default: '' },
  },
  leaveChannelId: { type: String },
  leaveEmbed: {
    content: { type: String, default: '' },
    title: { type: String, default: '' },
    description: { type: String, default: '**{username}** has left **{server}**. We now have {server.memberCount} members.' },
    thumbnail: { type: String, default: '{user.avatar}' },
    image: { type: String, default: '' },
    footer: { type: String, default: '' },
  },
  boostChannelId: { type: String },
  boostEmbed: {
    content: { type: String, default: '' },
    title: { type: String, default: '🚀 New Boost!' },
    description: { type: String, default: 'Thanks {user.mention} for boosting **{server}**! We are now at boost level {server.boostLevel}.' },
    thumbnail: { type: String, default: '{user.avatar}' },
    image: { type: String, default: '' },
    footer: { type: String, default: '' },
  },
  levelUpMessage: { type: String, default: 'Congratulations {user.mention}! You\'ve just advanced to level {level}!' },

  // Automod
  automod: {
    enabled: { type: Boolean, default: false },
    badWords: { type: [String], default: [] },
    logChannelId: { type: String },
    action: { type: String, enum: ['warn', 'mute', 'ban'], default: 'warn' },
  },

  // Tickets
  tickets: {
    categoryId: { type: String },
    accessRoleIds: { type: [String], default: [] },
    panelChannelId: { type: String },
    counter: { type: Number, default: 0 },
  },

  // Ignored channels (commands disabled there)
  ignoredChannels: { type: [String], default: [] },
  disabledCommands: { type: [String], default: [] },

  // Media-only channel protection
  mediaChannels: { type: [String], default: [] },

  // Per-category command disabling per channel (e.g. ".music disable all" in a channel)
  categoryDisabledChannels: { type: Map, of: [String], default: {} },

  // TempVC (Join to Create) config
  tempVoice: {
    hubChannelId: { type: String },
    categoryId: { type: String },
    nameTemplate: { type: String, default: "{username}'s Channel" },
  },
});

module.exports = model('Guild', GuildSchema);
