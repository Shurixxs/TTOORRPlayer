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
        this.elements = [this.createAudioElement(), this.createAudioElement()];
        this.activeIndex = 0;
        this.audio = this.elements[0];
        this.context = null;
        this.sources = [];
        this.source = null;
        this.mixNode = null;
        this.fadeGains = [];
        this.filters = [];
        this.gainNode = null;
        this.analyser = null;
        this.crossfadeTimer = null;
        this.playToken = 0;

        this.eqEnabled = false;
        this.eqBands = new Array(window.EQ_FREQUENCIES.length).fill(0);
        this.normalize = false;
        this.replaygain = null;
        this.volume = 0.8;
        this.muted = false;
        this.fadeMs = 0;
        this.applyVolume();
    }

    createAudioElement() {
        const element = new Audio();
        element.crossOrigin = 'anonymous';
        element.preload = 'metadata';
        element.volume = 1;
        return element;
    }

    getElements() {
        return this.elements.slice();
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
        this.mixNode = this.context.createGain();
        this.sources = this.elements.map((element) => this.context.createMediaElementSource(element));
        this.fadeGains = this.sources.map((source, index) => {
            const gain = this.context.createGain();
            gain.gain.value = index === this.activeIndex ? 1 : 0;
            source.connect(gain);
            gain.connect(this.mixNode);
            return gain;
        });
        this.source = this.sources[this.activeIndex];
        let node = this.mixNode;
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
        this.elements.forEach((element) => {
            element.volume = 1;
        });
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

    finishCrossfade() {
        if (this.crossfadeTimer) {
            clearTimeout(this.crossfadeTimer);
            this.crossfadeTimer = null;
        }
        if (!this.elements || this.elements.length < 2) {
            return;
        }
        const activeIndex = this.activeIndex;
        const inactiveIndex = 1 - activeIndex;
        const inactive = this.elements[inactiveIndex];
        try {
            inactive.pause();
        } catch (error) {
            // ignore
        }
        try {
            inactive.removeAttribute('src');
            inactive.load();
        } catch (error) {
            // ignore
        }
        if (this.context && this.fadeGains.length > inactiveIndex) {
            const now = this.context.currentTime;
            for (const [index, value] of [[activeIndex, 1], [inactiveIndex, 0]]) {
                const param = this.fadeGains[index].gain;
                if (typeof param.cancelScheduledValues === 'function') {
                    param.cancelScheduledValues(now);
                }
                param.setValueAtTime(value, now);
            }
        }
    }

    canCrossfade() {
        return Boolean(this.context && this.gainNode && this.elements.length >= 2
            && this.fadeGains.length >= 2 && this.fadeGains[0] && this.fadeGains[1]);
    }

    setSource(url) {
        this.playToken++;
        this.finishCrossfade();
        this.audio.pause();
        this.audio.src = url;
        this.audio.load();
    }

    async startCrossfade(url, ms) {
        const duration = Number(ms);
        await this.resume();
        if (!this.canCrossfade() || !Number.isFinite(duration) || duration <= 0) {
            this.setSource(url);
            return this.play();
        }
        this.playToken++;
        this.finishCrossfade();
        const outgoingIndex = this.activeIndex;
        const incomingIndex = 1 - outgoingIndex;
        const outgoing = this.elements[outgoingIndex];
        const incoming = this.elements[incomingIndex];
        const outParam = this.fadeGains[outgoingIndex].gain;
        const inParam = this.fadeGains[incomingIndex].gain;
        const now = this.context.currentTime;
        if (typeof outParam.cancelScheduledValues === 'function') {
            outParam.cancelScheduledValues(now);
        }
        outParam.setValueAtTime(1, now);
        if (typeof inParam.cancelScheduledValues === 'function') {
            inParam.cancelScheduledValues(now);
        }
        inParam.setValueAtTime(0, now);
        try {
            incoming.pause();
        } catch (error) {
            // ignore
        }
        incoming.src = url;
        incoming.load();
        try {
            await incoming.play();
        } catch (error) {
            try {
                incoming.pause();
            } catch (ignored) {
                // ignore
            }
            const resetNow = this.context.currentTime;
            if (typeof outParam.cancelScheduledValues === 'function') {
                outParam.cancelScheduledValues(resetNow);
            }
            outParam.setValueAtTime(1, resetNow);
            if (typeof inParam.cancelScheduledValues === 'function') {
                inParam.cancelScheduledValues(resetNow);
            }
            inParam.setValueAtTime(0, resetNow);
            throw error;
        }
        this.applyGain();
        const startNow = this.context.currentTime;
        const outStart = typeof outParam.value === 'number' ? outParam.value : 1;
        if (typeof outParam.cancelScheduledValues === 'function') {
            outParam.cancelScheduledValues(startNow);
        }
        outParam.setValueAtTime(outStart, startNow);
        outParam.linearRampToValueAtTime(0, startNow + duration / 1000);
        if (typeof inParam.cancelScheduledValues === 'function') {
            inParam.cancelScheduledValues(startNow);
        }
        inParam.setValueAtTime(0, startNow);
        inParam.linearRampToValueAtTime(1, startNow + duration / 1000);
        this.activeIndex = incomingIndex;
        this.audio = incoming;
        this.source = this.sources[incomingIndex];
        this.crossfadeTimer = setTimeout(() => {
            this.crossfadeTimer = null;
            this.finishCrossfade();
        }, duration + 20);
        return true;
    }

    async play() {
        this.playToken++;
        await this.resume();
        if (this.gainNode) {
            if (this.fadeMs > 0) {
                this.fadeIn(this.fadeMs);
            } else {
                this.applyGain();
            }
        }
        return this.element.play();
    }

    pause() {
        this.playToken++;
        this.finishCrossfade();
        this.audio.pause();
    }

    async pauseWithFade(ms = this.fadeMs) {
        if (this.crossfadeTimer) {
            this.finishCrossfade();
        }
        const element = this.audio;
        const token = this.playToken;
        if (ms > 0 && !element.paused) {
            await this.fadeOut(ms);
        }
        // За время fadeOut трек могли сменить/запустить заново — не ставим паузу новому элементу.
        if (this.playToken !== token || this.audio !== element) {
            return;
        }
        element.pause();
    }

    stopAll() {
        this.playToken++;
        this.finishCrossfade();
        for (const element of this.elements) {
            try {
                element.pause();
                element.removeAttribute('src');
                element.load();
            } catch (error) {
                // ignore
            }
        }
        this.cancelFade();
        this.applyGain();
    }

    setFadeMs(ms) {
        const value = Number(ms);
        this.fadeMs = Number.isFinite(value) ? Math.max(0, Math.min(300, Math.round(value))) : 0;
    }

    getFadeMs() {
        return this.fadeMs;
    }

    getTargetGain() {
        let gain = this.muted ? 0 : this.volume;
        if (this.normalize && this.replaygain !== null && Number.isFinite(this.replaygain)) {
            const factor = Math.pow(10, this.replaygain / 20);
            gain *= Math.max(0.25, Math.min(3, factor));
        }
        return gain;
    }

    fadeIn(ms = this.fadeMs) {
        const duration = Number(ms);
        if (!this.gainNode || !this.context || !Number.isFinite(duration) || duration <= 0) {
            this.applyGain();
            return;
        }
        const now = this.context.currentTime;
        const param = this.gainNode.gain;
        if (typeof param.cancelScheduledValues === 'function') {
            param.cancelScheduledValues(now);
        }
        param.setValueAtTime(0, now);
        param.linearRampToValueAtTime(this.getTargetGain(), now + duration / 1000);
    }

    fadeOut(ms = this.fadeMs) {
        const duration = Number(ms);
        if (!this.gainNode || !this.context || !Number.isFinite(duration) || duration <= 0
                || this.audio.paused) {
            return Promise.resolve();
        }
        const now = this.context.currentTime;
        const param = this.gainNode.gain;
        const current = typeof param.value === 'number' ? param.value : this.getTargetGain();
        if (typeof param.cancelScheduledValues === 'function') {
            param.cancelScheduledValues(now);
        }
        param.setValueAtTime(current, now);
        param.linearRampToValueAtTime(0, now + duration / 1000);
        return new Promise((resolve) => setTimeout(resolve, duration));
    }

    fadeToSilence(seconds) {
        const duration = Number(seconds);
        if (!this.gainNode || !this.context || !Number.isFinite(duration) || duration <= 0) {
            return;
        }
        const now = this.context.currentTime;
        const param = this.gainNode.gain;
        const current = typeof param.value === 'number' ? param.value : this.getTargetGain();
        if (typeof param.cancelScheduledValues === 'function') {
            param.cancelScheduledValues(now);
        }
        param.setValueAtTime(current, now);
        param.linearRampToValueAtTime(0, now + duration);
    }

    cancelFade() {
        if (!this.gainNode || !this.context) {
            return;
        }
        const now = this.context.currentTime;
        const param = this.gainNode.gain;
        if (typeof param.cancelScheduledValues === 'function') {
            param.cancelScheduledValues(now);
        }
        param.setValueAtTime(this.getTargetGain(), now);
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
            const value = this.muted ? 0 : this.volume;
            this.elements.forEach((element) => {
                element.volume = value;
            });
        }
    }

    applyGain() {
        if (!this.gainNode) {
            return;
        }
        const gain = this.getTargetGain();
        const param = this.gainNode.gain;
        if (this.context) {
            const now = this.context.currentTime;
            if (typeof param.cancelScheduledValues === 'function') {
                param.cancelScheduledValues(now);
            }
            param.setValueAtTime(gain, now);
        } else {
            param.value = gain;
        }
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
        return this.elements[this.activeIndex];
    }

    dispose() {
        this.finishCrossfade();
        for (const element of this.elements) {
            try {
                element.pause();
                element.removeAttribute('src');
                element.load();
            } catch (error) {
                // ignore
            }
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
