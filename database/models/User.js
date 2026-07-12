const { Schema, model } = require('mongoose');

const WarnSchema = new Schema(
  {
    moderatorId: String,
    reason: String,
    date: { type: Date, default: Date.now },
  },
  { _id: true }
);

const UserSchema = new Schema({
  userId: { type: String, required: true },
  guildId: { type: String, required: true },

  // Economy
  wallet: { type: Number, default: 0 },
  bank: { type: Number, default: 0 },
  bankAccountNumber: { type: String },
  bankCreatedAt: { type: Date },
  transfersSentCount: { type: Number, default: 0 },
  transfersSentTotal: { type: Number, default: 0 },
  transfersReceivedCount: { type: Number, default: 0 },
  transfersReceivedTotal: { type: Number, default: 0 },
  lastDaily: { type: Date },
  lastWeekly: { type: Date },
  lastWork: { type: Date },
  lastBeg: { type: Date },

  // Leveling
  textXp: { type: Number, default: 0 },
  textLevel: { type: Number, default: 0 },
  voiceXpSeconds: { type: Number, default: 0 },
  voiceXpPool: { type: Number, default: 0 },
  voiceLevel: { type: Number, default: 0 },
  messagesTotal: { type: Number, default: 0 },
  lastMessageXpAt: { type: Date },

  // AFK
  isAfk: { type: Boolean, default: false },
  afkReason: { type: String },
  afkScope: { type: String, enum: ['server', 'global'], default: 'server' },
  afkDmOnMention: { type: Boolean, default: false },
  afkSince: { type: Date },

  // Moderation
  warns: { type: [WarnSchema], default: [] },
});

UserSchema.index({ userId: 1, guildId: 1 }, { unique: true });

module.exports = model('User', UserSchema);
