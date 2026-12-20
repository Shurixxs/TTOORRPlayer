'use strict';

(() => {
    const api = window.playerApi;
    const $ = (id) => document.getElementById(id);
    const root = document.documentElement;
    const coverImg = $('mini-cover-img');
    const coverFallback = $('mini-cover-fallback');
    const titleEl = $('mini-title');
    const artistEl = $('mini-artist');
    const seekBar = $('mini-seek');
    const currentEl = $('mini-current');
    const durationEl = $('mini-duration');
    const playBtn = $('mini-play');
    const prevBtn = $('mini-prev');
    const nextBtn = $('mini-next');
    const muteBtn = $('mini-mute');
    const volumeBar = $('mini-volume');
    const expandBtn = $('mini-expand');
    const closeBtn = $('mini-close');

    const THEMES = ['dark', 'light', 'graphite', 'mono', 'glass', 'newyear-dark', 'newyear-light'];
    const STRINGS = {
        ru: {
            noTrack: 'Ничего не играет',
            play: 'Воспроизвести',
            pause: 'Пауза',
            prev: 'Предыдущий трек',
            next: 'Следующий трек',
            expand: 'Развернуть основное окно',
            close: 'Закрыть мини-плеер',
            mute: 'Без звука',
            unmute: 'Включить звук',
            seek: 'Перемотка',
            volume: 'Громкость'
        },
        en: {
            noTrack: 'Nothing playing',
            play: 'Play',
            pause: 'Pause',
            prev: 'Previous track',
            next: 'Next track',
            expand: 'Show main window',
            close: 'Close mini player',
            mute: 'Mute',
            unmute: 'Unmute',
            seek: 'Seek',
            volume: 'Volume'
        }
    };

    let current = null;
    let seeking = false;

    function formatTime(seconds) {
        const value = Math.max(0, Math.floor(Number(seconds) || 0));
        const minutes = Math.floor(value / 60);
        const secs = value % 60;
        return minutes + ':' + String(secs).padStart(2, '0');
    }

    function setIcon(button, name) {
        const use = button.querySelector('use');
        if (use) {
            use.setAttribute('href', '#i-' + name);
        }
    }

    function updateRangeFill(input) {
        const min = Number(input.min) || 0;
        const max = Number(input.max) || 100;
        const value = Number(input.value) || 0;
        const span = max - min;
        const percent = span > 0 ? Math.max(0, Math.min(100, ((value - min) / span) * 100)) : 0;
        input.style.setProperty('--range-progress', percent + '%');
    }

    function applyTexts(language, state) {
        const strings = STRINGS[language === 'en' ? 'en' : 'ru'];
        prevBtn.title = strings.prev;
        prevBtn.setAttribute('aria-label', strings.prev);
        nextBtn.title = strings.next;
        nextBtn.setAttribute('aria-label', strings.next);
        expandBtn.title = strings.expand;
        expandBtn.setAttribute('aria-label', strings.expand);
        closeBtn.title = strings.close;
        closeBtn.setAttribute('aria-label', strings.close);
        seekBar.setAttribute('aria-label', strings.seek);
        volumeBar.setAttribute('aria-label', strings.volume);
        const playing = Boolean(state && state.playing);
        playBtn.title = playing ? strings.pause : strings.play;
        playBtn.setAttribute('aria-label', playing ? strings.pause : strings.play);
        const muted = Boolean(state && state.muted);
        muteBtn.title = muted ? strings.unmute : strings.mute;
        muteBtn.setAttribute('aria-label', muted ? strings.unmute : strings.mute);
        if (!state || !state.hasTrack) {
            titleEl.textContent = strings.noTrack;
        }
    }

    function render(state) {
        const next = state && typeof state === 'object' ? state : {};
        current = next;
        const theme = THEMES.includes(next.theme) ? next.theme : 'dark';
        root.dataset.theme = theme;
        const language = next.language === 'en' ? 'en' : 'ru';
        const strings = STRINGS[language];
        root.lang = language;
        applyTexts(language, next);

        if (next.hasTrack) {
            titleEl.textContent = next.title || '—';
            artistEl.textContent = next.artist || '';
            titleEl.title = next.title || '';
        } else {
            titleEl.textContent = strings.noTrack;
            artistEl.textContent = '';
            titleEl.title = '';
        }

        if (next.coverUrl) {
            if (coverImg.getAttribute('src') !== next.coverUrl) {
                coverImg.src = next.coverUrl;
            }
            coverImg.hidden = false;
            coverFallback.hidden = true;
        } else {
            coverImg.hidden = true;
            coverImg.removeAttribute('src');
            coverFallback.hidden = false;
        }

        const playing = Boolean(next.playing);
        setIcon(playBtn, playing ? 'pause' : 'play');
        playBtn.title = playing ? strings.pause : strings.play;
        playBtn.setAttribute('aria-label', playing ? strings.pause : strings.play);
        playBtn.disabled = !next.hasTrack;

        const duration = Number(next.duration) || 0;
        const position = Number(next.position) || 0;
        seekBar.disabled = !next.hasTrack || duration <= 0;
        if (!seeking) {
            seekBar.value = String(duration > 0
                ? Math.max(0, Math.min(1000, Math.round((position / duration) * 1000)))
                : 0);
            currentEl.textContent = formatTime(position);
        }
        durationEl.textContent = formatTime(duration);
        updateRangeFill(seekBar);

        const volume = Math.max(0, Math.min(1, Number(next.volume === undefined ? 0.8 : next.volume)));
        volumeBar.value = String(Math.round(volume * 100));
        updateRangeFill(volumeBar);
        const muted = Boolean(next.muted);
        setIcon(muteBtn, muted ? 'volume-x' : 'volume');
        muteBtn.title = muted ? strings.unmute : strings.mute;
        muteBtn.setAttribute('aria-label', muted ? strings.unmute : strings.mute);
    }

    function sendCommand(command) {
        if (!api || typeof api.miniCommand !== 'function') {
            return;
        }
        Promise.resolve(api.miniCommand(command)).catch(() => {});
    }

    coverImg.addEventListener('error', () => {
        coverImg.hidden = true;
        coverFallback.hidden = false;
    });
    playBtn.addEventListener('click', () => sendCommand('play-pause'));
    prevBtn.addEventListener('click', () => sendCommand('prev'));
    nextBtn.addEventListener('click', () => sendCommand('next'));
    muteBtn.addEventListener('click', () => sendCommand({ action: 'toggle-mute' }));
    expandBtn.addEventListener('click', () => {
        if (api && typeof api.miniExpand === 'function') {
            Promise.resolve(api.miniExpand()).catch(() => {});
        }
    });
    closeBtn.addEventListener('click', () => {
        if (api && typeof api.miniClose === 'function') {
            Promise.resolve(api.miniClose()).catch(() => {});
        }
    });
    seekBar.addEventListener('input', () => {
        seeking = true;
        const duration = Number(current && current.duration) || 0;
        const seconds = duration > 0 ? (Number(seekBar.value) / 1000) * duration : 0;
        currentEl.textContent = formatTime(seconds);
        updateRangeFill(seekBar);
    });
    const commitSeek = () => {
        seeking = false;
        const duration = Number(current && current.duration) || 0;
        const seconds = duration > 0 ? (Number(seekBar.value) / 1000) * duration : 0;
        sendCommand({ action: 'seek', seconds });
    };
    seekBar.addEventListener('change', commitSeek);
    volumeBar.addEventListener('input', () => {
        updateRangeFill(volumeBar);
        sendCommand({ action: 'volume', value: Number(volumeBar.value) / 100 });
    });

    if (api && typeof api.onMiniState === 'function') {
        api.onMiniState((state) => render(state));
    }
    if (api && typeof api.getMiniState === 'function') {
        Promise.resolve(api.getMiniState()).then((result) => {
            if (result && result.ok && result.state) {
                render(result.state);
            }
        }).catch(() => {});
    }
    render(null);
})();
