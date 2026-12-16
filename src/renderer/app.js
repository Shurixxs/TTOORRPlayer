'use strict';

(() => {
    const api = window.playerApi;
    const engine = new window.AudioEngine();
    const audio = engine.element;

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
    const THEMES = ['dark', 'light', 'graphite', 'mono', 'glass'];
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
    const sleepBtn = $('sleep-btn');
    const sleepBadge = $('sleep-badge');
    const queueBtn = $('queue-btn');
    const muteBtn = $('mute-btn');
    const volumeBar = $('volume-bar');
    const visualizerWrap = $('visualizer-wrap');
    const visualizerCanvas = $('visualizer');
    const lyricsPanel = $('lyrics-panel');
    const lyricsBody = $('lyrics-body');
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

    const sleepDialog = $('sleep-dialog');
    const sleepMinutesInput = $('sleep-minutes');
    const sleepStartBtn = $('sleep-start');
    const sleepStopBtn = $('sleep-stop');
    const sleepStatusEl = $('sleep-status');

    const trackMenuDialog = $('track-menu-dialog');
    const trackMenuTitle = $('track-menu-title');
    const trackMenuActions = $('track-menu-actions');

    const BUILT_IN_PRESETS = ['flat', 'rock', 'pop', 'jazz', 'classical', 'electronic', 'bass', 'vocal'];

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
        sleepEndsAt: 0,
        sleepInterval: null,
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

    function showToast(message, isError = false) {
        toastEl.textContent = message;
        toastEl.classList.toggle('error', Boolean(isError));
        toastEl.hidden = false;
        clearTimeout(showToast.timer);
        showToast.timer = setTimeout(() => {
            toastEl.hidden = true;
        }, 3200);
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
            node.setAttribute('title', t(node.dataset.i18nTitle));
            node.setAttribute('aria-label', t(node.dataset.i18nTitle));
        });
        dropText.textContent = state.settings.language === 'en'
            ? 'Drop files to add them to the library'
            : 'Отпустите файлы, чтобы добавить их в библиотеку';
        updateWindowControls();
        updatePinUi();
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
    }

    function applyWindowAppearance() {
        const raw = Number(state.settings.windowOpacity);
        const opacity = Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) : 100;
        const blurred = opacity < 100 && state.settings.windowBlur !== false;
        document.documentElement.style.setProperty('--win-alpha', String(opacity / 100));
        document.documentElement.classList.toggle('window-transparent', opacity < 100);
        document.documentElement.classList.toggle('window-blur', blurred);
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
            themeGrid.append(h('button', {
                type: 'button',
                class: 'theme-card' + (active ? ' active' : ''),
                title: t('theme.' + theme),
                'aria-pressed': String(active),
                onclick: () => selectTheme(theme)
            },
                h('div', { class: 'theme-preview ' + theme }),
                h('span', { class: 'theme-name', text: t('theme.' + theme) + (active ? ' ✓' : '') })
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
        }
        renderCurrentView();
        updateQueuePanel();
        updateLyricsPanel();
    }

    async function loadPlaylistTracks(playlistId) {
        try {
            const result = await call(api.getPlaylistTracks(playlistId));
            state.playlistTracks = result.tracks || [];
        } catch (error) {
            state.playlistTracks = [];
        }
    }

    function renderPlaylistNav() {
        playlistNav.replaceChildren();
        for (const playlist of state.playlists) {
            const active = state.currentView.type === 'playlist' && state.currentView.id === playlist.id;
            const item = h('button', {
                class: 'nav-item' + (active ? ' active' : ''),
                title: playlist.name,
                onclick: () => openView({ type: 'playlist', id: playlist.id })
            }, icon('queue'), h('span', { text: playlist.name }));
            playlistNav.appendChild(item);
        }
    }

    function updateNavActive() {
        document.querySelectorAll('.sidebar .nav-item[data-view]').forEach((button) => {
            const active = state.currentView.type === button.dataset.view;
            button.classList.toggle('active', active);
        });
        for (const button of playlistNav.querySelectorAll('.nav-item')) {
            button.classList.remove('active');
        }
        if (state.currentView.type === 'playlist') {
            const index = state.playlists.findIndex((item) => item.id === state.currentView.id);
            const buttons = playlistNav.querySelectorAll('.nav-item');
            if (index >= 0 && buttons[index]) {
                buttons[index].classList.add('active');
            }
        }
    }

    // --- Просмотры ---------------------------------------------------------

    function openView(view) {
        state.currentView = view;
        state.searchQuery = '';
        searchInput.value = '';
        updateNavActive();
        if (view.type === 'playlist') {
            loadPlaylistTracks(view.id).then(renderCurrentView);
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
        if (view.type !== 'playlist') {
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
        renderTracksView();
    }

    function viewTitle() {
        const view = state.currentView;
        switch (view.type) {
            case 'tracks': return t('tracks.title');
            case 'favorites': return t('favorites.title');
            case 'recent-added': return t('smart.recentAdded');
            case 'recent-played': return t('smart.recentPlayed');
            case 'album': return view.album;
            case 'artist': return view.artist;
            case 'playlist': {
                const playlist = state.playlists.find((item) => item.id === view.id);
                return playlist ? playlist.name : t('playlists.title');
            }
            default: return t('app.name');
        }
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
            : (view.type === 'recent-added' || view.type === 'recent-played' ? t('smart.empty') : t('tracks.empty'));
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
                        text: t('theme.' + theme)
                    })));
                    select.value = THEMES.includes(settings.theme) ? settings.theme : 'dark';
                    return select;
                })()
            ),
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
                }, icon('import'), t('settings.rescan'))
            )
        );
        nodes.push(library);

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

        const audioCard = h('div', { class: 'settings-card' },
            h('h3', { text: t('settings.audio') }),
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
            })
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
            applyWindowAppearance();
            applySidebarMode();
            return result;
        } catch (error) {
            showToast(t('status.error', { message: error.message }), true);
            return null;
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
        playBtn.setAttribute('title', state.playing ? t('player.pause') : t('player.play'));
        playBtn.setAttribute('aria-label', state.playing ? t('player.pause') : t('player.play'));
        shuffleBtn.classList.toggle('active', state.shuffle);
        repeatBtn.classList.toggle('active', state.repeat !== 'off');
        repeatBtn.querySelector('use').setAttribute(
            'href', state.repeat === 'one' ? '#i-repeat-one' : '#i-repeat');
        repeatBtn.setAttribute('title', state.repeat === 'one'
            ? t('player.repeatOne')
            : (state.repeat === 'all' ? t('player.repeatAll') : t('player.repeatOff')));
        muteBtn.querySelector('use').setAttribute('href', state.playback.muted ? '#i-volume-x' : '#i-volume');
        volumeBar.value = String(Math.round((state.playback.volume ?? 0.8) * 100));
        lyricsBtn.classList.toggle('active', state.activeSidePanel === 'lyrics');
        queueBtn.classList.toggle('active', state.activeSidePanel === 'queue');
        visualizerBtn.classList.toggle('active', Boolean(state.settings.visualization));
        const duration = Number.isFinite(audio.duration) ? audio.duration : (current ? current.duration : 0);
        durationTimeEl.textContent = formatTime(duration);
        if (!state.seeking) {
            currentTimeEl.textContent = formatTime(Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
            if (duration > 0) {
                seekBar.value = String(Math.round((audio.currentTime / duration) * 1000));
            }
        }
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

    function updateLyricsPanel() {
        const current = getTrackById(state.currentTrackId);
        lyricsBody.replaceChildren();
        state.lyrics = parseLyrics(current ? current.lyrics : '');
        if (!current || !current.lyrics || !current.lyrics.trim()) {
            lyricsBody.append(h('div', { class: 'empty-state' }, h('div', { text: t('lyrics.empty') })));
            return;
        }
        if (state.lyrics.synced) {
            state.lyrics.lines.forEach((line, index) => {
                lyricsBody.append(h('div', {
                    class: 'lyric-line',
                    dataset: { index: index, time: line.time }
                }, line.text));
            });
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
        const time = audio.currentTime || 0;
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
            nodes.forEach((node, index) => node.classList.toggle('active', index === active));
            if (active >= 0 && nodes[active]) {
                nodes[active].scrollIntoView({ block: 'center', behavior: 'smooth' });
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

    async function loadAndPlay(trackOrId, options = {}) {
        const initial = typeof trackOrId === 'number' ? getTrackById(trackOrId) : trackOrId;
        if (!initial) {
            showToast(t('player.unavailable'), true);
            return;
        }
        let track = initial;
        if (track.source === 'online' && (!track.path || !track.path.trim())) {
            if (state.settings.offlineMode) {
                showToast(t('status.error', { message: t('settings.offlineMode') }), true);
                return;
            }
            showToast(t('status.onlineDownload', { title: track.title }));
            try {
                const result = await call(api.ensureCached(track.id));
                state.tracks = result.tracks || state.tracks;
                state.online.cache = result.cache || state.online.cache;
                track = result.track || getTrackById(track.id);
                await refreshAll();
            } catch (error) {
                showToast(t('status.error', { message: error.message }), true);
                return;
            }
        }
        if (!track) {
            return;
        }
        state.currentTrackId = track.id;
        state.settings.showLyrics = Boolean(state.settings.showLyrics);
        updatePlayerTrackInfo(track);
        updateLyricsPanel();
        updateQueuePanel();
        updatePlayingRowHighlight();
        state.pendingSeek = options.startAt && options.startAt > 0 ? options.startAt : null;
        engine.setSource(mediaUrl(track.id));
        const current = getTrackById(track.id);
        engine.setNormalization(Boolean(state.settings.normalizeVolume), current ? current.replaygain : null);
        updatePlayerUI();
        if (options.autoplay !== false) {
            try {
                await engine.play();
                state.playing = true;
            } catch (error) {
                state.playing = false;
                showToast(t('player.unavailable'), true);
            }
            updatePlayerUI();
            await api.trackChanged({ id: track.id }).catch(() => {});
            savePlaybackNow();
        }
    }

    async function togglePlayPause() {
        if (!state.currentTrackId) {
            if (state.queue.length > 0 && state.queueIndex >= 0) {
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
        if (audio.paused) {
            try {
                await engine.play();
                state.playing = true;
                api.trackChanged({ id: state.currentTrackId }).catch(() => {});
            } catch (error) {
                showToast(t('player.unavailable'), true);
            }
        } else {
            engine.pause();
            state.playing = false;
        }
        updatePlayerUI();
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
            return;
        }
        state.queueIndex = index;
        const track = getTrackById(state.queue[index]);
        if (!track) {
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
            audio.currentTime = 0;
            try {
                await engine.play();
            } catch (error) {
                // ignore
            }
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
        if (audio.currentTime > 3) {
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
            position: Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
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
            renderCurrentView();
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
        addAction('trash', t('context.removeFromLibrary'), async () => {
            const confirmed = await confirmDialog(
                t('context.removeFromLibrary'),
                t(track.source === 'online' ? 'context.removeOnlineConfirm' : 'context.removeConfirm', { title: track.title }),
                t('common.delete'));
            if (!confirmed) {
                return;
            }
            try {
                if (state.currentTrackId === track.id) {
                    stopPlayback();
                }
                const result = await call(api.removeTrack(track.id));
                state.tracks = result.tracks || state.tracks;
                state.queue = state.queue.filter((id) => id !== track.id);
                if (state.currentTrackId === track.id) {
                    state.currentTrackId = null;
                    state.queueIndex = -1;
                }
                await refreshAll();
                showToast(t('context.trackRemoved'));
            } catch (error) {
                showToast(t('status.error', { message: error.message }), true);
            }
        }, true);
        trackMenuDialog.showModal();
    }

    function stopPlayback() {
        engine.pause();
        try {
            audio.removeAttribute('src');
            audio.load();
        } catch (error) {
            // ignore
        }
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

    function updateYandexAccountUi(loggedIn, waiting = false) {
        yandexAccountLoggedIn = Boolean(loggedIn);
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
    }

    async function refreshYandexAccount() {
        if (yandexAccountBusy) {
            return;
        }
        updateYandexAccountUi(yandexAccountLoggedIn, false);
        try {
            const state = await call(api.yandexStatus());
            updateYandexAccountUi(Boolean(state && state.loggedIn));
        } catch (error) {
            updateYandexAccountUi(false);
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
            updateYandexAccountUi(Boolean(result && result.loggedIn));
            if (result && result.loggedIn) {
                showToast(t('transfer.yandexAccountOn'));
            }
        } catch (error) {
            yandexAccountBusy = false;
            updateYandexAccountUi(false);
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
            updateYandexAccountUi(false);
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
            const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#3b82f6';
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
                context.fillStyle = accent;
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

    function openSleepDialog() {
        updateSleepStatus();
        sleepDialog.showModal();
    }

    function updateSleepStatus() {
        if (!state.sleepEndsAt) {
            sleepBadge.hidden = true;
            sleepStatusEl.textContent = t('sleep.off');
            return;
        }
        const remaining = Math.max(0, Math.ceil((state.sleepEndsAt - Date.now()) / 1000));
        const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
        const ss = String(remaining % 60).padStart(2, '0');
        sleepBadge.hidden = false;
        sleepBadge.textContent = mm + ':' + ss;
        sleepStatusEl.textContent = t('sleep.active', { time: mm + ':' + ss });
    }

    function startSleepTimer(minutes) {
        const value = Number(minutes);
        if (!Number.isFinite(value) || value <= 0) {
            return;
        }
        stopSleepTimer();
        state.sleepEndsAt = Date.now() + Math.round(value * 60000);
        state.sleepInterval = setInterval(() => {
            if (!state.sleepEndsAt || Date.now() >= state.sleepEndsAt) {
                const wasActive = Boolean(state.sleepEndsAt);
                stopSleepTimer();
                if (wasActive) {
                    engine.pause();
                    state.playing = false;
                    updatePlayerUI();
                    savePlaybackNow();
                    showToast(t('sleep.ended'));
                    updateSleepStatus();
                }
                return;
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
        state.sleepEndsAt = 0;
        updateSleepStatus();
    }

    // --- События аудио -----------------------------------------------------

    function bindAudioEvents() {
        audio.addEventListener('loadedmetadata', () => {
            if (state.pendingSeek !== null) {
                engine.seek(state.pendingSeek);
                state.pendingSeek = null;
            }
            updatePlayerUI();
        });
        audio.addEventListener('durationchange', updatePlayerUI);
        audio.addEventListener('timeupdate', () => {
            const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
            if (!state.seeking) {
                currentTimeEl.textContent = formatTime(audio.currentTime);
                if (duration > 0) {
                    seekBar.value = String(Math.round((audio.currentTime / duration) * 1000));
                }
            }
            syncLyrics();
            state.timeSaveCounter++;
            if (state.timeSaveCounter >= 40) {
                state.timeSaveCounter = 0;
                scheduleSavePlayback();
            }
        });
        audio.addEventListener('play', () => {
            state.playing = true;
            updatePlayerUI();
        });
        audio.addEventListener('pause', () => {
            state.playing = false;
            updatePlayerUI();
            savePlaybackNow();
        });
        audio.addEventListener('ended', () => {
            nextTrack(true);
        });
        audio.addEventListener('error', () => {
            if (state.currentTrackId) {
                showToast(t('player.unavailable'), true);
            }
            state.playing = false;
            updatePlayerUI();
        });
    }

    // --- События интерфейса ------------------------------------------------

    function bindUiEvents() {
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
            if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
                return;
            }
            state.seeking = true;
            const target = (Number(seekBar.value) / 1000) * audio.duration;
            currentTimeEl.textContent = formatTime(target);
        });
        seekBar.addEventListener('change', () => {
            state.seeking = false;
            if (Number.isFinite(audio.duration) && audio.duration > 0) {
                engine.seek((Number(seekBar.value) / 1000) * audio.duration);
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
        sleepBtn.addEventListener('click', openSleepDialog);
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

        // Таймер сна
        sleepDialog.querySelectorAll('.sleep-option').forEach((button) => {
            button.addEventListener('click', () => {
                sleepMinutesInput.value = button.dataset.minutes;
                startSleepTimer(Number(button.dataset.minutes));
            });
        });
        sleepStartBtn.addEventListener('click', () => startSleepTimer(Number(sleepMinutesInput.value)));
        sleepStopBtn.addEventListener('click', stopSleepTimer);

        // Меню трека
        trackMenuDialog.querySelector('#track-menu-cancel').addEventListener('click', () => trackMenuDialog.close());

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
            if (command === 'play-pause') {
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
            if (info && info.total > 0) {
                showToast(t('status.libraryProgress', {
                    done: info.processed,
                    total: info.total,
                    name: info.name || ''
                }));
            }
        });
        api.onOnlineProgress((info) => {
            if (!info) {
                return;
            }
            if (info.stage === 'download') {
                showToast(t('status.onlineDownload', { title: info.title || info.url || '' }));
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
            engine.setSource(mediaUrl(lastTrack.id));
            engine.setNormalization(Boolean(state.settings.normalizeVolume), lastTrack.replaygain);
            // После загрузки метаданных перемотка выполнится в loadedmetadata,
            // но если браузер не применит её к паузе, попробуем ещё раз.
            const trySeek = () => {
                if (state.pendingSeek !== null && Number.isFinite(audio.duration) && audio.duration > 0) {
                    engine.seek(Math.min(state.pendingSeek, audio.duration));
                    state.pendingSeek = null;
                }
            };
            audio.addEventListener('loadedmetadata', trySeek, { once: true });
            audio.addEventListener('canplay', trySeek, { once: true });
        }
        updatePlayerUI();
        updateQueuePanel();
        updateLyricsPanel();
        updatePlayingRowHighlight();
    }

    async function init() {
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
            engine.setEqEnabled(Boolean(state.settings.eqEnabled));
            engine.setEqBands(state.settings.eqBands || window.EQ_PRESETS.flat);
            applyNormalization();
            applyVisualizationSetting();
            if (state.settings.showLyrics) {
                state.activeSidePanel = state.activeSidePanel || 'lyrics';
            }
            applySidePanels();
            updatePlayerUI();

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
