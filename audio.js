// The standalone builder embeds these files as data URLs for offline listening.
const PIANO_SAMPLES = [
  { midi: 36, url: './assets/piano/C2.mp3' },
  { midi: 48, url: './assets/piano/C3.mp3' },
  { midi: 60, url: './assets/piano/C4.mp3' },
  { midi: 72, url: './assets/piano/C5.mp3' },
];

function waitAtMost(task, milliseconds) {
  let timer;
  const limit = new Promise(resolve => { timer = setTimeout(resolve, milliseconds); });
  return Promise.race([task, limit]).finally(() => clearTimeout(timer));
}

export class LifePlayer {
  constructor(onProgress, onState) {
    this.onProgress = onProgress;
    this.onState = onState;
    this.state = 'idle';
    this.voices = new Set();
    this.bank = [];
    this.sampleRequests = new Map();
    this.volumes = { personal: 0.8, history: 0.55, harmony: 0.55 };
    this.generation = 0;
  }

  async initialize() {
    if (!this.context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error('This browser does not support audio playback. Try a recent version of Safari, Chrome, or Edge.');
      this.context = new Audio();
      const context = this.context;
      this.master = context.createGain();
      this.master.gain.value = 0.62;
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.knee.value = 12;
      compressor.ratio.value = 3;
      this.master.connect(compressor).connect(context.destination);
      const reverb = context.createConvolver();
      const length = Math.floor(context.sampleRate * 1.7);
      const impulse = context.createBuffer(2, length, context.sampleRate);
      for (let channel = 0; channel < 2; channel++) {
        const values = impulse.getChannelData(channel);
        for (let i = 0; i < length; i++) {
          values[i] = Math.sin(i * 127.1 + channel * 37.2) * Math.sin(i * 311.7 + 9.1) * Math.pow(1 - i / length, 3) * 0.13;
        }
      }
      reverb.buffer = impulse;
      const wet = context.createGain();
      wet.gain.value = 0.16;
      reverb.connect(wet).connect(this.master);
      this.channels = {};
      for (const name of ['personal', 'history', 'harmony']) {
        const gain = context.createGain();
        const pan = context.createStereoPanner();
        pan.pan.value = name === 'personal' ? -0.16 : name === 'history' ? 0.16 : 0;
        gain.gain.value = this.volumes[name];
        gain.connect(pan);
        pan.connect(this.master);
        pan.connect(reverb);
        this.channels[name] = gain;
      }
    }
    await waitAtMost(this.context.resume(), 2000);
    if (this.context.state !== 'running') throw new Error('Audio is paused. Tap play again to start sound.');
    const samples = Promise.all(PIANO_SAMPLES.map(sample => this.loadSample(sample)));
    if (!this.bank.length) await waitAtMost(samples, 900);
  }

  loadSample(sample) {
    if (this.bank.some(loaded => loaded.midi === sample.midi)) return;
    if (this.sampleRequests.has(sample.midi)) return this.sampleRequests.get(sample.midi);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const request = fetch(sample.url, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) return;
        const buffer = await this.context.decodeAudioData(await response.arrayBuffer());
        this.bank.push({ ...sample, buffer });
      })
      .catch(() => { /* A missing sample can be retried next time. */ })
      .finally(() => {
        clearTimeout(timeout);
        this.sampleRequests.delete(sample.midi);
      });
    this.sampleRequests.set(sample.midi, request);
    return request;
  }

  setVolume(track, value) {
    this.volumes[track] = value;
    if (this.channels) this.channels[track].gain.setTargetAtTime(value, this.context.currentTime, 0.025);
  }

  async play(score, fromAge) {
    this.pause();
    const generation = this.generation;
    this.state = 'loading';
    this.onState('loading');
    try { await this.initialize(); }
    catch (error) {
      if (generation !== this.generation) return false;
      this.pause();
      throw error;
    }
    if (generation !== this.generation) return false;
    this.playbackBank = [...this.bank];
    this.score = score;
    const startingAge = Math.max(score.start, Math.min(fromAge, score.end));
    this.offset = (startingAge - score.start) * score.secondsPerYear;
    this.startedAt = this.context.currentTime + 0.06 - this.offset;
    this.nextNote = score.notes.findIndex(note => note.time >= this.offset - 0.001);
    if (this.nextNote < 0) this.nextNote = score.notes.length;
    this.state = 'playing';
    this.onState('playing');
    this.schedule();
    this.animate();
    return true;
  }

  schedule() {
    if (this.state !== 'playing') return;
    const now = this.context.currentTime;
    while (this.nextNote < this.score.notes.length) {
      const note = this.score.notes[this.nextNote];
      const when = this.startedAt + note.time;
      if (when > now + 0.16) break;
      if (when >= now - 0.03) this.sound(note, Math.max(when, now));
      this.nextNote++;
    }
    this.timer = setTimeout(() => this.schedule(), 25);
  }

  animate() {
    if (this.state !== 'playing') return;
    const elapsed = Math.max(this.offset, this.context.currentTime - this.startedAt);
    const age = Math.min(this.score.end, this.score.start + elapsed / this.score.secondsPerYear);
    this.currentAge = age;
    this.onProgress(age);
    if (elapsed >= this.score.duration) {
      this.pause();
      this.onState('ended');
      return;
    }
    this.frame = requestAnimationFrame(() => this.animate());
  }

  sound(note, when) {
    const context = this.context;
    const envelope = context.createGain();
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = note.track === 'history' ? 2600 : note.track === 'harmony' ? 2800 : 6500;
    envelope.connect(filter).connect(this.channels[note.track]);
    const voice = { envelope, sources: [] };
    const duration = Math.max(0.15, note.duration);
    if (note.track !== 'history' && this.playbackBank.length) {
      const sample = this.playbackBank.reduce((nearest, candidate) =>
        Math.abs(candidate.midi - note.midi) < Math.abs(nearest.midi - note.midi) ? candidate : nearest);
      const source = context.createBufferSource();
      source.buffer = sample.buffer;
      source.playbackRate.value = 2 ** ((note.midi - sample.midi) / 12);
      envelope.gain.setValueAtTime(note.velocity * 0.75, when);
      envelope.gain.setTargetAtTime(0.0001, when + duration, 0.22);
      source.connect(envelope);
      source.start(when);
      source.stop(when + duration + 1.1);
      voice.sources.push(source);
    } else if (note.track === 'history') {
      const frequency = 440 * 2 ** ((note.midi - 69) / 12);
      envelope.gain.setValueAtTime(0, when);
      envelope.gain.linearRampToValueAtTime(note.velocity * 0.19, when + 0.11);
      envelope.gain.setTargetAtTime(note.velocity * 0.13, when + 0.16, 0.12);
      envelope.gain.setTargetAtTime(0.0001, when + Math.max(0.13, duration - 0.1), 0.11);
      [1, 0.16, 0.025].forEach((amplitude, index) => {
        const source = context.createOscillator();
        const harmonic = context.createGain();
        source.type = 'sine';
        source.frequency.value = frequency * (index + 1);
        source.detune.setValueAtTime(0, when);
        for (let t = 0.25; t < duration; t += 0.045) source.detune.linearRampToValueAtTime(Math.sin(t * 2 * Math.PI * 4.4) * 5, when + t);
        harmonic.gain.value = amplitude;
        source.connect(harmonic).connect(envelope);
        source.start(when);
        source.stop(when + duration + 0.7);
        voice.sources.push(source);
      });
    } else {
      const source = context.createOscillator();
      source.type = 'triangle';
      source.frequency.value = 440 * 2 ** ((note.midi - 69) / 12);
      envelope.gain.setValueAtTime(0, when);
      envelope.gain.linearRampToValueAtTime(note.velocity * 0.23, when + 0.008);
      envelope.gain.setTargetAtTime(note.velocity * 0.055, when + 0.012, 0.16);
      envelope.gain.setTargetAtTime(0.0001, when + duration, 0.18);
      source.connect(envelope);
      source.start(when);
      source.stop(when + duration + 0.9);
      voice.sources.push(source);
    }
    voice.sources[0].onended = () => {
      this.voices.delete(voice);
      voice.sources.forEach(source => source.disconnect());
      envelope.disconnect();
      filter.disconnect();
    };
    this.voices.add(voice);
  }

  pause() {
    this.generation++;
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
    if (this.context) {
      const now = this.context.currentTime;
      this.voices.forEach(voice => {
        voice.envelope.gain.cancelScheduledValues(now);
        voice.envelope.gain.setTargetAtTime(0.0001, now, 0.01);
        voice.sources.forEach(source => {
          try { source.stop(now + 0.06); } catch { /* Already ended. */ }
        });
      });
      this.voices.clear();
    }
    this.state = 'paused';
    this.onState('paused');
  }
}
