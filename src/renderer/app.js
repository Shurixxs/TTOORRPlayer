'use strict';

(() => {
    const api = window.playerApi;
    const engine = new window.AudioEngine();

    const $ = (id) => document.getElementById(id);

    const appEl = $('app');
    const viewEl = $('view');
    const sidebarEl = $('sidebar');
    const sidebarPinBtn = $('sidebar-pin-btn');
    const sidebarTrigger = $('sidebar-trigger');
    const searchInput = $('search-input');
    const playlistNav = $('playlist-nav');
    const themeBtn = $('theme-btn');
    const languageBtn = $('language-btn');
    const titlebarTrack = $('titlebar-track');
    const winMinBtn = $('win-min-btn');
    const winMaxBtn = $('win-max-btn');
    const winCloseBtn = $('win-close-btn');
    const themeDialog = $('theme-dialog');
    const themeGrid = $('theme-grid');
    const themeCloseBtn = $('theme-close');
    const THEMES = ['dark', 'light', 'graphite', 'mono', 'glass', 'newyear-dark', 'newyear-light'];
    const NEWYEAR_THEMES = ['newyear-dark', 'newyear-light'];
    const THEME_I18N_KEYS = {
        'newyear-dark': 'theme.newyearDark',
        'newyear-light': 'theme.newyearLight'
    };
    const dropOverlay = $('drop-overlay');
    const dropText = $('drop-text');
    const toastEl = $('toast');

    const coverImg = $('cover-img');
    const coverFallback = $('cover-fallback');
    const trackTitle = $('track-title');
    const trackArtist = $('track-artist');
    const favoriteBtn = $('favorite-btn');
    const shuffleBtn = $('shuffle-btn');
    const prevBtn = $('prev-btn');
    const playBtn = $('play-btn');
    const nextBtn = $('next-btn');
    const repeatBtn = $('repeat-btn');
    const seekBar = $('seek-bar');
    const currentTimeEl = $('current-time');
    const durationTimeEl = $('duration-time');
    const lyricsBtn = $('lyrics-btn');
    const visualizerBtn = $('visualizer-btn');
    const eqBtn = $('eq-btn');
    const findLyricsBtn = $('find-lyrics-btn');
    const queueBtn = $('queue-btn');
    const muteBtn = $('mute-btn');
    const volumeBar = $('volume-bar');
    const visualizerWrap = $('visualizer-wrap');
    const visualizerCanvas = $('visualizer');
    const lyricsPanel = $('lyrics-panel');
    const lyricsBody = $('lyrics-body');
    const lyricsHighlight = $('lyrics-highlight');
    const lyricsBadge = $('lyrics-badge');
    const queuePanel = $('queue-panel');
    const queueBody = $('queue-body');

    const inputDialogEl = $('input-dialog');
    const inputForm = $('input-form');
    const inputTitle = $('input-title');
    const inputMessage = $('input-message');
    const inputField = $('input-field');
    const inputError = $('input-error');
    const inputCancel = $('input-cancel');

    const confirmDialogEl = $('confirm-dialog');
    const confirmTitle = $('confirm-title');
    const confirmMessage = $('confirm-message');
    const confirmOk = $('confirm-ok');

    const transferDialog = $('transfer-dialog');
    const transferBack = $('transfer-back');
    const transferClose = $('transfer-close');
    const transferSteps = {
        source: $('transfer-step-source'),
        yandex: $('transfer-step-yandex'),
        spotify: $('transfer-step-spotify'),
        progress: $('transfer-step-progress'),
        result: $('transfer-step-result')
    };
    const yandexFields = $('yandex-fields');
    const yandexAddMore = $('yandex-add-more');
    const yandexError = $('yandex-error');
    const yandexSubmit = $('yandex-submit');
    const yandexHelpToggle = $('yandex-help-toggle');
    const yandexHelp = $('yandex-help');
    const spotifySubmit = $('spotify-submit');
    const spotifyError = $('spotify-error');
    const spotifyFileInput = $('transfer-spotify-file');
    const spotifyHelpToggle = $('spotify-help-toggle');
    const spotifyInstructions = $('spotify-instructions');
    const transferProgressText = $('transfer-progress-text');
    const transferProgressFill = $('transfer-progress-fill');
    const transferResultTitle = $('transfer-result-title');
    const transferResultList = $('transfer-result-list');
    const transferOpenPlaylist = $('transfer-open-playlist');
    const transferDone = $('transfer-done');
    const yandexAccountStatus = $('yandex-account-status');
    const yandexLoginBtn = $('yandex-login-btn');
    const yandexLogoutBtn = $('yandex-logout-btn');

    const addToPlaylistDialog = $('add-to-playlist-dialog');
    const addToPlaylistList = $('add-to-playlist-list');

    const playlistPickerDialog = $('playlist-picker-dialog');
    const playlistPickerTitle = $('playlist-picker-title');
    const playlistPickerSearch = $('playlist-picker-search');
    const playlistPickerList = $('playlist-picker-list');
    const playlistPickerAdd = $('playlist-picker-add');
    const playlistPickerCancel = $('playlist-picker-cancel');

    const eqDialog = $('eq-dialog');
    const eqEnabledInput = $('eq-enabled');
    const eqPresetSelect = $('eq-preset');
    const eqSlidersEl = $('eq-sliders');
    const eqError = $('eq-error');
    const eqResetBtn = $('eq-reset');
    const eqSaveBtn = $('eq-save');


    const trackMenuDialog = $('track-menu-dialog');
    const trackMenuTitle = $('track-menu-title');
    const trackMenuActions = $('track-menu-actions');
    const trackInfoDialog = $('track-info-dialog');
    const trackInfoBody = $('track-info-body');
    const trackInfoClose = $('track-info-close');
    const libraryProgress = $('library-progress');
    const libraryProgressFill = $('library-progress-fill');
    const miniBtn = $('mini-btn');
    const smartNav = $('smart-nav');
    const newSmartBtn = $('new-smart-btn');
    const smartDialog = $('smart-dialog');
    const smartForm = $('smart-form');
    const smartLabelInput = $('smart-label');
    const smartTypeSelect = $('smart-type');
    const smartParamsEl = $('smart-params');
    const smartError = $('smart-error');
    const smartCancel = $('smart-cancel');
    const trackEditDialog = $('track-edit-dialog');
    const trackEditForm = $('track-edit-form');
    const editTitle = $('edit-title');
    const editArtist = $('edit-artist');
    const editAlbum = $('edit-album');
    const editGenre = $('edit-genre');
    const editYear = $('edit-year');
    const editTrackNo = $('edit-trackno');
    const editLyrics = $('edit-lyrics');
    const editCoverImg = $('edit-cover-img');
    const editCoverFallback = $('edit-cover-fallback');
    const editCoverChoose = $('edit-cover-choose');
    const editCoverRemove = $('edit-cover-remove');
    const editWriteFileRow = $('edit-write-file-row');
    const editWriteFile = $('edit-write-file');
    const editWriteFileHint = $('edit-write-file-hint');
    const editError = $('edit-error');
    const editCancel = $('edit-cancel');
    const editSave = $('edit-save');

    const BUILT_IN_PRESETS = ['flat', 'rock', 'pop', 'jazz', 'classical', 'electronic', 'bass', 'vocal'];

    const SMART_RULE_TYPES = ['top-month', 'forgotten', 'favorites-month', 'by-genre', 'by-year', 'long', 'short'];
    const SMART_QUERY_TYPES = ['top-month', 'forgotten', 'favorites-month'];
    const SMART_PARAM_FIELDS = {
        'top-month': ['days', 'limit'],
        'forgotten': ['days', 'limit'],
        'favorites-month': ['days', 'limit'],
        'by-genre': ['genre', 'limit'],
        'by-year': ['year'],
        'long': ['minSec'],
        'short': ['maxSec']
    };
    const SMART_PARAM_DEFAULTS = {
        days: 30,
        limit: 100,
        genre: '',
        year: new Date().getFullYear(),
        minSec: 300,
        maxSec: 120
    };
    const SMART_PARAM_RANGES = {
        days: [1, 3650],
        limit: [1, 500],
        year: [1000, 9999],
        minSec: [1, 86400],
        maxSec: [1, 86400]
    };
    const STATS_PERIODS = ['month', 'quarter', 'year', 'all'];
    const STATS_PERIOD_DAYS = { month: 30, quarter: 90, year: 365, all: null };

    const state = {
        appVersion: '',
        dataDir: '',
        settings: {},
        playback: {},
        media: { base: '', token: '' },
        online: { ytdlpPath: null, ytdlpVersion: null, cache: { used: 0, count: 0, limitMb: 1024 } },
        tracks: [],
        playlists: [],
        playlistTracks: [],
        displayTracks: [],
        currentView: { type: 'tracks' },
        searchQuery: '',
        sortBy: 'title',
        currentTrackId: null,
        queue: [],
        queueIndex: -1,
        shuffle: false,
        shuffleOrder: [],
        repeat: 'off',
        playing: false,
        activeSidePanel: null,
        lyrics: { synced: false, lines: [], activeIndex: -1 },
        lyricsRenderKey: '',
        lyricsHighlightPlaced: false,
        previewWarnTrackId: null,
        lyricsSearch: { running: false, processed: 0, total: 0, found: 0, notFound: 0, cancelRequested: false },
        lyricsLookupBusy: false,
        sleepEndsAt: 0,
        sleepInterval: null,
        sleepOriginalVolume: null,
        sleepFadeStarted: false,
        sleepMinutes: 30,
        prefetchingIds: new Set(),
        crossfading: false,
        loadToken: 0,
        suppressLoadError: false,
        playEventId: null,
        libraryProgressTimer: null,
        smartTracks: null,
        stats: { period: 'month', loading: false, data: null },
        duplicates: { loading: false, groups: null },
        duplicateKeep: {},
        editingTrackId: null,
        editingCover: undefined,
        trackMenuTrack: null,
        addToPlaylistTrack: null,
        pickerPlaylistId: null,
        pickerSelected: new Set(),
        pendingSeek: null,
        savingTimer: null,
        timeSaveCounter: 0,
        transferBusy: false,
        transferStep: 'source',
        transferPlaylistId: null,
        maximized: false,
        dragCounter: 0,
        visualizerFrame: null,
        eqSaveTimer: null,
        seeking: false,
        initialized: false
    };

    // --- Вспомогательные функции -------------------------------------------

    function themeLabelKey(theme) {
        return THEME_I18N_KEYS[theme] || ('theme.' + theme);
    }

    function isNewyearTheme(theme) {
        return NEWYEAR_THEMES.includes(theme);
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
        return true;
    }

    function sanitizeSnowOpacity(value) {
        if (value === null || value === undefined || typeof value === 'boolean'
                || (typeof value === 'string' && value.trim() === '')) {
            return 70;
        }
        const number = Number(value);
        if (!Number.isFinite(number)) {
            return 70;
        }
        return Math.max(0, Math.min(100, Math.round(number)));
    }

    function sanitizeSnowIntensity(value) {
        if (value === null || value === undefined || typeof value === 'boolean'
                || (typeof value === 'string' && value.trim() === '')) {
            return 30;
        }
        const number = Number(value);
        if (!Number.isFinite(number)) {
            return 30;
        }
        return Math.max(10, Math.min(80, Math.round(number)));
    }

    function t(key, params = {}) {
        const language = state.settings.language === 'en' ? 'en' : 'ru';
        const dict = (window.I18N && window.I18N[language]) || {};
        const fallback = (window.I18N && window.I18N.ru) || {};
        let text = dict[key] !== undefined ? dict[key] : (fallback[key] !== undefined ? fallback[key] : key);
        for (const [name, value] of Object.entries(params)) {
            text = text.replaceAll('{' + name + '}', String(value));
        }
        return text;
    }

    function h(tag, attrs = {}, ...children) {
        const node = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs || {})) {
            if (value === null || value === undefined || value === false) {
                continue;
            }
            if (key === 'class') {
                node.className = value;
            } else if (key === 'dataset') {
                Object.assign(node.dataset, value);
            } else if (key === 'text') {
                node.textContent = value;
            } else if (key === 'style') {
                Object.assign(node.style, value);
            } else if (key.startsWith('on') && typeof value === 'function') {
                node.addEventListener(key.slice(2).toLowerCase(), value);
            } else if (key in node && typeof value !== 'string') {
                node[key] = value;
            } else {
                node.setAttribute(key, value);
            }
        }
        const append = (child) => {
            if (child === null || child === undefined || child === false) {
                return;
            }
            if (Array.isArray(child)) {
                child.forEach(append);
                return;
            }
            node.append(child.nodeType ? child : document.createTextNode(String(child)));
        };
        children.forEach(append);
        return node;
    }

    function icon(name, className = 'icon') {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', className);
        svg.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', '#i-' + name);
        svg.appendChild(use);
        return svg;
    }

    function showToast(message, type = false) {
        toastEl.textContent = message;
        const kind = type === true || type === 'error'
            ? 'error'
            : (type === 'warning' ? 'warning' : '');
        toastEl.classList.toggle('error', kind === 'error');
        toastEl.classList.toggle('warning', kind === 'warning');
        toastEl.hidden = false;
        clearTimeout(showToast.timer);
        showToast.timer = setTimeout(() => {
            toastEl.hidden = true;
        }, kind === 'warning' ? 4500 : 3200);
    }

    async function call(promise) {
        const result = await promise;
        if (!result || result.ok !== true) {
            throw new Error(result && result.error ? result.error : 'Неизвестная ошибка');
        }
        return result;
    }

    function formatTime(seconds) {
        const value = Math.max(0, Math.floor(Number(seconds) || 0));
        const hours = Math.floor(value / 3600);
        const minutes = Math.floor((value % 3600) / 60);
        const secs = value % 60;
        const mm = String(minutes).padStart(hours > 0 ? 2 : 1, '0');
        const ss = String(secs).padStart(2, '0');
        return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
    }

    function formatSize(bytes) {
        const mb = (Number(bytes) || 0) / (1024 * 1024);
        return mb >= 100 ? Math.round(mb) : mb.toFixed(1);
    }

    function updateRangeFill(input) {
        if (!input) {
            return;
        }
        const min = Number(input.min) || 0;
        const max = Number(input.max);
        const value = Number(input.value) || 0;
        const span = Number.isFinite(max) && max > min ? max - min : 100;
        const percent = Math.max(0, Math.min(100, ((value - min) / span) * 100));
        input.style.setProperty('--range-progress', percent + '%');
    }

    function coverUrl(name) {
        if (!name || !state.media.base) {
            return null;
        }
        return `${state.media.base}/c/${state.media.token}/${encodeURIComponent(name)}`;
    }

    function mediaUrl(trackId) {
        if (!state.media.base) {
            return '';
        }
        return `${state.media.base}/m/${state.media.token}/${trackId}?v=${Date.now()}`;
    }

    function getTrackById(id) {
        return state.tracks.find((track) => track.id === id) || null;
    }

    function isYandexTrackUrl(value) {
        try {
            const parsed = new URL(String(value || '').trim());
            const host = parsed.hostname.toLowerCase();
            if (!/^music\.yandex\.(ru|com|kz|ua|by|uz)$/i.test(host)
                    && !/^yandex\.(ru|com|kz|ua|by|uz)$/i.test(host)) {
                return false;
            }
            return /^\/(?:music\/)?album\/\d+\/track\/\d+/i.test(parsed.pathname);
        } catch (error) {
            return false;
        }
    }

    function trackArtistText(track) {
        return track.artist && track.artist.trim()
            ? track.artist
            : t('player.unknownArtist');
    }

    function trackAlbumText(track) {
        return track.album && track.album.trim()
            ? track.album
            : t('player.unknownAlbum');
    }

    function normalizeText(value) {
        return String(value || '').toLowerCase();
    }

    function applyTranslations() {
        document.documentElement.lang = state.settings.language === 'en' ? 'en' : 'ru';
        document.querySelectorAll('[data-i18n]').forEach((node) => {
            node.textContent = t(node.dataset.i18n);
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
            node.setAttribute('placeholder', t(node.dataset.i18nPlaceholder));
        });
        document.querySelectorAll('[data-i18n-title]').forEach((node) => {
            const label = t(node.dataset.i18nTitle);
            node.setAttribute('title', label);
            node.setAttribute('aria-label', label);
            node.dataset.tooltip = label;
        });
        document.querySelectorAll('.topbar-actions .btn.icon-only').forEach((node) => {
            const span = node.querySelector('span[data-i18n]');
            const label = span && span.textContent.trim()
                ? span.textContent.trim()
                : node.dataset.tooltip;
            if (label) {
                node.dataset.tooltip = label;
            }
        });
        dropText.textContent = state.settings.language === 'en'
            ? 'Drop files to add them to the library'
            : 'Отпустите файлы, чтобы добавить их в библиотеку';
        updateWindowControls();
        updatePinUi();
        if (smartNav) {
            renderSmartNav();
        }
        if (!yandexAccountBusy) {
            updateYandexAccountUi(yandexAccountLoggedIn, false);
        }
    }

    function applyTheme() {
        const theme = THEMES.includes(state.settings.theme) ? state.settings.theme : 'dark';
        document.documentElement.dataset.theme = theme;
        document.documentElement.classList.toggle(
            'grayscale-covers',
            theme === 'mono' && state.settings.monoGrayscale !== false);
        themeBtn.querySelector('use').setAttribute('href', '#i-palette');
        if (themeGrid) {
            renderThemeGrid();
        }
        updateSnowForTheme(theme);
    }

    function applyWindowAppearance() {
        const raw = Number(state.settings.windowOpacity);
        const opacity = Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) : 100;
        const blurred = opacity < 100 && state.settings.windowBlur !== false;
        document.documentElement.style.setProperty('--win-alpha', String(opacity / 100));
        document.documentElement.classList.toggle('window-transparent', opacity < 100);
        document.documentElement.classList.toggle('window-blur', blurred);
    }

    // --- Новогодний снег (фон под панелями) --------------------------------

    const SNOW_PALETTES = {
        'newyear-dark': ['#FFFFFF', '#EAF4FF', '#C7E4F7'],
        'newyear-light': ['#7FB0D0', '#A9CDE3', '#5C97BC']
    };

    let snowCanvas = null;
    let snowCtx = null;
    let snowParticles = [];
    let snowRafId = null;
    let snowLastTime = 0;
    let snowWidth = 0;
    let snowHeight = 0;
    let snowEnabled = true;
    let snowIntensity = 30;
    let snowOpacity = 0.7;

    function currentTheme() {
        return document.documentElement.dataset.theme;
    }

    function readSnowSettings() {
        snowEnabled = sanitizeSnowEnabled(state.settings.snowEnabled);
        snowIntensity = sanitizeSnowIntensity(state.settings.snowIntensity);
        snowOpacity = sanitizeSnowOpacity(state.settings.snowOpacity) / 100;
    }

    function shouldSnowRun() {
        return isNewyearTheme(currentTheme())
            && snowEnabled
            && snowIntensity > 0
            && snowOpacity > 0;
    }

    function pauseSnow() {
        if (snowRafId !== null) {
            cancelAnimationFrame(snowRafId);
            snowRafId = null;
        }
        if (snowCtx && snowCanvas) {
            snowCtx.clearRect(0, 0, snowWidth, snowHeight);
        }
    }

    function syncSnowSettings() {
        readSnowSettings();
        const theme = currentTheme();
        if (!isNewyearTheme(theme)) {
            stopSnow();
            return;
        }
        if (!shouldSnowRun()) {
            if (snowCanvas) {
                pauseSnow();
            }
            return;
        }
        if (!snowCanvas || !snowCtx) {
            createSnowCanvas(theme);
        } else if (snowParticles.length !== snowIntensity) {
            initSnowParticles(theme);
        }
        if (!document.hidden) {
            startSnowLoop();
        }
    }

    function resizeSnow() {
        if (!snowCanvas || !snowCtx) {
            return;
        }
        snowWidth = Math.max(1, window.innerWidth);
        snowHeight = Math.max(1, window.innerHeight);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        snowCanvas.width = Math.max(1, Math.round(snowWidth * dpr));
        snowCanvas.height = Math.max(1, Math.round(snowHeight * dpr));
        snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        for (const particle of snowParticles) {
            particle.x = ((particle.x % snowWidth) + snowWidth) % snowWidth;
            particle.y = ((particle.y % snowHeight) + snowHeight) % snowHeight;
        }
    }

    function tintSnowParticles(theme) {
        const palette = SNOW_PALETTES[theme] || SNOW_PALETTES['newyear-dark'];
        const isDark = theme !== 'newyear-light';
        for (const particle of snowParticles) {
            particle.color = palette[Math.floor(Math.random() * palette.length)];
            particle.alpha = isDark
                ? 0.62 + Math.random() * 0.28
                : 0.46 + Math.random() * 0.34;
        }
    }

    function initSnowParticles(theme) {
        const count = Math.max(10, Math.min(80, snowIntensity));
        snowParticles = [];
        for (let index = 0; index < count; index += 1) {
            snowParticles.push({
                x: Math.random() * snowWidth,
                y: Math.random() * snowHeight,
                radius: 1 + Math.random() * 2.5,
                speed: 14 + Math.random() * 36,
                drift: 8 + Math.random() * 24,
                phase: Math.random() * Math.PI * 2,
                twinkle: 0.5 + Math.random() * 0.9,
                alpha: 0.5,
                color: '#FFFFFF'
            });
        }
        tintSnowParticles(theme);
    }

    function createSnowCanvas(theme) {
        snowCanvas = document.createElement('canvas');
        snowCanvas.id = 'snow-layer';
        snowCanvas.className = 'snow-layer';
        snowCanvas.setAttribute('aria-hidden', 'true');
        document.body.prepend(snowCanvas);
        snowCtx = snowCanvas.getContext('2d');
        resizeSnow();
        initSnowParticles(theme);
        window.addEventListener('resize', resizeSnow);
    }

    function stopSnow() {
        if (snowRafId !== null) {
            cancelAnimationFrame(snowRafId);
            snowRafId = null;
        }
        window.removeEventListener('resize', resizeSnow);
        if (snowCanvas) {
            snowCanvas.remove();
        }
        snowCanvas = null;
        snowCtx = null;
        snowParticles = [];
        snowLastTime = 0;
    }

    function drawSnow(now) {
        snowRafId = null;
        if (!snowCanvas || !snowCtx || document.hidden || !shouldSnowRun()) {
            return;
        }
        const dt = snowLastTime ? Math.min(0.05, (now - snowLastTime) / 1000) : 0.016;
        snowLastTime = now;
        snowCtx.clearRect(0, 0, snowWidth, snowHeight);
        if (snowOpacity > 0.001) {
            const time = now / 1000;
            for (const particle of snowParticles) {
                particle.y += particle.speed * dt;
                if (particle.y - particle.radius > snowHeight) {
                    particle.y = -particle.radius;
                    particle.x = Math.random() * snowWidth;
                }
                const x = particle.x + Math.sin(time * particle.twinkle + particle.phase) * particle.drift;
                snowCtx.globalAlpha = particle.alpha * snowOpacity;
                snowCtx.fillStyle = particle.color;
                snowCtx.beginPath();
                snowCtx.arc(x, particle.y, particle.radius, 0, Math.PI * 2);
                snowCtx.fill();
            }
            snowCtx.globalAlpha = 1;
        }
        snowRafId = requestAnimationFrame(drawSnow);
    }

    function startSnowLoop() {
        if (snowRafId !== null || !snowCanvas || !snowCtx || document.hidden
                || !shouldSnowRun()) {
            return;
        }
        snowLastTime = 0;
        snowRafId = requestAnimationFrame(drawSnow);
    }

    function updateSnowForTheme(theme) {
        if (!isNewyearTheme(theme)) {
            stopSnow();
            return;
        }
        readSnowSettings();
        if (!shouldSnowRun()) {
            if (snowCanvas) {
                pauseSnow();
            }
            return;
        }
        if (!snowCanvas || !snowCtx) {
            createSnowCanvas(theme);
        } else {
            tintSnowParticles(theme);
            if (snowParticles.length !== snowIntensity) {
                initSnowParticles(theme);
            }
        }
        if (!document.hidden) {
            startSnowLoop();
        }
    }

    function handleVisibilityChange() {
        if (document.hidden) {
            if (snowRafId !== null) {
                cancelAnimationFrame(snowRafId);
                snowRafId = null;
            }
            return;
        }
        const theme = currentTheme();
        if (isNewyearTheme(theme)) {
            updateSnowForTheme(theme);
        }
    }

    let sidebarCloseTimer = null;

    function updatePinUi() {
        if (!sidebarPinBtn) {
            return;
        }
        const pinned = document.body.classList.contains('sidebar-pinned');
        sidebarPinBtn.classList.toggle('active', pinned);
        sidebarPinBtn.setAttribute('aria-pressed', String(pinned));
        const key = pinned ? 'sidebar.unpin' : 'sidebar.pin';
        sidebarPinBtn.dataset.i18nTitle = key;
        sidebarPinBtn.setAttribute('title', t(key));
        sidebarPinBtn.setAttribute('aria-label', t(key));
    }

    function applySidebarMode() {
        const enabled = state.settings.autoHideSidebar !== false;
        document.body.classList.toggle('sidebar-autohide', enabled);
        if (!enabled) {
            clearTimeout(sidebarCloseTimer);
            document.body.classList.remove('sidebar-open', 'sidebar-pinned');
            updatePinUi();
            return;
        }
        const pinned = Boolean(state.settings.sidebarPinned);
        document.body.classList.toggle('sidebar-pinned', pinned);
        if (pinned) {
            clearTimeout(sidebarCloseTimer);
            document.body.classList.add('sidebar-open');
        }
        updatePinUi();
    }

    function openSidebar() {
        if (!document.body.classList.contains('sidebar-autohide')) {
            return;
        }
        clearTimeout(sidebarCloseTimer);
        document.body.classList.add('sidebar-open');
    }

    function closeSidebarSoon(delay = 260) {
        if (!document.body.classList.contains('sidebar-autohide')
                || document.body.classList.contains('sidebar-pinned')) {
            return;
        }
        clearTimeout(sidebarCloseTimer);
        sidebarCloseTimer = setTimeout(() => {
            if (!document.body.classList.contains('sidebar-pinned')) {
                if (sidebarEl.contains(document.activeElement) && typeof document.activeElement.blur === 'function') {
                    document.activeElement.blur();
                }
                document.body.classList.remove('sidebar-open');
            }
        }, delay);
    }

    function pinSidebar() {
        if (!document.body.classList.contains('sidebar-autohide')) {
            return;
        }
        clearTimeout(sidebarCloseTimer);
        document.body.classList.add('sidebar-open', 'sidebar-pinned');
        updatePinUi();
        updateSettings({ sidebarPinned: true });
    }

    function unpinSidebar() {
        if (!document.body.classList.contains('sidebar-pinned')) {
            return;
        }
        document.body.classList.remove('sidebar-pinned');
        updatePinUi();
        updateSettings({ sidebarPinned: false });
        if (sidebarEl.matches(':hover') || sidebarEl.contains(document.activeElement)) {
            clearTimeout(sidebarCloseTimer);
        } else {
            closeSidebarSoon(0);
        }
    }

    function updateWindowControls() {
        if (!winMaxBtn) {
            return;
        }
        winMaxBtn.querySelector('use').setAttribute(
            'href', state.maximized ? '#i-win-restore' : '#i-win-max');
        winMaxBtn.setAttribute('title', t(state.maximized ? 'win.restore' : 'win.maximize'));
        winMaxBtn.setAttribute('aria-label', t(state.maximized ? 'win.restore' : 'win.maximize'));
        winMinBtn.setAttribute('title', t('win.minimize'));
        winMinBtn.setAttribute('aria-label', t('win.minimize'));
        winCloseBtn.setAttribute('title', t('win.close'));
        winCloseBtn.setAttribute('aria-label', t('win.close'));
    }

    function renderThemeGrid() {
        if (!themeGrid) {
            return;
        }
        themeGrid.replaceChildren();
        const current = THEMES.includes(state.settings.theme) ? state.settings.theme : 'dark';
        for (const theme of THEMES) {
            const active = current === theme;
            const label = t(themeLabelKey(theme));
            themeGrid.append(h('button', {
                type: 'button',
                class: 'theme-card' + (active ? ' active' : ''),
                title: label,
                'aria-pressed': String(active),
                dataset: { theme },
                onclick: () => selectTheme(theme)
            },
                h('div', { class: 'theme-preview ' + theme, dataset: { theme } }),
                h('span', { class: 'theme-name', text: label + (active ? ' ✓' : '') })
            ));
        }
    }

    async function selectTheme(theme) {
        if (!THEMES.includes(theme)) {
            return;
        }
        const result = await updateSettings({ theme });
        if (result) {
            applyTheme();
            if (state.currentView.type === 'settings') {
                renderSettingsView();
            }
        }
    }

    function openThemeDialog() {
        renderThemeGrid();
        if (themeDialog.open) {
            return;
        }
        themeDialog.returnValue = '';
        themeDialog.showModal();
    }

    function animateView() {
        viewEl.classList.remove('view-enter');
        void viewEl.offsetWidth;
        viewEl.classList.add('view-enter');
    }

    // --- Загрузка данных ---------------------------------------------------

    async function refreshTracks() {
        const result = await call(api.getTracks());
        state.tracks = result.tracks || [];
        const current = getTrackById(state.currentTrackId);
        if (current) {
            updatePlayerTrackInfo(current);
        }
    }

    async function refreshPlaylists() {
        const result = await call(api.listPlaylists());
        state.playlists = result.playlists || [];
        renderPlaylistNav();
    }

    async function refreshAll() {
        await Promise.all([refreshTracks(), refreshPlaylists()]);
        if (state.currentView.type === 'playlist') {
            await loadPlaylistTracks(state.currentView.id);
        } else if (state.currentView.type === 'smart') {
            const rule = getSmartRule(state.currentView.id);
            if (rule && SMART_QUERY_TYPES.includes(rule.type)) {
                await loadSmartTracks(rule);
            }
        } else if (state.currentView.type === 'stats') {
            await loadStatsData();
        } else if (state.currentView.type === 'duplicates') {
            await loadDuplicates();
        }
        renderCurrentView();
        updateQueuePanel();
        updateLyricsPanel();
    }

    async function loadPlaylistTracks(playlistId) {
        try {
            const result = await call(api.getPlaylistTracks(playlistId));
            if (state.currentView.type === 'playlist' && state.currentView.id === playlistId) {
                state.playlistTracks = result.tracks || [];
            }
        } catch (error) {
            if (state.currentView.type === 'playlist' && state.currentView.id === playlistId) {
                state.playlistTracks = [];
            }
        }
    }

    function renderPlaylistNav() {
        playlistNav.replaceChildren();
        for (const playlist of state.playlists) {
            const active = state.currentView.type === 'playlist' && state.currentView.id === playlist.id;
            playlistNav.appendChild(h('button', {
                class: 'nav-item' + (active ? ' active' : ''),
                title: playlist.name,
                onclick: () => openView({ type: 'playlist', id: playlist.id })
            }, icon('queue'), h('span', { text: playlist.name })));
        }
    }

    // --- Умные плейлисты ---------------------------------------------------

    function getSmartRules() {
        return Array.isArray(state.settings.smartPlaylists) ? state.settings.smartPlaylists : [];
    }

    function getSmartRule(id) {
        return getSmartRules().find((rule) => rule.id === id) || null;
    }

    function smartRuleLabel(rule) {
        if (!rule) {
            return '';
        }
        return rule.label && String(rule.label).trim()
            ? String(rule.label).trim()
            : t('smart.type.' + rule.type);
    }

    function smartRuleSummary(rule) {
        const params = (rule && rule.params) || {};
        const days = Number(params.days) || 30;
        const limit = Number(params.limit) || 100;
        switch (rule ? rule.type : '') {
            case 'top-month': return t('smart.summary.top', { days, limit });
            case 'forgotten': return t('smart.summary.forgotten', { days, limit });
            case 'favorites-month': return t('smart.summary.favorites', { days, limit });
            case 'by-genre': return String(params.genre || '');
            case 'by-year': return String(params.year ?? '');
            case 'long': return t('smart.summary.long', { sec: Number(params.minSec) || 300 });
            case 'short': return t('smart.summary.short', { sec: Number(params.maxSec) || 120 });
            default: return '';
        }
    }

    function renderSmartNav() {
        if (!smartNav) {
            return;
        }
        smartNav.replaceChildren();
        for (const rule of getSmartRules()) {
            const active = state.currentView.type === 'smart' && state.currentView.id === rule.id;
            const label = smartRuleLabel(rule);
            const button = h('button', {
                class: 'nav-item' + (active ? ' active' : ''),
                title: label,
                dataset: { smartId: rule.id },
                onclick: () => openView({ type: 'smart', id: rule.id })
            }, icon('sparkles'), h('span', { text: label }));
            button.addEventListener('contextmenu', (event) => {
                event.preventDefault();
                openSmartRuleMenu(rule);
            });
            smartNav.appendChild(button);
        }
    }

    async function saveSmartPlaylists(nextList) {
        const result = await updateSettings({ smartPlaylists: nextList });
        if (!result) {
            return false;
        }
        renderSmartNav();
        return true;
    }

    async function addSmartRule(rule) {
        const next = getSmartRules().concat([rule]);
        if (!await saveSmartPlaylists(next)) {
            return;
        }
        showToast(t('smart.added'));
        if (state.currentView.type === 'settings') {
            renderSettingsView();
        } else {
            openView({ type: 'smart', id: rule.id });
        }
    }

    async function removeSmartRule(id) {
        const rule = getSmartRule(id);
        if (!rule) {
            return;
        }
        const confirmed = await confirmDialog(
            t('smart.delete'),
            t('smart.deleteConfirm', { name: smartRuleLabel(rule) }),
            t('common.delete'));
        if (!confirmed) {
            return;
        }
        const next = getSmartRules().filter((item) => item.id !== id);
        if (!await saveSmartPlaylists(next)) {
            return;
        }
        showToast(t('smart.deleted'));
        if (state.currentView.type === 'smart' && state.currentView.id === id) {
            state.smartTracks = null;
            openView({ type: 'tracks' });
        } else if (state.currentView.type === 'settings') {
            renderSettingsView();
        } else {
            renderCurrentView();
        }
    }

    async function renameSmartRule(id) {
        const rule = getSmartRule(id);
        if (!rule) {
            return;
        }
        const name = await inputDialog({
            title: t('smart.renameTitle'),
            value: rule.label || '',
            placeholder: t('smart.labelPlaceholder')
        });
        if (!name) {
            return;
        }
        const next = getSmartRules().map((item) => (
            item.id === id ? Object.assign({}, item, { label: name.trim().slice(0, 80) }) : item
        ));
        if (!await saveSmartPlaylists(next)) {
            return;
        }
        showToast(t('smart.renamed'));
        if (state.currentView.type === 'settings') {
            renderSettingsView();
        } else {
            renderCurrentView();
        }
    }

    function openSmartRuleMenu(rule) {
        trackMenuTitle.textContent = smartRuleLabel(rule);
        trackMenuActions.replaceChildren();
        const addAction = (iconName, label, onClick, danger = false) => {
            trackMenuActions.append(h('button', {
                class: 'menu-action' + (danger ? ' danger' : ''),
                onclick: async () => {
                    trackMenuDialog.close();
                    await onClick();
                }
            }, icon(iconName), h('span', { text: label })));
        };
        addAction('edit', t('common.rename'), () => renameSmartRule(rule.id));
        addAction('trash', t('smart.delete'), () => removeSmartRule(rule.id), true);
        if (!trackMenuDialog.open) {
            trackMenuDialog.showModal();
        }
    }

    function renderSmartParams() {
        if (!smartParamsEl || !smartTypeSelect) {
            return;
        }
        smartParamsEl.replaceChildren();
        const type = smartTypeSelect.value;
        const fields = SMART_PARAM_FIELDS[type] || [];
        for (const key of fields) {
            const isText = key === 'genre';
            const range = SMART_PARAM_RANGES[key] || null;
            const input = h('input', {
                class: 'text-input smart-param-input',
                type: isText ? 'text' : 'number',
                min: !isText && range ? String(range[0]) : null,
                max: !isText && range ? String(range[1]) : null,
                step: isText ? null : '1',
                value: String(SMART_PARAM_DEFAULTS[key]),
                placeholder: isText ? t('smart.genrePlaceholder') : null,
                dataset: { paramKey: key }
            });
            smartParamsEl.append(h('label', { class: 'smart-param-row' },
                h('span', { text: t('smart.param.' + key) }),
                input
            ));
        }
    }

    function openSmartDialog() {
        if (!smartDialog) {
            return;
        }
        smartLabelInput.value = '';
        smartTypeSelect.replaceChildren(...SMART_RULE_TYPES.map((type) => h('option', {
            value: type,
            text: t('smart.type.' + type)
        })));
        smartTypeSelect.value = SMART_RULE_TYPES[0];
        renderSmartParams();
        smartError.textContent = '';
        if (!smartDialog.open) {
            smartDialog.showModal();
        }
        smartLabelInput.focus();
    }

    function collectSmartRuleFromDialog() {
        const type = smartTypeSelect.value;
        if (!SMART_RULE_TYPES.includes(type)) {
            return null;
        }
        const params = {};
        for (const key of SMART_PARAM_FIELDS[type] || []) {
            const input = smartParamsEl.querySelector('[data-param-key="' + key + '"]');
            const raw = input ? input.value : '';
            if (key === 'genre') {
                const genre = String(raw || '').trim().slice(0, 100);
                if (!genre) {
                    smartError.textContent = t('smart.errGenre');
                    if (input) {
                        input.focus();
                    }
                    return null;
                }
                params.genre = genre;
                continue;
            }
            const range = SMART_PARAM_RANGES[key];
            const number = Number(raw);
            if (!Number.isFinite(number)) {
                smartError.textContent = t('smart.errNumber');
                if (input) {
                    input.focus();
                }
                return null;
            }
            params[key] = Math.max(range[0], Math.min(range[1], Math.round(number)));
        }
        const label = smartLabelInput.value.trim().slice(0, 80);
        const id = 'sp-' + Date.now().toString(36) + '-'
            + Math.floor(Math.random() * 1679616).toString(36);
        return { id, type, label, params };
    }

    function buildSmartTracks(rule) {
        const params = rule.params || {};
        if (SMART_QUERY_TYPES.includes(rule.type)) {
            const data = state.smartTracks;
            if (!data || data.ruleId !== rule.id || !Array.isArray(data.tracks)) {
                return [];
            }
            return data.tracks.map((track) => getTrackById(track.id) || track);
        }
        const limit = Math.max(0, Math.min(1000, Math.round(Number(params.limit) || 0)));
        let list = [];
        if (rule.type === 'by-genre') {
            const genre = normalizeText(params.genre || '').trim();
            if (!genre) {
                return [];
            }
            list = state.tracks.filter((track) => normalizeText(track.genre || '').includes(genre));
        } else if (rule.type === 'by-year') {
            const year = Number(params.year);
            list = state.tracks.filter((track) => track.year !== null && track.year !== undefined
                && Number(track.year) === year);
        } else if (rule.type === 'long') {
            const minSec = Number(params.minSec) || 300;
            list = state.tracks.filter((track) => (Number(track.duration) || 0) > minSec);
        } else if (rule.type === 'short') {
            const maxSec = Number(params.maxSec) || 120;
            list = state.tracks.filter((track) => {
                const duration = Number(track.duration) || 0;
                return duration > 0 && duration < maxSec;
            });
        }
        if (limit > 0) {
            list = list.slice(0, limit);
        }
        return list;
    }

    async function loadSmartTracks(rule) {
        if (!rule || !SMART_QUERY_TYPES.includes(rule.type)) {
            return;
        }
        try {
            const result = await call(api.getSmartTracks(rule.type, rule.params || {}));
            if (state.currentView.type === 'smart' && state.currentView.id === rule.id) {
                state.smartTracks = { ruleId: rule.id, tracks: result.tracks || [] };
            }
        } catch (error) {
            if (state.currentView.type === 'smart' && state.currentView.id === rule.id) {
                state.smartTracks = { ruleId: rule.id, tracks: [] };
                showToast(t('status.error', { message: error.message }), true);
            }
        }
    }

    function updateNavActive() {
        document.querySelectorAll('.sidebar .nav-item[data-view]').forEach((button) => {
            const active = state.currentView.type === button.dataset.view;
            button.classList.toggle('active', active);
        });
        const playlistButtons = [...playlistNav.querySelectorAll('.nav-item')];
        for (const button of playlistButtons) {
            button.classList.remove('active');
        }
        if (state.currentView.type === 'playlist') {
            const index = state.playlists.findIndex((item) => item.id === state.currentView.id);
            if (index >= 0 && playlistButtons[index]) {
                playlistButtons[index].classList.add('active');
            }
        }
        if (smartNav) {
            smartNav.querySelectorAll('.nav-item[data-smart-id]').forEach((button) => {
                button.classList.toggle('active', state.currentView.type === 'smart'
                    && button.dataset.smartId === state.currentView.id);
            });
        }
    }

    // --- Просмотры ---------------------------------------------------------

    function openView(view) {
        state.currentView = view;
        state.searchQuery = '';
        searchInput.value = '';
        updateNavActive();
        if (view.type === 'settings') {
            refreshYandexAccount();
        }
        if (view.type === 'playlist') {
            loadPlaylistTracks(view.id).then(renderCurrentView);
        } else if (view.type === 'smart') {
            const rule = getSmartRule(view.id);
            if (rule && SMART_QUERY_TYPES.includes(rule.type)) {
                loadSmartTracks(rule).then(renderCurrentView);
            } else {
                state.smartTracks = null;
                renderCurrentView();
            }
        } else if (view.type === 'stats') {
            loadStatsData().then(renderCurrentView);
            renderCurrentView();
        } else if (view.type === 'duplicates') {
            loadDuplicates().then(renderCurrentView);
            renderCurrentView();
        } else {
            renderCurrentView();
        }
    }

    function getViewTracks() {
        const query = normalizeText(state.searchQuery.trim());
        let tracks = [];
        const view = state.currentView;
        if (view.type === 'playlist') {
            tracks = state.playlistTracks.slice();
        } else if (view.type === 'smart') {
            const rule = getSmartRule(view.id);
            tracks = rule ? buildSmartTracks(rule) : [];
        } else if (view.type === 'favorites') {
            tracks = state.tracks.filter((track) => track.favorite);
        } else if (view.type === 'recent-added') {
            tracks = state.tracks.slice().sort((a, b) => String(b.addedAt).localeCompare(String(a.addedAt)));
            tracks = tracks.slice(0, 100);
        } else if (view.type === 'recent-played') {
            tracks = state.tracks
                .filter((track) => track.lastPlayed)
                .sort((a, b) => String(b.lastPlayed).localeCompare(String(a.lastPlayed)))
                .slice(0, 100);
        } else if (view.type === 'album') {
            tracks = state.tracks.filter((track) => trackAlbumText(track) === view.album);
        } else if (view.type === 'artist') {
            tracks = state.tracks.filter((track) => trackArtistText(track) === view.artist);
        } else {
            tracks = state.tracks.slice();
        }
        if (query) {
            tracks = tracks.filter((track) => (
                normalizeText(track.title).includes(query)
                || normalizeText(track.artist).includes(query)
                || normalizeText(track.album).includes(query)
                || normalizeText(track.genre).includes(query)
            ));
        }
        if (view.type !== 'playlist' && view.type !== 'smart') {
            const sortBy = state.sortBy;
            tracks.sort((a, b) => {
                if (sortBy === 'artist') {
                    return trackArtistText(a).localeCompare(trackArtistText(b))
                        || a.title.localeCompare(b.title);
                }
                if (sortBy === 'album') {
                    return trackAlbumText(a).localeCompare(trackAlbumText(b))
                        || a.title.localeCompare(b.title);
                }
                if (sortBy === 'duration') {
                    return (a.duration || 0) - (b.duration || 0);
                }
                if (sortBy === 'added') {
                    return String(b.addedAt).localeCompare(String(a.addedAt));
                }
                return a.title.localeCompare(b.title)
                    || trackArtistText(a).localeCompare(trackArtistText(b));
            });
        }
        return tracks;
    }

    function renderCurrentView() {
        updateNavActive();
        if (state.currentView.type === 'settings') {
            renderSettingsView();
            return;
        }
        if (state.currentView.type === 'albums') {
            renderCardView('albums');
            return;
        }
        if (state.currentView.type === 'artists') {
            renderCardView('artists');
            return;
        }
        if (state.currentView.type === 'stats') {
            renderStatsView();
            return;
        }
        if (state.currentView.type === 'duplicates') {
            renderDuplicatesView();
            return;
        }
        renderTracksView();
    }

    function viewTitle() {
        const view = state.currentView;
        switch (view.type) {
            case 'tracks': return t('tracks.title');
            case 'favorites': return t('favorites.title');
            case 'recent-added': return t('smart.recentAdded');
            case 'recent-played': return t('smart.recentPlayed');
            case 'stats': return t('stats.title');
            case 'duplicates': return t('duplicates.title');
            case 'album': return view.album;
            case 'artist': return view.artist;
            case 'smart': {
                const rule = getSmartRule(view.id);
                return rule ? smartRuleLabel(rule) : t('nav.smart');
            }
            case 'playlist': {
                const playlist = state.playlists.find((item) => item.id === view.id);
                return playlist ? playlist.name : t('playlists.title');
            }
            default: return t('app.name');
        }
    }

    // --- Статистика прослушиваний ------------------------------------------

    function formatStatsTime(seconds) {
        const total = Math.max(0, Math.round(Number(seconds) || 0));
        const hours = Math.floor(total / 3600);
        const minutes = Math.floor((total % 3600) / 60);
        const secs = total % 60;
        if (hours > 0) {
            return t('stats.hours', { count: hours })
                + (minutes > 0 ? ' ' + t('stats.minutes', { count: minutes }) : '');
        }
        if (minutes > 0) {
            return t('stats.minutes', { count: minutes })
                + (secs > 0 ? ' ' + t('stats.seconds', { count: secs }) : '');
        }
        return t('stats.seconds', { count: total });
    }

    function formatStatsDay(day) {
        const value = String(day || '');
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return value.slice(8, 10) + '.' + value.slice(5, 7) + '.' + value.slice(0, 4);
        }
        return value || '—';
    }

    function formatStatsRange(range) {
        if (!range || !range.from) {
            return t('stats.period.all');
        }
        const from = new Date(range.from);
        const to = range.to ? new Date(range.to) : new Date();
        const fmt = (date) => {
            if (Number.isNaN(date.getTime())) {
                return '—';
            }
            const dd = String(date.getDate()).padStart(2, '0');
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            return dd + '.' + mm + '.' + date.getFullYear();
        };
        return fmt(from) + ' — ' + fmt(to);
    }

    async function loadStatsData() {
        const period = STATS_PERIODS.includes(state.stats.period) ? state.stats.period : 'month';
        state.stats.period = period;
        const days = STATS_PERIOD_DAYS[period];
        const to = new Date();
        const from = days ? new Date(to.getTime() - days * 86400000) : null;
        const range = {
            from: from ? from.toISOString() : null,
            to: to.toISOString()
        };
        state.stats.loading = true;
        try {
            const [listening, artists, genres, byDay, forgotten] = await Promise.all([
                call(api.getListeningStats(range)),
                call(api.getTopArtists(Object.assign({ limit: 10 }, range))),
                call(api.getTopGenres(Object.assign({ limit: 10 }, range))),
                call(api.getListeningByDay(range)),
                call(api.getSmartTracks('forgotten', { days: 30, limit: 10 }))
            ]);
            if (state.currentView.type === 'stats' && state.stats.period === period) {
                state.stats.data = {
                    period,
                    range,
                    listening: listening.stats || {},
                    artists: artists.artists || [],
                    genres: genres.genres || [],
                    byDay: byDay.days || [],
                    forgotten: forgotten.tracks || []
                };
            }
        } catch (error) {
            if (state.currentView.type === 'stats' && state.stats.period === period) {
                state.stats.data = null;
                showToast(t('status.error', { message: error.message }), true);
            }
        } finally {
            if (state.currentView.type === 'stats' && state.stats.period === period) {
                state.stats.loading = false;
            }
        }
    }

    function renderStatsView() {
        const period = STATS_PERIODS.includes(state.stats.period) ? state.stats.period : 'month';
        const data = state.stats.data && state.stats.data.period === period ? state.stats.data : null;

        const periodSelect = h('select', {
            class: 'select-input stats-period',
            'aria-label': t('stats.periodLabel'),
            onchange: (event) => {
                const next = STATS_PERIODS.includes(event.target.value) ? event.target.value : 'month';
                state.stats.period = next;
                const pending = loadStatsData();
                renderCurrentView();
                pending.then(renderCurrentView);
            }
        }, ...STATS_PERIODS.map((key) => h('option', {
            value: key,
            text: t('stats.period.' + key)
        })));
        periodSelect.value = period;

        const header = h('div', { class: 'view-header' },
            h('div', {},
                h('h1', { class: 'view-title', text: t('stats.title') }),
                h('div', {
                    class: 'view-subtitle',
                    text: data ? formatStatsRange(data.range) : t('stats.subtitle')
                })
            ),
            h('div', { class: 'view-actions' }, periodSelect)
        );
        const nodes = [header];

        if (!data) {
            nodes.push(h('div', { class: 'empty-state' },
                icon('visualizer'),
                h('div', { text: state.stats.loading ? t('stats.loading') : t('stats.empty') })
            ));
            viewEl.replaceChildren(...nodes);
            animateView();
            return;
        }

        const listening = data.listening || {};
        if (!(Number(listening.events) > 0)) {
            nodes.push(h('div', { class: 'empty-state' },
                icon('visualizer'),
                h('div', { text: t('stats.empty') })
            ));
            viewEl.replaceChildren(...nodes);
            animateView();
            return;
        }

        const statTile = (label, value, wide = false) => h('div', {
            class: 'stats-tile' + (wide ? ' stats-tile-wide' : '')
        },
            h('span', { class: 'stats-tile-label', text: label }),
            h('span', { class: 'stats-tile-value', text: value })
        );

        const totalCard = h('div', { class: 'settings-card stats-card stats-card-wide' },
            h('h3', { text: t('stats.total.title') }),
            h('div', { class: 'stats-total-grid' },
                statTile(t('stats.total.time'), formatStatsTime(listening.totalSec), true),
                statTile(t('stats.total.events'), String(Number(listening.events) || 0)),
                statTile(t('stats.total.unique'), String(Number(listening.uniqueTracks) || 0)),
                statTile(t('stats.total.completed'), String(Number(listening.completed) || 0)),
                statTile(t('stats.total.skipped'), String(Number(listening.skipped) || 0))
            ),
            h('div', { class: 'setting-hint', text: t('stats.totalHint') })
        );

        const rankCard = (title, items, labelOf) => {
            const card = h('div', { class: 'settings-card stats-card' }, h('h3', { text: title }));
            if (!items.length) {
                card.append(h('div', { class: 'muted', text: t('stats.noData') }));
                return card;
            }
            const maxPlays = Math.max(1, ...items.map((item) => Number(item.plays) || 0));
            const list = h('div', { class: 'stats-rank-list' });
            items.forEach((item, index) => {
                const plays = Number(item.plays) || 0;
                const completed = Number(item.completed) || 0;
                const percent = Math.max(3, Math.min(100, Math.round((plays / maxPlays) * 100)));
                list.append(h('div', {
                    class: 'stats-rank-row',
                    title: t('stats.dayTitle', {
                        day: labelOf(item),
                        plays,
                        completed,
                        time: formatStatsTime(item.timeSec)
                    })
                },
                    h('span', { class: 'stats-rank-index', text: String(index + 1) }),
                    h('div', { class: 'stats-rank-main' },
                        h('span', { class: 'stats-rank-name', text: labelOf(item) }),
                        h('div', { class: 'stats-rank-bar' },
                            h('span', { style: { width: percent + '%' } })
                        )
                    ),
                    h('span', {
                        class: 'stats-rank-meta',
                        text: t('stats.rowMeta', { completed, time: formatStatsTime(item.timeSec) })
                    })
                ));
            });
            card.append(list);
            return card;
        };

        const artistsCard = rankCard(t('stats.topArtists'), data.artists || [], (item) => (
            item.artist && String(item.artist).trim() ? item.artist : t('player.unknownArtist')
        ));
        const genresCard = rankCard(t('stats.topGenres'), data.genres || [], (item) => (
            item.genre && String(item.genre).trim() ? item.genre : t('stats.noGenre')
        ));

        const dayCard = h('div', { class: 'settings-card stats-card' }, h('h3', { text: t('stats.byDay') }));
        const days = (data.byDay || []).slice(-31);
        if (!days.length) {
            dayCard.append(h('div', { class: 'muted', text: t('stats.noData') }));
        } else {
            const maxPlays = Math.max(1, ...days.map((entry) => Number(entry.plays) || 0));
            const dayList = h('div', { class: 'stats-day-list' });
            days.forEach((entry) => {
                const plays = Number(entry.plays) || 0;
                const percent = Math.max(3, Math.min(100, Math.round((plays / maxPlays) * 100)));
                dayList.append(h('div', {
                    class: 'stats-day-row',
                    title: t('stats.dayTitle', {
                        day: entry.day,
                        plays,
                        completed: Number(entry.completed) || 0,
                        time: formatStatsTime(entry.timeSec)
                    })
                },
                    h('span', { class: 'stats-day-label', text: formatStatsDay(entry.day) }),
                    h('div', { class: 'stats-day-track' },
                        h('span', { class: 'stats-day-fill', style: { width: percent + '%' } })
                    ),
                    h('span', { class: 'stats-day-meta', text: String(plays) })
                ));
            });
            dayCard.append(dayList);
        }

        const forgotten = data.forgotten || [];
        const forgottenCard = h('div', { class: 'settings-card stats-card' },
            h('h3', { text: t('stats.forgotten') }),
            h('div', { class: 'setting-hint', text: t('stats.forgottenHint') })
        );
        if (!forgotten.length) {
            forgottenCard.append(h('div', { class: 'muted', text: t('stats.forgottenEmpty') }));
        } else {
            const forgottenList = h('div', { class: 'stats-forgotten-list' });
            forgotten.forEach((track, index) => {
                forgottenList.append(h('div', { class: 'stats-forgotten-row' },
                    h('div', { class: 'stats-forgotten-main' },
                        h('span', { class: 'stats-forgotten-title', text: track.title || '—' }),
                        h('span', {
                            class: 'stats-forgotten-sub',
                            text: trackArtistText(track) + ' · ' + formatTime(track.duration)
                        })
                    ),
                    h('button', {
                        class: 'btn small-btn',
                        type: 'button',
                        onclick: () => playFromList(forgotten, index)
                    }, icon('play'), t('stats.play'))
                ));
            });
            forgottenCard.append(forgottenList);
        }

        nodes.push(h('div', { class: 'stats-grid' },
            totalCard,
            artistsCard,
            genresCard,
            dayCard,
            forgottenCard
        ));
        viewEl.replaceChildren(...nodes);
        animateView();
    }

    // --- Поиск дубликатов ---------------------------------------------------

    async function loadDuplicates() {
        state.duplicates.loading = true;
        try {
            const result = await call(api.findDuplicates());
            state.duplicates.groups = result.groups || [];
        } catch (error) {
            state.duplicates.groups = [];
            showToast(t('status.error', { message: error.message }), true);
        } finally {
            state.duplicates.loading = false;
        }
    }

    function defaultDuplicateKeep(group) {
        const tracks = group.tracks || [];
        const withCover = tracks.find((track) => track.source === 'local' && track.cover);
        const local = tracks.find((track) => track.source === 'local');
        const primary = withCover || local || tracks[0];
        return primary ? primary.id : 0;
    }

    // После удаления трека из очереди поддерживаем queueIndex согласованным с currentTrackId.
    function syncQueueIndexAfterRemoval(removedWasCurrent) {
        if (removedWasCurrent) {
            state.currentTrackId = null;
            state.queueIndex = Math.min(state.queueIndex, state.queue.length - 1);
            if (state.queueIndex < 0) {
                state.queueIndex = -1;
            }
            return;
        }
        if (state.currentTrackId && state.queue.includes(state.currentTrackId)) {
            state.queueIndex = state.queue.indexOf(state.currentTrackId);
        } else if (state.queueIndex >= state.queue.length) {
            state.queueIndex = state.queue.length - 1;
        }
    }

    async function deleteDuplicateTrack(group, track) {
        const confirmed = await confirmDialog(
            t('duplicates.deleteTitle'),
            t('duplicates.confirm', { title: track.title || '—' }),
            t('common.delete'));
        if (!confirmed) {
            return;
        }
        try {
            const removedWasCurrent = state.currentTrackId === track.id;
            if (removedWasCurrent) {
                stopPlayback();
            }
            const result = await call(api.removeTrack(track.id));
            state.tracks = result.tracks || state.tracks;
            state.queue = state.queue.filter((id) => id !== track.id);
            syncQueueIndexAfterRemoval(removedWasCurrent);
            if (state.duplicateKeep[group.key] === track.id) {
                delete state.duplicateKeep[group.key];
            }
            await refreshAll();
            showToast(t('duplicates.deleted'));
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    function renderDuplicatesView() {
        const data = state.duplicates;
        const groups = Array.isArray(data.groups) ? data.groups : [];
        const totalTracks = groups.reduce((sum, group) => sum + ((group.tracks && group.tracks.length) || 0), 0);
        const header = h('div', { class: 'view-header' },
            h('div', {},
                h('h1', { class: 'view-title', text: t('duplicates.title') }),
                h('div', {
                    class: 'view-subtitle',
                    text: data.groups
                        ? t('duplicates.subtitle', { groups: groups.length, tracks: totalTracks })
                        : t('duplicates.hint')
                })
            ),
            h('div', { class: 'view-actions' },
                h('button', {
                    class: 'btn small-btn',
                    type: 'button',
                    onclick: () => loadDuplicates().then(renderCurrentView)
                }, icon('refresh'), t('duplicates.refresh'))
            )
        );
        const nodes = [header];
        if (!data.groups) {
            nodes.push(h('div', { class: 'empty-state' },
                icon('duplicates'),
                h('div', { text: data.loading ? t('duplicates.loading') : t('duplicates.empty') })
            ));
            viewEl.replaceChildren(...nodes);
            animateView();
            return;
        }
        if (groups.length === 0) {
            nodes.push(h('div', { class: 'empty-state' },
                icon('duplicates'),
                h('div', { text: t('duplicates.empty') })
            ));
            viewEl.replaceChildren(...nodes);
            animateView();
            return;
        }
        groups.forEach((group, groupIndex) => {
            const tracks = group.tracks || [];
            const ids = new Set(tracks.map((track) => track.id));
            const keepId = ids.has(state.duplicateKeep[group.key])
                ? state.duplicateKeep[group.key]
                : defaultDuplicateKeep(group);
            const first = tracks[0];
            const card = h('div', { class: 'settings-card duplicates-group' },
                h('div', { class: 'duplicates-group-head' },
                    h('h3', { text: t('duplicates.group', { index: groupIndex + 1, count: tracks.length }) }),
                    h('span', {
                        class: 'duplicates-group-key',
                        text: first ? trackArtistText(first) + ' — ' + (first.title || '—') : ''
                    })
                )
            );
            const list = h('div', { class: 'duplicates-list' });
            tracks.forEach((track, trackIndex) => {
                const kept = track.id === keepId;
                const isOnline = track.source === 'online';
                const location = isOnline ? (track.url || '—') : (track.path || '—');
                const cover = coverUrl(track.cover);
                const coverNode = cover
                    ? h('img', { class: 'duplicates-cover', src: cover, alt: '', loading: 'lazy' })
                    : h('span', { class: 'duplicates-cover duplicates-cover-empty' }, icon('music'));
                list.append(h('div', { class: 'duplicates-row' + (kept ? ' kept' : '') },
                    coverNode,
                    h('div', { class: 'duplicates-main' },
                        h('div', { class: 'duplicates-title-line' },
                            h('span', { class: 'duplicates-title', text: track.title || '—', title: track.title || '' }),
                            h('span', {
                                class: 'duplicates-badge source ' + (isOnline ? 'online' : 'local'),
                                text: t(isOnline ? 'duplicates.source.online' : 'duplicates.source.local')
                            }),
                            kept ? h('span', { class: 'duplicates-badge kept', text: t('duplicates.keptBadge') }) : null
                        ),
                        h('span', {
                            class: 'duplicates-sub',
                            text: trackArtistText(track) + ' · ' + trackAlbumText(track) + ' · ' + formatTime(track.duration)
                        }),
                        h('span', { class: 'duplicates-path', text: location, title: location })
                    ),
                    h('div', { class: 'duplicates-actions' },
                        h('button', {
                            class: 'btn small-btn',
                            type: 'button',
                            onclick: () => playFromList(tracks, trackIndex)
                        }, icon('play'), t('duplicates.play')),
                        h('button', {
                            class: 'btn small-btn' + (kept ? ' active' : ''),
                            type: 'button',
                            disabled: kept,
                            onclick: () => {
                                state.duplicateKeep[group.key] = track.id;
                                renderCurrentView();
                            }
                        }, icon('check'), kept ? t('duplicates.kept') : t('duplicates.keep')),
                        h('button', {
                            class: 'btn small-btn danger',
                            type: 'button',
                            onclick: () => deleteDuplicateTrack(group, track)
                        }, icon('trash'), t('common.delete'))
                    )
                ));
            });
            card.append(list);
            nodes.push(card);
        });
        viewEl.replaceChildren(...nodes);
        animateView();
    }

    function renderTracksView() {
        const view = state.currentView;
        const tracks = getViewTracks();
        state.displayTracks = tracks;
        const header = h('div', { class: 'view-header' },
            h('div', {},
                h('h1', { class: 'view-title', text: viewTitle() }),
                h('div', { class: 'view-subtitle', text: t('tracks.count', { count: tracks.length }) })
            )
        );
        const actions = h('div', { class: 'view-actions' });
        if (view.type === 'playlist') {
            const playlist = state.playlists.find((item) => item.id === view.id);
            actions.append(
                h('button', {
                    class: 'btn small-btn',
                    onclick: () => openPlaylistPicker(view.id)
                }, icon('plus'), t('playlists.addTracks')),
                h('button', {
                    class: 'btn small-btn',
                    onclick: () => exportPlaylist(view.id)
                }, icon('export'), t('playlists.export')),
                h('button', {
                    class: 'btn small-btn',
                    onclick: () => renamePlaylist(view.id, playlist ? playlist.name : '')
                }, icon('edit'), t('playlists.rename')),
                h('button', {
                    class: 'btn small-btn danger',
                    onclick: () => deletePlaylist(view.id)
                }, icon('trash'), t('playlists.delete'))
            );
        }
        if (view.type === 'tracks' || view.type === 'favorites' || view.type === 'recent-added' || view.type === 'recent-played') {
            const sortSelect = h('select', {
                class: 'select-input',
                onchange: (event) => {
                    state.sortBy = event.target.value;
                    renderCurrentView();
                }
            },
                h('option', { value: 'title', text: t('sort.title') }),
                h('option', { value: 'artist', text: t('sort.artist') }),
                h('option', { value: 'album', text: t('sort.album') }),
                h('option', { value: 'duration', text: t('sort.duration') }),
                h('option', { value: 'added', text: t('sort.added') })
            );
            sortSelect.value = state.sortBy;
            actions.append(sortSelect);
        }
        header.append(actions);

        const emptyMessage = view.type === 'favorites'
            ? t('favorites.empty')
            : (view.type === 'recent-added' || view.type === 'recent-played' || view.type === 'smart'
                ? t('smart.empty')
                : t('tracks.empty'));
        const nodes = [header];
        if (tracks.length === 0) {
            nodes.push(h('div', { class: 'empty-state' },
                icon('music'),
                h('div', { text: state.searchQuery ? t('tracks.nothing') : (view.type === 'playlist' ? t('playlists.tracksEmpty') : emptyMessage) })
            ));
        } else {
            const list = h('div', { class: 'track-list' });
            tracks.forEach((track, index) => {
                list.appendChild(renderTrackRow(track, index, tracks));
            });
            nodes.push(list);
        }
        viewEl.replaceChildren(...nodes);
        animateView();
    }

    function playingBars() {
        return h('span', { class: 'playing-bars', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
    }

    function renderTrackRow(track, index, list) {
        const playing = track.id === state.currentTrackId;
        const cover = h('div', { class: 'track-cover' });
        const url = coverUrl(track.cover);
        if (url) {
            cover.append(h('img', { src: url, alt: '', loading: 'lazy' }));
        } else {
            cover.append(icon('music'));
        }
        const badges = h('div', { class: 'badges' });
        if (track.source === 'online') {
            badges.append(h('span', { class: 'badge online', text: t('badge.online') }));
            if (track.pinned) {
                badges.append(h('span', { class: 'badge pinned', text: t('badge.pinned') }));
            } else if (track.path) {
                badges.append(h('span', { class: 'badge', text: t('badge.cached') }));
            } else {
                badges.append(h('span', { class: 'badge warn', text: t('badge.notCached') }));
            }
            if (track.preview) {
                badges.append(h('span', { class: 'badge preview', text: t('badge.preview') }));
            }
        }
        const title = h('span', {
            class: 'track-row-title',
            text: track.title || '—',
            title: track.title || '',
            onclick: (event) => {
                event.stopPropagation();
                playFromList(list, index);
            }
        });
        const sub = h('span', {
            class: 'track-row-sub',
            text: trackArtistText(track) + (track.album ? ' · ' + track.album : '')
        });
        const favoriteButton = h('button', {
            class: 'icon-btn' + (track.favorite ? ' liked' : ''),
            title: t('player.favorite'),
            onclick: (event) => {
                event.stopPropagation();
                toggleFavorite(track.id);
            }
        }, icon('heart'));
        const moreButton = h('button', {
            class: 'icon-btn',
            title: '…',
            onclick: (event) => {
                event.stopPropagation();
                openTrackMenu(track);
            }
        }, icon('more'));
        const row = h('div', {
            class: 'track-row' + (playing ? ' playing' : ''),
            dataset: { id: track.id, index: String(index) },
            ondblclick: () => playFromList(list, index)
        },
            playing
                ? h('span', { class: 'track-index' }, playingBars())
                : h('span', { class: 'track-index', text: String(index + 1) }),
            cover,
            h('div', { class: 'track-row-main' }, title, sub),
            h('span', { class: 'track-row-cell track-row-album', text: selectedRowAlbum(track) }),
            badges,
            h('span', { class: 'track-row-duration', text: formatTime(track.duration) }),
            favoriteButton,
            moreButton
        );
        return row;
    }

    function selectedRowAlbum(track) {
        return track.album && track.album.trim() ? track.album : '—';
    }

    function renderCardView(kind) {
        const map = new Map();
        for (const track of state.tracks) {
            const name = kind === 'albums' ? trackAlbumText(track) : trackArtistText(track);
            if (!map.has(name)) {
                map.set(name, { name, count: 0, cover: null, tracks: [] });
            }
            const item = map.get(name);
            item.count++;
            item.tracks.push(track);
            if (!item.cover && track.cover) {
                item.cover = track.cover;
            }
        }
        const items = [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
        const title = kind === 'albums' ? t('albums.title') : t('artists.title');
        const empty = kind === 'albums' ? t('albums.empty') : t('artists.empty');
        const nodes = [
            h('div', { class: 'view-header' },
                h('div', {},
                    h('h1', { class: 'view-title', text: title }),
                    h('div', { class: 'view-subtitle', text: t('tracks.count', { count: state.tracks.length }) })
                )
            )
        ];
        if (items.length === 0) {
            nodes.push(h('div', { class: 'empty-state' }, icon(kind === 'albums' ? 'disc' : 'user'), h('div', { text: empty })));
        } else {
            const grid = h('div', { class: 'card-grid' });
            for (const item of items) {
                const cover = h('div', { class: 'card-cover' });
                const url = coverUrl(item.cover);
                if (url) {
                    cover.append(h('img', { src: url, alt: '', loading: 'lazy' }));
                } else {
                    cover.append(icon(kind === 'albums' ? 'disc' : 'user'));
                }
                const card = h('button', {
                    class: 'card',
                    title: item.name,
                    onclick: () => openView(kind === 'albums'
                        ? { type: 'album', album: item.name }
                        : { type: 'artist', artist: item.name })
                }, cover, h('div', { class: 'card-title', text: item.name }),
                h('div', { class: 'card-sub', text: t('tracks.count', { count: item.count }) }));
                grid.appendChild(card);
            }
            nodes.push(grid);
        }
        viewEl.replaceChildren(...nodes);
        animateView();
    }

    // --- Настройки ---------------------------------------------------------

    function renderSettingsView() {
        const settings = state.settings;
        const cache = state.online.cache || { used: 0, count: 0, limitMb: settings.cacheLimitMb };
        const nodes = [];

        nodes.push(h('div', { class: 'view-header' },
            h('div', {},
                h('h1', { class: 'view-title', text: t('settings.title') }),
                h('div', { class: 'view-subtitle', text: t('settings.version', { version: state.appVersion }) })
            )
        ));

        const appearance = h('div', { class: 'settings-card' },
            h('h3', { text: t('settings.appearance') }),
            h('div', { class: 'setting-row' },
                h('span', { class: 'field-label', text: t('settings.theme') }),
                (() => {
                    const select = h('select', {
                        class: 'select-input',
                        onchange: (event) => selectTheme(event.target.value)
                    }, ...THEMES.map((theme) => h('option', {
                        value: theme,
                        text: t(themeLabelKey(theme))
                    })));
                    select.value = THEMES.includes(settings.theme) ? settings.theme : 'dark';
                    return select;
                })()
            ),
            ...(isNewyearTheme(settings.theme) ? [
                h('div', { class: 'setting-row snow-enabled-row' },
                    checkboxSetting(t('settings.snowEnabled'), sanitizeSnowEnabled(settings.snowEnabled), (checked) => {
                        state.settings.snowEnabled = checked;
                        syncSnowSettings();
                        updateSettings({ snowEnabled: checked });
                    })
                ),
                h('div', { class: 'setting-hint snow-enabled-hint', text: t('settings.snowEnabledHint') }),
                h('div', { class: 'setting-row snow-intensity-row' },
                    h('span', { class: 'field-label', text: t('settings.snowIntensity') }),
                    (() => {
                        const value = sanitizeSnowIntensity(settings.snowIntensity);
                        const output = h('span', { class: 'setting-value', text: String(value) });
                        const input = h('input', {
                            class: 'range snow-intensity-range',
                            type: 'range',
                            min: '10',
                            max: '80',
                            step: '5',
                            value: String(value),
                            oninput: (event) => {
                                const next = sanitizeSnowIntensity(event.target.value);
                                output.textContent = String(next);
                                state.settings.snowIntensity = next;
                                syncSnowSettings();
                            },
                            onchange: (event) => updateSettings({
                                snowIntensity: sanitizeSnowIntensity(event.target.value)
                            })
                        });
                        return h('div', { class: 'slider-wrap' }, input, output);
                    })()
                ),
                h('div', { class: 'setting-hint snow-intensity-hint', text: t('settings.snowIntensityHint') }),
                h('div', { class: 'setting-row snow-opacity-row' },
                    h('span', { class: 'field-label', text: t('settings.snowOpacity') }),
                    (() => {
                        const value = sanitizeSnowOpacity(settings.snowOpacity);
                        const output = h('span', { class: 'setting-value', text: value + '%' });
                        const input = h('input', {
                            class: 'range snow-opacity-range',
                            type: 'range',
                            min: '0',
                            max: '100',
                            step: '5',
                            value: String(value),
                            oninput: (event) => {
                                const next = sanitizeSnowOpacity(event.target.value);
                                output.textContent = next + '%';
                                state.settings.snowOpacity = next;
                                syncSnowSettings();
                            },
                            onchange: (event) => updateSettings({
                                snowOpacity: sanitizeSnowOpacity(event.target.value)
                            })
                        });
                        return h('div', { class: 'slider-wrap' }, input, output);
                    })()
                ),
                h('div', { class: 'setting-hint snow-opacity-hint', text: t('settings.snowOpacityHint') })
            ] : []),
            h('div', { class: 'setting-row' },
                h('span', { class: 'field-label', text: t('settings.language') }),
                (() => {
                    const select = h('select', {
                        class: 'select-input',
                        onchange: (event) => updateSettings({ language: event.target.value }).then(() => {
                            applyTranslations();
                            renderCurrentView();
                            updatePlayerUI();
                        })
                    },
                        h('option', { value: 'ru', text: t('language.ru') }),
                        h('option', { value: 'en', text: t('language.en') })
                    );
                    select.value = settings.language;
                    return select;
                })()
            ),
            h('div', { class: 'setting-row' },
                checkboxSetting(t('settings.monoCovers'), settings.monoGrayscale !== false, (checked) => {
                    updateSettings({ monoGrayscale: checked }).then(() => applyTheme());
                })
            ),
            h('div', { class: 'setting-row' },
                h('span', { class: 'field-label', text: t('settings.windowOpacity') }),
                (() => {
                    const value = Math.max(0, Math.min(100, Number(settings.windowOpacity ?? 100)));
                    const output = h('span', { class: 'setting-value', text: value + '%' });
                    const input = h('input', {
                        class: 'range window-opacity-range',
                        type: 'range',
                        min: '0',
                        max: '100',
                        step: '1',
                        value: String(value),
                        oninput: (event) => {
                            const next = Number(event.target.value);
                            output.textContent = next + '%';
                            document.documentElement.style.setProperty('--win-alpha', String(next / 100));
                        },
                        onchange: (event) => updateSettings({
                            windowOpacity: Number(event.target.value)
                        })
                    });
                    return h('div', { class: 'slider-wrap' }, input, output);
                })()
            ),
            h('div', { class: 'setting-row' },
                h('span', { class: 'field-label', text: t('settings.windowMode') }),
                (() => {
                    let blur = settings.windowBlur !== false;
                    const blurBtn = h('button', {
                        type: 'button',
                        class: 'segment-btn' + (blur ? ' active' : ''),
                        'aria-pressed': String(blur),
                        text: t('settings.modeBlur')
                    });
                    const plainBtn = h('button', {
                        type: 'button',
                        class: 'segment-btn' + (blur ? '' : ' active'),
                        'aria-pressed': String(!blur),
                        text: t('settings.modePlain')
                    });
                    const setMode = (nextBlur) => {
                        updateSettings({ windowBlur: nextBlur }).then((result) => {
                            if (!result) {
                                return;
                            }
                            blur = nextBlur;
                            blurBtn.classList.toggle('active', blur);
                            plainBtn.classList.toggle('active', !blur);
                            blurBtn.setAttribute('aria-pressed', String(blur));
                            plainBtn.setAttribute('aria-pressed', String(!blur));
                        });
                    };
                    blurBtn.addEventListener('click', () => setMode(true));
                    plainBtn.addEventListener('click', () => setMode(false));
                    return h('div', { class: 'segmented' }, blurBtn, plainBtn);
                })()
            ),
            h('div', { class: 'setting-hint', text: t('settings.windowOpacityHint') }),
            h('div', { class: 'setting-row' },
                checkboxSetting(t('settings.autoHideSidebar'), settings.autoHideSidebar !== false, (checked) => {
                    updateSettings({ autoHideSidebar: checked });
                })
            )
        );
        nodes.push(appearance);

        const folderList = h('div', { class: 'folder-list' });
        if (!settings.libraryFolders || settings.libraryFolders.length === 0) {
            folderList.append(h('div', { class: 'muted', text: t('settings.noFolders') }));
        } else {
            for (const folder of settings.libraryFolders) {
                folderList.append(h('div', { class: 'folder-row' },
                    icon('folder'),
                    h('span', { text: folder, title: folder }),
                    h('button', {
                        class: 'btn small-btn danger',
                        onclick: () => removeFolder(folder)
                    }, icon('trash'), t('common.remove'))
                ));
            }
        }
        const lyricsSearch = state.lyricsSearch;
        const library = h('div', { class: 'settings-card' },
            h('h3', { text: t('settings.library') }),
            h('div', { class: 'field-label', text: t('settings.folders') }),
            folderList,
            h('div', { class: 'settings-buttons' },
                h('button', {
                    class: 'btn small-btn',
                    onclick: () => addFolder()
                }, icon('folder'), t('settings.addFolder')),
                h('button', {
                    class: 'btn small-btn',
                    onclick: () => rescanLibrary()
                }, icon('import'), t('settings.rescan')),
                h('button', {
                    class: 'btn small-btn',
                    onclick: () => openView({ type: 'duplicates' })
                }, icon('duplicates'), t('duplicates.find')),
                h('button', {
                    class: 'btn small-btn' + (lyricsSearch.running ? ' danger' : ''),
                    onclick: () => {
                        if (state.lyricsSearch.running) {
                            cancelMissingLyricsSearch();
                        } else {
                            findMissingLyrics();
                        }
                    }
                }, icon('lyrics-search'), lyricsSearch.running ? t('settings.stopLyricsSearch') : t('settings.findLyrics'))
            ),
            lyricsSearch.running
                ? h('div', {
                    class: 'muted',
                    id: 'lyrics-search-status',
                    text: t('lyrics.searchProgress', {
                        done: lyricsSearch.processed,
                        total: lyricsSearch.total
                    })
                })
                : null
        );
        nodes.push(library);

        const smartList = h('div', { class: 'folder-list smart-rule-list' });
        const smartRules = Array.isArray(settings.smartPlaylists) ? settings.smartPlaylists : [];
        if (smartRules.length === 0) {
            smartList.append(h('div', { class: 'muted', text: t('smart.noRules') }));
        } else {
            for (const rule of smartRules) {
                smartList.append(h('div', { class: 'folder-row smart-rule-row' },
                    icon('sparkles'),
                    h('span', { text: smartRuleLabel(rule), title: smartRuleLabel(rule) }),
                    h('span', { class: 'smart-rule-meta', text: smartRuleSummary(rule) }),
                    h('button', {
                        class: 'btn small-btn',
                        onclick: () => renameSmartRule(rule.id)
                    }, icon('edit'), t('common.rename')),
                    h('button', {
                        class: 'btn small-btn danger',
                        onclick: () => removeSmartRule(rule.id)
                    }, icon('trash'), t('common.remove'))
                ));
            }
        }
        const smartCard = h('div', { class: 'settings-card' },
            h('h3', { text: t('nav.smart') }),
            smartList,
            h('div', { class: 'setting-hint', text: t('smart.settingsHint') }),
            h('div', { class: 'settings-buttons' },
                h('button', {
                    class: 'btn small-btn',
                    onclick: () => openSmartDialog()
                }, icon('plus'), t('smart.addRule'))
            )
        );
        nodes.push(smartCard);

        const cacheLimitInput = h('input', {
            class: 'text-input',
            type: 'number',
            min: '0',
            max: '100000',
            value: String(settings.cacheLimitMb ?? 1024),
            style: { width: '110px' },
            onchange: (event) => updateSettings({
                cacheLimitMb: Math.max(0, Number.parseInt(event.target.value, 10) || 0)
            }).then((result) => {
                if (result && result.cache) {
                    state.online.cache = result.cache;
                }
                renderSettingsView();
            })
        });
        const online = h('div', { class: 'settings-card' },
            h('h3', { text: t('settings.online') }),
            h('div', { class: 'setting-row' },
                h('span', { class: 'field-label', text: t('settings.cacheLimit') }),
                cacheLimitInput,
                h('span', { class: 'setting-hint', text: t('settings.cacheLimitHint') })
            ),
            h('div', { class: 'muted', text: t('settings.cacheUsed', {
                size: formatSize((cache.used || 0)),
                count: cache.count || 0
            }) }),
            h('div', { class: 'settings-buttons' },
                h('button', {
                    class: 'btn small-btn',
                    onclick: () => clearCache()
                }, icon('trash'), t('settings.clearCache'))
            ),
            h('label', { class: 'checkbox-row' },
                (() => {
                    const input = h('input', {
                        type: 'checkbox',
                        checked: Boolean(settings.offlineMode),
                        onchange: (event) => updateSettings({ offlineMode: event.target.checked })
                    });
                    return input;
                })(),
                h('span', { text: t('settings.offlineMode') })
            ),
            h('div', { class: 'muted', text: t('settings.ytdlp') + ': ' + (state.online.ytdlpVersion
                ? t('settings.ytdlpFound', { version: state.online.ytdlpVersion })
                : t('settings.ytdlpMissing')) })
        );
        nodes.push(online);

        const yandexCard = h('div', { class: 'settings-card yandex-settings-card' },
            h('h3', { text: t('settings.yandex') }),
            h('div', {
                class: 'muted',
                id: 'settings-yandex-status',
                text: yandexSettingsStatusText()
            }),
            h('div', { class: 'settings-buttons' },
                h('button', {
                    id: 'settings-yandex-login-btn',
                    class: 'btn small-btn',
                    type: 'button',
                    hidden: yandexAccountLoggedIn || yandexAccountBusy,
                    disabled: yandexAccountBusy,
                    onclick: () => connectYandexAccount()
                }, icon('user'), t('transfer.yandexLogin')),
                h('button', {
                    id: 'settings-yandex-logout-btn',
                    class: 'btn small-btn',
                    type: 'button',
                    hidden: !yandexAccountLoggedIn || yandexAccountBusy,
                    disabled: yandexAccountBusy,
                    onclick: () => disconnectYandexAccount()
                }, icon('close'), t('transfer.yandexLogout'))
            ),
            h('div', { class: 'setting-hint', text: t('settings.yandexHint') })
        );
        nodes.push(yandexCard);

        const audioCard = h('div', { class: 'settings-card' },
            h('h3', { text: t('settings.audio') }),
            h('div', { class: 'setting-row' },
                h('span', { class: 'field-label', text: t('settings.crossfade') }),
                (() => {
                    const clampValue = (raw) => {
                        const parsed = Number(raw);
                        if (!Number.isFinite(parsed)) {
                            return 0;
                        }
                        return Math.max(0, Math.min(300, Math.round(parsed)));
                    };
                    const initialValue = clampValue(settings.crossfadeMs ?? 0);
                    const slider = h('input', {
                        class: 'range crossfade-range',
                        type: 'range',
                        min: '0',
                        max: '300',
                        step: '5',
                        value: String(initialValue),
                        oninput: (event) => {
                            const next = clampValue(event.target.value);
                            numberInput.value = String(next);
                        },
                        onchange: (event) => {
                            const next = clampValue(event.target.value);
                            slider.value = String(next);
                            numberInput.value = String(next);
                            updateSettings({ crossfadeMs: next }).then(() => engine.setFadeMs(next));
                        }
                    });
                    const numberInput = h('input', {
                        class: 'text-input crossfade-input',
                        type: 'number',
                        min: '0',
                        max: '300',
                        step: '1',
                        value: String(initialValue),
                        oninput: (event) => {
                            if (event.target.value === '') {
                                return;
                            }
                            const parsed = Number(event.target.value);
                            if (!Number.isFinite(parsed)) {
                                return;
                            }
                            slider.value = String(clampValue(parsed));
                        },
                        onchange: (event) => {
                            const next = clampValue(event.target.value);
                            slider.value = String(next);
                            numberInput.value = String(next);
                            updateSettings({ crossfadeMs: next }).then(() => engine.setFadeMs(next));
                        }
                    });
                    return h('div', { class: 'slider-wrap' },
                        slider,
                        numberInput,
                        h('span', { class: 'setting-value', text: t('settings.ms') })
                    );
                })()
            ),
            h('div', { class: 'setting-hint', text: t('settings.crossfadeHint') }),
            checkboxSetting(t('settings.normalize'), Boolean(settings.normalizeVolume), (checked) => {
                updateSettings({ normalizeVolume: checked }).then(() => applyNormalization());
            }),
            checkboxSetting(t('settings.visualization'), Boolean(settings.visualization), (checked) => {
                updateSettings({ visualization: checked }).then(() => applyVisualizationSetting());
            }),
            checkboxSetting(t('settings.lyrics'), Boolean(settings.showLyrics), (checked) => {
                updateSettings({ showLyrics: checked }).then(() => applyLyricsSetting());
            })
        );
        nodes.push(audioCard);

        const sleepMinutesValue = Math.max(1, Math.min(600, Number(state.sleepMinutes) || 30));
        const sleepStatusText = state.sleepEndsAt
            ? t('sleep.active', { time: formatSleepRemaining() })
            : t('sleep.off');
        const sleepCard = h('div', { class: 'settings-card sleep-settings-card' },
            h('h3', { text: t('sleep.title') }),
            h('div', { class: 'sleep-options' },
                ...[15, 30, 45, 60, 90].map((minutes) => h('button', {
                    type: 'button',
                    class: 'btn sleep-option' + (state.sleepEndsAt && Number(state.sleepMinutes) === minutes ? ' active' : ''),
                    dataset: { minutes: String(minutes) },
                    text: String(minutes),
                    onclick: () => {
                        const input = $('sleep-minutes-settings');
                        if (input) {
                            input.value = String(minutes);
                        }
                        startSleepTimer(minutes);
                    }
                }))
            ),
            h('div', { class: 'sleep-custom' },
                h('label', { class: 'field-label', for: 'sleep-minutes-settings', text: t('sleep.custom') }),
                h('input', {
                    id: 'sleep-minutes-settings',
                    class: 'text-input',
                    type: 'number',
                    min: '1',
                    max: '600',
                    value: String(sleepMinutesValue)
                }),
                h('button', {
                    class: 'btn primary',
                    type: 'button',
                    text: t('sleep.set'),
                    onclick: () => {
                        const input = $('sleep-minutes-settings');
                        startSleepTimer(Number(input ? input.value : sleepMinutesValue));
                    }
                }),
                h('button', {
                    class: 'btn',
                    type: 'button',
                    text: t('sleep.stop'),
                    onclick: () => stopSleepTimer()
                })
            ),
            h('div', {
                class: 'setting-hint',
                text: t('settings.sleepHint', {
                    sec: Number(state.settings.sleepFadeSec ?? 30) || 0
                })
            }),
            h('div', { class: 'muted', id: 'sleep-settings-status', text: sleepStatusText })
        );
        nodes.push(sleepCard);

        const systemCard = h('div', { class: 'settings-card' },
            h('h3', { text: t('settings.system') }),
            checkboxSetting(t('settings.tray'), Boolean(settings.trayEnabled), (checked) => {
                updateSettings({ trayEnabled: checked });
            }),
            checkboxSetting(t('settings.closeToTray'), Boolean(settings.closeToTray), (checked) => {
                updateSettings({ closeToTray: checked });
            }),
            checkboxSetting(t('settings.notifications'), Boolean(settings.notifications), (checked) => {
                updateSettings({ notifications: checked });
            }),
            checkboxSetting(t('settings.mediaKeys'), Boolean(settings.globalMediaKeys), (checked) => {
                updateSettings({ globalMediaKeys: checked });
            }),
            checkboxSetting(t('settings.miniPlayer'), Boolean(settings.miniPlayerEnabled), (checked) => {
                updateSettings({ miniPlayerEnabled: checked });
            }),
            checkboxSetting(t('settings.miniPlayerOnMinimize'), Boolean(settings.miniPlayerOnMinimize), (checked) => {
                updateSettings({ miniPlayerOnMinimize: checked });
            }),
            checkboxSetting(t('settings.miniPlayerCloseWithMain'), settings.miniPlayerCloseWithMain !== false, (checked) => {
                updateSettings({ miniPlayerCloseWithMain: checked });
            }),
            checkboxSetting(t('settings.miniPlayerSkipTaskbar'), settings.miniPlayerSkipTaskbar !== false, (checked) => {
                updateSettings({ miniPlayerSkipTaskbar: checked });
            }),
            h('div', { class: 'setting-hint', text: t('settings.miniPlayerHint') })
        );
        nodes.push(systemCard);

        const dataCard = h('div', { class: 'settings-card' },
            h('h3', { text: t('settings.data') }),
            h('div', { class: 'muted', text: state.dataDir }),
            h('div', { class: 'settings-buttons' },
                h('button', {
                    class: 'btn small-btn',
                    onclick: () => api.openDataDir()
                }, icon('folder'), t('settings.openDataDir'))
            ),
            h('div', { class: 'setting-hint', text: t('settings.version', { version: state.appVersion }) })
        );
        nodes.push(dataCard);

        viewEl.replaceChildren(h('div', { class: 'settings' }, ...nodes));
        animateView();
    }

    function checkboxSetting(label, checked, onChange) {
        const input = h('input', {
            type: 'checkbox',
            checked: Boolean(checked),
            onchange: (event) => onChange(event.target.checked)
        });
        return h('label', { class: 'checkbox-row' }, input, h('span', { text: label }));
    }

    async function updateSettings(patch) {
        try {
            const result = await call(api.updateSettings(patch));
            state.settings = result.settings;
            if (result.cache) {
                state.online.cache = result.cache;
            }
            if (patch && Object.prototype.hasOwnProperty.call(patch, 'crossfadeMs')) {
                engine.setFadeMs(Number(state.settings.crossfadeMs) || 0);
            }
            applyWindowAppearance();
            applySidebarMode();
            syncSnowSettings();
            applyMiniUi();
            pushMiniState(true);
            return result;
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
            return null;
        }
    }

    function applyMiniUi() {
        if (!miniBtn) {
            return;
        }
        miniBtn.hidden = !state.settings.miniPlayerEnabled;
    }

    function miniStateSnapshot() {
        const track = getTrackById(state.currentTrackId);
        const element = engine.element;
        const hasElement = Boolean(element);
        const duration = hasElement && Number.isFinite(element.duration) && element.duration > 0
            ? element.duration
            : (track ? Number(track.duration) || 0 : 0);
        const position = hasElement && Number.isFinite(element.currentTime) ? element.currentTime : 0;
        return {
            theme: THEMES.includes(state.settings.theme) ? state.settings.theme : 'dark',
            language: state.settings.language === 'en' ? 'en' : 'ru',
            hasTrack: Boolean(track),
            title: track ? track.title || '—' : '',
            artist: track ? trackArtistText(track) : '',
            coverUrl: track ? (coverUrl(track.cover) || '') : '',
            playing: Boolean(state.playing),
            position,
            duration,
            volume: Number(state.playback.volume ?? 0.8),
            muted: Boolean(state.playback.muted)
        };
    }

    let miniStateTimer = null;
    let lastMiniStateSentAt = 0;

    function pushMiniState(immediate = false) {
        if (!api || typeof api.updateMiniState !== 'function') {
            return;
        }
        const send = () => {
            miniStateTimer = null;
            lastMiniStateSentAt = Date.now();
            Promise.resolve(api.updateMiniState(miniStateSnapshot())).catch(() => {});
        };
        if (immediate) {
            if (miniStateTimer) {
                clearTimeout(miniStateTimer);
                miniStateTimer = null;
            }
            send();
            return;
        }
        if (miniStateTimer) {
            return;
        }
        const elapsed = Date.now() - lastMiniStateSentAt;
        miniStateTimer = setTimeout(send, Math.max(0, 350 - elapsed));
    }

    function handlePlayerCommand(command) {
        if (!command || typeof command !== 'object') {
            return;
        }
        if (command.action === 'seek') {
            const seconds = Number(command.seconds);
            const duration = engine.element && Number.isFinite(engine.element.duration) ? engine.element.duration : 0;
            if (Number.isFinite(seconds)) {
                engine.seek(duration > 0 ? Math.max(0, Math.min(duration, seconds)) : Math.max(0, seconds));
                savePlaybackNow();
                updatePlayerUI();
                pushMiniState(true);
            }
        } else if (command.action === 'volume') {
            const value = Math.max(0, Math.min(1, Number(command.value) || 0));
            state.playback.volume = value;
            if (value > 0) {
                state.playback.muted = false;
            }
            engine.setVolume(value);
            engine.setMuted(Boolean(state.playback.muted));
            updatePlayerUI();
            scheduleSavePlayback();
        } else if (command.action === 'toggle-mute') {
            state.playback.muted = !state.playback.muted;
            engine.setMuted(Boolean(state.playback.muted));
            updatePlayerUI();
            savePlaybackNow();
        }
    }

    async function addFiles() {
        try {
            const result = await call(api.addFiles());
            if (result.canceled) {
                return;
            }
            state.tracks = result.tracks || state.tracks;
            await refreshAll();
            showToast(t('tracks.count', { count: state.tracks.length }));
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    async function addFolder() {
        try {
            const result = await call(api.addFolder());
            if (result.canceled) {
                return;
            }
            state.tracks = result.tracks || state.tracks;
            if (result.settings) {
                state.settings = result.settings;
            }
            await refreshAll();
            if (state.currentView.type === 'settings') {
                renderSettingsView();
            }
            showToast(t('tracks.count', { count: state.tracks.length }));
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    async function rescanLibrary() {
        try {
            const result = await call(api.rescanLibrary());
            state.tracks = result.tracks || state.tracks;
            await refreshAll();
            showToast(t('settings.rescanDone', { count: result.processed || 0 }));
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    function showLibraryProgressBar(processed, total, hideDelay = 1500) {
        if (!libraryProgress || !libraryProgressFill) {
            return;
        }
        const safeTotal = Math.max(1, Number(total) || 1);
        const safeProcessed = Math.max(0, Math.min(safeTotal, Number(processed) || 0));
        const percent = Math.max(0, Math.min(100, Math.round((safeProcessed / safeTotal) * 100)));
        if (state.libraryProgressTimer) {
            clearTimeout(state.libraryProgressTimer);
            state.libraryProgressTimer = null;
        }
        libraryProgress.hidden = false;
        libraryProgressFill.style.width = percent + '%';
        if (safeProcessed >= safeTotal) {
            state.libraryProgressTimer = setTimeout(() => {
                libraryProgress.hidden = true;
                libraryProgressFill.style.width = '0%';
                state.libraryProgressTimer = null;
            }, hideDelay);
        }
    }

    function updateLyricsSearchUi() {
        const status = document.getElementById('lyrics-search-status');
        if (!status) {
            return;
        }
        const info = state.lyricsSearch;
        status.textContent = t('lyrics.searchProgress', {
            done: info.processed,
            total: info.total
        });
    }

    async function findMissingLyrics() {
        if (state.lyricsSearch.running) {
            return;
        }
        state.lyricsSearch = {
            running: true,
            processed: 0,
            total: 0,
            found: 0,
            notFound: 0,
            cancelRequested: false
        };
        if (state.currentView.type === 'settings') {
            renderSettingsView();
        }
        try {
            const result = await call(api.findLyrics());
            state.lyricsSearch.running = false;
            state.lyricsSearch.processed = Number(result.processed) || 0;
            state.lyricsSearch.total = Number(result.total) || 0;
            state.lyricsSearch.found = Number(result.found) || 0;
            state.lyricsSearch.notFound = Number(result.notFound) || 0;
            state.tracks = result.tracks || state.tracks;
            if (state.lyricsSearch.total > 0) {
                showLibraryProgressBar(state.lyricsSearch.processed, state.lyricsSearch.total, 800);
            }
            await refreshAll();
            showToast(t('lyrics.searchDone', {
                found: state.lyricsSearch.found,
                notFound: state.lyricsSearch.notFound
            }));
        } catch (error) {
            state.lyricsSearch.running = false;
            if (state.currentView.type === 'settings') {
                renderSettingsView();
            }
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    async function cancelMissingLyricsSearch() {
        if (!state.lyricsSearch.running) {
            return;
        }
        state.lyricsSearch.cancelRequested = true;
        try {
            await call(api.cancelFindLyrics());
        } catch (error) {
            // ignore
        }
    }

    async function findLyricsForCurrentTrack() {
        const current = getTrackById(state.currentTrackId);
        if (!current) {
            showToast(t('player.noTrack'));
            return;
        }
        if (current.lyrics && current.lyrics.trim()) {
            showToast(t('lyrics.alreadyExists'));
            return;
        }
        if (state.lyricsLookupBusy) {
            return;
        }
        state.lyricsLookupBusy = true;
        if (findLyricsBtn) {
            findLyricsBtn.disabled = true;
        }
        try {
            const result = await call(api.findLyricsOne(current.id));
            state.tracks = result.tracks || state.tracks;
            if (result.alreadyExists) {
                showToast(t('lyrics.alreadyExists'));
                return;
            }
            updateLyricsPanel();
            showToast(result.found ? t('lyrics.found') : t('lyrics.notFound'));
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        } finally {
            state.lyricsLookupBusy = false;
            if (findLyricsBtn) {
                findLyricsBtn.disabled = false;
            }
        }
    }

    async function removeFolder(folder) {
        const confirmed = await confirmDialog(
            t('settings.removeFolder'),
            t('settings.removeFolderConfirm', { folder }),
            t('common.remove'));
        if (!confirmed) {
            return;
        }
        try {
            const result = await call(api.removeFolder(folder));
            state.settings = result.settings;
            renderSettingsView();
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    async function clearCache() {
        const confirmed = await confirmDialog(
            t('settings.clearCache'),
            t('settings.clearCacheConfirm'),
            t('common.confirm'));
        if (!confirmed) {
            return;
        }
        try {
            const result = await call(api.clearCache());
            state.tracks = result.tracks || state.tracks;
            state.online.cache = result.cache;
            await refreshAll();
            if (state.currentView.type === 'settings') {
                renderSettingsView();
            }
            showToast(t('settings.cacheCleared', { size: formatSize(result.freed || 0) }));
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    // --- Плеер -------------------------------------------------------------

    function applyNormalization() {
        const current = getTrackById(state.currentTrackId);
        engine.setNormalization(Boolean(state.settings.normalizeVolume), current ? current.replaygain : null);
    }

    function updatePlayerTrackInfo(track) {
        if (titlebarTrack) {
            const nextTitle = track
                ? (track.title || '') + (track.artist ? ' — ' + track.artist : '')
                : '';
            if (titlebarTrack.textContent !== nextTitle) {
                titlebarTrack.textContent = nextTitle;
                titlebarTrack.classList.remove('track-pop');
                void titlebarTrack.offsetWidth;
                titlebarTrack.classList.add('track-pop');
            }
        }
        if (!track) {
            coverImg.hidden = true;
            coverFallback.removeAttribute('hidden');
            trackTitle.textContent = t('player.noTrack');
            trackArtist.textContent = '';
            favoriteBtn.disabled = true;
            favoriteBtn.classList.remove('liked');
            applyNormalization();
            return;
        }
        const url = coverUrl(track.cover);
        if (url) {
            if (coverImg.getAttribute('src') !== url) {
                coverImg.src = url;
                coverImg.classList.remove('cover-pop');
                void coverImg.offsetWidth;
                coverImg.classList.add('cover-pop');
            }
            coverImg.hidden = false;
            coverFallback.setAttribute('hidden', '');
        } else {
            coverImg.hidden = true;
            coverFallback.removeAttribute('hidden');
        }
        trackTitle.textContent = track.title || '—';
        trackArtist.textContent = trackArtistText(track);
        favoriteBtn.disabled = false;
        favoriteBtn.classList.toggle('liked', Boolean(track.favorite));
        engine.setNormalization(Boolean(state.settings.normalizeVolume), track.replaygain);
    }

    function updatePlayerUI() {
        const current = getTrackById(state.currentTrackId);
        updatePlayerTrackInfo(current);
        document.body.classList.toggle('is-playing', Boolean(state.playing && state.currentTrackId));
        playBtn.querySelector('use').setAttribute('href', state.playing ? '#i-pause' : '#i-play');
        const playLabel = state.playing ? t('player.pause') : t('player.play');
        playBtn.setAttribute('title', playLabel);
        playBtn.setAttribute('aria-label', playLabel);
        playBtn.dataset.tooltip = playLabel;
        shuffleBtn.classList.toggle('active', state.shuffle);
        repeatBtn.classList.toggle('active', state.repeat !== 'off');
        repeatBtn.querySelector('use').setAttribute(
            'href', state.repeat === 'one' ? '#i-repeat-one' : '#i-repeat');
        const repeatLabel = state.repeat === 'one'
            ? t('player.repeatOne')
            : (state.repeat === 'all' ? t('player.repeatAll') : t('player.repeatOff'));
        repeatBtn.setAttribute('title', repeatLabel);
        repeatBtn.setAttribute('aria-label', repeatLabel);
        repeatBtn.dataset.tooltip = repeatLabel;
        muteBtn.querySelector('use').setAttribute('href', state.playback.muted ? '#i-volume-x' : '#i-volume');
        volumeBar.value = String(Math.round((state.playback.volume ?? 0.8) * 100));
        lyricsBtn.classList.toggle('active', state.activeSidePanel === 'lyrics');
        queueBtn.classList.toggle('active', state.activeSidePanel === 'queue');
        visualizerBtn.classList.toggle('active', Boolean(state.settings.visualization));
        eqBtn.classList.toggle('active', Boolean(state.settings.eqEnabled));
        const duration = Number.isFinite(engine.element.duration) ? engine.element.duration : (current ? current.duration : 0);
        durationTimeEl.textContent = formatTime(duration);
        if (!state.seeking) {
            currentTimeEl.textContent = formatTime(Number.isFinite(engine.element.currentTime) ? engine.element.currentTime : 0);
            if (duration > 0) {
                seekBar.value = String(Math.round((engine.element.currentTime / duration) * 1000));
            }
        }
        updateRangeFill(seekBar);
        updateRangeFill(volumeBar);
        pushMiniState();
    }

    function updatePlayingRowHighlight() {
        document.querySelectorAll('.track-row').forEach((row) => {
            const playing = Number(row.dataset.id) === state.currentTrackId;
            row.classList.toggle('playing', playing);
            const indexCell = row.querySelector('.track-index');
            if (indexCell) {
                if (playing) {
                    indexCell.replaceChildren(playingBars());
                } else {
                    indexCell.textContent = String(Number(row.dataset.index) + 1);
                }
            }
        });
    }

    function updateQueuePanel() {
        queueBody.replaceChildren();
        if (state.queue.length === 0) {
            queueBody.append(h('div', { class: 'empty-state' }, h('div', { text: t('queue.empty') })));
            return;
        }
        state.queue.forEach((trackId, index) => {
            const track = getTrackById(trackId);
            if (!track) {
                return;
            }
            const current = trackId === state.currentTrackId;
            queueBody.append(h('div', {
                class: 'queue-item' + (current ? ' current' : ''),
                onclick: () => jumpToQueueIndex(index)
            },
                h('span', { class: 'queue-index', text: String(index + 1) }),
                h('div', { class: 'queue-meta' },
                    h('div', { class: 'queue-title', text: track.title || '—' }),
                    h('div', { class: 'queue-artist', text: trackArtistText(track) })
                ),
                h('span', { class: 'queue-duration', text: formatTime(track.duration) })
            ));
        });
    }

    let lyricsScrollFrame = null;

    function cancelLyricsScroll() {
        if (lyricsScrollFrame !== null) {
            cancelAnimationFrame(lyricsScrollFrame);
            lyricsScrollFrame = null;
        }
    }

    function scrollLyricsTo(top) {
        cancelLyricsScroll();
        const max = Math.max(0, lyricsBody.scrollHeight - lyricsBody.clientHeight);
        const target = Math.max(0, Math.min(max, top));
        const start = lyricsBody.scrollTop;
        const distance = target - start;
        if (Math.abs(distance) < 1) {
            lyricsBody.scrollTop = target;
            return;
        }
        const duration = 300;
        const startTime = performance.now();
        const step = (now) => {
            const progress = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            lyricsBody.scrollTop = start + distance * eased;
            if (progress < 1) {
                lyricsScrollFrame = requestAnimationFrame(step);
            } else {
                lyricsScrollFrame = null;
            }
        };
        lyricsScrollFrame = requestAnimationFrame(step);
    }

    function hideLyricsHighlight() {
        state.lyricsHighlightPlaced = false;
        if (!lyricsHighlight) {
            return;
        }
        lyricsHighlight.classList.add('no-transition');
        lyricsHighlight.classList.remove('visible');
        lyricsHighlight.style.setProperty('--lyrics-highlight-y', '0px');
        lyricsHighlight.style.setProperty('--lyrics-highlight-h', '0px');
        void lyricsHighlight.offsetWidth;
        lyricsHighlight.classList.remove('no-transition');
    }

    function placeLyricsHighlight(node, snap = false) {
        if (!lyricsHighlight) {
            return;
        }
        if (!node) {
            lyricsHighlight.classList.remove('visible');
            state.lyricsHighlightPlaced = false;
            return;
        }
        const y = node.offsetTop;
        const height = node.offsetHeight;
        if (snap) {
            lyricsHighlight.classList.add('no-transition');
            lyricsHighlight.style.setProperty('--lyrics-highlight-y', y + 'px');
            lyricsHighlight.style.setProperty('--lyrics-highlight-h', height + 'px');
            lyricsHighlight.classList.add('visible');
            void lyricsHighlight.offsetWidth;
            lyricsHighlight.classList.remove('no-transition');
        } else {
            lyricsHighlight.style.setProperty('--lyrics-highlight-y', y + 'px');
            lyricsHighlight.style.setProperty('--lyrics-highlight-h', height + 'px');
            lyricsHighlight.classList.add('visible');
        }
    }

    function updateLyricsPanel() {
        const current = getTrackById(state.currentTrackId);
        const rawLyrics = current && typeof current.lyrics === 'string' ? current.lyrics : '';
        const renderKey = current ? String(current.id) + '\u0000' + rawLyrics : '';
        const sameSynced = state.lyricsRenderKey === renderKey
            && state.lyrics.synced
            && state.lyrics.lines.length > 0
            && lyricsBody.querySelectorAll('.lyric-line').length === state.lyrics.lines.length;
        if (sameSynced) {
            if (lyricsBadge) {
                lyricsBadge.hidden = true;
            }
            return;
        }
        const shouldAnimate = Boolean(rawLyrics.trim()) && state.lyricsRenderKey !== renderKey;
        state.lyricsRenderKey = renderKey;
        cancelLyricsScroll();
        hideLyricsHighlight();
        if (lyricsHighlight) {
            lyricsBody.replaceChildren(lyricsHighlight);
        } else {
            lyricsBody.replaceChildren();
        }
        lyricsBody.scrollTop = 0;
        lyricsBody.classList.remove('lyrics-enter');
        if (lyricsBadge) {
            lyricsBadge.hidden = true;
        }
        state.lyrics = parseLyrics(rawLyrics);
        if (!current || !rawLyrics || !rawLyrics.trim()) {
            lyricsBody.append(h('div', { class: 'empty-state' }, h('div', { text: t('lyrics.empty') })));
            return;
        }
        if (!state.lyrics.synced && lyricsBadge) {
            lyricsBadge.hidden = false;
            lyricsBadge.textContent = t('lyrics.notSynced');
        }
        if (state.lyrics.synced) {
            state.lyrics.lines.forEach((line, index) => {
                lyricsBody.append(h('div', {
                    class: 'lyric-line',
                    dataset: { index: index, time: line.time }
                }, line.text));
            });
            if (shouldAnimate && state.lyrics.lines.length > 0) {
                lyricsBody.classList.add('lyrics-enter');
            }
        } else {
            lyricsBody.append(h('div', { class: 'lyrics-plain', text: current.lyrics }));
        }
    }

    function parseLyrics(text) {
        if (!text) {
            return { synced: false, lines: [], activeIndex: -1 };
        }
        const lines = [];
        let synced = false;
        for (const raw of String(text).split(/\r?\n/)) {
            const tags = [...raw.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
            const content = raw.replace(/\[[^\]]*\]/g, '').trim();
            if (tags.length > 0) {
                synced = true;
                for (const tag of tags) {
                    const fraction = tag[3] ? Number(tag[3].padEnd(3, '0').slice(0, 3)) / 1000 : 0;
                    const time = Number(tag[1]) * 60 + Number(tag[2]) + fraction;
                    if (content) {
                        lines.push({ time, text: content });
                    }
                }
            } else if (raw.trim()) {
                lines.push({ time: null, text: raw.trim() });
            }
        }
        if (synced) {
            const timed = lines.filter((line) => line.time !== null).sort((a, b) => a.time - b.time);
            return { synced: true, lines: timed, activeIndex: -1 };
        }
        return { synced: false, lines: lines.map((line) => ({ time: null, text: line.text })), activeIndex: -1 };
    }

    function syncLyrics() {
        if (!state.lyrics.synced || state.activeSidePanel !== 'lyrics' || !lyricsPanel || lyricsPanel.hidden) {
            return;
        }
        const time = (engine.element && engine.element.currentTime) || 0;
        let active = -1;
        for (let index = 0; index < state.lyrics.lines.length; index++) {
            if (state.lyrics.lines[index].time <= time + 0.15) {
                active = index;
            } else {
                break;
            }
        }
        if (active !== state.lyrics.activeIndex) {
            state.lyrics.activeIndex = active;
            const nodes = lyricsBody.querySelectorAll('.lyric-line');
            nodes.forEach((node, index) => {
                node.classList.toggle('active', index === active);
                node.classList.toggle('passed', active >= 0 && index < active);
                node.classList.toggle('near', active >= 0 && index === active + 1);
            });
            const target = active >= 0 ? nodes[active] : null;
            if (target) {
                const snap = !state.lyricsHighlightPlaced;
                placeLyricsHighlight(target, snap);
                state.lyricsHighlightPlaced = true;
                const top = target.offsetTop - Math.max(0, (lyricsBody.clientHeight - target.offsetHeight) / 2);
                scrollLyricsTo(Math.max(0, top));
            } else {
                placeLyricsHighlight(null);
            }
        }
    }

    function buildShuffleOrder() {
        const ids = state.queue.slice();
        for (let index = ids.length - 1; index > 0; index--) {
            const swap = Math.floor(Math.random() * (index + 1));
            [ids[index], ids[swap]] = [ids[swap], ids[index]];
        }
        state.shuffleOrder = ids;
    }

    function playFromList(list, index) {
        if (!list || index < 0 || index >= list.length) {
            return;
        }
        state.queue = list.map((track) => track.id);
        state.queueIndex = index;
        if (state.shuffle) {
            buildShuffleOrder();
        }
        updateQueuePanel();
        loadAndPlay(list[index]);
    }

    // --- История прослушиваний ---------------------------------------------

    function finishCurrentPlayEvent(reason) {
        const eventId = state.playEventId;
        if (!eventId) {
            return;
        }
        state.playEventId = null;
        const element = engine.element;
        const track = getTrackById(state.currentTrackId);
        const duration = element && Number.isFinite(element.duration) && element.duration > 0
            ? element.duration
            : (track ? Number(track.duration) || 0 : 0);
        let position = element && Number.isFinite(element.currentTime) ? element.currentTime : 0;
        if (reason === 'ended') {
            position = duration > 0 ? Math.max(position, duration) : position;
        }
        const completed = reason === 'ended' || (duration > 0 && position / duration >= 0.8);
        try {
            const request = completed
                ? api.completePlayEvent(eventId, position)
                : api.skipPlayEvent(eventId, position);
            Promise.resolve(request).catch(() => {});
        } catch (error) {
            // ignore
        }
    }

    async function notifyTrackChanged(trackId, options = {}) {
        const resume = Boolean(options && options.resume);
        try {
            const result = await api.trackChanged({ id: trackId, resume });
            if (result && result.eventId) {
                state.playEventId = result.eventId;
            } else if (!resume) {
                state.playEventId = null;
            }
        } catch (error) {
            if (!resume) {
                state.playEventId = null;
            }
        }
    }

    async function loadAndPlay(trackOrId, options = {}) {
        const initial = typeof trackOrId === 'number' ? getTrackById(trackOrId) : trackOrId;
        if (!initial) {
            state.crossfading = false;
            showToast(t('player.unavailable'), true);
            return;
        }
        const token = ++state.loadToken;
        state.suppressLoadError = false;
        let track = getTrackById(initial.id) || initial;
        const needsOnlineDownload = track.source === 'online' && (!track.path || !track.path.trim());
        const canUpgradePreview = track.source === 'online'
            && !needsOnlineDownload
            && track.preview === true
            && !state.settings.offlineMode;
        if (needsOnlineDownload || canUpgradePreview) {
            if (state.settings.offlineMode) {
                if (token === state.loadToken) {
                    state.crossfading = false;
                }
                showToast(t('status.error', { message: t('settings.offlineMode') }), true);
                return;
            }
            if (needsOnlineDownload) {
                showToast(t('status.onlineDownload', { title: track.title }));
            }
            try {
                const result = await call(api.ensureCached(track.id));
                if (token !== state.loadToken) {
                    return;
                }
                state.tracks = result.tracks || state.tracks;
                state.online.cache = result.cache || state.online.cache;
                track = result.track || getTrackById(track.id);
                await refreshAll();
                if (token !== state.loadToken) {
                    return;
                }
            } catch (error) {
                if (token === state.loadToken) {
                    state.crossfading = false;
                    showToast(t('status.error', { message: error.message }), true);
                }
                return;
            }
        }
        const needsYandexPreviewWarning = Boolean(track
            && track.source === 'online'
            && track.preview
            && isYandexTrackUrl(track.url));
        if (needsYandexPreviewWarning) {
            if (state.previewWarnTrackId !== track.id) {
                state.previewWarnTrackId = track.id;
                showToast(t('status.yandexPreviewWarning'), 'warning');
            }
        } else if (state.previewWarnTrackId !== null) {
            state.previewWarnTrackId = null;
        }
        if (!track) {
            if (token === state.loadToken) {
                state.crossfading = false;
            }
            return;
        }
        finishCurrentPlayEvent('manual');
        const previousTrackId = state.currentTrackId;
        const previousElement = engine.element;
        const previousPlaying = Boolean(previousElement && !previousElement.paused);
        const fadeMs = Math.max(0, Math.min(300, Number(state.settings.crossfadeMs) || 0));
        engine.setFadeMs(fadeMs);
        const shouldCrossfade = Boolean(
            options.autoplay !== false
            && previousTrackId && previousTrackId !== track.id
            && previousPlaying && fadeMs > 0
            && !(options.startAt && options.startAt > 0)
            && engine.canCrossfade()
        );
        state.currentTrackId = track.id;
        state.settings.showLyrics = Boolean(state.settings.showLyrics);
        updatePlayerTrackInfo(track);
        updateLyricsPanel();
        updateQueuePanel();
        updatePlayingRowHighlight();
        state.pendingSeek = options.startAt && options.startAt > 0 ? options.startAt : null;
        const current = getTrackById(track.id);
        engine.setNormalization(Boolean(state.settings.normalizeVolume), current ? current.replaygain : null);
        const url = mediaUrl(track.id);
        // Запускаем prefetch следующих треков до play(), чтобы загрузка шла параллельно воспроизведению.
        prefetchNextTrack();
        if (shouldCrossfade) {
            state.crossfading = true;
            updatePlayerUI();
            try {
                await engine.startCrossfade(url, fadeMs);
                if (token !== state.loadToken) {
                    return;
                }
                state.playing = true;
                state.pendingSeek = null;
            } catch (error) {
                try {
                    engine.pause();
                } catch (ignored) {
                    // ignore
                }
                if (token !== state.loadToken) {
                    return;
                }
                state.playing = false;
                showToast(t('player.unavailable'), true);
            }
            state.crossfading = false;
            updatePlayerUI();
            if (state.playing) {
                await notifyTrackChanged(track.id);
                savePlaybackNow();
                prefetchNextTrack();
            }
            return;
        }
        if (previousTrackId && previousTrackId !== track.id && previousPlaying && fadeMs > 0) {
            await engine.fadeOut(fadeMs);
            if (token !== state.loadToken) {
                return;
            }
        }
        engine.setSource(url);
        updatePlayerUI();
        if (options.autoplay !== false) {
            try {
                await engine.play();
            } catch (error) {
                if (token === state.loadToken) {
                    state.playing = false;
                    showToast(t('player.unavailable'), true);
                }
                return;
            }
            if (token !== state.loadToken) {
                return;
            }
            state.playing = true;
            updatePlayerUI();
            await notifyTrackChanged(track.id);
            savePlaybackNow();
            prefetchNextTrack();
        }
        if (token === state.loadToken) {
            state.crossfading = false;
        }
    }

    async function togglePlayPause() {
        if (!state.currentTrackId) {
            if (state.queue.length > 0 && state.queueIndex >= 0 && state.queue[state.queueIndex] !== undefined) {
                await loadAndPlay(state.queue[state.queueIndex]);
            } else if (state.displayTracks.length > 0) {
                playFromList(state.displayTracks, 0);
            } else if (state.tracks.length > 0) {
                playFromList(state.tracks, 0);
            } else {
                showToast(t('tracks.empty'));
            }
            return;
        }
        if (engine.element.paused) {
            const track = getTrackById(state.currentTrackId);
            const needsReload = Boolean(track && (
                (track.source === 'online' && (!track.path || !track.path.trim()))
                || !engine.element.getAttribute('src')
            ));
            if (needsReload) {
                const startAt = state.pendingSeek && state.pendingSeek > 0 ? state.pendingSeek : 0;
                state.pendingSeek = null;
                await loadAndPlay(track, { startAt });
                return;
            }
            try {
                await engine.play();
                state.playing = true;
                notifyTrackChanged(state.currentTrackId, { resume: true });
            } catch (error) {
                showToast(t('player.unavailable'), true);
            }
        } else {
            await engine.pauseWithFade(engine.getFadeMs());
            // Если за время fadeOut трек уже сменили — не сбрасываем состояние нового воспроизведения.
            state.playing = !engine.element.paused;
        }
        updatePlayerUI();
    }

    function getUpcomingTrackIds(count) {
        const result = [];
        if (state.queue.length === 0 || state.repeat === 'one') {
            return result;
        }
        if (state.shuffle) {
            if (state.shuffleOrder.length !== state.queue.length
                    || state.shuffleOrder.some((id) => !state.queue.includes(id))) {
                buildShuffleOrder();
            }
            let orderIndex = state.shuffleOrder.indexOf(state.currentTrackId);
            if (orderIndex < 0) {
                orderIndex = 0;
            }
            for (let step = 1; step <= count; step++) {
                let nextOrder = orderIndex + step;
                if (nextOrder >= state.shuffleOrder.length) {
                    if (state.repeat !== 'all') {
                        break;
                    }
                    nextOrder %= state.shuffleOrder.length;
                }
                const id = state.shuffleOrder[nextOrder];
                if (id !== state.currentTrackId && !result.includes(id)) {
                    result.push(id);
                }
            }
            return result;
        }
        for (let step = 1; step <= count; step++) {
            let next = state.queueIndex + step;
            if (next >= state.queue.length) {
                if (state.repeat !== 'all') {
                    break;
                }
                next %= state.queue.length;
            }
            const id = state.queue[next];
            if (id !== state.currentTrackId && !result.includes(id)) {
                result.push(id);
            }
        }
        return result;
    }

    function prefetchNextTrack() {
        if (state.settings.offlineMode) {
            return;
        }
        const maxAhead = 3;
        const maxConcurrent = 3;
        const upcoming = getUpcomingTrackIds(maxAhead);
        for (const nextId of upcoming) {
            if (state.prefetchingIds.size >= maxConcurrent) {
                break;
            }
            if (state.prefetchingIds.has(nextId)) {
                continue;
            }
            const nextTrack = getTrackById(nextId);
            if (!nextTrack || nextTrack.source !== 'online') {
                continue;
            }
            if (nextTrack.path && nextTrack.path.trim()) {
                continue;
            }
            state.prefetchingIds.add(nextId);
            api.ensureCached(nextId).then((result) => {
                if (!result || result.ok === false) {
                    return;
                }
                state.tracks = result.tracks || state.tracks;
                state.online.cache = result.cache || state.online.cache;
            }).catch(() => {}).finally(() => {
                state.prefetchingIds.delete(nextId);
            });
        }
    }

    function nextIndex(direction, auto) {
        if (state.queue.length === 0) {
            return -1;
        }
        if (state.shuffle) {
            if (state.shuffleOrder.length !== state.queue.length
                    || state.shuffleOrder.some((id) => !state.queue.includes(id))) {
                buildShuffleOrder();
            }
            let orderIndex = state.shuffleOrder.indexOf(state.currentTrackId);
            if (orderIndex < 0) {
                orderIndex = 0;
            }
            let nextOrder = orderIndex + direction;
            if (nextOrder >= state.shuffleOrder.length) {
                if (auto && state.repeat !== 'all') {
                    return -2;
                }
                nextOrder = 0;
            }
            if (nextOrder < 0) {
                if (auto && state.repeat !== 'all') {
                    return -2;
                }
                nextOrder = state.shuffleOrder.length - 1;
            }
            const id = state.shuffleOrder[nextOrder];
            return state.queue.indexOf(id);
        }
        let index = state.queueIndex + direction;
        if (index >= state.queue.length) {
            if (auto && state.repeat !== 'all') {
                return -2;
            }
            index = 0;
        }
        if (index < 0) {
            if (auto && state.repeat !== 'all') {
                return -2;
            }
            index = state.queue.length - 1;
        }
        return index;
    }

    async function playQueueIndex(index) {
        if (index < 0 || index >= state.queue.length) {
            state.crossfading = false;
            return;
        }
        state.queueIndex = index;
        const track = getTrackById(state.queue[index]);
        if (!track) {
            state.crossfading = false;
            return;
        }
        await loadAndPlay(track);
    }

    async function nextTrack(auto = false) {
        if (state.queue.length === 0) {
            if (state.displayTracks.length > 0) {
                playFromList(state.displayTracks, 0);
            }
            return;
        }
        if (auto && state.repeat === 'one' && state.currentTrackId) {
            finishCurrentPlayEvent('ended');
            engine.element.currentTime = 0;
            try {
                await engine.play();
            } catch (error) {
                // ignore
            }
            await notifyTrackChanged(state.currentTrackId);
            return;
        }
        const index = nextIndex(1, auto);
        if (index === -2) {
            state.playing = false;
            updatePlayerUI();
            savePlaybackNow();
            return;
        }
        if (index >= 0) {
            await playQueueIndex(index);
        }
    }

    async function previousTrack() {
        if (engine.element.currentTime > 3) {
            engine.seek(0);
            updatePlayerUI();
            return;
        }
        const index = nextIndex(-1, false);
        if (index >= 0) {
            await playQueueIndex(index);
        }
    }

    function jumpToQueueIndex(index) {
        if (index < 0 || index >= state.queue.length) {
            return;
        }
        playQueueIndex(index);
    }

    function toggleShuffle() {
        state.shuffle = !state.shuffle;
        if (state.shuffle) {
            buildShuffleOrder();
        }
        updatePlayerUI();
        savePlaybackNow();
    }

    function cycleRepeat() {
        state.repeat = state.repeat === 'off' ? 'all' : (state.repeat === 'all' ? 'one' : 'off');
        updatePlayerUI();
        savePlaybackNow();
    }

    // --- Сохранение состояния ----------------------------------------------

    function collectPlayback() {
        return {
            lastTrackId: state.currentTrackId,
            position: Number.isFinite(engine.element.currentTime) ? engine.element.currentTime : 0,
            volume: state.playback.volume,
            muted: state.playback.muted,
            queue: state.queue,
            queueIndex: state.queueIndex,
            repeat: state.repeat,
            shuffle: state.shuffle,
            shuffleOrder: state.shuffleOrder
        };
    }

    function savePlaybackNow() {
        clearTimeout(state.savingTimer);
        state.savingTimer = null;
        api.savePlayback(collectPlayback()).catch(() => {});
    }

    function scheduleSavePlayback() {
        if (state.savingTimer) {
            return;
        }
        state.savingTimer = setTimeout(() => {
            state.savingTimer = null;
            api.savePlayback(collectPlayback()).catch(() => {});
        }, 1500);
    }

    // --- Плейлисты ---------------------------------------------------------

    function openPlaylistPicker(playlistId) {
        state.pickerPlaylistId = playlistId;
        state.pickerSelected = new Set();
        playlistPickerTitle.textContent = t('playlists.pickTitle');
        playlistPickerSearch.value = '';
        renderPickerList();
        playlistPickerDialog.showModal();
    }

    function renderPickerList() {
        const query = normalizeText(playlistPickerSearch.value.trim());
        playlistPickerList.replaceChildren();
        const existing = new Set(state.playlistTracks.map((track) => track.id));
        const tracks = state.tracks.filter((track) => {
            if (existing.has(track.id)) {
                return false;
            }
            if (!query) {
                return true;
            }
            return normalizeText(track.title).includes(query)
                || normalizeText(track.artist).includes(query)
                || normalizeText(track.album).includes(query);
        });
        if (tracks.length === 0) {
            playlistPickerList.append(h('div', { class: 'muted', text: t('playlists.pickEmpty') }));
            return;
        }
        for (const track of tracks) {
            const checkbox = h('input', {
                type: 'checkbox',
                checked: state.pickerSelected.has(track.id),
                onchange: (event) => {
                    if (event.target.checked) {
                        state.pickerSelected.add(track.id);
                    } else {
                        state.pickerSelected.delete(track.id);
                    }
                }
            });
            playlistPickerList.append(h('label', { class: 'dialog-list-item picker-item' },
                checkbox,
                h('div', { class: 'track-row-main' },
                    h('span', { class: 'queue-title', text: track.title || '—' }),
                    h('span', { class: 'queue-artist', text: trackArtistText(track) })
                )
            ));
        }
    }

    async function addSelectedToPlaylist() {
        if (!state.pickerPlaylistId || state.pickerSelected.size === 0) {
            playlistPickerDialog.close();
            return;
        }
        try {
            for (const trackId of state.pickerSelected) {
                await call(api.addTrackToPlaylist(state.pickerPlaylistId, trackId));
            }
            playlistPickerDialog.close();
            await refreshAll();
            await loadPlaylistTracks(state.currentView.type === 'playlist' ? state.currentView.id : state.pickerPlaylistId);
            if (state.currentView.type === 'playlist') {
                renderCurrentView();
            }
            showToast(t('dialog.addedToPlaylist'));
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    async function exportPlaylist(playlistId) {
        try {
            const result = await call(api.exportPlaylist(playlistId));
            if (!result.canceled) {
                showToast(t('playlists.exported'));
            }
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    async function renamePlaylist(playlistId, currentName) {
        const name = await inputDialog({
            title: t('playlists.renameTitle'),
            value: currentName,
            placeholder: t('playlists.namePlaceholder')
        });
        if (!name) {
            return;
        }
        try {
            await call(api.renamePlaylist(playlistId, name));
            await refreshPlaylists();
            renderCurrentView();
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    async function deletePlaylist(playlistId) {
        const playlist = state.playlists.find((item) => item.id === playlistId);
        const confirmed = await confirmDialog(
            t('playlists.delete'),
            t('playlists.deleteConfirm', { name: playlist ? playlist.name : '' }),
            t('common.delete'));
        if (!confirmed) {
            return;
        }
        try {
            await call(api.deletePlaylist(playlistId));
            await refreshPlaylists();
            if (state.currentView.type === 'playlist' && state.currentView.id === playlistId) {
                openView({ type: 'tracks' });
            } else {
                renderCurrentView();
            }
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    async function createPlaylistDialog() {
        const name = await inputDialog({
            title: t('playlists.newTitle'),
            placeholder: t('playlists.namePlaceholder')
        });
        if (!name) {
            return null;
        }
        try {
            const result = await call(api.createPlaylist(name));
            state.playlists = result.playlists || state.playlists;
            renderPlaylistNav();
            return result.id;
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
            return null;
        }
    }

    async function importPlaylist() {
        showToast(t('status.importing'));
        try {
            const result = await call(api.importPlaylist());
            if (result.canceled) {
                return;
            }
            state.tracks = result.tracks || state.tracks;
            state.playlists = result.playlists || state.playlists;
            renderPlaylistNav();
            await refreshAll();
            showToast(t('playlists.imported', { count: result.added || 0 })
                + (result.errors && result.errors.length
                    ? '. ' + t('playlists.importErrors', { count: result.errors.length })
                    : ''));
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    // --- Действия над треками ----------------------------------------------

    async function toggleFavorite(trackId) {
        try {
            const result = await call(api.toggleFavorite(trackId));
            state.tracks = result.tracks || state.tracks;
            showToast(result.favorite ? t('context.favoriteAdded') : t('context.favoriteRemoved'));
            const smartRule = state.currentView.type === 'smart' ? getSmartRule(state.currentView.id) : null;
            if (smartRule && SMART_QUERY_TYPES.includes(smartRule.type)) {
                loadSmartTracks(smartRule).then(renderCurrentView);
            } else {
                renderCurrentView();
            }
            updatePlayerUI();
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    async function openAddToPlaylist(trackId) {
        state.addToPlaylistTrack = trackId;
        addToPlaylistList.replaceChildren();
        const playlists = state.playlists.slice();
        playlists.forEach((playlist) => {
            addToPlaylistList.append(h('button', {
                class: 'dialog-list-item',
                onclick: async () => {
                    try {
                        const result = await call(api.addTrackToPlaylist(playlist.id, trackId));
                        addToPlaylistDialog.close();
                        state.playlists = result.playlists || state.playlists;
                        renderPlaylistNav();
                        showToast(result.added ? t('dialog.addedToPlaylist') : t('dialog.inPlaylist'));
                        if (state.currentView.type === 'playlist' && state.currentView.id === playlist.id) {
                            await refreshAll();
                        }
                    } catch (error) {
                        showToast(t('status.error', { message: error.message }), true);
                    }
                }
            }, icon('queue'), h('span', { text: playlist.name })));
        });
        addToPlaylistList.append(h('button', {
            class: 'dialog-list-item',
            onclick: async () => {
                addToPlaylistDialog.close();
                const id = await createPlaylistDialog();
                if (id) {
                    try {
                        await call(api.addTrackToPlaylist(id, trackId));
                        await refreshPlaylists();
                        showToast(t('dialog.addedToPlaylist'));
                    } catch (error) {
                        showToast(t('status.error', { message: error.message }), true);
                    }
                }
            }
        }, icon('plus'), h('span', { text: t('nav.addPlaylist') })));
        addToPlaylistDialog.showModal();
    }

    function enqueueAfterCurrent(trackId) {
        if (trackId === state.currentTrackId) {
            updateQueuePanel();
            return;
        }
        const nextQueue = state.queue.filter((id) => id !== trackId);
        const currentPos = state.currentTrackId ? nextQueue.indexOf(state.currentTrackId) : -1;
        const insertAt = currentPos >= 0 ? currentPos + 1 : nextQueue.length;
        nextQueue.splice(insertAt, 0, trackId);
        state.queue = nextQueue;
        if (state.currentTrackId && state.queue.includes(state.currentTrackId)) {
            state.queueIndex = state.queue.indexOf(state.currentTrackId);
        } else if (state.queueIndex >= state.queue.length) {
            state.queueIndex = state.queue.length - 1;
        }
        if (state.shuffle) {
            const order = state.shuffleOrder.filter((id) => id !== trackId && state.queue.includes(id));
            for (const id of state.queue) {
                if (id !== trackId && !order.includes(id)) {
                    order.push(id);
                }
            }
            const currentPos = order.indexOf(state.currentTrackId);
            order.splice(currentPos >= 0 ? currentPos + 1 : order.length, 0, trackId);
            state.shuffleOrder = order;
        }
        updateQueuePanel();
        savePlaybackNow();
    }

    function enqueueAtEnd(trackId) {
        if (trackId === state.currentTrackId) {
            updateQueuePanel();
            return;
        }
        const existing = state.queue.indexOf(trackId);
        if (existing >= 0) {
            state.queue.splice(existing, 1);
        }
        state.queue.push(trackId);
        if (state.currentTrackId && state.queue.includes(state.currentTrackId)) {
            state.queueIndex = state.queue.indexOf(state.currentTrackId);
        } else if (state.queueIndex >= state.queue.length) {
            state.queueIndex = state.queue.length - 1;
        }
        if (state.shuffle) {
            const order = state.shuffleOrder.filter((id) => id !== trackId && state.queue.includes(id));
            for (const id of state.queue) {
                if (id !== trackId && !order.includes(id)) {
                    order.push(id);
                }
            }
            order.push(trackId);
            state.shuffleOrder = order;
        }
        updateQueuePanel();
        savePlaybackNow();
    }

    function formatTrackTimestamp(value) {
        if (!value) {
            return '—';
        }
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return String(value);
        }
        return date.toLocaleString(state.settings.language === 'en' ? 'en-GB' : 'ru-RU');
    }

    function renderTrackInfo(track) {
        if (!trackInfoBody) {
            return;
        }
        trackInfoBody.replaceChildren();
        const rows = [
            [t('context.infoTitle'), track.title || '—'],
            [t('context.infoArtist'), trackArtistText(track)],
            [t('context.infoAlbum'), trackAlbumText(track)],
            [t('context.infoGenre'), track.genre || '—'],
            [t('context.infoYear'), track.year ?? '—'],
            [t('context.infoDuration'), formatTime(track.duration)],
            [t('context.infoSource'), t(track.source === 'online' ? 'context.sourceOnline' : 'context.sourceLocal')]
        ];
        if (track.source === 'online') {
            rows.push([t('context.infoUrl'), track.url || '—']);
        } else {
            rows.push([t('context.infoPath'), track.path || '—']);
        }
        rows.push([t('context.infoSize'), track.fileSize ? formatSize(track.fileSize) + ' ' + t('context.mb') : '—']);
        rows.push([t('context.infoAdded'), formatTrackTimestamp(track.addedAt)]);
        rows.push([t('context.infoLastPlayed'), formatTrackTimestamp(track.lastPlayed)]);
        rows.push([t('context.infoFavorite'), t(track.favorite ? 'context.yes' : 'context.no')]);
        rows.push([t('context.infoPinned'), t(track.pinned ? 'context.yes' : 'context.no')]);
        for (const [label, value] of rows) {
            trackInfoBody.append(h('div', { class: 'track-info-row' },
                h('span', { class: 'track-info-label', text: label }),
                h('span', { class: 'track-info-value', text: String(value) })
            ));
        }
    }

    function openTrackInfoDialog(track) {
        if (!trackInfoDialog) {
            return;
        }
        renderTrackInfo(track);
        if (!trackInfoDialog.open) {
            trackInfoDialog.showModal();
        }
    }

    // --- Редактор метаданных -----------------------------------------------

    function renderEditCoverPreview(coverName) {
        if (!editCoverImg || !editCoverFallback) {
            return;
        }
        const url = coverUrl(coverName);
        if (!url) {
            editCoverImg.onload = null;
            editCoverImg.onerror = null;
            editCoverImg.hidden = true;
            editCoverImg.removeAttribute('src');
            editCoverFallback.removeAttribute('hidden');
            return;
        }
        editCoverImg.onload = () => {
            editCoverImg.hidden = false;
            editCoverFallback.setAttribute('hidden', '');
        };
        editCoverImg.onerror = () => {
            editCoverImg.hidden = true;
            editCoverFallback.removeAttribute('hidden');
        };
        editCoverImg.hidden = true;
        editCoverFallback.removeAttribute('hidden');
        editCoverImg.src = url;
    }

    function openTrackEditDialog(trackOrId) {
        if (!trackEditDialog) {
            return;
        }
        const base = typeof trackOrId === 'number' ? getTrackById(trackOrId) : trackOrId;
        const fresh = base ? (getTrackById(base.id) || base) : null;
        if (!fresh) {
            showToast(t('player.unavailable'), true);
            return;
        }
        state.editingTrackId = fresh.id;
        state.editingCover = fresh.cover || null;
        editTitle.value = fresh.title || '';
        editArtist.value = fresh.artist || '';
        editAlbum.value = fresh.album || '';
        editGenre.value = fresh.genre || '';
        editYear.value = fresh.year === null || fresh.year === undefined ? '' : String(fresh.year);
        editTrackNo.value = fresh.trackNo === null || fresh.trackNo === undefined ? '' : String(fresh.trackNo);
        editLyrics.value = fresh.lyrics || '';
        renderEditCoverPreview(state.editingCover);
        const canWriteFile = fresh.source === 'local' && Boolean(fresh.path);
        editWriteFileRow.hidden = !canWriteFile;
        editWriteFile.checked = canWriteFile;
        editWriteFileHint.textContent = canWriteFile ? t('edit.writeToFileHint') : t('edit.onlineHint');
        editError.textContent = '';
        editSave.disabled = false;
        if (!trackEditDialog.open) {
            trackEditDialog.showModal();
        }
        editTitle.focus();
        editTitle.select();
    }

    function collectEditPayload() {
        const title = editTitle.value.trim();
        if (!title) {
            editError.textContent = t('edit.errTitle');
            editTitle.focus();
            return null;
        }
        let year = null;
        const yearRaw = editYear.value.trim();
        if (yearRaw !== '') {
            const value = Number(yearRaw);
            if (!Number.isInteger(value) || value < 1000 || value > 9999) {
                editError.textContent = t('edit.errYear');
                editYear.focus();
                return null;
            }
            year = value;
        }
        let trackNo = null;
        const trackNoRaw = editTrackNo.value.trim();
        if (trackNoRaw !== '') {
            const value = Number(trackNoRaw);
            if (!Number.isInteger(value) || value < 1 || value > 9999) {
                editError.textContent = t('edit.errTrackNo');
                editTrackNo.focus();
                return null;
            }
            trackNo = value;
        }
        return {
            title,
            artist: editArtist.value.trim(),
            album: editAlbum.value.trim(),
            genre: editGenre.value.trim(),
            year,
            trackNo,
            lyrics: editLyrics.value,
            cover: state.editingCover || null
        };
    }

    async function chooseEditCover() {
        try {
            const result = await call(api.chooseCover());
            if (result.canceled) {
                return;
            }
            state.editingCover = result.cover || null;
            editError.textContent = '';
            renderEditCoverPreview(state.editingCover);
        } catch (error) {
            editError.textContent = t('status.error', { message: error.message });
        }
    }

    function removeEditCover() {
        state.editingCover = null;
        editError.textContent = '';
        renderEditCoverPreview(null);
    }

    async function submitTrackEdit() {
        const trackId = state.editingTrackId;
        if (!trackId) {
            return;
        }
        const payload = collectEditPayload();
        if (!payload) {
            return;
        }
        const track = getTrackById(trackId);
        const canWriteFile = Boolean(track && track.source === 'local' && track.path);
        const writeToFile = canWriteFile && editWriteFile.checked;
        editError.textContent = '';
        editSave.disabled = true;
        try {
            const result = await call(api.updateMetadata(trackId, payload, writeToFile));
            trackEditDialog.close();
            if (result.tracks) {
                state.tracks = result.tracks;
            }
            await refreshAll();
            updatePlayerUI();
            if (result.warning) {
                showToast(t('status.metadataSavedWarning', { warning: result.warning }), true);
            } else {
                showToast(t('status.metadataSaved'));
            }
        } catch (error) {
            editError.textContent = t('status.error', { message: error.message });
        } finally {
            editSave.disabled = false;
        }
    }

    async function copyTrackPath(track) {
        const value = track.source === 'online' ? track.url : track.path;
        if (!value) {
            showToast(t('context.noPath'), true);
            return;
        }
        try {
            await navigator.clipboard.writeText(value);
            showToast(t('context.copied'));
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    function openTrackMenu(track) {
        state.trackMenuTrack = track;
        trackMenuTitle.textContent = track.title || '—';
        trackMenuActions.replaceChildren();
        const addAction = (iconName, label, onClick, danger = false) => {
            trackMenuActions.append(h('button', {
                class: 'menu-action' + (danger ? ' danger' : ''),
                onclick: async () => {
                    trackMenuDialog.close();
                    await onClick();
                }
            }, icon(iconName), h('span', { text: label })));
        };
        addAction('next', t('context.playNext'), () => enqueueAfterCurrent(track.id));
        addAction('queue', t('context.addToQueue'), () => enqueueAtEnd(track.id));
        addAction('heart', track.favorite ? t('context.favoriteRemove') : t('context.favoriteAdd'),
            () => toggleFavorite(track.id));
        addAction('plus', t('context.addToPlaylist'), () => openAddToPlaylist(track.id));
        if (state.currentView.type === 'playlist') {
            const playlistId = state.currentView.id;
            addAction('close', t('context.removeFromPlaylist'), async () => {
                try {
                    await call(api.removeTrackFromPlaylist(playlistId, track.id));
                    await refreshAll();
                } catch (error) {
                    showToast(t('status.error', { message: error.message }), true);
                }
            });
        }
        if (track.source === 'online') {
            addAction('pin', track.pinned ? t('context.saveOfflineOff') : t('context.saveOfflineOn'), async () => {
                try {
                    const result = await call(api.setPinned(track.id, !track.pinned));
                    state.tracks = result.tracks || state.tracks;
                    showToast(result.track && result.track.pinned ? t('context.pinnedOn') : t('context.pinnedOff'));
                    await refreshAll();
                    updateQueuePanel();
                } catch (error) {
                    showToast(t('status.error', { message: error.message }), true);
                }
            });
            if (track.path) {
                addAction('trash', t('context.removeCache'), async () => {
                    try {
                        const result = await call(api.removeCache(track.id));
                        state.tracks = result.tracks || state.tracks;
                        state.online.cache = result.cache || state.online.cache;
                        showToast(t('context.cacheRemoved'));
                        if (state.currentTrackId === track.id) {
                            stopPlayback();
                        }
                        await refreshAll();
                    } catch (error) {
                        showToast(t('status.error', { message: error.message }), true);
                    }
                });
            }
        }
        if (track.source === 'local' && track.path) {
            addAction('folder', t('context.showInFolder'), async () => {
                try {
                    await call(api.showItemInFolder(track.path));
                } catch (error) {
                    showToast(t('status.error', { message: error.message }), true);
                }
            });
        }
        if ((track.source === 'local' && track.path) || (track.source === 'online' && track.url)) {
            addAction('link', t('context.copyPath'), () => copyTrackPath(track));
        }
        addAction('edit', t('context.editMetadata'), () => openTrackEditDialog(track.id));
        addAction('info', t('context.trackInfo'), () => openTrackInfoDialog(track));
        addAction('trash', t('context.removeFromLibrary'), async () => {
            const confirmed = await confirmDialog(
                t('context.removeFromLibrary'),
                t(track.source === 'online' ? 'context.removeOnlineConfirm' : 'context.removeConfirm', { title: track.title }),
                t('common.delete'));
            if (!confirmed) {
                return;
            }
            try {
                const removedWasCurrent = state.currentTrackId === track.id;
                if (removedWasCurrent) {
                    stopPlayback();
                }
                const result = await call(api.removeTrack(track.id));
                state.tracks = result.tracks || state.tracks;
                state.queue = state.queue.filter((id) => id !== track.id);
                syncQueueIndexAfterRemoval(removedWasCurrent);
                await refreshAll();
                showToast(t('context.trackRemoved'));
            } catch (error) {
                showToast(t('status.error', { message: error.message }), true);
            }
        }, true);
        trackMenuDialog.showModal();
    }

    function stopPlayback() {
        finishCurrentPlayEvent('manual');
        state.crossfading = false;
        state.suppressLoadError = false;
        engine.stopAll();
        state.playing = false;
        state.currentTrackId = null;
        currentTimeEl.textContent = '0:00';
        durationTimeEl.textContent = '0:00';
        seekBar.value = '0';
        updatePlayerUI();
        updateQueuePanel();
        updateLyricsPanel();
        updatePlayingRowHighlight();
        savePlaybackNow();
    }

    // --- Перенос плейлистов из других сервисов -----------------------------

    let transferProgressValue = 0;
    let yandexAccountBusy = false;
    let yandexAccountLoggedIn = false;
    let yandexAccountLogin = '';

    function yandexSettingsStatusText() {
        if (yandexAccountBusy) {
            return t('transfer.yandexLoginWaiting');
        }
        if (!yandexAccountLoggedIn) {
            return t('settings.yandexNotLoggedIn');
        }
        return yandexAccountLogin
            ? t('settings.yandexLoggedIn', { login: yandexAccountLogin })
            : t('settings.yandexLoggedInNoName');
    }

    function syncSettingsYandexCard() {
        const statusEl = document.getElementById('settings-yandex-status');
        if (statusEl) {
            statusEl.textContent = yandexSettingsStatusText();
        }
        const loginBtn = document.getElementById('settings-yandex-login-btn');
        if (loginBtn) {
            loginBtn.hidden = yandexAccountLoggedIn || yandexAccountBusy;
            loginBtn.disabled = yandexAccountBusy;
        }
        const logoutBtn = document.getElementById('settings-yandex-logout-btn');
        if (logoutBtn) {
            logoutBtn.hidden = !yandexAccountLoggedIn || yandexAccountBusy;
            logoutBtn.disabled = yandexAccountBusy;
        }
    }

    function updateYandexAccountUi(loggedIn, waiting = false, login) {
        yandexAccountLoggedIn = Boolean(loggedIn);
        if (login !== undefined) {
            yandexAccountLogin = login ? String(login) : '';
        } else if (!yandexAccountLoggedIn) {
            yandexAccountLogin = '';
        }
        if (yandexAccountStatus) {
            yandexAccountStatus.textContent = waiting
                ? t('transfer.yandexLoginWaiting')
                : t(loggedIn ? 'transfer.yandexAccountOn' : 'transfer.yandexAccountOff');
            yandexAccountStatus.classList.toggle('connected', Boolean(loggedIn) && !waiting);
        }
        if (yandexLoginBtn) {
            yandexLoginBtn.hidden = Boolean(loggedIn) || waiting;
            yandexLoginBtn.disabled = waiting;
        }
        if (yandexLogoutBtn) {
            yandexLogoutBtn.hidden = !loggedIn || waiting;
            yandexLogoutBtn.disabled = waiting;
        }
        syncSettingsYandexCard();
    }

    async function refreshYandexAccount() {
        if (yandexAccountBusy) {
            return;
        }
        updateYandexAccountUi(yandexAccountLoggedIn, false);
        try {
            const state = await call(api.yandexStatus());
            updateYandexAccountUi(
                Boolean(state && state.loggedIn),
                false,
                state && state.login ? state.login : ''
            );
        } catch (error) {
            updateYandexAccountUi(false, false, '');
        }
    }

    async function connectYandexAccount() {
        if (yandexAccountBusy) {
            return;
        }
        yandexAccountBusy = true;
        updateYandexAccountUi(false, true);
        try {
            const result = await call(api.yandexLogin());
            yandexAccountBusy = false;
            updateYandexAccountUi(
                Boolean(result && result.loggedIn),
                false,
                result && result.login ? result.login : ''
            );
            if (result && result.loggedIn) {
                showToast(t('transfer.yandexAccountOn'));
            }
        } catch (error) {
            yandexAccountBusy = false;
            updateYandexAccountUi(false, false, '');
            showToast(t('status.error', { message: error.message || t('transfer.yandexLoginFailed') }), true);
        }
    }

    async function disconnectYandexAccount() {
        if (yandexAccountBusy) {
            return;
        }
        yandexAccountBusy = true;
        try {
            await call(api.yandexLogout());
            yandexAccountBusy = false;
            updateYandexAccountUi(false, false, '');
        } catch (error) {
            yandexAccountBusy = false;
            updateYandexAccountUi(yandexAccountLoggedIn);
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    function isYandexPlaylistLink(value) {
        try {
            const parsed = new URL(value);
            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                return false;
            }
            const host = parsed.hostname.toLowerCase();
            if (/^yandex\.(ru|com|kz|ua|by|uz)$/.test(host)) {
                return /^\/music\/playlists?\/[^/]+/i.test(parsed.pathname)
                    || /^\/music\/users\/[^/]+\/playlists\/[^/]+/i.test(parsed.pathname);
            }
            if (!/^music\.yandex\.(ru|com|kz|ua|by|uz)$/.test(host)) {
                return false;
            }
            return /^\/users\/[^/]+\/playlists\/[^/]+/i.test(parsed.pathname)
                || /^\/playlists?\/[^/]+/i.test(parsed.pathname);
        } catch (error) {
            return false;
        }
    }

    function syncYandexFieldButtons() {
        const rows = yandexFields.querySelectorAll('.transfer-field');
        rows.forEach((row) => {
            const remove = row.querySelector('.transfer-field-remove');
            if (remove) {
                remove.hidden = rows.length <= 1;
            }
        });
    }

    function createYandexField(value = '') {
        const input = h('input', {
            class: 'text-input',
            type: 'url',
            inputmode: 'url',
            autocomplete: 'off',
            spellcheck: 'false',
            placeholder: t('transfer.linkPlaceholder'),
            'data-i18n-placeholder': 'transfer.linkPlaceholder'
        });
        input.value = value;
        const removeBtn = h('button', {
            class: 'icon-btn small transfer-field-remove',
            type: 'button',
            title: t('transfer.removeLink'),
            'aria-label': t('transfer.removeLink')
        }, h('svg', { class: 'icon', 'aria-hidden': 'true' }, h('use', { href: '#i-close' })));
        removeBtn.addEventListener('click', () => {
            const rows = yandexFields.querySelectorAll('.transfer-field');
            if (rows.length <= 1) {
                input.value = '';
                input.focus();
                return;
            }
            const row = input.closest('.transfer-field');
            if (row) {
                row.remove();
            }
            syncYandexFieldButtons();
        });
        const row = h('div', { class: 'transfer-field' }, input, removeBtn);
        yandexFields.append(row);
        syncYandexFieldButtons();
        return input;
    }

    function resetYandexFields() {
        yandexFields.replaceChildren();
        createYandexField();
        yandexError.textContent = '';
        yandexHelp.hidden = true;
    }

    function transferStep(step) {
        state.transferStep = step;
        for (const [name, node] of Object.entries(transferSteps)) {
            if (node) {
                node.hidden = name !== step;
            }
        }
        const showBack = !state.transferBusy && (step === 'yandex' || step === 'spotify');
        transferBack.hidden = !showBack;
        transferBack.disabled = state.transferBusy;
        transferClose.disabled = state.transferBusy;
    }

    function setTransferBusy(busy) {
        state.transferBusy = busy;
        transferBack.disabled = busy;
        transferClose.disabled = busy;
        yandexSubmit.disabled = busy;
        spotifySubmit.disabled = busy;
        if (busy) {
            transferBack.hidden = true;
        }
    }

    function updateTransferProgress(info) {
        if (!info) {
            return;
        }
        const totalPlaylists = Number(info.totalPlaylists) || 1;
        const playlistIndex = Number(info.playlistIndex) || 1;
        if (info.stage === 'playlist') {
            const parts = [];
            if (totalPlaylists > 1) {
                parts.push(t('transfer.progressPlaylist', { current: playlistIndex, total: totalPlaylists }));
            }
            if (info.url) {
                parts.push(info.url);
            }
            transferProgressText.textContent = parts.join(' · ');
            transferProgressValue = ((playlistIndex - 1) / totalPlaylists) * 100;
            transferProgressFill.style.width = transferProgressValue.toFixed(1) + '%';
        } else if (info.stage === 'tracks') {
            const processed = Number(info.processed) || 0;
            const total = Number(info.total) || 0;
            const parts = [];
            if (totalPlaylists > 1) {
                parts.push(t('transfer.progressPlaylist', { current: playlistIndex, total: totalPlaylists }));
            }
            if (info.playlistTitle) {
                parts.push(info.playlistTitle);
            }
            const lines = [parts.join(' · ')];
            if (total > 0) {
                lines.push(t('transfer.progressTracks', { done: processed, total }));
                const base = ((playlistIndex - 1) / totalPlaylists) * 100;
                const share = (1 / totalPlaylists) * 100;
                transferProgressValue = Math.min(100, base + share * (processed / total));
                transferProgressFill.style.width = transferProgressValue.toFixed(1) + '%';
            }
            transferProgressText.textContent = lines.filter(Boolean).join('\n');
        }
    }

    function openTransferDialog() {
        state.transferBusy = false;
        state.transferPlaylistId = null;
        transferProgressValue = 0;
        transferProgressFill.style.width = '0%';
        transferProgressText.textContent = '';
        transferResultList.replaceChildren();
        transferResultTitle.textContent = '';
        transferOpenPlaylist.hidden = true;
        yandexError.textContent = '';
        spotifyError.textContent = '';
        spotifyFileInput.value = '';
        resetYandexFields();
        spotifyInstructions.hidden = false;
        updateYandexAccountUi(yandexAccountLoggedIn, false);
        setTransferBusy(false);
        transferStep('source');
        if (!transferDialog.open) {
            transferDialog.showModal();
        }
    }

    function closeTransferDialog() {
        if (state.transferBusy) {
            return;
        }
        if (transferDialog.open) {
            transferDialog.close();
        }
    }

    function openTransferSource(source) {
        if (state.transferBusy) {
            return;
        }
        yandexError.textContent = '';
        spotifyError.textContent = '';
        if (source === 'yandex') {
            transferStep('yandex');
            updateYandexAccountUi(yandexAccountLoggedIn, false);
            refreshYandexAccount();
            const first = yandexFields.querySelector('input.text-input');
            if (first) {
                first.focus();
            }
        } else if (source === 'spotify') {
            transferStep('spotify');
        }
    }

    async function handleTransferResult(result) {
        state.tracks = result.tracks || state.tracks;
        state.playlists = result.playlists || state.playlists;
        state.online.cache = result.cache || state.online.cache;
        renderPlaylistNav();
        await refreshAll();
        setTransferBusy(false);
        showTransferResult(result);
    }

    function handleTransferError(error, step) {
        setTransferBusy(false);
        transferStep(step);
        if (step === 'yandex') {
            yandexError.textContent = error.message || String(error);
        } else {
            spotifyError.textContent = error.message || String(error);
        }
    }

    function showTransferResult(result) {
        const imported = Array.isArray(result.imported) ? result.imported : [];
        const failed = Array.isArray(result.failed) ? result.failed : [];
        const hasAdded = imported.some((item) => Number(item.added) > 0);
        const hasErrors = failed.length > 0 || imported.some((item) => item.errors && item.errors.length);
        const succeeded = hasAdded || (imported.length > 0 && !hasErrors);
        transferResultList.replaceChildren();
        transferResultTitle.textContent = succeeded
            ? t('transfer.resultTitle')
            : t('transfer.resultFailedTitle');
        let hasOnline = false;
        for (const item of imported) {
            if (Number(item.online) > 0) {
                hasOnline = true;
            }
            const node = h('div', { class: 'transfer-result-item' },
                h('span', { class: 'transfer-result-name', text: item.name || '' }),
                h('span', {
                    class: 'transfer-result-meta',
                    text: t('transfer.resultAdded', {
                        count: item.added || 0,
                        local: item.local || 0,
                        online: item.online || 0
                    })
                })
            );
            if (item.errors && item.errors.length) {
                node.append(h('span', {
                    class: 'transfer-result-error',
                    text: t('transfer.resultErrors', { count: item.errors.length })
                }));
            }
            transferResultList.append(node);
        }
        for (const item of failed) {
            transferResultList.append(h('div', { class: 'transfer-result-item' },
                h('span', { class: 'transfer-result-name', text: item.url || '' }),
                h('span', {
                    class: 'transfer-result-error',
                    text: t('transfer.resultFailedItem', { message: item.error || '' })
                })
            ));
        }
        if (hasOnline) {
            transferResultList.append(h('div', {
                class: 'transfer-result-note',
                text: t('transfer.resultOnlineNote')
            }));
        }
        const firstImported = imported.find((item) => Number(item.added) > 0) || imported[0];
        state.transferPlaylistId = firstImported ? firstImported.playlistId : null;
        transferOpenPlaylist.hidden = !state.transferPlaylistId;
        transferStep('result');
    }

    async function submitYandexTransfer() {
        if (state.transferBusy) {
            return;
        }
        yandexError.textContent = '';
        const inputs = [...yandexFields.querySelectorAll('input.text-input')];
        const links = inputs.map((input) => input.value.trim()).filter(Boolean);
        inputs.forEach((input) => input.removeAttribute('aria-invalid'));
        if (links.length === 0) {
            yandexError.textContent = t('transfer.errNoLinks');
            if (inputs[0]) {
                inputs[0].focus();
            }
            return;
        }
        const invalid = inputs.filter((input) => {
            const value = input.value.trim();
            if (!value) {
                return false;
            }
            if (isYandexPlaylistLink(value)) {
                return false;
            }
            input.setAttribute('aria-invalid', 'true');
            return true;
        });
        if (invalid.length > 0) {
            yandexError.textContent = t('transfer.errInvalidLink');
            invalid[0].focus();
            return;
        }
        setTransferBusy(true);
        transferStep('progress');
        transferProgressFill.style.width = '0%';
        transferProgressText.textContent = t('transfer.progressPlaylist', { current: 1, total: links.length });
        try {
            const result = await call(api.importYandex(links));
            await handleTransferResult(result);
        } catch (error) {
            handleTransferError(error, 'yandex');
        }
    }

    function chooseSpotifyFile() {
        if (state.transferBusy) {
            return;
        }
        spotifyError.textContent = '';
        spotifyFileInput.value = '';
        spotifyFileInput.click();
    }

    async function onSpotifyFileChosen() {
        const file = spotifyFileInput.files && spotifyFileInput.files[0];
        if (!file || state.transferBusy) {
            return;
        }
        spotifyError.textContent = '';
        setTransferBusy(true);
        transferStep('progress');
        transferProgressFill.style.width = '0%';
        transferProgressText.textContent = t('transfer.progressReading');
        try {
            const text = await file.text();
            const result = await call(api.importSpotifyText(text, file.name || 'YourLibrary.json'));
            await handleTransferResult(result);
        } catch (error) {
            handleTransferError(error, 'spotify');
        } finally {
            spotifyFileInput.value = '';
        }
    }

    function openTransferPlaylist() {
        const playlistId = state.transferPlaylistId;
        if (transferDialog.open) {
            transferDialog.close();
        }
        if (playlistId) {
            openView({ type: 'playlist', id: playlistId });
        }
    }

    // --- Диалоги -----------------------------------------------------------

    function inputDialog({ title, message = '', placeholder = '', value = '', okText = t('common.ok') }) {
        return new Promise((resolve) => {
            inputTitle.textContent = title;
            inputMessage.textContent = message;
            inputMessage.hidden = !message;
            inputField.value = value;
            inputField.placeholder = placeholder;
            inputError.textContent = '';
            inputDialogEl.querySelector('#input-ok').textContent = okText;
            inputDialogEl.returnValue = '';
            let resolved = false;
            const finish = (result) => {
                if (resolved) {
                    return;
                }
                resolved = true;
                inputForm.removeEventListener('submit', onSubmit);
                inputCancel.removeEventListener('click', onCancel);
                inputDialogEl.removeEventListener('close', onClose);
                resolve(result);
            };
            const onSubmit = (event) => {
                event.preventDefault();
                const text = inputField.value.trim();
                if (!text) {
                    inputError.textContent = t('playlists.namePlaceholder');
                    inputField.focus();
                    return;
                }
                inputDialogEl.close();
                finish(text);
            };
            const onCancel = () => {
                inputDialogEl.close();
                finish(null);
            };
            const onClose = () => finish(null);
            inputForm.addEventListener('submit', onSubmit);
            inputCancel.addEventListener('click', onCancel);
            inputDialogEl.addEventListener('close', onClose);
            inputDialogEl.showModal();
            inputField.focus();
            inputField.select();
        });
    }

    function confirmDialog(title, message, confirmLabel = t('common.confirm')) {
        return new Promise((resolve) => {
            confirmTitle.textContent = title;
            confirmMessage.textContent = message;
            confirmOk.textContent = confirmLabel;
            confirmDialogEl.returnValue = '';
            const onClose = () => {
                confirmDialogEl.removeEventListener('close', onClose);
                resolve(confirmDialogEl.returnValue === 'ok');
            };
            confirmDialogEl.addEventListener('close', onClose);
            confirmDialogEl.showModal();
        });
    }

    function applyVisualizationSetting() {
        visualizerWrap.hidden = !state.settings.visualization;
        visualizerBtn.classList.toggle('active', Boolean(state.settings.visualization));
        if (state.settings.visualization) {
            startVisualizer();
        } else {
            stopVisualizer();
        }
    }

    function startVisualizer() {
        if (state.visualizerFrame) {
            return;
        }
        const canvas = visualizerCanvas;
        const context = canvas.getContext('2d');
        const draw = () => {
            state.visualizerFrame = requestAnimationFrame(draw);
            const dpr = window.devicePixelRatio || 1;
            const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
            const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            context.clearRect(0, 0, width, height);
            const analyser = engine.getAnalyser();
            const bars = 48;
            const gap = 3 * dpr;
            const barWidth = (width - gap * (bars - 1)) / bars;
            const rootStyle = getComputedStyle(document.documentElement);
            const theme = document.documentElement.dataset.theme;
            const accent = rootStyle.getPropertyValue('--accent').trim() || '#3b82f6';
            let barFill = accent;
            if (theme === 'newyear-dark' || theme === 'newyear-light') {
                const start = rootStyle.getPropertyValue('--progress-start').trim() || accent;
                const end = rootStyle.getPropertyValue('--progress-end').trim() || accent;
                const gradient = context.createLinearGradient(0, 0, width, 0);
                gradient.addColorStop(0, start);
                gradient.addColorStop(1, end);
                barFill = gradient;
            }
            let data = null;
            if (analyser) {
                data = new Uint8Array(analyser.frequencyBinCount);
                analyser.getByteFrequencyData(data);
            }
            for (let i = 0; i < bars; i++) {
                let value = 0;
                if (data) {
                    const start = Math.floor((i / bars) * data.length * 0.7);
                    const end = Math.max(start + 1, Math.floor(((i + 1) / bars) * data.length * 0.7));
                    let sum = 0;
                    let count = 0;
                    for (let j = start; j < end && j < data.length; j++) {
                        sum += data[j];
                        count++;
                    }
                    value = count ? sum / count / 255 : 0;
                }
                const barHeight = Math.max(2 * dpr, value * height * 0.92);
                const x = i * (barWidth + gap);
                const y = height - barHeight;
                context.fillStyle = barFill;
                context.globalAlpha = 0.35 + value * 0.65;
                context.beginPath();
                const radius = Math.min(barWidth / 2, 3 * dpr);
                if (context.roundRect) {
                    context.roundRect(x, y, barWidth, barHeight, radius);
                } else {
                    context.rect(x, y, barWidth, barHeight);
                }
                context.fill();
            }
            context.globalAlpha = 1;
        };
        draw();
    }

    function stopVisualizer() {
        if (state.visualizerFrame) {
            cancelAnimationFrame(state.visualizerFrame);
            state.visualizerFrame = null;
        }
    }

    function applyLyricsSetting() {
        if (!state.settings.showLyrics) {
            if (state.activeSidePanel === 'lyrics') {
                state.activeSidePanel = null;
            }
        } else if (!state.activeSidePanel) {
            state.activeSidePanel = 'lyrics';
        }
        applySidePanels();
    }

    function applySidePanels() {
        if (state.activeSidePanel === 'queue' && state.settings.showLyrics) {
            // обе панели одновременно не открываем — при переключении одна заменяет другую
        }
        lyricsPanel.hidden = state.activeSidePanel !== 'lyrics';
        queuePanel.hidden = state.activeSidePanel !== 'queue';
        lyricsBtn.classList.toggle('active', state.activeSidePanel === 'lyrics');
        queueBtn.classList.toggle('active', state.activeSidePanel === 'queue');
        if (state.activeSidePanel === 'lyrics') {
            updateLyricsPanel();
            syncLyrics();
        }
        if (state.activeSidePanel === 'queue') {
            updateQueuePanel();
        }
    }

    function toggleSidePanel(which) {
        if (state.activeSidePanel === which) {
            state.activeSidePanel = null;
            if (which === 'lyrics' && state.settings.showLyrics) {
                state.settings.showLyrics = false;
                updateSettings({ showLyrics: false });
            }
        } else {
            state.activeSidePanel = which;
            if (which === 'lyrics' && !state.settings.showLyrics) {
                state.settings.showLyrics = true;
                updateSettings({ showLyrics: true });
            }
        }
        applySidePanels();
        updatePlayerUI();
    }

    // --- Эквалайзер --------------------------------------------------------

    function openEqDialog() {
        eqError.textContent = '';
        eqEnabledInput.checked = Boolean(state.settings.eqEnabled);
        renderEqPresetOptions();
        renderEqSliders();
        eqDialog.showModal();
    }

    function renderEqPresetOptions() {
        const currentPreset = state.settings.eqPreset || 'flat';
        eqPresetSelect.replaceChildren();
        for (const preset of BUILT_IN_PRESETS) {
            eqPresetSelect.append(h('option', { value: preset, text: t('preset.' + preset) }));
        }
        const custom = state.settings.eqCustomPresets || {};
        for (const name of Object.keys(custom)) {
            eqPresetSelect.append(h('option', { value: 'custom:' + name, text: name }));
        }
        eqPresetSelect.append(h('option', { value: 'custom', text: t('eq.custom') }));
        if (custom[currentPreset]) {
            eqPresetSelect.value = 'custom:' + currentPreset;
        } else if (BUILT_IN_PRESETS.includes(currentPreset)) {
            eqPresetSelect.value = currentPreset;
        } else {
            eqPresetSelect.value = 'custom';
        }
    }

    function renderEqSliders() {
        eqSlidersEl.replaceChildren();
        const bands = Array.isArray(state.settings.eqBands) ? state.settings.eqBands : new Array(10).fill(0);
        window.EQ_FREQUENCIES.forEach((frequency, index) => {
            const value = Number(bands[index]) || 0;
            const valueLabel = h('span', { class: 'eq-band-value', text: (value > 0 ? '+' : '') + value });
            const input = h('input', {
                type: 'range',
                min: '-12',
                max: '12',
                step: '1',
                value: String(value),
                oninput: (event) => {
                    const val = Number(event.target.value);
                    valueLabel.textContent = (val > 0 ? '+' : '') + val;
                    const next = state.settings.eqBands.slice();
                    next[index] = val;
                    state.settings.eqBands = next;
                    state.settings.eqPreset = 'custom';
                    engine.setEqBands(next);
                    const custom = state.settings.eqCustomPresets || {};
                    if (eqPresetSelect.value.startsWith('custom:') || BUILT_IN_PRESETS.includes(eqPresetSelect.value)) {
                        eqPresetSelect.value = 'custom';
                    }
                    scheduleEqSave();
                }
            });
            eqSlidersEl.append(h('div', { class: 'eq-band' },
                valueLabel,
                input,
                h('span', { class: 'eq-band-label', text: frequency >= 1000 ? (frequency / 1000) + 'k' : String(frequency) })
            ));
        });
    }

    function scheduleEqSave() {
        clearTimeout(state.eqSaveTimer);
        state.eqSaveTimer = setTimeout(() => {
            updateSettings({
                eqBands: state.settings.eqBands.slice(),
                eqPreset: state.settings.eqPreset
            });
        }, 250);
    }

    function applyEqPreset(value) {
        let bands;
        if (value.startsWith('custom:')) {
            const name = value.slice('custom:'.length);
            bands = (state.settings.eqCustomPresets || {})[name];
            if (!bands) {
                return;
            }
            state.settings.eqPreset = name;
        } else if (value === 'custom') {
            return;
        } else {
            bands = window.EQ_PRESETS[value];
            if (!bands) {
                return;
            }
            state.settings.eqPreset = value;
        }
        state.settings.eqBands = bands.slice();
        engine.setEqBands(state.settings.eqBands);
        renderEqSliders();
        updateSettings({ eqBands: state.settings.eqBands.slice(), eqPreset: state.settings.eqPreset });
    }

    function saveCustomPreset() {
        const name = inputDialog({
            title: t('eq.savePreset'),
            placeholder: t('eq.presetName')
        }).then((value) => {
            if (!value) {
                return;
            }
            const custom = Object.assign({}, state.settings.eqCustomPresets || {});
            custom[value] = state.settings.eqBands.slice();
            state.settings.eqCustomPresets = custom;
            state.settings.eqPreset = value;
            updateSettings({
                eqCustomPresets: custom,
                eqPreset: value,
                eqBands: state.settings.eqBands.slice()
            }).then(() => {
                renderEqPresetOptions();
                eqPresetSelect.value = 'custom:' + value;
                eqError.textContent = t('eq.saved');
            });
        });
        return name;
    }

    // --- Таймер сна --------------------------------------------------------

    function formatSleepRemaining() {
        const remaining = Math.max(0, Math.ceil((state.sleepEndsAt - Date.now()) / 1000));
        const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
        const ss = String(remaining % 60).padStart(2, '0');
        return mm + ':' + ss;
    }

    function updateSleepStatus() {
        const active = Boolean(state.sleepEndsAt);
        const time = active ? formatSleepRemaining() : '';
        const statusEl = document.getElementById('sleep-settings-status');
        if (statusEl) {
            statusEl.textContent = active ? t('sleep.active', { time }) : t('sleep.off');
        }
        document.querySelectorAll('.sleep-settings-card .sleep-option').forEach((button) => {
            button.classList.toggle('active', active && Number(button.dataset.minutes) === state.sleepMinutes);
        });
    }

    function startSleepTimer(minutes) {
        let value = Number(minutes);
        if (!Number.isFinite(value) || value <= 0) {
            return;
        }
        value = Math.max(1, Math.min(600, Math.round(value)));
        state.sleepMinutes = value;
        stopSleepTimer();
        state.sleepOriginalVolume = state.playback.volume;
        state.sleepFadeStarted = false;
        state.sleepEndsAt = Date.now() + Math.round(value * 60000);
        const fadeSec = Math.max(0, Number(state.settings.sleepFadeSec ?? 30) || 0);
        state.sleepInterval = setInterval(() => {
            const remainingMs = state.sleepEndsAt ? state.sleepEndsAt - Date.now() : 0;
            if (!state.sleepEndsAt || remainingMs <= 0) {
                const wasActive = Boolean(state.sleepEndsAt);
                if (wasActive) {
                    engine.pause();
                    state.playing = false;
                    stopSleepTimer();
                    updatePlayerUI();
                    savePlaybackNow();
                    showToast(t('sleep.ended'));
                    updateSleepStatus();
                } else {
                    stopSleepTimer();
                }
                return;
            }
            if (fadeSec > 0 && !state.sleepFadeStarted && remainingMs <= fadeSec * 1000) {
                state.sleepFadeStarted = true;
                engine.fadeToSilence(remainingMs / 1000);
            }
            updateSleepStatus();
        }, 1000);
        updateSleepStatus();
    }

    function stopSleepTimer() {
        if (state.sleepInterval) {
            clearInterval(state.sleepInterval);
            state.sleepInterval = null;
        }
        const wasFading = state.sleepFadeStarted;
        state.sleepEndsAt = 0;
        state.sleepFadeStarted = false;
        if (wasFading || state.sleepOriginalVolume !== null) {
            engine.cancelFade();
        }
        state.sleepOriginalVolume = null;
        updateSleepStatus();
    }

    // --- События аудио -----------------------------------------------------

    function bindAudioEvents() {
        const onActive = (handler) => (event) => {
            if (event.currentTarget !== engine.element) {
                return;
            }
            handler(event);
        };
        engine.getElements().forEach((element) => {
            element.addEventListener('loadedmetadata', onActive(() => {
                state.suppressLoadError = false;
                if (state.pendingSeek !== null) {
                    engine.seek(state.pendingSeek);
                    state.pendingSeek = null;
                }
                updatePlayerUI();
            }));
            element.addEventListener('durationchange', onActive(updatePlayerUI));
            element.addEventListener('timeupdate', onActive(() => {
                const active = engine.element;
                const duration = Number.isFinite(active.duration) ? active.duration : 0;
                if (!state.seeking) {
                    currentTimeEl.textContent = formatTime(active.currentTime);
                    if (duration > 0) {
                        seekBar.value = String(Math.round((active.currentTime / duration) * 1000));
                        updateRangeFill(seekBar);
                    }
                }
                if (!state.seeking && state.playing && !state.crossfading && state.repeat !== 'one') {
                    const fadeMs = engine.getFadeMs();
                    if (fadeMs > 0 && duration > 0) {
                        const remaining = duration - active.currentTime;
                        if (remaining > 0 && remaining <= fadeMs / 1000) {
                            const nextIndexValue = nextIndex(1, true);
                            if (nextIndexValue >= 0) {
                                finishCurrentPlayEvent('auto-next');
                                state.crossfading = true;
                                Promise.resolve(nextTrack(true)).catch(() => {
                                    state.crossfading = false;
                                });
                            }
                        }
                    }
                }
                syncLyrics();
                pushMiniState();
                state.timeSaveCounter++;
                if (state.timeSaveCounter >= 40) {
                    state.timeSaveCounter = 0;
                    scheduleSavePlayback();
                }
            }));
            element.addEventListener('play', onActive(() => {
                state.playing = true;
                updatePlayerUI();
            }));
            element.addEventListener('pause', onActive(() => {
                state.playing = false;
                updatePlayerUI();
                savePlaybackNow();
            }));
            element.addEventListener('ended', onActive(() => {
                if (state.crossfading) {
                    return;
                }
                finishCurrentPlayEvent('ended');
                nextTrack(true);
            }));
            element.addEventListener('error', onActive(() => {
                if (state.suppressLoadError) {
                    // Ошибка фоновой загрузки восстановленного трека при старте — без тоста.
                    state.suppressLoadError = false;
                } else if (state.currentTrackId) {
                    showToast(t('player.unavailable'), true);
                }
                state.playing = false;
                updatePlayerUI();
            }));
        });
    }

    // --- События интерфейса ------------------------------------------------

    function bindUiEvents() {
        lyricsBody.addEventListener('wheel', cancelLyricsScroll, { passive: true });
        lyricsBody.addEventListener('pointerdown', cancelLyricsScroll);
        document.querySelectorAll('.sidebar .nav-item[data-view]').forEach((button) => {
            button.addEventListener('click', () => openView({ type: button.dataset.view }));
        });
        sidebarTrigger.addEventListener('mouseenter', openSidebar);
        sidebarTrigger.addEventListener('mouseleave', () => closeSidebarSoon());
        sidebarEl.addEventListener('mouseenter', () => clearTimeout(sidebarCloseTimer));
        sidebarEl.addEventListener('mouseleave', () => closeSidebarSoon());
        sidebarEl.addEventListener('focusin', openSidebar);
        sidebarEl.addEventListener('focusout', (event) => {
            if (event.relatedTarget && sidebarEl.contains(event.relatedTarget)) {
                return;
            }
            if (!sidebarEl.matches(':hover')) {
                closeSidebarSoon(120);
            }
        });
        if (sidebarPinBtn) {
            sidebarPinBtn.addEventListener('click', (event) => {
                event.stopPropagation();
                if (document.body.classList.contains('sidebar-pinned')) {
                    unpinSidebar();
                } else {
                    pinSidebar();
                }
            });
        }
        sidebarEl.addEventListener('click', (event) => {
            if (!document.body.classList.contains('sidebar-autohide')) {
                return;
            }
            if (event.target.closest('#sidebar-pin-btn')) {
                return;
            }
            const interactive = event.target.closest('.nav-item, button, a, input, select, textarea, label');
            if (document.body.classList.contains('sidebar-pinned')) {
                if (!interactive) {
                    unpinSidebar();
                }
            } else {
                pinSidebar();
            }
        });
        coverImg.addEventListener('error', () => {
            coverImg.hidden = true;
            coverFallback.removeAttribute('hidden');
        });
        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape' || document.querySelector('dialog[open]')) {
                return;
            }
            if (document.body.classList.contains('sidebar-pinned')) {
                unpinSidebar();
                document.body.classList.remove('sidebar-open');
            } else if (document.body.classList.contains('sidebar-open')) {
                document.body.classList.remove('sidebar-open');
            }
        });
        searchInput.addEventListener('input', () => {
            state.searchQuery = searchInput.value;
            if (state.currentView.type !== 'settings') {
                if (state.currentView.type === 'albums' || state.currentView.type === 'artists') {
                    // поиск применяется к спискам треков; на карточках просто игнорируем
                    return;
                }
                renderCurrentView();
            }
        });
        searchInput.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && searchInput.value) {
                searchInput.value = '';
                state.searchQuery = '';
                renderCurrentView();
                event.stopPropagation();
            }
        });

        $('add-files-btn').addEventListener('click', addFiles);
        $('add-folder-btn').addEventListener('click', addFolder);
        $('transfer-btn').addEventListener('click', openTransferDialog);
        $('import-m3u-btn').addEventListener('click', importPlaylist);
        $('new-playlist-btn').addEventListener('click', createPlaylistDialog);
        themeBtn.addEventListener('click', openThemeDialog);
        themeCloseBtn.addEventListener('click', () => themeDialog.close());
        themeDialog.addEventListener('click', (event) => {
            if (event.target === themeDialog) {
                themeDialog.close();
            }
        });
        if (trackInfoClose) {
            trackInfoClose.addEventListener('click', () => trackInfoDialog.close());
        }
        if (trackInfoDialog) {
            trackInfoDialog.addEventListener('click', (event) => {
                if (event.target === trackInfoDialog) {
                    trackInfoDialog.close();
                }
            });
        }
        if (trackEditDialog) {
            editCancel.addEventListener('click', () => trackEditDialog.close());
            editCoverChoose.addEventListener('click', chooseEditCover);
            editCoverRemove.addEventListener('click', removeEditCover);
            trackEditDialog.addEventListener('click', (event) => {
                if (event.target === trackEditDialog) {
                    trackEditDialog.close();
                }
            });
            trackEditDialog.addEventListener('close', () => {
                state.editingTrackId = null;
                state.editingCover = undefined;
                editError.textContent = '';
            });
            trackEditForm.addEventListener('submit', (event) => {
                event.preventDefault();
                submitTrackEdit();
            });
            editTitle.addEventListener('input', () => {
                editError.textContent = '';
            });
            editYear.addEventListener('input', () => {
                editError.textContent = '';
            });
            editTrackNo.addEventListener('input', () => {
                editError.textContent = '';
            });
        }
        winMinBtn.addEventListener('click', () => api.minimizeWindow());
        winMaxBtn.addEventListener('click', () => {
            api.toggleMaximizeWindow().then((result) => {
                if (result && result.ok) {
                    state.maximized = Boolean(result.maximized);
                    updateWindowControls();
                }
            }).catch(() => {});
        });
        winCloseBtn.addEventListener('click', () => api.closeWindow());
        api.onMaximizedChanged((maximized) => {
            state.maximized = Boolean(maximized);
            updateWindowControls();
        });
        languageBtn.addEventListener('click', async () => {
            const language = state.settings.language === 'en' ? 'ru' : 'en';
            if (await updateSettings({ language })) {
                applyTranslations();
                languageBtn.textContent = language === 'en' ? 'EN' : 'RU';
                renderCurrentView();
                updatePlayerUI();
                updateLyricsPanel();
                updateQueuePanel();
            }
        });

        playBtn.addEventListener('click', togglePlayPause);
        prevBtn.addEventListener('click', previousTrack);
        nextBtn.addEventListener('click', () => nextTrack(false));
        shuffleBtn.addEventListener('click', toggleShuffle);
        repeatBtn.addEventListener('click', cycleRepeat);
        favoriteBtn.addEventListener('click', () => {
            if (state.currentTrackId) {
                toggleFavorite(state.currentTrackId);
            }
        });

        seekBar.addEventListener('input', () => {
            if (!Number.isFinite(engine.element.duration) || engine.element.duration <= 0) {
                return;
            }
            state.seeking = true;
            const target = (Number(seekBar.value) / 1000) * engine.element.duration;
            currentTimeEl.textContent = formatTime(target);
            updateRangeFill(seekBar);
        });
        seekBar.addEventListener('change', () => {
            state.seeking = false;
            if (Number.isFinite(engine.element.duration) && engine.element.duration > 0) {
                engine.seek((Number(seekBar.value) / 1000) * engine.element.duration);
            }
            savePlaybackNow();
        });

        volumeBar.addEventListener('input', () => {
            const value = Number(volumeBar.value) / 100;
            state.playback.volume = value;
            if (value > 0) {
                state.playback.muted = false;
            }
            engine.setVolume(value);
            engine.setMuted(Boolean(state.playback.muted));
            updatePlayerUI();
            scheduleSavePlayback();
        });
        muteBtn.addEventListener('click', () => {
            state.playback.muted = !state.playback.muted;
            engine.setMuted(Boolean(state.playback.muted));
            updatePlayerUI();
            savePlaybackNow();
        });

        lyricsBtn.addEventListener('click', () => toggleSidePanel('lyrics'));
        queueBtn.addEventListener('click', () => toggleSidePanel('queue'));
        visualizerBtn.addEventListener('click', async () => {
            if (await updateSettings({ visualization: !state.settings.visualization })) {
                applyVisualizationSetting();
                if (state.currentView.type === 'settings') {
                    renderSettingsView();
                }
            }
        });
        eqBtn.addEventListener('click', openEqDialog);
        if (findLyricsBtn) {
            findLyricsBtn.addEventListener('click', findLyricsForCurrentTrack);
        }
        if (miniBtn) {
            miniBtn.addEventListener('click', () => {
                api.toggleMiniPlayer().catch(() => {});
            });
        }
        $('lyrics-close-btn').addEventListener('click', () => toggleSidePanel('lyrics'));
        $('queue-close-btn').addEventListener('click', () => toggleSidePanel('queue'));
        $('queue-clear-btn').addEventListener('click', () => {
            state.queue = [];
            state.queueIndex = -1;
            stopPlayback();
            updateQueuePanel();
        });

        // Диалог переноса плейлистов
        transferClose.addEventListener('click', closeTransferDialog);
        transferDone.addEventListener('click', closeTransferDialog);
        transferOpenPlaylist.addEventListener('click', openTransferPlaylist);
        transferBack.addEventListener('click', () => {
            if (!state.transferBusy) {
                yandexError.textContent = '';
                spotifyError.textContent = '';
                transferStep('source');
            }
        });
        transferDialog.addEventListener('cancel', (event) => {
            if (state.transferBusy) {
                event.preventDefault();
            }
        });
        transferDialog.addEventListener('click', (event) => {
            if (event.target === transferDialog && !state.transferBusy) {
                transferDialog.close();
            }
        });
        document.querySelectorAll('.transfer-source').forEach((button) => {
            button.addEventListener('click', () => openTransferSource(button.dataset.source));
        });
        yandexAddMore.addEventListener('click', () => {
            if (state.transferBusy) {
                return;
            }
            const input = createYandexField();
            input.focus();
        });
        yandexSubmit.addEventListener('click', submitYandexTransfer);
        yandexHelpToggle.addEventListener('click', () => {
            yandexHelp.hidden = !yandexHelp.hidden;
        });
        yandexFields.addEventListener('input', (event) => {
            if (event.target instanceof HTMLInputElement) {
                event.target.removeAttribute('aria-invalid');
            }
            yandexError.textContent = '';
        });
        yandexFields.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && !state.transferBusy) {
                event.preventDefault();
                submitYandexTransfer();
            }
        });
        spotifySubmit.addEventListener('click', chooseSpotifyFile);
        spotifyFileInput.addEventListener('change', onSpotifyFileChosen);
        yandexLoginBtn.addEventListener('click', connectYandexAccount);
        yandexLogoutBtn.addEventListener('click', disconnectYandexAccount);
        spotifyHelpToggle.addEventListener('click', () => {
            spotifyInstructions.hidden = !spotifyInstructions.hidden;
        });

        // Диалог выбора плейлиста
        addToPlaylistDialog.querySelector('#add-to-playlist-cancel').addEventListener('click', () => addToPlaylistDialog.close());
        playlistPickerCancel.addEventListener('click', () => playlistPickerDialog.close());
        playlistPickerSearch.addEventListener('input', renderPickerList);
        playlistPickerAdd.addEventListener('click', addSelectedToPlaylist);

        // Эквалайзер
        eqEnabledInput.addEventListener('change', async () => {
            state.settings.eqEnabled = eqEnabledInput.checked;
            engine.setEqEnabled(eqEnabledInput.checked);
            updateSettings({ eqEnabled: eqEnabledInput.checked });
        });
        eqPresetSelect.addEventListener('change', () => {
            applyEqPreset(eqPresetSelect.value);
        });
        eqResetBtn.addEventListener('click', () => {
            state.settings.eqPreset = 'flat';
            state.settings.eqBands = window.EQ_PRESETS.flat.slice();
            engine.setEqBands(state.settings.eqBands);
            renderEqPresetOptions();
            eqPresetSelect.value = 'flat';
            renderEqSliders();
            updateSettings({ eqPreset: 'flat', eqBands: state.settings.eqBands.slice() });
        });
        eqSaveBtn.addEventListener('click', saveCustomPreset);

        // Меню трека
        trackMenuDialog.querySelector('#track-menu-cancel').addEventListener('click', () => trackMenuDialog.close());

        // Умные плейлисты: добавление правила
        if (newSmartBtn) {
            newSmartBtn.addEventListener('click', openSmartDialog);
        }
        if (smartForm) {
            smartTypeSelect.addEventListener('change', renderSmartParams);
            smartCancel.addEventListener('click', () => smartDialog.close());
            smartForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                const rule = collectSmartRuleFromDialog();
                if (!rule) {
                    return;
                }
                smartDialog.close();
                await addSmartRule(rule);
            });
        }

        // Горячие клавиши внутри окна
        window.addEventListener('keydown', (event) => {
            const target = event.target;
            const isEditable = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
            if (event.key === 'Escape') {
                if (document.querySelector('dialog[open]')) {
                    return;
                }
                if (state.activeSidePanel) {
                    if (state.activeSidePanel === 'lyrics' && state.settings.showLyrics) {
                        state.settings.showLyrics = false;
                        updateSettings({ showLyrics: false });
                    }
                    state.activeSidePanel = null;
                    applySidePanels();
                    updatePlayerUI();
                }
                return;
            }
            if (document.querySelector('dialog[open]')) {
                return;
            }
            if (event.code === 'Space' && !isEditable) {
                event.preventDefault();
                togglePlayPause();
                return;
            }
            const modifier = event.ctrlKey || event.metaKey;
            if (!modifier) {
                return;
            }
            if (isEditable && String(event.key).toLowerCase() !== 'f') {
                return;
            }
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                nextTrack(false);
            } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                previousTrack();
            } else if (event.key.toLowerCase() === 'f') {
                event.preventDefault();
                searchInput.focus();
                searchInput.select();
            } else if (event.key.toLowerCase() === 'o') {
                event.preventDefault();
                addFiles();
            } else if (event.key.toLowerCase() === 'd') {
                event.preventDefault();
                addFolder();
            }
        });

        // Drag & drop
        window.addEventListener('dragenter', (event) => {
            event.preventDefault();
            state.dragCounter++;
            dropOverlay.hidden = false;
        });
        window.addEventListener('dragover', (event) => {
            event.preventDefault();
            if (event.dataTransfer) {
                event.dataTransfer.dropEffect = 'copy';
            }
        });
        window.addEventListener('dragleave', (event) => {
            event.preventDefault();
            state.dragCounter = Math.max(0, state.dragCounter - 1);
            if (state.dragCounter === 0) {
                dropOverlay.hidden = true;
            }
        });
        window.addEventListener('drop', async (event) => {
            event.preventDefault();
            state.dragCounter = 0;
            dropOverlay.hidden = true;
            const files = event.dataTransfer ? [...event.dataTransfer.files] : [];
            if (files.length === 0) {
                return;
            }
            const paths = [];
            for (const file of files) {
                try {
                    const filePath = api.getPathForFile(file);
                    if (filePath) {
                        paths.push(filePath);
                    }
                } catch (error) {
                    // ignore
                }
            }
            if (paths.length === 0) {
                return;
            }
            try {
                showToast(t('status.addingFiles'));
                const result = await call(api.addPaths(paths));
                state.tracks = result.tracks || state.tracks;
                if (result.settings) {
                    state.settings = result.settings;
                }
                await refreshAll();
                showToast(t('tracks.count', { count: state.tracks.length }));
            } catch (error) {
                showToast(t('status.error', { message: error.message }), true);
            }
        });

        // События main-процесса
        api.onCommand((command) => {
            if (command && typeof command === 'object') {
                handlePlayerCommand(command);
            } else if (command === 'play-pause') {
                togglePlayPause();
            } else if (command === 'next') {
                nextTrack(false);
            } else if (command === 'prev') {
                previousTrack();
            } else if (command === 'stop') {
                engine.pause();
                state.playing = false;
                updatePlayerUI();
            }
        });
        api.onLibraryChanged(() => {
            refreshAll().catch(() => {});
        });
        api.onLibraryProgress((info) => {
            if (!info || !(info.total > 0)) {
                return;
            }
            if (libraryProgress && libraryProgressFill) {
                const total = Math.max(1, Number(info.total) || 1);
                const processed = Math.max(0, Math.min(total, Number(info.processed) || 0));
                const percent = Math.max(0, Math.min(100, Math.round((processed / total) * 100)));
                if (state.libraryProgressTimer) {
                    clearTimeout(state.libraryProgressTimer);
                    state.libraryProgressTimer = null;
                }
                libraryProgress.hidden = false;
                libraryProgressFill.style.width = percent + '%';
                if (processed >= total) {
                    state.libraryProgressTimer = setTimeout(() => {
                        libraryProgress.hidden = true;
                        libraryProgressFill.style.width = '0%';
                        state.libraryProgressTimer = null;
                    }, 1500);
                }
            }
            showToast(t('status.libraryProgress', {
                done: info.processed,
                total: info.total,
                name: info.name || ''
            }));
        });
        api.onLyricsProgress((info) => {
            if (!info) {
                return;
            }
            const search = state.lyricsSearch;
            search.running = true;
            search.processed = Number(info.processed) || 0;
            search.total = Number(info.total) || 0;
            search.found = Number(info.found) || 0;
            search.notFound = Number(info.notFound) || 0;
            if (search.total > 0) {
                showLibraryProgressBar(search.processed, search.total);
            }
            updateLyricsSearchUi();
        });
        api.onOnlineProgress((info) => {
            if (!info) {
                return;
            }
            if (info.stage === 'download') {
                const title = info.title || info.url || '';
                const loaded = Number(info.loaded) || 0;
                const total = Number(info.total) || 0;
                if (total > 0 && loaded > 0) {
                    const percent = Math.max(0, Math.min(100, Math.round((loaded / total) * 100)));
                    showToast(t('status.onlineDownloadProgress', { title, percent }));
                } else {
                    showToast(t('status.onlineDownload', { title }));
                }
            }
        });
        api.onTransferProgress((info) => updateTransferProgress(info));
        window.addEventListener('beforeunload', () => {
            savePlaybackNow();
        });
    }

    // --- Инициализация -----------------------------------------------------

    async function restorePlayback() {
        const playback = state.playback || {};
        state.playback.volume = typeof playback.volume === 'number' ? playback.volume : 0.8;
        state.playback.muted = Boolean(playback.muted);
        state.shuffle = Boolean(playback.shuffle);
        state.repeat = ['off', 'all', 'one'].includes(playback.repeat) ? playback.repeat : 'off';
        state.queue = Array.isArray(playback.queue) ? playback.queue.filter((id) => getTrackById(id)) : [];
        state.queueIndex = Number.isInteger(playback.queueIndex) ? playback.queueIndex : -1;
        if (state.queueIndex >= state.queue.length) {
            state.queueIndex = state.queue.length - 1;
        }
        state.shuffleOrder = Array.isArray(playback.shuffleOrder) ? playback.shuffleOrder : [];
        if (state.shuffleOrder.length !== state.queue.length) {
            state.shuffleOrder = [];
        }
        engine.setVolume(state.playback.volume);
        engine.setMuted(state.playback.muted);
        engine.setEqEnabled(Boolean(state.settings.eqEnabled));
        engine.setEqBands(state.settings.eqBands || window.EQ_PRESETS.flat);
        const lastId = playback.lastTrackId;
        const lastTrack = lastId ? getTrackById(lastId) : null;
        if (lastTrack) {
            state.currentTrackId = lastTrack.id;
            if (!state.queue.includes(lastTrack.id)) {
                state.queue = [lastTrack.id];
                state.queueIndex = 0;
            } else {
                state.queueIndex = state.queue.indexOf(lastTrack.id);
            }
            updatePlayerTrackInfo(lastTrack);
            updateLyricsPanel();
            state.pendingSeek = playback.position > 0 ? playback.position : null;
            const canLoadRestored = lastTrack.source !== 'online' || Boolean(lastTrack.path);
            if (canLoadRestored) {
                state.suppressLoadError = true;
                engine.setSource(mediaUrl(lastTrack.id));
                engine.setNormalization(Boolean(state.settings.normalizeVolume), lastTrack.replaygain);
                // После загрузки метаданных перемотка выполнится в loadedmetadata,
                // но если браузер не применит её к паузе, попробуем ещё раз.
                const trySeek = () => {
                    state.suppressLoadError = false;
                    if (state.pendingSeek !== null && Number.isFinite(engine.element.duration) && engine.element.duration > 0) {
                        engine.seek(Math.min(state.pendingSeek, engine.element.duration));
                        state.pendingSeek = null;
                    }
                };
                engine.element.addEventListener('loadedmetadata', trySeek, { once: true });
                engine.element.addEventListener('canplay', trySeek, { once: true });
            } else {
                // Онлайн-трек без кэша: src не ставим (иначе ошибка 404 при старте),
                // догрузим и запустим при первом нажатии Play.
                engine.setNormalization(Boolean(state.settings.normalizeVolume), lastTrack.replaygain);
            }
        }
        updatePlayerUI();
        updateQueuePanel();
        updateLyricsPanel();
        updatePlayingRowHighlight();
    }

    async function init() {
        document.addEventListener('visibilitychange', handleVisibilityChange);
        bindUiEvents();
        bindAudioEvents();
        try {
            const info = await call(api.getState());
            state.appVersion = info.appVersion || '';
            state.dataDir = info.dataDir || '';
            state.settings = info.settings || {};
            state.playback = info.playback || {};
            state.media = info.media || { base: '', token: '' };
            state.online = info.online || state.online;
            state.maximized = Boolean(info.maximized);
            state.sortBy = 'title';
            document.documentElement.dataset.theme = THEMES.includes(state.settings.theme)
                ? state.settings.theme
                : 'dark';
            applyTheme();
            applyWindowAppearance();
            applySidebarMode();
            requestAnimationFrame(() => requestAnimationFrame(() => {
                document.body.classList.add('sidebar-ready');
            }));
            applyTranslations();
            updateWindowControls();
            languageBtn.textContent = state.settings.language === 'en' ? 'EN' : 'RU';

            await refreshTracks();
            await refreshPlaylists();
            await restorePlayback();

            // Применяем настройки звука/интерфейса
            engine.setFadeMs(Number(state.settings.crossfadeMs) || 0);
            engine.setEqEnabled(Boolean(state.settings.eqEnabled));
            engine.setEqBands(state.settings.eqBands || window.EQ_PRESETS.flat);
            applyNormalization();
            applyVisualizationSetting();
            if (state.settings.showLyrics) {
                state.activeSidePanel = state.activeSidePanel || 'lyrics';
            }
            applySidePanels();
            updatePlayerUI();
            applyMiniUi();
            pushMiniState(true);

            state.currentView = { type: 'tracks' };
            updateNavActive();
            renderCurrentView();
            state.initialized = true;
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
        }
    }

    init();
})();
