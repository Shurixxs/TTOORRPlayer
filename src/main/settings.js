'use strict';

// Настройки и состояние воспроизведения TTOORRPlayer (settings.json).

const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_SETTINGS = {
    theme: 'dark',
    language: 'ru',
    monoGrayscale: true,
    windowOpacity: 100,
    windowBlur: true,
    autoHideSidebar: true,
    sidebarPinned: false,
    cacheLimitMb: 1024,
    eqEnabled: false,
    eqBands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    eqPreset: 'flat',
    eqCustomPresets: {},
    normalizeVolume: false,
    visualization: false,
    showLyrics: false,
    trayEnabled: true,
    closeToTray: false,
    notifications: true,
    globalMediaKeys: true,
    offlineMode: false,
    libraryFolders: []
};

const DEFAULT_PLAYBACK = {
    lastTrackId: null,
    position: 0,
    volume: 0.8,
    muted: false,
    queue: [],
    queueIndex: -1,
    repeat: 'off',
    shuffle: false,
    shuffleOrder: []
};

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

class Settings {
    constructor(filePath) {
        this.filePath = path.resolve(filePath);
        this.data = this.load();
    }

    load() {
        let stored = {};
        try {
            if (fs.existsSync(this.filePath)) {
                const parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
                if (parsed && typeof parsed === 'object') {
                    stored = parsed;
                }
            }
        } catch (error) {
            stored = {};
        }
        const settings = Object.assign(clone(DEFAULT_SETTINGS), stored.settings || {});
        const playback = Object.assign(clone(DEFAULT_PLAYBACK), stored.playback || {});
        if (!Array.isArray(settings.eqBands) || settings.eqBands.length !== 10) {
            settings.eqBands = clone(DEFAULT_SETTINGS.eqBands);
        }
        if (!Array.isArray(settings.libraryFolders)) {
            settings.libraryFolders = [];
        }
        settings.windowOpacity = Math.max(0, Math.min(100, Number(settings.windowOpacity)));
        if (!Number.isFinite(settings.windowOpacity)) {
            settings.windowOpacity = DEFAULT_SETTINGS.windowOpacity;
        }
        if (!settings.eqCustomPresets || typeof settings.eqCustomPresets !== 'object') {
            settings.eqCustomPresets = {};
        }
        return { settings, playback };
    }

    save() {
        try {
            fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
            const temp = this.filePath + '.tmp-' + process.pid;
            fs.writeFileSync(temp, JSON.stringify(this.data, null, 2), {
                encoding: 'utf8',
                mode: 0o600
            });
            fs.renameSync(temp, this.filePath);
        } catch (error) {
            console.warn('[TTOORRPlayer] Не удалось сохранить settings.json:', error.message);
        }
    }

    getSettings() {
        return clone(this.data.settings);
    }

    getPlayback() {
        return clone(this.data.playback);
    }

    updateSettings(patch) {
        if (patch && typeof patch === 'object') {
            const allowed = Object.keys(DEFAULT_SETTINGS);
            for (const key of allowed) {
                if (Object.prototype.hasOwnProperty.call(patch, key)) {
                    this.data.settings[key] = patch[key];
                }
            }
            if (!Array.isArray(this.data.settings.eqBands)
                    || this.data.settings.eqBands.length !== 10) {
                this.data.settings.eqBands = clone(DEFAULT_SETTINGS.eqBands);
            }
            if (!Array.isArray(this.data.settings.libraryFolders)) {
                this.data.settings.libraryFolders = [];
            }
            this.data.settings.cacheLimitMb = Math.max(
                0, Number(this.data.settings.cacheLimitMb) || 0);
            this.data.settings.windowOpacity = Math.max(
                0, Math.min(100, Number(this.data.settings.windowOpacity)));
            if (!Number.isFinite(this.data.settings.windowOpacity)) {
                this.data.settings.windowOpacity = DEFAULT_SETTINGS.windowOpacity;
            }
        }
        this.save();
        return this.getSettings();
    }

    savePlayback(playback) {
        if (playback && typeof playback === 'object') {
            this.data.playback = Object.assign(clone(DEFAULT_PLAYBACK), playback);
        }
        this.save();
    }

    toJSON() {
        return {
            settings: this.getSettings(),
            playback: this.getPlayback()
        };
    }
}

module.exports = { Settings, DEFAULT_SETTINGS, DEFAULT_PLAYBACK };
