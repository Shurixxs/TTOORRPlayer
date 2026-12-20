'use strict';

// Поиск текстов песен: Яндекс Музыка (если подключён аккаунт) → LRCLIB.
// Приоритет результата: synced (LRC с метками времени) > plain.

const { parseYandexTrackUrl } = require('./online');

const YANDEX_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const LRCLIB_USER_AGENT = 'TTOORRPlayer/1.0.2 (https://github.com/Shurixxs/TTOORRPlayer)';
const LRCLIB_BASE = 'https://lrclib.net/api';
// Задержка между сетевыми запросами, чтобы не злить LRCLIB/Яндекс.
const REQUEST_DELAY_MS = 250;

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanText(value) {
    return typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim() : '';
}

function isSyncedLyrics(text) {
    return /\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/.test(String(text || ''));
}

function normalizeForScore(value) {
    return String(value || '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim()
        .replace(/\s+/g, ' ');
}

function extractLyricsFromValue(value, depth = 0) {
    if (value === null || value === undefined || depth > 6) {
        return '';
    }
    if (typeof value === 'string') {
        return cleanText(value);
    }
    if (Array.isArray(value)) {
        const lines = [];
        for (const item of value) {
            if (typeof item === 'string') {
                lines.push(item);
            } else if (item && typeof item === 'object') {
                const line = cleanText(item.text || item.line || item.lyrics || '');
                if (line) {
                    lines.push(line);
                }
            }
        }
        return cleanText(lines.join('\n'));
    }
    if (typeof value === 'object') {
        for (const key of ['text', 'lyrics', 'content']) {
            if (Object.prototype.hasOwnProperty.call(value, key)) {
                const found = extractLyricsFromValue(value[key], depth + 1);
                if (found) {
                    return found;
                }
            }
        }
    }
    return '';
}

function extractYandexLyricsText(data) {
    if (!data) {
        return '';
    }
    if (typeof data === 'string') {
        return cleanText(data);
    }
    const result = Object.prototype.hasOwnProperty.call(data, 'result') ? data.result : data;
    if (typeof result === 'string') {
        return cleanText(result);
    }
    if (!result || typeof result !== 'object') {
        return '';
    }
    for (const key of ['lyrics', 'text', 'content', 'external_lyrics']) {
        if (Object.prototype.hasOwnProperty.call(result, key)) {
            const found = extractLyricsFromValue(result[key]);
            if (found) {
                return found;
            }
        }
    }
    return '';
}

class LyricsService {
    constructor(options = {}) {
        this.database = options.database || null;
        this.getYandexCookies = options.getYandexCookies || (async () => '');
        this.cancelled = false;
        this.lastRequestAt = 0;
    }

    cancel() {
        this.cancelled = true;
    }

    async throttle() {
        const wait = REQUEST_DELAY_MS - (Date.now() - this.lastRequestAt);
        if (wait > 0) {
            await delay(wait);
        }
        this.lastRequestAt = Date.now();
    }

    async yandexHeaders(referer = 'https://music.yandex.ru/') {
        const headers = {
            'User-Agent': YANDEX_UA,
            'Accept': 'application/json, text/plain, */*',
            'Origin': 'https://music.yandex.ru',
            'Referer': referer,
            'x-yandex-music-client': 'YandexMusicWebNext/1.0.0',
            'x-requested-with': 'XMLHttpRequest',
            'x-yandex-music-without-invocation-info': '1'
        };
        try {
            const cookies = await this.getYandexCookies();
            if (cookies) {
                headers.Cookie = cookies;
            }
        } catch (error) {
            // запрос без cookies
        }
        return headers;
    }

    async fetchYandexLyrics(track) {
        if (!track || !track.url) {
            return null;
        }
        const parsed = parseYandexTrackUrl(track.url);
        if (!parsed) {
            return null;
        }
        let cookies = '';
        try {
            cookies = await this.getYandexCookies();
        } catch (error) {
            cookies = '';
        }
        if (!cookies) {
            return null;
        }
        const headers = await this.yandexHeaders(track.url || 'https://music.yandex.ru/');
        const id = encodeURIComponent(parsed.trackId);
        const urls = [
            `https://api.music.yandex.ru/tracks/${id}/lyrics`,
            `https://music.yandex.ru/api/tracks/${id}/lyrics`
        ];
        for (const url of urls) {
            try {
                await this.throttle();
                const response = await fetch(url, {
                    headers,
                    signal: AbortSignal.timeout(15000)
                });
                if (!response.ok) {
                    continue;
                }
                const raw = await response.text();
                let data = null;
                try {
                    data = JSON.parse(raw);
                } catch (error) {
                    // HTML-страница/не-JSON — этот endpoint не подходит
                    continue;
                }
                const lyrics = extractYandexLyricsText(data);
                if (lyrics && lyrics.length >= 8 && !/^\s*</.test(lyrics)) {
                    return {
                        text: cleanText(lyrics),
                        synced: isSyncedLyrics(lyrics),
                        source: 'yandex'
                    };
                }
            } catch (error) {
                // endpoint недоступен — пробуем следующий / LRCLIB
            }
        }
        return null;
    }

    pickLrclibResult(entry, track, withScore = false) {
        if (!entry || typeof entry !== 'object') {
            return null;
        }
        const synced = cleanText(entry.syncedLyrics);
        const plain = cleanText(entry.plainLyrics);
        if (!synced && !plain) {
            return null;
        }
        const text = synced || plain;
        const result = {
            text,
            synced: Boolean(synced),
            source: 'lrclib',
            score: 0
        };
        if (!withScore) {
            return result;
        }
        let score = result.synced ? 100 : 0;
        const titleEntry = normalizeForScore(entry.trackName);
        const titleTrack = normalizeForScore(track.title);
        if (titleEntry && titleTrack) {
            if (titleEntry === titleTrack) {
                score += 50;
            } else if (titleEntry.includes(titleTrack) || titleTrack.includes(titleEntry)) {
                score += 25;
            } else {
                score -= 30;
            }
        }
        const artistEntry = normalizeForScore(entry.artistName);
        const artistTrack = normalizeForScore(track.artist);
        if (artistEntry && artistTrack) {
            if (artistEntry === artistTrack) {
                score += 40;
            } else if (artistEntry.includes(artistTrack) || artistTrack.includes(artistEntry)) {
                score += 20;
            } else {
                score -= 15;
            }
        }
        const targetDuration = Number(track.duration) || 0;
        const entryDuration = Number(entry.duration) || 0;
        if (targetDuration > 0 && entryDuration > 0) {
            const diff = Math.abs(targetDuration - entryDuration);
            if (diff <= 2) {
                score += 60;
            } else if (diff <= 5) {
                score += 25;
            } else {
                score -= Math.min(50, Math.round(diff));
            }
        }
        result.score = score;
        return result;
    }

    async lrclibRequest(url) {
        try {
            await this.throttle();
            const response = await fetch(url, {
                headers: {
                    'User-Agent': LRCLIB_USER_AGENT,
                    'Accept': 'application/json'
                },
                signal: AbortSignal.timeout(15000)
            });
            if (!response.ok) {
                return null;
            }
            return await response.json();
        } catch (error) {
            return null;
        }
    }

    async fetchLrclib(track) {
        if (!track) {
            return null;
        }
        const artist = cleanText(track.artist);
        const title = cleanText(track.title);
        const album = cleanText(track.album);
        const duration = Number(track.duration) > 0 ? Math.round(Number(track.duration)) : 0;
        // 1. Точный запрос: duration обязателен (LRCLIB ищет с допуском ±2 с).
        if (artist && title && duration > 0) {
            const variants = [];
            if (album) {
                variants.push({ artist_name: artist, track_name: title, duration: String(duration), album_name: album });
            }
            variants.push({ artist_name: artist, track_name: title, duration: String(duration) });
            for (const variant of variants) {
                const params = new URLSearchParams(variant);
                const exact = await this.lrclibRequest(`${LRCLIB_BASE}/get?${params.toString()}`);
                const picked = this.pickLrclibResult(exact, track, false);
                if (picked) {
                    return picked;
                }
            }
        }
        // 2. Поиск с ранжированием по артисту/названию/длительности.
        const params = new URLSearchParams();
        if (title) {
            params.set('track_name', title);
        }
        if (artist) {
            params.set('artist_name', artist);
        }
        if (!title && !artist) {
            return null;
        }
        if (!title || !artist) {
            params.set('q', title || artist);
        }
        const found = await this.lrclibRequest(`${LRCLIB_BASE}/search?${params.toString()}`);
        if (!Array.isArray(found)) {
            return null;
        }
        let best = null;
        for (const candidate of found) {
            const picked = this.pickLrclibResult(candidate, track, true);
            if (picked && picked.score > 0 && (!best || picked.score > best.score)) {
                best = picked;
            }
        }
        if (best) {
            return { text: best.text, synced: best.synced, source: 'lrclib' };
        }
        return null;
    }

    async findLyricsForTrack(track) {
        let yandex = null;
        try {
            yandex = await this.fetchYandexLyrics(track);
        } catch (error) {
            yandex = null;
        }
        if (yandex && yandex.synced) {
            return yandex;
        }
        let lrclib = null;
        try {
            lrclib = await this.fetchLrclib(track);
        } catch (error) {
            lrclib = null;
        }
        if (lrclib && lrclib.synced) {
            return lrclib;
        }
        if (yandex && yandex.text) {
            return yandex;
        }
        if (lrclib && lrclib.text) {
            return lrclib;
        }
        return null;
    }

    async findOne(trackId) {
        const track = this.database.getTrack(trackId);
        if (!track) {
            throw new Error('Трек не найден');
        }
        if (track.lyrics && track.lyrics.trim()) {
            return { alreadyExists: true, found: false, track };
        }
        let result = null;
        try {
            result = await this.findLyricsForTrack(track);
        } catch (error) {
            result = null;
        }
        if (!result || !result.text) {
            return { alreadyExists: false, found: false, track };
        }
        const updated = this.database.updateTrack(trackId, { lyrics: result.text });
        return {
            alreadyExists: false,
            found: true,
            track: updated || track,
            source: result.source || '',
            synced: Boolean(result.synced)
        };
    }

    async findMissing(onProgress) {
        this.cancelled = false;
        const tracks = this.database.getTracks()
            .filter((track) => !track.lyrics || !track.lyrics.trim());
        const total = tracks.length;
        let processed = 0;
        let found = 0;
        let notFound = 0;
        const emit = (stage, trackTitle) => {
            if (typeof onProgress !== 'function') {
                return;
            }
            try {
                onProgress({
                    stage,
                    processed,
                    total,
                    found,
                    notFound,
                    cancelled: this.cancelled,
                    trackTitle: trackTitle || ''
                });
            } catch (error) {
                // ignore
            }
        };
        emit('start', '');
        for (const track of tracks) {
            if (this.cancelled) {
                break;
            }
            let result = null;
            try {
                result = await this.findLyricsForTrack(track);
            } catch (error) {
                result = null;
            }
            if (result && result.text) {
                this.database.updateTrack(track.id, { lyrics: result.text });
                found += 1;
            } else {
                notFound += 1;
            }
            processed += 1;
            emit('track', track.title || '');
        }
        emit('done', '');
        return { total, processed, found, notFound, cancelled: this.cancelled };
    }
}

module.exports = {
    LyricsService,
    isSyncedLyrics,
    extractYandexLyricsText,
    normalizeForScore
};
