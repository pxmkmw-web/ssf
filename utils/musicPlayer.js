const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, VoiceConnectionStatus, entersState, StreamType } = require('@discordjs/voice');
const play = require('play-dl');

class GuildQueue {
  constructor(guildId, textChannel) {
    this.guildId = guildId;
    this.textChannel = textChannel;
    this.connection = null;
    this.player = createAudioPlayer();
    this.songs = []; // { title, url, requestedBy, durationText }
    this.loopMode = 'none'; // none | track | queue
    this.volume = 100;
    this.playing = false;

    this.player.on(AudioPlayerStatus.Idle, () => this.handleTrackEnd());
    this.player.on('error', (err) => {
      console.error('[Kyro Music] Player error:', err.message);
      this.handleTrackEnd();
    });
  }

  connect(voiceChannel) {
    this.connection = joinVoiceChannel({
      channelId: voiceChannel.id,
      guildId: voiceChannel.guild.id,
      adapterCreator: voiceChannel.guild.voiceAdapterCreator,
    });
    this.connection.subscribe(this.player);
    return entersState(this.connection, VoiceConnectionStatus.Ready, 15000);
  }

  async playNext() {
    if (!this.songs.length) {
      this.playing = false;
      return;
    }
    const song = this.songs[0];
    try {
      const stream = await play.stream(song.url);
      const resource = createAudioResource(stream.stream, { inputType: stream.type, inlineVolume: true });
      resource.volume?.setVolume(this.volume / 100);
      this.player.play(resource);
      this.playing = true;
    } catch (err) {
      console.error('[Kyro Music] Failed to stream track:', err.message);
      this.songs.shift();
      this.playNext();
    }
  }

  handleTrackEnd() {
    if (this.loopMode === 'track') {
      // keep current song at front
    } else if (this.loopMode === 'queue' && this.songs.length) {
      this.songs.push(this.songs.shift());
    } else {
      this.songs.shift();
    }
    this.playNext();
  }

  skip() {
    this.player.stop();
  }

  stop() {
    this.songs = [];
    this.player.stop();
    this.connection?.destroy();
  }

  pause() {
    this.player.pause();
  }

  resume() {
    this.player.unpause();
  }

  setVolume(vol) {
    this.volume = vol;
  }
}

const queues = new Map();

function getQueue(guildId) {
  return queues.get(guildId);
}

function getOrCreateQueue(guildId, textChannel) {
  let queue = queues.get(guildId);
  if (!queue) {
    queue = new GuildQueue(guildId, textChannel);
    queues.set(guildId, queue);
  }
  return queue;
}

function deleteQueue(guildId) {
  queues.delete(guildId);
}

module.exports = { getQueue, getOrCreateQueue, deleteQueue };
