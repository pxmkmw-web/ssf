const { Schema, model } = require('mongoose');

// Stores ticket panel definitions (a guild can have multiple panels with custom buttons)
const PanelButtonSchema = new Schema(
  {
    customId: String,
    label: String,
    emoji: String,
    style: { type: String, enum: ['Primary', 'Secondary', 'Success', 'Danger', 'Link'], default: 'Primary' },
    url: String, // only for Link style
  },
  { _id: false }
);

const SettingSchema = new Schema({
  guildId: { type: String, required: true },
  panelMessageId: { type: String },
  panelChannelId: { type: String },
  panelTitle: { type: String, default: 'Support Tickets' },
  panelDescription: { type: String, default: 'Click a button below to open a ticket.' },
  buttons: { type: [PanelButtonSchema], default: [] },
});

module.exports = model('Setting', SettingSchema);
