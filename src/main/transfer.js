'use strict';

// Перенос плейлистов из других сервисов:
// Spotify — файл YourLibrary.json (или JSON/CSV/TXT со списком треков),
// Яндекс Музыка — публичные ссылки на плейлисты через yt-dlp.
// Совпавшие треки берутся из локальной библиотеки, остальные добавляются
// как онлайн-треки (yt-dlp загрузит их при первом воспроизведении).

const fs = require('node:fs');
const path = require('node:path');

const MAX_TEXT_LENGTH = 50 * 1024 * 1024;
const YANDEX_HOST = /^music\.yandex\.(ru|com|kz|ua|by|uz)$/i;

function normalizeText(value) {
    return String(value || '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();
}

function normalizeKey(value) {
    return normalizeText(value).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function decodeEntities(value) {
    return String(value || '')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#0?39;/g, "'")
        .replace(/&apos;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
}

function parseJsonOutput(output) {
    const text = String(output || '').trim();
    if (!text) {
        throw new Error('empty output');
    }
    try {
        return JSON.parse(text);
    } catch (error) {
        // ignore: yt-dlp может вывести несколько строк, JSON — последняя
    }
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    for (let i = lines.length - 1; i >= 0; i--) {
        try {
            return JSON.parse(lines[i]);
        } catch (error) {
            // пробуем предыдущую строку
        }
    }
    throw new Error('invalid JSON output');
}

function buildSearchUrl(title, artist) {
    const cleanTitle = String(title || '').replace(/\s+/g, ' ').trim();
    const cleanArtist = String(artist || '').replace(/\s+/g, ' ').trim();
    if (!cleanTitle) {
        return null;
    }
    const query = [cleanArtist, cleanTitle].filter(Boolean).join(' ');
    return 'ytsearch1:' + query;
}

function findLocalMatch(localTracks, title, artist) {
    const wantedTitle = normalizeKey(title);
    if (!wantedTitle) {
        return null;
    }
    const wantedArtist = normalizeKey(artist);
    let best = null;
    let bestScore = 0;
    for (const track of localTracks) {
        const trackTitle = normalizeKey(track.title);
        if (!trackTitle) {
            continue;
        }
        let score = 0;
        if (trackTitle === wantedTitle) {
            score = 10;
        } else if (trackTitle.includes(wantedTitle) || wantedTitle.includes(trackTitle)) {
            score = 5;
        } else {
            continue;
        }
        if (wantedArtist) {
            const trackArtist = normalizeKey(track.artist);
            if (trackArtist === wantedArtist) {
                score += 6;
            } else if (trackArtist && (trackArtist.includes(wantedArtist) || wantedArtist.includes(trackArtist))) {
                score += 3;
            } else {
                score -= 4;
            }
        }
        if (score > bestScore && score >= 10) {
            bestScore = score;
            best = track;
        }
    }
    return best;
}

// --- Spotify / файлы со списком треков ------------------------------------

function trackFromLine(line) {
    const text = String(line || '').trim();
    if (!text) {
        return null;
    }
    if (text.includes('\t')) {
        const parts = text.split('\t').map((part) => part.trim()).filter(Boolean);
        if (parts.length >= 2) {
            return { artist: parts[0], title: parts[1], album: parts[2] || '' };
        }
        return { title: parts[0] || text, artist: '', album: '' };
    }
    for (const separator of [' - ', ' – ', ' — ', ' — ']) {
        const index = text.indexOf(separator);
        if (index > 0) {
            return {
                artist: text.slice(0, index).trim(),
                title: text.slice(index + separator.length).trim(),
                album: ''
            };
        }
    }
    return { title: text, artist: '', album: '' };
}

function trackFromObject(item) {
    if (!item) {
        return null;
    }
    if (typeof item === 'string') {
        return trackFromLine(item);
    }
    if (typeof item !== 'object') {
        return null;
    }
    let source = item;
    if (item.track && typeof item.track === 'object') {
        source = item.track;
    }
    let title = source.track || source.title || source.name || source.song || '';
    if (typeof title !== 'string') {
        title = '';
    }
    let artist = source.artist || source.artistName || source.artist_name || '';
    if (!artist && Array.isArray(source.artists)) {
        artist = source.artists
            .map((entry) => (typeof entry === 'string' ? entry : (entry && entry.name) || ''))
            .filter(Boolean)
            .join(', ');
    }
    if (typeof artist !== 'string') {
        artist = '';
    }
    let album = source.album || source.albumName || source.album_name || '';
    if (album && typeof album === 'object') {
        album = album.name || '';
    }
    if (typeof album !== 'string') {
        album = '';
    }
    if (!title.trim()) {
        return null;
    }
    return { title: title.trim(), artist: artist.trim(), album: album.trim() };
}

function detectDelimiter(text) {
    const firstLine = String(text || '').split(/\r?\n/).find((line) => line.trim()) || '';
    const counts = { ',': 0, ';': 0, '\t': 0 };
    let inQuotes = false;
    for (const char of firstLine) {
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (!inQuotes && Object.prototype.hasOwnProperty.call(counts, char)) {
            counts[char]++;
        }
    }
    let best = ',';
    if (counts[';'] > counts[best]) {
        best = ';';
    }
    if (counts['\t'] > counts[best]) {
        best = '\t';
    }
    return best;
}

function parseDelimited(text, delimiter) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    const source = String(text || '');
    for (let i = 0; i < source.length; i++) {
        const char = source[i];
        if (inQuotes) {
            if (char === '"') {
                if (source[i + 1] === '"') {
                    field += '"';
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                field += char;
            }
        } else if (char === '"') {
            inQuotes = true;
        } else if (char === delimiter) {
            row.push(field);
            field = '';
        } else if (char === '\n') {
            row.push(field);
            rows.push(row);
            row = [];
            field = '';
        } else if (char !== '\r') {
            field += char;
        }
    }
    if (field.length > 0 || row.length > 0) {
        row.push(field);
        rows.push(row);
    }
    return rows
        .map((cells) => cells.map((cell) => cell.trim()))
        .filter((cells) => cells.some(Boolean));
}

function parseCsvTracks(text) {
    const rows = parseDelimited(text, detectDelimiter(text));
    if (rows.length === 0) {
        return [];
    }
    const header = rows[0].map((cell) => normalizeText(cell));
    const titleIndex = header.findIndex((cell) => /^(title|track|track name|name|song|song title|название|трек)$/.test(cell));
    const artistIndex = header.findIndex((cell) => /^(artist|artists|artist name|artists name|исполнитель|артист)$/.test(cell));
    const albumIndex = header.findIndex((cell) => /^(album|album name|альбом)$/.test(cell));
    if (titleIndex >= 0 || artistIndex >= 0 || albumIndex >= 0) {
        const tracks = [];
        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            const title = titleIndex >= 0 ? (row[titleIndex] || '') : '';
            const artist = artistIndex >= 0 ? (row[artistIndex] || '') : '';
            const album = albumIndex >= 0 ? (row[albumIndex] || '') : '';
            if (title.trim()) {
                tracks.push({ title: title.trim(), artist: artist.trim(), album: album.trim() });
            }
        }
        return tracks;
    }
    return rows
        .map((row) => {
            if (row.length === 1) {
                return trackFromLine(row[0]);
            }
            return { artist: row[0] || '', title: row[1] || '', album: row[2] || '' };
        })
        .filter((item) => item && String(item.title || '').trim());
}

function parseSpotifyLibrary(text, fileName, options = {}) {
    const raw = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!raw) {
        throw new Error(options.emptyMessage || 'В файле не найдено треков');
    }
    if (raw.length > MAX_TEXT_LENGTH) {
        throw new Error(options.tooLargeMessage || 'Файл слишком большой');
    }
    const ext = path.extname(String(fileName || '')).toLowerCase();
    const collected = [];
    let name = options.defaultName || 'Spotify';

    const addItem = (item) => {
        if (Array.isArray(item)) {
            item.forEach(addItem);
            return;
        }
        if (item && typeof item === 'object' && !item.track && !item.title && !item.name && !item.track_name) {
            if (Array.isArray(item.items)) {
                item.items.forEach((entry) => addItem(entry && entry.track ? entry.track : entry));
                return;
            }
        }
        const track = trackFromObject(item);
        if (track) {
            collected.push(track);
        }
    };
    const addList = (value) => {
        if (Array.isArray(value)) {
            value.forEach(addItem);
        } else if (value && typeof value === 'object' && Array.isArray(value.items)) {
            value.items.forEach((entry) => addItem(entry && entry.track ? entry.track : entry));
        }
    };

    let data = null;
    let parsedAsJson = false;
    if (ext === '.json' || raw.startsWith('{') || raw.startsWith('[')) {
        try {
            data = JSON.parse(raw);
            parsedAsJson = true;
        } catch (error) {
            if (ext === '.json') {
                throw new Error(options.parseErrorMessage || 'Не удалось прочитать JSON-файл');
            }
        }
    }

    if (parsedAsJson) {
        if (Array.isArray(data)) {
            addItem(data);
        } else if (data && typeof data === 'object') {
            const maybeName = data.name || data.playlistName || data.playlist_name;
            if (typeof maybeName === 'string' && maybeName.trim()) {
                name = maybeName.trim();
            }
            if (data.tracks !== undefined) {
                addList(data.tracks);
            }
            if (Array.isArray(data.items)) {
                data.items.forEach((entry) => addItem(entry && entry.track ? entry.track : entry));
            }
            if (Array.isArray(data.songs)) {
                data.songs.forEach(addItem);
            }
        }
    } else if (ext === '.csv') {
        parseCsvTracks(raw).forEach(addItem);
    } else {
        const lines = raw.split(/\r?\n/).filter((line) => line.trim());
        const first = lines[0] || '';
        const looksLikeCsv = /(^|[;,\t])\s*(title|track|track name|name|song|artist|artists|название|исполнитель)\s*([;,\t]|$)/i.test(first)
            && /[;,\t]/.test(first);
        if (looksLikeCsv) {
            parseCsvTracks(raw).forEach(addItem);
        } else {
            lines.forEach((line) => addItem(line));
        }
    }

    const seen = new Set();
    const tracks = [];
    for (const item of collected) {
        const title = String(item.title || '').trim();
        const artist = String(item.artist || '').trim();
        const album = String(item.album || '').trim();
        if (!title) {
            continue;
        }
        const key = normalizeKey(artist) + '|' + normalizeKey(title);
        if (seen.has(key)) {
            continue;
        }
        seen.add(key);
        tracks.push({ title, artist, album });
    }
    if (tracks.length === 0) {
        throw new Error(options.emptyMessage || 'В файле не найдено треков');
    }
    return { name, tracks };
}

// --- Яндекс Музыка ---------------------------------------------------------

function normalizeYandexUrl(value, messages = {}) {
    let parsed;
    try {
        parsed = new URL(String(value || '').trim());
    } catch (error) {
        throw new Error((messages.invalid || 'Некорректная ссылка') + ': ' + String(value || ''));
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error(messages.invalid || 'Некорректная ссылка');
    }
    let host = parsed.hostname.toLowerCase();
    let pathName = parsed.pathname;
    const plain = /^yandex\.(ru|com|kz|ua|by|uz)$/i.exec(host);
    if (plain && /^\/music(\/|$)/i.test(pathName)) {
        host = 'music.yandex.' + plain[1].toLowerCase();
        pathName = pathName.replace(/^\/music/i, '') || '/';
    }
    if (!YANDEX_HOST.test(host)) {
        throw new Error(messages.notYandex || 'Нужна ссылка на Яндекс Музыку');
    }
    const isPlaylist = /^\/users\/[^/]+\/playlists\/[^/]+/i.test(pathName)
        || /^\/playlists?\/[^/]+/i.test(pathName);
    if (!isPlaylist) {
        throw new Error(messages.notPlaylist || 'Нужна ссылка на плейлист Яндекс Музыки');
    }
    parsed.protocol = 'https:';
    parsed.hostname = host;
    parsed.pathname = pathName;
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString();
}

const YANDEX_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const YANDEX_TRACK_BATCH = 100;
const YANDEX_API_TRACKS = 'https://api.music.yandex.ru/tracks';

function findBalanced(text, start, open, close) {
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < text.length; i++) {
        const char = text[i];
        if (inString) {
            if (escaped) {
                escaped = false;
            } else if (char === '\\') {
                escaped = true;
            } else if (char === '"') {
                inString = false;
            }
            continue;
        }
        if (char === '"') {
            inString = true;
            continue;
        }
        if (char === open) {
            depth++;
        } else if (char === close) {
            depth--;
            if (depth === 0) {
                return text.slice(start, i + 1);
            }
        }
    }
    return null;
}

function extractYandexStateOps(html) {
    const ops = [];
    const source = String(html || '');
    const marker = /window\.__STATE_PATCHES__\s*=\s*window\.__STATE_PATCHES__\s*\|\|\s*\[\]\)\.push\(/g;
    let match;
    while ((match = marker.exec(source))) {
        const start = match.index + match[0].length;
        if (source[start] !== '[') {
            continue;
        }
        const arrayText = findBalanced(source, start, '[', ']');
        if (!arrayText) {
            continue;
        }
        try {
            const arr = JSON.parse(arrayText);
            if (Array.isArray(arr)) {
                ops.push(...arr);
            }
        } catch (error) {
            // повреждённый кусок состояния — пропускаем
        }
    }
    return ops;
}

function parseYandexPlaylistHtml(html) {
    const ops = extractYandexStateOps(html);
    let meta = null;
    const itemMap = new Map();
    for (const op of ops) {
        if (!op || typeof op !== 'object') {
            continue;
        }
        if (op.path === '/playlist/meta' && op.value && typeof op.value === 'object') {
            meta = op.value;
            continue;
        }
        if (op.path === '/playlist/items' && Array.isArray(op.value)) {
            op.value.forEach((item, index) => {
                if (item && typeof item === 'object') {
                    itemMap.set(index, { ...item });
                }
            });
            continue;
        }
        const match = /^\/playlist\/items\/(\d+)$/.exec(op.path || '');
        if (!match) {
            continue;
        }
        const index = Number(match[1]);
        if (op.op === 'add' || op.op === 'replace') {
            if (op.value && typeof op.value === 'object') {
                itemMap.set(index, { ...(itemMap.get(index) || {}), ...op.value });
            }
        } else if (op.op === 'remove') {
            itemMap.delete(index);
        }
    }
    const items = [...itemMap.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([, item]) => item)
        .filter((item) => item && item.id);
    return { meta, items };
}

function mapYandexTrack(track, fallbackAlbumId) {
    if (!track || track.available === false) {
        return null;
    }
    const baseTitle = decodeEntities(track.title || '').trim();
    if (!baseTitle) {
        return null;
    }
    const versionRaw = String(track.version || '').trim();
    const meaningfulVersion = versionRaw
        && /^(sped up|slowed|slowed \+ reverb|reverb|remix|live|acoustic|instrumental|demo|extended|radio edit|nightcore|bass boosted|8d)$/i.test(versionRaw)
        && !baseTitle.toLowerCase().includes(versionRaw.toLowerCase());
    const title = baseTitle + (meaningfulVersion ? ` (${versionRaw})` : '');
    const artist = decodeEntities(
        (Array.isArray(track.artists) ? track.artists : [])
            .map((item) => (item && item.name) || '')
            .filter(Boolean)
            .join(', ')
    ).trim();
    const albumTrack = Array.isArray(track.albums) && track.albums[0] ? track.albums[0] : null;
    const album = decodeEntities((albumTrack && albumTrack.title) || (track.album && track.album.title) || '').trim();
    const duration = Number(track.durationMs) > 0 ? Number(track.durationMs) / 1000 : 0;
    const coverUri = track.coverUri || (albumTrack && albumTrack.coverUri) || '';
    const albumId = Number((albumTrack && albumTrack.id) || fallbackAlbumId) || 0;
    const trackId = String(track.id || track.realId || '');
    const url = albumId && trackId
        ? `https://music.yandex.ru/album/${albumId}/track/${trackId}`
        : null;
    return { title, artist, album, duration, coverUri, url };
}

function toYandexCoverUrl(uri) {
    if (!uri || typeof uri !== 'string') {
        return null;
    }
    let url = /^https?:\/\//i.test(uri) ? uri : 'https://' + uri.replace(/^\/+/, '');
    url = url.replace('%%', '400x400');
    return /^https?:\/\//i.test(url) ? url : null;
}

async function mapLimit(items, limit, worker) {
    let index = 0;
    const runners = Array.from({ length: Math.min(Math.max(1, limit), items.length) }, async () => {
        while (true) {
            const current = index++;
            if (current >= items.length) {
                return;
            }
            await worker(items[current], current);
        }
    });
    await Promise.all(runners);
}

async function fetchYandexPlaylistPage(url) {
    const response = await fetch(url, {
        redirect: 'follow',
        headers: {
            'User-Agent': YANDEX_UA,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'ru-RU,ru;q=0.9,en;q=0.8'
        },
        signal: AbortSignal.timeout(30000)
    });
    const html = await response.text();
    return { ok: response.ok, status: response.status, finalUrl: response.url || url, html };
}

async function fetchYandexTracks(playlistUrl, uid, trackIds, cookieHeader) {
    const form = new FormData();
    for (const id of trackIds) {
        form.append('track-ids', id);
    }
    const headers = {
        'User-Agent': YANDEX_UA,
        'Accept': 'application/json, text/plain, */*',
        'Origin': 'https://music.yandex.ru',
        'Referer': playlistUrl,
        'x-yandex-music-client': 'YandexMusicWebNext/1.0.0',
        'x-requested-with': 'XMLHttpRequest',
        'x-yandex-music-without-invocation-info': '1'
    };
    if (uid) {
        headers['x-yandex-music-multi-auth-user-id'] = String(uid);
    }
    if (cookieHeader) {
        headers.Cookie = cookieHeader;
    }
    const response = await fetch(YANDEX_API_TRACKS, {
        method: 'POST',
        headers,
        body: form,
        signal: AbortSignal.timeout(30000)
    });
    if (!response.ok) {
        throw new Error('Yandex API HTTP ' + response.status);
    }
    const data = await response.json();
    if (Array.isArray(data)) {
        return data;
    }
    if (data && Array.isArray(data.result)) {
        return data.result;
    }
    return [];
}

class TransferService {
    constructor(options) {
        this.database = options.database;
        this.settings = options.settings;
        this.online = options.online;
        this.getLanguage = options.getLanguage || (() => 'ru');
        this.getYandexCookies = options.getYandexCookies || (async () => '');
    }

    tr(ru, en) {
        return this.getLanguage() === 'en' ? en : ru;
    }

    offlineCheck() {
        if (this.settings.getSettings().offlineMode) {
            throw new Error(this.tr(
                'Оффлайн-режим включён: импорт недоступен',
                'Offline mode is on: import is unavailable'));
        }
    }

    ensurePlaylist(name) {
        const clean = String(name || '').trim().slice(0, 150)
            || this.tr('Импортированный плейлист', 'Imported playlist');
        const existing = this.database.getPlaylists().find((playlist) => playlist.name === clean);
        return existing ? existing.id : this.database.createPlaylist(clean);
    }

    async importSpotifyText(text, fileName, onProgress) {
        this.offlineCheck();
        if (typeof text !== 'string' || !text.trim()) {
            throw new Error(this.tr('Файл пустой', 'The file is empty'));
        }
        if (text.length > MAX_TEXT_LENGTH) {
            throw new Error(this.tr('Файл слишком большой', 'The file is too large'));
        }
        const parsed = parseSpotifyLibrary(text, fileName, {
            defaultName: this.tr('Spotify — Любимые треки', 'Spotify — Liked Songs'),
            emptyMessage: this.tr('В файле не найдено треков', 'No tracks found in the file'),
            parseErrorMessage: this.tr('Не удалось прочитать JSON-файл', 'Could not parse the JSON file'),
            tooLargeMessage: this.tr('Файл слишком большой', 'The file is too large')
        });
        return this.applyEntries(parsed.name, parsed.tracks, {
            onProgress,
            playlistIndex: 1,
            totalPlaylists: 1
        });
    }

    async importSpotifyFile(filePath, onProgress) {
        let text;
        try {
            text = fs.readFileSync(filePath, 'utf8');
        } catch (error) {
            throw new Error(this.tr('Не удалось прочитать файл', 'Could not read the file'));
        }
        return this.importSpotifyText(text, path.basename(filePath), onProgress);
    }

    async applyEntries(name, entries, context = {}) {
        const playlistId = this.ensurePlaylist(name);
        const localTracks = this.database.getTracks().filter((track) => track.source === 'local');
        const errors = Array.isArray(context.errors) ? context.errors.slice() : [];
        const playlistIndex = context.playlistIndex || 1;
        const totalPlaylists = context.totalPlaylists || 1;
        const total = entries.length;
        let added = 0;
        let local = 0;
        let online = 0;

        this.database.beginBatch();
        try {
            for (let index = 0; index < entries.length; index++) {
                const entry = entries[index];
                try {
                    const matched = findLocalMatch(localTracks, entry.title, entry.artist);
                    let trackId;
                    let isLocal = false;
                    if (matched) {
                        trackId = matched.id;
                        isLocal = true;
                    } else {
                        const url = entry.url || buildSearchUrl(entry.title, entry.artist);
                        if (!url) {
                            errors.push(entry.title || '');
                            continue;
                        }
                        trackId = this.database.findOnlineByUrl(url);
                        if (!trackId) {
                            trackId = this.database.upsertOnlineTrack({
                                url,
                                path: null,
                                title: entry.title,
                                artist: entry.artist || '',
                                album: entry.album || '',
                                genre: '',
                                duration: Number(entry.duration) || 0,
                                cover: entry.cover || null,
                                pinned: false,
                                fileSize: 0
                            });
                        }
                    }
                    if (this.database.addTrackToPlaylist(playlistId, trackId)) {
                        added++;
                        if (isLocal) {
                            local++;
                        } else {
                            online++;
                        }
                    }
                } catch (error) {
                    errors.push((entry.title || '') + ': ' + error.message);
                }
                if (index % 50 === 49) {
                    await new Promise((resolve) => setImmediate(resolve));
                    if (context.onProgress) {
                        context.onProgress({
                            stage: 'tracks',
                            playlistIndex,
                            totalPlaylists,
                            playlistTitle: name,
                            processed: index + 1,
                            total
                        });
                    }
                }
            }
        } finally {
            this.database.endBatch();
        }
        if (context.onProgress) {
            context.onProgress({
                stage: 'tracks',
                playlistIndex,
                totalPlaylists,
                playlistTitle: name,
                processed: total,
                total
            });
        }
        return { playlistId, name, added, local, online, total, errors };
    }

    async importYandexUrls(urls, onProgress) {
        this.offlineCheck();
        const list = (Array.isArray(urls) ? urls : [])
            .map((value) => String(value || '').trim())
            .filter(Boolean);
        if (list.length === 0) {
            throw new Error(this.tr(
                'Добавьте хотя бы одну ссылку на плейлист',
                'Add at least one playlist link'));
        }
        const messages = {
            invalid: this.tr('Некорректная ссылка', 'Invalid link'),
            notYandex: this.tr('Нужна ссылка на Яндекс Музыку', 'A Yandex Music link is required'),
            notPlaylist: this.tr('Нужна ссылка на плейлист Яндекс Музыки', 'A Yandex Music playlist link is required')
        };
        const imported = [];
        const failed = [];
        for (let index = 0; index < list.length; index++) {
            const rawUrl = list[index];
            let url;
            try {
                url = normalizeYandexUrl(rawUrl, messages);
            } catch (error) {
                failed.push({ url: rawUrl, error: error.message });
                continue;
            }
            if (onProgress) {
                onProgress({
                    stage: 'playlist',
                    playlistIndex: index + 1,
                    totalPlaylists: list.length,
                    url
                });
            }
            try {
                const result = await this.importYandexPlaylist(url, {
                    onProgress,
                    playlistIndex: index + 1,
                    totalPlaylists: list.length
                });
                imported.push(result);
            } catch (error) {
                failed.push({ url, error: error.message });
                if (onProgress) {
                    onProgress({
                        stage: 'playlist-error',
                        playlistIndex: index + 1,
                        totalPlaylists: list.length,
                        url,
                        error: error.message
                    });
                }
            }
        }
        return { imported, failed, totalAdded: imported.reduce((sum, item) => sum + item.added, 0) };
    }

    yandexErrorMessage(message) {
        const text = String(message || '');
        if (/timed out|timeout|aborted|getaddrinfo|enotfound|econn|network|fetch failed|socket|terminated/i.test(text)) {
            return this.tr(
                'Не удалось подключиться к Яндекс Музыке. Проверьте интернет и попробуйте позже.',
                'Could not connect to Yandex Music. Check your connection and try again later.');
        }
        if (/captcha|http error 403|http error 429/i.test(text)) {
            return this.tr(
                'Яндекс Музыка временно ограничила доступ. Попробуйте позже.',
                'Yandex Music temporarily limited access. Try again later.');
        }
        if (/http error 404|not found/i.test(text)) {
            return this.tr(
                'Плейлист не найден. Проверьте ссылку.',
                'Playlist not found. Check the link.');
        }
        return this.tr(
            'Не удалось получить плейлист: {message}',
            'Could not load the playlist: {message}').replace('{message}', text);
    }

    async importYandexPlaylist(url, context = {}) {
        let cookieHeader = '';
        try {
            cookieHeader = await this.getYandexCookies();
        } catch (error) {
            cookieHeader = '';
        }
        // Страницу плейлиста запрашиваем без cookies: публичная SSR-страница
        // содержит все элементы плейлиста, а с cookies Яндекс отдаёт SPA-оболочку.
        let page;
        try {
            page = await fetchYandexPlaylistPage(url);
        } catch (error) {
            throw new Error(this.yandexErrorMessage(error.message));
        }
        if (!page.ok) {
            throw new Error(this.yandexErrorMessage('HTTP ' + page.status));
        }
        const { meta, items } = parseYandexPlaylistHtml(page.html);
        if (!meta) {
            if (/passport\.yandex|user-id/i.test(page.finalUrl) || !/music\.yandex\./i.test(page.finalUrl)) {
                throw new Error(this.tr(
                    'Плейлист приватный или требует входа в Яндекс Музыку.',
                    'The playlist is private or requires a Yandex Music login.'));
            }
            throw new Error(this.tr(
                'Не удалось открыть плейлист по этой ссылке. Убедитесь, что ссылка ведёт на публичный плейлист Яндекс Музыки.',
                'Could not open the playlist at this link. Make sure it points to a public Yandex Music playlist.'));
        }
        if (meta.visibility && meta.visibility !== 'public' && meta.visibility !== 'unlisted') {
            throw new Error(this.tr(
                'Плейлист должен быть публичным, проверьте настройки приватности.',
                'The playlist must be public — check your privacy settings.'));
        }
        const title = decodeEntities(meta.title || '').trim()
            || this.tr('Плейлист Яндекс Музыки', 'Yandex Music playlist');
        if (context.onProgress) {
            context.onProgress({
                stage: 'playlist',
                playlistIndex: context.playlistIndex,
                totalPlaylists: context.totalPlaylists,
                url,
                playlistTitle: title
            });
        }
        if (items.length === 0) {
            throw new Error(this.tr('Плейлист пуст или недоступен', 'The playlist is empty or unavailable'));
        }
        const total = items.length;
        const report = (processed) => {
            if (context.onProgress) {
                context.onProgress({
                    stage: 'tracks',
                    playlistIndex: context.playlistIndex,
                    totalPlaylists: context.totalPlaylists,
                    playlistTitle: title,
                    processed,
                    total
                });
            }
        };
        const trackIds = items.map((item) => (item.albumId ? `${item.id}:${item.albumId}` : String(item.id)));
        const metaById = new Map();
        report(0);
        for (let start = 0; start < trackIds.length; start += YANDEX_TRACK_BATCH) {
            const batch = trackIds.slice(start, start + YANDEX_TRACK_BATCH);
            let tracks;
            try {
                tracks = await fetchYandexTracks(url, meta.uid, batch, cookieHeader);
            } catch (error) {
                if (start === 0) {
                    throw new Error(this.yandexErrorMessage(error.message));
                }
                tracks = [];
            }
            for (let i = 0; i < batch.length; i++) {
                const requestedId = batch[i].split(':')[0];
                const track = tracks[i];
                if (track && track.id !== undefined) {
                    metaById.set(requestedId, track);
                    metaById.set(String(track.id), track);
                }
            }
            for (const track of tracks) {
                if (track && track.id !== undefined) {
                    metaById.set(String(track.id), track);
                }
            }
            report(Math.min(total, start + batch.length));
        }
        const entries = [];
        const errors = [];
        for (const item of items) {
            const raw = metaById.get(String(item.id)) || (item.data && item.data.id ? item.data : null);
            const mapped = mapYandexTrack(raw, item.albumId);
            if (mapped) {
                entries.push(mapped);
            } else {
                errors.push(String(item.id));
            }
        }
        if (entries.length === 0) {
            throw new Error(this.tr(
                'Не удалось получить треки плейлиста. Возможно, плейлист приватный или сервис недоступен.',
                'Could not load playlist tracks. The playlist may be private or the service is unavailable.'));
        }
        if (this.online && this.online.saveThumbnail) {
            await mapLimit(entries, 6, async (entry) => {
                const coverUrl = toYandexCoverUrl(entry.coverUri);
                delete entry.coverUri;
                if (!coverUrl) {
                    return;
                }
                try {
                    const cover = await this.online.saveThumbnail(coverUrl);
                    if (cover) {
                        entry.cover = cover;
                    }
                } catch (error) {
                    // обложка необязательна
                }
            });
        } else {
            for (const entry of entries) {
                delete entry.coverUri;
            }
        }
        return this.applyEntries(title, entries, {
            onProgress: context.onProgress,
            playlistIndex: context.playlistIndex,
            totalPlaylists: context.totalPlaylists,
            errors
        });
    }
}

module.exports = {
    TransferService,
    parseSpotifyLibrary,
    parseCsvTracks,
    normalizeYandexUrl,
    parseYandexPlaylistHtml,
    mapYandexTrack,
    findLocalMatch,
    buildSearchUrl,
    parseJsonOutput
};
