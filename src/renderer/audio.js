'use strict';

window.EQ_FREQUENCIES = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];

window.EQ_PRESETS = {
    flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    rock: [4, 3, 2, 0, -1, -1, 1, 2, 3, 4],
    pop: [-1, 2, 4, 4, 2, 0, -1, -1, 0, 1],
    jazz: [3, 2, 0, 1, 2, 2, 1, 0, 2, 3],
    classical: [4, 3, 2, 1, -1, -1, 0, 1, 2, 3],
    electronic: [5, 4, 1, 0, -2, 1, 0, 1, 4, 5],
    bass: [6, 5, 4, 2, 0, 0, 0, 0, 0, 0],
    vocal: [-2, -1, 0, 2, 4, 4, 3, 1, 0, -1]
};

class AudioEngine {
    constructor() {
        this.audio = new Audio();
        this.audio.crossOrigin = 'anonymous';
        this.audio.preload = 'metadata';
        this.audio.volume = 1;
        this.context = null;
        this.source = null;
        this.filters = [];
        this.gainNode = null;
        this.analyser = null;

        this.eqEnabled = false;
        this.eqBands = new Array(window.EQ_FREQUENCIES.length).fill(0);
        this.normalize = false;
        this.replaygain = null;
        this.volume = 0.8;
        this.muted = false;
        this.applyVolume();
    }

    ensureGraph() {
        if (this.context) {
            return;
        }
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
            return;
        }
        this.context = new AudioContextClass();
        this.source = this.context.createMediaElementSource(this.audio);
        let node = this.source;
        this.filters = window.EQ_FREQUENCIES.map((frequency, index) => {
            const filter = this.context.createBiquadFilter();
            if (index === 0) {
                filter.type = 'lowshelf';
            } else if (index === window.EQ_FREQUENCIES.length - 1) {
                filter.type = 'highshelf';
            } else {
                filter.type = 'peaking';
                filter.Q.value = 1.1;
            }
            filter.frequency.value = frequency;
            filter.gain.value = 0;
            node.connect(filter);
            node = filter;
            return filter;
        });
        this.gainNode = this.context.createGain();
        this.analyser = this.context.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.82;
        node.connect(this.gainNode);
        this.gainNode.connect(this.analyser);
        this.analyser.connect(this.context.destination);
        this.audio.volume = 1;
        this.applyEq();
        this.applyGain();
    }

    async resume() {
        this.ensureGraph();
        if (this.context && this.context.state === 'suspended') {
            try {
                await this.context.resume();
            } catch (error) {
                // ignore
            }
        }
    }

    setSource(url) {
        this.audio.pause();
        this.audio.src = url;
        this.audio.load();
    }

    async play() {
        await this.resume();
        return this.audio.play();
    }

    pause() {
        this.audio.pause();
    }

    seek(seconds) {
        if (!Number.isFinite(seconds)) {
            return;
        }
        const duration = this.audio.duration;
        if (Number.isFinite(duration) && duration > 0) {
            this.audio.currentTime = Math.max(0, Math.min(duration, seconds));
        }
    }

    setVolume(value) {
        this.volume = Math.max(0, Math.min(1, Number(value) || 0));
        this.applyVolume();
    }

    setMuted(muted) {
        this.muted = Boolean(muted);
        this.applyVolume();
    }

    applyVolume() {
        if (this.gainNode) {
            this.applyGain();
        } else {
            this.audio.volume = this.muted ? 0 : this.volume;
        }
    }

    applyGain() {
        if (!this.gainNode) {
            return;
        }
        let gain = this.muted ? 0 : this.volume;
        if (this.normalize && this.replaygain !== null && Number.isFinite(this.replaygain)) {
            const factor = Math.pow(10, this.replaygain / 20);
            gain *= Math.max(0.25, Math.min(3, factor));
        }
        this.gainNode.gain.value = gain;
    }

    setEqEnabled(enabled) {
        this.eqEnabled = Boolean(enabled);
        this.applyEq();
    }

    setEqBands(bands) {
        if (!Array.isArray(bands) || bands.length !== window.EQ_FREQUENCIES.length) {
            return;
        }
        this.eqBands = bands.map((value) => {
            const number = Number(value);
            return Number.isFinite(number) ? Math.max(-12, Math.min(12, number)) : 0;
        });
        this.applyEq();
    }

    applyEq() {
        if (!this.filters.length) {
            return;
        }
        this.filters.forEach((filter, index) => {
            filter.gain.value = this.eqEnabled ? this.eqBands[index] : 0;
        });
    }

    setNormalization(enabled, replaygainDb) {
        this.normalize = Boolean(enabled);
        this.replaygain = replaygainDb === null || replaygainDb === undefined
            ? null
            : Number(replaygainDb);
        this.applyGain();
    }

    getAnalyser() {
        return this.analyser;
    }

    get element() {
        return this.audio;
    }

    dispose() {
        try {
            this.audio.pause();
            this.audio.removeAttribute('src');
            this.audio.load();
        } catch (error) {
            // ignore
        }
        if (this.context) {
            try {
                this.context.close();
            } catch (error) {
                // ignore
            }
            this.context = null;
        }
    }
}

window.AudioEngine = AudioEngine;
