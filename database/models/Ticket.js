const { Schema, model } = require('mongoose');

const TicketSchema = new Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  ticketNumber: { type: Number, required: true },
  openerId: { type: String, required: true },
  claimedBy: { type: String, default: null },
  status: { type: String, enum: ['open', 'closed', 'escalated'], default: 'open' },
  messageCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date },
  closedBy: { type: String },
});

module.exports = model('Ticket', TicketSchema);
