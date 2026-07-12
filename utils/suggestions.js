const STATUS_DISPLAY = {
  pending: { emoji: '🔴', label: 'Pending' },
  approved: { emoji: '🟢', label: 'Approved' },
  denied: { emoji: '⛔', label: 'Denied' },
};

function generateSuggestionId() {
  const chars = 'abcdef0123456789';
  let id = '';
  for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return `SG-${id}`;
}

function statusDisplay(status) {
  return STATUS_DISPLAY[status] || STATUS_DISPLAY.pending;
}

module.exports = { generateSuggestionId, statusDisplay };
