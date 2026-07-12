const { Schema, model } = require('mongoose');

const SuggestionSchema = new Schema({
  guildId: { type: String, required: true },
  suggestionId: { type: String, required: true, unique: true }, // e.g. SG-c0f358
  authorId: { type: String, required: true },
  content: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'denied'], default: 'pending' },
  messageId: { type: String },
  channelId: { type: String },
  threadId: { type: String },
  upvotes: { type: [String], default: [] },
  downvotes: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
});

module.exports = model('Suggestion', SuggestionSchema);
