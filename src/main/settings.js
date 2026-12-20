'use strict';

// Настройки и состояние воспроизведения TTOORRPlayer (settings.json).

const fs = require('node:fs');
const path = require('node:path');

const THEMES = ['dark', 'light', 'graphite', 'mono', 'glass', 'newyear-dark', 'newyear-light'];
const DEFAULT_SNOW_OPACITY = 70;
const DEFAULT_SNOW_ENABLED = true;
const DEFAULT_SNOW_INTENSITY = 30;
const MIN_SNOW_INTENSITY = 10;
const MAX_SNOW_INTENSITY = 80;

const DEFAULT_SETTINGS = {
    theme: 'dark',
    language: 'ru',
    monoGrayscale: true,
    snowEnabled: DEFAULT_SNOW_ENABLED,
    snowIntensity: DEFAULT_SNOW_INTENSITY,
    snowOpacity: DEFAULT_SNOW_OPACITY,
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
    crossfadeMs: 0,
    sleepFadeSec: 30,
    visualization: false,
    showLyrics: false,
    trayEnabled: true,
    closeToTray: false,
    notifications: true,
    globalMediaKeys: true,
    miniPlayerEnabled: false,
    miniPlayerOnMinimize: false,
    miniPlayerCloseWithMain: true,
    miniPlayerSkipTaskbar: true,
    offlineMode: false,
    libraryFolders: [],
    smartPlaylists: []
};

const MINI_BOOL_KEYS = [
    'miniPlayerEnabled',
    'miniPlayerOnMinimize',
    'miniPlayerCloseWithMain',
    'miniPlayerSkipTaskbar'
];

const SMART_RULE_TYPES = ['top-month', 'forgotten', 'favorites-month', 'by-genre', 'by-year', 'long', 'short'];
const MAX_SMART_PLAYLISTS = 50;

function clampInt(value, min, max, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return fallback;
    }
    return Math.max(min, Math.min(max, Math.round(number)));
}

function sanitizeTheme(value) {
    return THEMES.includes(value) ? value : 'dark';
}

function sanitizeSnowEnabled(value) {
    if (typeof value === 'boolean') {
        return value;
    }
    if (value === 1 || value === '1' || value === 'true') {
        return true;
    }
    if (value === 0 || value === '0' || value === 'false') {
        return false;
    }
    return DEFAULT_SNOW_ENABLED;
}

function sanitizeSnowOpacity(value) {
    if (value === null || value === undefined || typeof value === 'boolean'
            || (typeof value === 'string' && value.trim() === '')) {
        return DEFAULT_SNOW_OPACITY;
    }
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return DEFAULT_SNOW_OPACITY;
    }
    return Math.max(0, Math.min(100, Math.round(number)));
}

function sanitizeSnowIntensity(value) {
    if (value === null || value === undefined || typeof value === 'boolean'
            || (typeof value === 'string' && value.trim() === '')) {
        return DEFAULT_SNOW_INTENSITY;
    }
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return DEFAULT_SNOW_INTENSITY;
    }
    return Math.max(MIN_SNOW_INTENSITY, Math.min(MAX_SNOW_INTENSITY, Math.round(number)));
}

function sanitizeSmartParams(type, params) {
    const source = params && typeof params === 'object' ? params : {};
    switch (type) {
        case 'top-month':
        case 'forgotten':
            return {
                days: clampInt(source.days, 1, 3650, 30),
                limit: clampInt(source.limit, 1, 500, 100)
            };
        case 'favorites-month':
            return {
                days: clampInt(source.days, 1, 3650, 30),
                limit: clampInt(source.limit, 1, 500, 100)
            };
        case 'by-genre': {
            const genre = source.genre === undefined || source.genre === null
                ? ''
                : String(source.genre).trim().slice(0, 100);
            return { genre, limit: clampInt(source.limit, 1, 500, 100) };
        }
        case 'by-year':
            return { year: clampInt(source.year, 1000, 9999, new Date().getFullYear()) };
        case 'long':
            return { minSec: clampInt(source.minSec, 1, 86400, 300) };
        case 'short':
            return { maxSec: clampInt(source.maxSec, 1, 86400, 120) };
        default:
            return {};
    }
}

function sanitizeSmartPlaylists(value) {
    if (!Array.isArray(value)) {
        return [];
    }
    const result = [];
    const usedIds = new Set();
    for (const raw of value) {
        if (result.length >= MAX_SMART_PLAYLISTS) {
            break;
        }
        if (!raw || typeof raw !== 'object') {
            continue;
        }
        const type = String(raw.type || '').trim();
        if (!SMART_RULE_TYPES.includes(type)) {
            continue;
        }
        const params = sanitizeSmartParams(type, raw.params);
        if (type === 'by-genre' && !params.genre) {
            continue;
        }
        let id = String(raw.id === undefined || raw.id === null ? '' : raw.id).trim().slice(0, 64);
        if (!id || usedIds.has(id)) {
            let suffix = 0;
            do {
                suffix += 1;
                id = 'sp-' + Date.now().toString(36) + '-' + result.length + '-'
                    + Math.floor(Math.random() * 46656).toString(36) + (suffix > 1 ? '-' + suffix : '');
            } while (usedIds.has(id));
        }
        usedIds.add(id);
        const label = String(raw.label === undefined || raw.label === null ? '' : raw.label)
            .trim().slice(0, 80);
        result.push({ id, type, label, params });
    }
    return result;
}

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
        const storedSettings = stored.settings && typeof stored.settings === 'object'
            ? stored.settings
            : {};
        const settings = clone(DEFAULT_SETTINGS);
        for (const key of Object.keys(settings)) {
            if (Object.prototype.hasOwnProperty.call(storedSettings, key)) {
                settings[key] = storedSettings[key];
            }
        }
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
        const crossfade = Number(settings.crossfadeMs);
        settings.crossfadeMs = Number.isFinite(crossfade)
            ? Math.max(0, Math.min(300, Math.round(crossfade)))
            : DEFAULT_SETTINGS.crossfadeMs;
        const sleepFade = Number(settings.sleepFadeSec);
        settings.sleepFadeSec = Number.isFinite(sleepFade)
            ? Math.max(0, Math.min(600, sleepFade))
            : DEFAULT_SETTINGS.sleepFadeSec;
        settings.smartPlaylists = sanitizeSmartPlaylists(settings.smartPlaylists);
        settings.theme = sanitizeTheme(settings.theme);
        settings.snowEnabled = sanitizeSnowEnabled(settings.snowEnabled);
        settings.snowIntensity = sanitizeSnowIntensity(settings.snowIntensity);
        settings.snowOpacity = sanitizeSnowOpacity(settings.snowOpacity);
        for (const key of MINI_BOOL_KEYS) {
            settings[key] = Boolean(settings[key]);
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
            const crossfade = Number(this.data.settings.crossfadeMs);
            this.data.settings.crossfadeMs = Number.isFinite(crossfade)
                ? Math.max(0, Math.min(300, Math.round(crossfade)))
                : DEFAULT_SETTINGS.crossfadeMs;
            const sleepFade = Number(this.data.settings.sleepFadeSec);
            this.data.settings.sleepFadeSec = Number.isFinite(sleepFade)
                ? Math.max(0, Math.min(600, sleepFade))
                : DEFAULT_SETTINGS.sleepFadeSec;
            this.data.settings.smartPlaylists = sanitizeSmartPlaylists(this.data.settings.smartPlaylists);
            this.data.settings.theme = sanitizeTheme(this.data.settings.theme);
            this.data.settings.snowEnabled = sanitizeSnowEnabled(this.data.settings.snowEnabled);
            this.data.settings.snowIntensity = sanitizeSnowIntensity(this.data.settings.snowIntensity);
            this.data.settings.snowOpacity = sanitizeSnowOpacity(this.data.settings.snowOpacity);
            for (const key of MINI_BOOL_KEYS) {
                this.data.settings[key] = Boolean(this.data.settings[key]);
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

module.exports = {
    Settings,
    DEFAULT_SETTINGS,
    DEFAULT_PLAYBACK,
    THEMES,
    sanitizeTheme,
    sanitizeSnowEnabled,
    sanitizeSnowIntensity,
    sanitizeSnowOpacity,
    sanitizeSmartPlaylists,
    SMART_RULE_TYPES
};
