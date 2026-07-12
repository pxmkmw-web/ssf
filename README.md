# Kyro Discord Bot

A multipurpose Discord bot with tickets, moderation, management, economy, automod, leveling,
custom messages, information, fun, utility, settings, and music systems.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env` and fill in:
   - `DISCORD_TOKEN` — your bot token from https://discord.com/developers/applications
   - `CLIENT_ID` — your application/client ID
   - `MONGODB_URI` — your MongoDB connection string (local or Atlas)

3. **Bot permissions & intents**
   In the Discord Developer Portal, under your bot's settings, enable:
   - Presence Intent
   - Server Members Intent
   - Message Content Intent

   When inviting the bot, grant Administrator (or at minimum: Manage Roles, Manage Channels,
   Kick/Ban Members, Manage Messages, Moderate Members, Manage Nicknames, Connect/Speak for voice).

4. **Run the bot**
   ```bash
   npm start
   ```

## Structure

```
index.js              Entry point
deploy-commands.js     Registers slash-command equivalents of every prefix command
config.js              Central config (prefix, colors, economy/leveling tuning)
commands/              One folder per category (moderation, economy, tickets, music, ...)
events/                Discord.js event handlers (messageCreate, interactionCreate, etc.)
handlers/               Loads all commands/events into the client on boot
database/               Mongoose models (User, Guild, Ticket, Setting) + connection
utils/                 Shared helpers: embeds, canvas drawing, leveling, automod, placeholders
utils/images/          Canvas-based image generators (help panel, rank card, leaderboards, games)
data/commandRegistry.js  Single source of truth for the .help image system
```

## Systems included

- **Tickets** (15 cmds) — panel, claim/close/escalate, transcripts, analytics
- **Moderation** (12 cmds) — ban/kick/mute/warn/purge/lock, etc.
- **Management** (16 cmds) — channels, roles, voice moderation, prefix, emoji/stickers
- **Economy** (18 cmds) — wallet/bank, daily/weekly/work/beg, pay, and games: mines, tower,
  guessbox, limbo, luckyspin, coinflip — all rendered as canvas images
- **Auto Mod** (5 cmds) — bad words, spam, invite links, mass mentions
- **Leveling** (7 cmds) — text + voice XP, admin controls, role rewards
- **Messages** (8 cmds) — welcome/leave/boost/level-up with a full placeholder system
- **Information** (11 cmds) — help (image-based), botinfo, serverinfo, userinfo, snipe, etc.
- **Fun** (5 cmds) — iq, gayrate, hug, slap, tictactoe
- **Utility** (16 cmds) — afk (multi-step), avatar/banner, translate, mcstats, etc.
- **Settings** (3 cmds) — prefix, disable/enable commands
- **Music** (14 cmds) — play/queue/skip/loop/lyrics via @discordjs/voice + play-dl

## Notes on scope

- The `.help` system, rank cards, leaderboards, and all economy games are rendered as real
  canvas images matching the visual style you provided (dark theme, gold-bordered leaderboards,
  glowing multiplier cards, etc).
- Music requires `ffmpeg` available on the host (via `ffmpeg-static`, already a dependency) and
  a stable voice connection; `play-dl` handles YouTube search/streaming.
- Bad word filtering, spam detection, invite blocking, and mass-mention detection are implemented
  in `utils/automod.js` and run on every non-ignored message.
- `.nameplate` returns a placeholder message — Discord's nameplate feature isn't yet exposed via
  the public bot API.
