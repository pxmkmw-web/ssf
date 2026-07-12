const { Schema, model } = require('mongoose');

const TempVoiceChannelSchema = new Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true, unique: true },
  ownerId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = model('TempVoiceChannel', TempVoiceChannelSchema);
