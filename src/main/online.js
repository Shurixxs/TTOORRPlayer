'use strict';

// Онлайн-треки: определение метаданных через yt-dlp, загрузка в кэш,
// обложки, лимит кэша и оффлайн-режим.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');

const YANDEX_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function hashUrl(url) {
    return crypto.createHash('sha1').update(url).digest('hex').slice(0, 20);
}

function parseYandexTrackUrl(value) {
    let parsed;
    try {
        parsed = new URL(String(value || '').trim());
    } catch (error) {
        return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (!/^music\.yandex\.(ru|com|kz|ua|by|uz)$/i.test(host)
            && !/^yandex\.(ru|com|kz|ua|by|uz)$/i.test(host)) {
        return null;
    }
    const match = /^\/album\/(\d+)\/track\/(\d+)/i.exec(parsed.pathname)
        || /^\/music\/album\/(\d+)\/track\/(\d+)/i.exec(parsed.pathname);
    if (!match) {
        return null;
    }
    return { albumId: match[1], trackId: match[2] };
}

function validateUrl(value) {
    let parsed;
    try {
        parsed = new URL(String(value || '').trim());
    } catch (error) {
        throw new Error('Некорректная ссылка');
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Поддерживаются только ссылки http и https');
    }
    return parsed.toString();
}

class OnlineService {
    constructor(options) {
        this.database = options.database;
        this.settings = options.settings;
        this.cacheDir = options.cacheDir;
        this.coversDir = options.coversDir;
        this.ytdlpPath = options.ytdlpPath;
        this.parseTrack = options.parseTrack || null;
        this.onProgress = options.onProgress || null;
        this.getYandexCookies = options.getYandexCookies || (async () => '');
        this.pending = new Map();
    }

    async getYtDlpVersion() {
        try {
            const output = await this.runYtDlp(['--version'], 15000);
            return output.trim().split(/\r?\n/)[0] || 'unknown';
        } catch (error) {
            return null;
        }
    }

    runYtDlp(args, timeoutMs = 120000) {
        return new Promise((resolve, reject) => {
            if (!this.ytdlpPath || !fs.existsSync(this.ytdlpPath)) {
                reject(new Error('yt-dlp не найден'));
                return;
            }
            execFile(this.ytdlpPath, args, {
                windowsHide: true,
                timeout: timeoutMs,
                maxBuffer: 64 * 1024 * 1024,
                encoding: 'utf8'
            }, (error, stdout, stderr) => {
                if (error) {
                    const details = String(stderr || error.message || '')
                        .trim()
                        .split(/\r?\n/)
                        .filter(Boolean)
                        .slice(-3)
                        .join(' ');
                    reject(new Error(details || 'Ошибка yt-dlp'));
                    return;
                }
                resolve(String(stdout || ''));
            });
        });
    }

    async probe(url) {
        const output = await this.runYtDlp([
            '--dump-single-json',
            '--skip-download',
            '--no-playlist',
            '--no-warnings',
            '--no-progress',
            '--force-ipv4',
            url
        ], 60000);
        const lines = output.trim().split(/\r?\n/).filter(Boolean);
        let info;
        try {
            info = JSON.parse(lines[lines.length - 1]);
        } catch (error) {
            throw new Error('Не удалось разобрать ответ yt-dlp');
        }
        const thumbnails = Array.isArray(info.thumbnails) ? info.thumbnails : [];
        const thumbnail = info.thumbnail
            || (thumbnails.length ? thumbnails[thumbnails.length - 1].url : null);
        const genres = Array.isArray(info.genres) ? info.genres.join(', ') : (info.genre || '');
        return {
            id: info.id ? String(info.id) : hashUrl(url),
            title: info.track || info.title || path.basename(new URL(url).pathname) || url,
            artist: info.artist || info.creator || info.uploader || info.channel || '',
            album: info.album || '',
            genre: genres || '',
            duration: Number(info.duration) || 0,
            thumbnail: thumbnail || null
        };
    }

    async yandexRequestHeaders(referer = 'https://music.yandex.ru/', withCookies = true) {
        const headers = {
            'User-Agent': YANDEX_UA,
            'Accept': 'application/json, text/plain, */*',
            'Origin': 'https://music.yandex.ru',
            'Referer': referer,
            'x-yandex-music-client': 'YandexMusicWebNext/1.0.0',
            'x-requested-with': 'XMLHttpRequest',
            'x-yandex-music-without-invocation-info': '1'
        };
        if (!withCookies) {
            return headers;
        }
        try {
            const cookies = this.getYandexCookies ? await this.getYandexCookies() : '';
            if (cookies) {
                headers.Cookie = cookies;
            }
        } catch (error) {
            // запрос без cookies
        }
        return headers;
    }

    async resolveYandexDownloadInfo(trackId, trackUrl, withCookies = true) {
        const headers = await this.yandexRequestHeaders(trackUrl || 'https://music.yandex.ru/', withCookies);
        const response = await fetch(`https://api.music.yandex.ru/tracks/${encodeURIComponent(trackId)}/download-info`, {
            headers,
            signal: AbortSignal.timeout(20000)
        });
        if (!response.ok) {
            throw new Error('download-info HTTP ' + response.status);
        }
        const data = await response.json();
        const list = Array.isArray(data) ? data : (Array.isArray(data && data.result) ? data.result : []);
        const mp3List = list.filter((item) => item && item.downloadInfoUrl
            && String(item.codec || '').toLowerCase() === 'mp3');
        const candidates = mp3List.length
            ? mp3List
            : list.filter((item) => item && item.downloadInfoUrl);
        const chosen = candidates
            .slice()
            .sort((a, b) => (Number(b.bitrateInKbps) || 0) - (Number(a.bitrateInKbps) || 0))[0];
        if (!chosen) {
            throw new Error('Нет доступного аудио');
        }
        const xmlResponse = await fetch(chosen.downloadInfoUrl, {
            headers,
            signal: AbortSignal.timeout(20000)
        });
        if (!xmlResponse.ok) {
            throw new Error('download-info XML HTTP ' + xmlResponse.status);
        }
        const xml = await xmlResponse.text();
        const readTag = (tag) => {
            const match = new RegExp('<' + tag + '>([^<]+)</' + tag + '>').exec(xml);
            return match ? match[1] : '';
        };
        const host = readTag('host');
        const filePath = readTag('path');
        const ts = readTag('ts');
        const s = readTag('s');
        if (!host || !filePath || !ts || !s) {
            throw new Error('Некорректный ответ download-info');
        }
        const key = crypto.createHash('md5')
            .update('XGRlBW9FXlekgbPrRHuSiA' + filePath.slice(1) + s)
            .digest('hex');
        return {
            url: `https://${host}/get-mp3/${key}/${ts}${filePath}?track-id=${encodeURIComponent(trackId)}`,
            preview: Boolean(chosen.preview),
            headers
        };
    }

    async fetchYandexAudio(url, headers, timeoutMs = 120000) {
        const response = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
        if (!response.ok) {
            throw new Error('audio HTTP ' + response.status);
        }
        const buffer = Buffer.from(await response.arrayBuffer());
        if (buffer.length === 0) {
            throw new Error('Пустой аудиофайл');
        }
        return buffer;
    }

    async downloadYandexAudio(trackUrl, track) {
        const parsed = parseYandexTrackUrl(trackUrl);
        if (!parsed) {
            throw new Error('Некорректная ссылка Яндекс Музыки');
        }
        fs.mkdirSync(this.cacheDir, { recursive: true });
        const base = hashUrl(trackUrl);
        let info = null;
        let primaryError = null;
        try {
            info = await this.resolveYandexDownloadInfo(parsed.trackId, trackUrl, true);
        } catch (error) {
            primaryError = error;
            // Сессия Яндекса могла устареть — пробуем без cookies (тогда доступно превью).
            try {
                info = await this.resolveYandexDownloadInfo(parsed.trackId, trackUrl, false);
                primaryError = null;
            } catch (anonymousError) {
                // оставляем исходную ошибку
            }
        }
        if (info && !info.preview) {
            try {
                const buffer = await this.fetchYandexAudio(info.url, info.headers);
                const filePath = path.join(this.cacheDir, base + '.mp3');
                fs.writeFileSync(filePath, buffer);
                return { path: filePath, size: buffer.length, preview: false };
            } catch (error) {
                primaryError = primaryError || error;
            }
        }
        // Без Plus Яндекс отдаёт только 30-секундное превью — пробуем найти трек через yt-dlp.
        const query = [track && track.artist, track && track.title].filter(Boolean).join(' ').trim();
        if (query && this.ytdlpPath && fs.existsSync(this.ytdlpPath)
                && !this.settings.getSettings().offlineMode) {
            try {
                const downloaded = await this.downloadAudio('ytsearch1:' + query, {
                    skipYandex: true,
                    timeoutMs: 30000
                });
                if (downloaded && downloaded.path) {
                    return { ...downloaded, preview: false };
                }
            } catch (error) {
                // переходим к превью
            }
        }
        if (info) {
            try {
                const buffer = await this.fetchYandexAudio(info.url, info.headers, 60000);
                const filePath = path.join(this.cacheDir, base + '.mp3');
                fs.writeFileSync(filePath, buffer);
                return { path: filePath, size: buffer.length, preview: true };
            } catch (error) {
                primaryError = primaryError || error;
            }
        }
        throw primaryError || new Error('Не удалось получить аудио из Яндекс Музыки');
    }

    async downloadAudio(url, options = {}) {
        if (!options.skipYandex && parseYandexTrackUrl(url)) {
            return this.downloadYandexAudio(url, options.track || null);
        }
        fs.mkdirSync(this.cacheDir, { recursive: true });
        const base = hashUrl(url);
        const template = path.join(this.cacheDir, base + '.%(ext)s');
        const output = await this.runYtDlp([
            '-f', 'bestaudio/best',
            '--no-playlist',
            '--no-warnings',
            '--no-progress',
            '--no-part',
            '--force-ipv4',
            '-o', template,
            '--print', 'after_move:filepath',
            url
        ], options.timeoutMs || 600000);
        const lines = output.trim().split(/\r?\n/).filter(Boolean);
        let filePath = lines.length ? lines[lines.length - 1].trim() : '';
        if (!filePath || !fs.existsSync(filePath)) {
            const match = fs.existsSync(this.cacheDir)
                ? fs.readdirSync(this.cacheDir).find((name) => name.startsWith(base + '.'))
                : null;
            if (match) {
                filePath = path.join(this.cacheDir, match);
            }
        }
        if (!filePath || !fs.existsSync(filePath)) {
            throw new Error('yt-dlp не сохранил файл');
        }
        return { path: filePath, size: fs.statSync(filePath).size };
    }

    async saveThumbnail(url) {
        if (!url) {
            return null;
        }
        try {
            const response = await fetch(url, {
                signal: AbortSignal.timeout(15000),
                headers: { 'User-Agent': 'TTOORRPlayer/1.0' }
            });
            if (!response.ok) {
                return null;
            }
            const buffer = Buffer.from(await response.arrayBuffer());
            if (buffer.length === 0 || buffer.length > 12 * 1024 * 1024) {
                return null;
            }
            const type = String(response.headers.get('content-type') || 'image/jpeg').toLowerCase();
            let ext = '.jpg';
            if (type.includes('png')) {
                ext = '.png';
            } else if (type.includes('webp')) {
                ext = '.webp';
            }
            const name = crypto.createHash('sha1').update(buffer).digest('hex') + ext;
            fs.mkdirSync(this.coversDir, { recursive: true });
            const target = path.join(this.coversDir, name);
            if (!fs.existsSync(target)) {
                fs.writeFileSync(target, buffer);
            }
            return name;
        } catch (error) {
            return null;
        }
    }

    async addUrl(rawUrl, pinned) {
        const url = validateUrl(rawUrl);
        if (this.settings.getSettings().offlineMode) {
            throw new Error('Оффлайн-режим включён: добавление онлайн-треков недоступно');
        }
        const existingId = this.database.findOnlineByUrl(url);
        if (existingId) {
            const existing = this.database.getTrack(existingId);
            if (existing && existing.path && fs.existsSync(existing.path)) {
                if (pinned) {
                    this.database.setPinned(existingId, true);
                }
                return this.database.getTrack(existingId);
            }
        }
        if (this.pending.has(url)) {
            return this.pending.get(url);
        }
        const task = (async () => {
            if (this.onProgress) {
                this.onProgress({ stage: 'probe', url });
            }
            const info = await this.probe(url);
            if (this.onProgress) {
                this.onProgress({ stage: 'download', url, title: info.title });
            }
            const downloaded = await this.downloadAudio(url);
            let parsed = null;
            if (this.parseTrack) {
                try {
                    parsed = await this.parseTrack(downloaded.path, this.coversDir);
                } catch (error) {
                    parsed = null;
                }
            }
            const baseName = path.basename(downloaded.path, path.extname(downloaded.path));
            const parsedTitle = parsed && parsed.title && parsed.title !== baseName ? parsed.title : '';
            const thumbCover = await this.saveThumbnail(info.thumbnail);
            const trackId = this.database.upsertOnlineTrack({
                url,
                path: downloaded.path,
                title: parsedTitle || info.title,
                artist: (parsed && parsed.artist) || info.artist,
                album: (parsed && parsed.album) || info.album,
                genre: (parsed && parsed.genre) || info.genre,
                duration: (parsed && parsed.duration) || info.duration,
                cover: (parsed && parsed.cover) || thumbCover,
                replaygain: parsed ? parsed.replaygain : null,
                lyrics: parsed ? parsed.lyrics : '',
                pinned: Boolean(pinned),
                fileSize: downloaded.size
            });
            this.enforceCacheLimit(trackId);
            return this.database.getTrack(trackId);
        })();
        this.pending.set(url, task);
        try {
            return await task;
        } finally {
            this.pending.delete(url);
        }
    }

    async ensureCached(trackId) {
        const track = this.database.getTrack(trackId);
        if (!track) {
            throw new Error('Трек не найден');
        }
        if (track.source !== 'online') {
            return track;
        }
        if (track.path && fs.existsSync(track.path)) {
            return track;
        }
        if (!track.url) {
            throw new Error('У трека нет ссылки для загрузки');
        }
        if (this.settings.getSettings().offlineMode) {
            throw new Error('Оффлайн-режим включён: трек не загружен в кэш');
        }
        if (this.pending.has(track.url)) {
            // Не глотаем ошибку параллельной загрузки — пусть вызывающий получит её причину.
            await this.pending.get(track.url);
            return this.database.getTrack(trackId);
        }
        const task = (async () => {
            if (this.onProgress) {
                this.onProgress({ stage: 'download', url: track.url, title: track.title });
            }
            const downloaded = await this.downloadAudio(track.url, { track });
            this.database.setTrackPath(trackId, downloaded.path, downloaded.size);
            this.enforceCacheLimit(trackId);
            return this.database.getTrack(trackId);
        })();
        this.pending.set(track.url, task);
        try {
            await task;
        } finally {
            this.pending.delete(track.url);
        }
        return this.database.getTrack(trackId);
    }

    enforceCacheLimit(protectedTrackId = null) {
        const limitMb = Number(this.settings.getSettings().cacheLimitMb) || 0;
        if (limitMb <= 0) {
            return 0;
        }
        const limitBytes = limitMb * 1024 * 1024;
        const cached = this.database.getUnpinnedCachedOnline();
        let total = cached.reduce((sum, item) => sum + (item.fileSize || 0), 0);
        let freed = 0;
        if (total <= limitBytes) {
            return 0;
        }
        for (const item of cached) {
            if (total <= limitBytes) {
                break;
            }
            if (item.id === protectedTrackId) {
                continue;
            }
            let size = item.fileSize || 0;
            try {
                if (item.path && fs.existsSync(item.path)) {
                    size = fs.statSync(item.path).size;
                    fs.rmSync(item.path, { force: true });
                }
            } catch (error) {
                // Файл уже удалён или занят.
            }
            this.database.setTrackPath(item.id, null, 0);
            total -= size;
            freed += size;
        }
        return freed;
    }

    cacheInfo() {
        const limitMb = Number(this.settings.getSettings().cacheLimitMb) || 0;
        let used = 0;
        let count = 0;
        try {
            if (fs.existsSync(this.cacheDir)) {
                for (const entry of fs.readdirSync(this.cacheDir, { withFileTypes: true })) {
                    if (entry.isFile()) {
                        const stat = fs.statSync(path.join(this.cacheDir, entry.name));
                        used += stat.size;
                        count++;
                    }
                }
            }
        } catch (error) {
            // ignore
        }
        return { used, count, limitMb };
    }

    clearUnpinnedCache() {
        let freed = 0;
        for (const item of this.database.getUnpinnedCachedOnline()) {
            try {
                if (item.path && fs.existsSync(item.path)) {
                    const size = fs.statSync(item.path).size;
                    fs.rmSync(item.path, { force: true });
                    freed += size;
                }
            } catch (error) {
                // ignore
            }
            this.database.setTrackPath(item.id, null, 0);
        }
        this.cleanupOrphanCache();
        return freed;
    }

    cleanupOrphanCache() {
        const tracks = this.database.getTracks();
        const referenced = new Set(
            tracks
                .filter((track) => track.path)
                .map((track) => path.resolve(track.path)));
        let removed = 0;
        try {
            if (!fs.existsSync(this.cacheDir)) {
                return 0;
            }
            for (const entry of fs.readdirSync(this.cacheDir, { withFileTypes: true })) {
                if (!entry.isFile()) {
                    continue;
                }
                const full = path.resolve(path.join(this.cacheDir, entry.name));
                if (!referenced.has(full)) {
                    try {
                        fs.rmSync(full, { force: true });
                        removed++;
                    } catch (error) {
                        // ignore
                    }
                }
            }
        } catch (error) {
            // ignore
        }
        return removed;
    }
}

module.exports = { OnlineService, validateUrl, hashUrl, parseYandexTrackUrl };
