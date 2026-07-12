const { Schema, model } = require('mongoose');

const AutoResponderSchema = new Schema({
  guildId: { type: String, required: true },
  trigger: { type: String, required: true }, // lowercase match phrase
  autoDelete: { type: Boolean, default: false },
  deleteAfterSeconds: { type: Number, default: 15 },

  content: { type: String, default: '' },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  image: { type: String, default: '' },
  footer: { type: String, default: '' },

  createdAt: { type: Date, default: Date.now },
});

AutoResponderSchema.index({ guildId: 1, trigger: 1 }, { unique: true });

module.exports = model('AutoResponder', AutoResponderSchema);
