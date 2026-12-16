'use strict';

// Сканирование локальной музыки, чтение тегов и сохранение обложек.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const mm = require('music-metadata');

const AUDIO_EXTENSIONS = new Set([
    '.mp3', '.flac', '.wav', '.ogg', '.opus', '.m4a', '.aac'
]);

function isAudioFile(filePath) {
    return AUDIO_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

function collectAudioFiles(targets) {
    const result = [];
    const stack = [...targets];
    while (stack.length > 0) {
        const current = stack.pop();
        let stat;
        try {
            stat = fs.statSync(current);
        } catch (error) {
            continue;
        }
        if (stat.isFile()) {
            if (isAudioFile(current)) {
                result.push(path.resolve(current));
            }
            continue;
        }
        if (!stat.isDirectory()) {
            continue;
        }
        let entries;
        try {
            entries = fs.readdirSync(current, { withFileTypes: true });
        } catch (error) {
            continue;
        }
        for (const entry of entries) {
            const full = path.join(current, entry.name);
            if (entry.isDirectory()) {
                stack.push(full);
            } else if (entry.isFile() && isAudioFile(entry.name)) {
                result.push(path.resolve(full));
            }
        }
    }
    result.sort((a, b) => a.localeCompare(b));
    return result;
}

function saveCover(picture, coversDir) {
    if (!picture || !picture.data) {
        return null;
    }
    const data = Buffer.isBuffer(picture.data) ? picture.data : Buffer.from(picture.data);
    if (data.length === 0 || data.length > 12 * 1024 * 1024) {
        return null;
    }
    const format = String(picture.format || 'image/jpeg').toLowerCase();
    let ext = '.jpg';
    if (format.includes('png')) {
        ext = '.png';
    } else if (format.includes('webp')) {
        ext = '.webp';
    } else if (format.includes('gif')) {
        ext = '.gif';
    }
    const name = crypto.createHash('sha1').update(data).digest('hex') + ext;
    const target = path.join(coversDir, name);
    if (!fs.existsSync(target)) {
        fs.mkdirSync(coversDir, { recursive: true });
        fs.writeFileSync(target, data);
    }
    return name;
}

function readLrcFile(filePath) {
    const lrcPath = filePath.replace(/\.[^.\\/]+$/, '.lrc');
    try {
        if (fs.existsSync(lrcPath)) {
            return fs.readFileSync(lrcPath, 'utf8').trim();
        }
    } catch (error) {
        // ignore
    }
    return '';
}

function normalizeLyrics(common, filePath) {
    const fromFile = readLrcFile(filePath);
    if (fromFile) {
        return fromFile;
    }
    const raw = common && common.lyrics;
    if (!raw) {
        return '';
    }
    if (typeof raw === 'string') {
        return raw.trim();
    }
    if (Array.isArray(raw)) {
        const parts = [];
        for (const item of raw) {
            if (typeof item === 'string') {
                parts.push(item);
            } else if (item && typeof item.text === 'string') {
                parts.push(item.text);
            }
        }
        return parts.join('\n').trim();
    }
    if (typeof raw === 'object' && typeof raw.text === 'string') {
        return raw.text.trim();
    }
    return '';
}

function replayGainDb(common) {
    if (!common) {
        return null;
    }
    const gain = common.replaygain_track_gain;
    if (gain && typeof gain.dB === 'number' && Number.isFinite(gain.dB)) {
        return gain.dB;
    }
    if (gain && typeof gain.ratio === 'number' && gain.ratio > 0) {
        return 20 * Math.log10(gain.ratio);
    }
    return null;
}

async function parseTrack(filePath, coversDir) {
    const baseName = path.basename(filePath, path.extname(filePath));
    const stat = fs.statSync(filePath);
    let common = {};
    let format = {};
    try {
        const metadata = await mm.parseFile(filePath, { duration: true, skipCovers: false });
        common = metadata.common || {};
        format = metadata.format || {};
    } catch (error) {
        // Повреждённые теги не мешают добавить файл по имени.
    }

    let cover = null;
    const pictures = common.picture;
    if (Array.isArray(pictures) && pictures.length > 0) {
        cover = saveCover(pictures[0], coversDir);
    }

    const artists = Array.isArray(common.artists) && common.artists.length > 0
        ? common.artists.join(', ')
        : '';
    const title = (common.title && String(common.title).trim()) || baseName;
    const artist = (common.artist && String(common.artist).trim()) || artists;
    const album = common.album ? String(common.album).trim() : '';
    const genre = Array.isArray(common.genre) ? common.genre.join(', ') : '';
    const duration = Number(format.duration) || 0;
    const year = common.year ? Number(common.year) : null;
    const trackNo = common.track && common.track.no ? Number(common.track.no) : null;

    return {
        path: filePath,
        title,
        artist,
        album,
        genre,
        duration,
        year: Number.isFinite(year) ? year : null,
        trackNo: Number.isFinite(trackNo) ? trackNo : null,
        cover,
        replaygain: replayGainDb(common),
        lyrics: normalizeLyrics(common, filePath),
        fileSize: stat.size,
        fileMtime: stat.mtimeMs
    };
}

async function scanFiles(filePaths, database, coversDir, onProgress) {
    const files = collectAudioFiles(filePaths);
    let processed = 0;
    database.beginBatch();
    try {
        for (const filePath of files) {
            try {
                const data = await parseTrack(filePath, coversDir);
                database.upsertLocalTrack(data);
            } catch (error) {
                // Файл мог исчезнуть или быть недоступен — пропускаем.
            }
            processed++;
            if (onProgress) {
                onProgress(processed, files.length, path.basename(filePath));
            }
        }
    } finally {
        database.endBatch();
    }
    return { processed, total: files.length };
}

async function scanFolder(folder, database, coversDir, onProgress) {
    const resolved = path.resolve(folder);
    const files = collectAudioFiles([resolved]);
    let processed = 0;
    database.beginBatch();
    try {
        for (const filePath of files) {
            try {
                const data = await parseTrack(filePath, coversDir);
                database.upsertLocalTrack(data);
            } catch (error) {
                // ignore
            }
            processed++;
            if (onProgress) {
                onProgress(processed, files.length, path.basename(filePath));
            }
        }
        database.pruneLocalFolder(resolved, files);
    } finally {
        database.endBatch();
    }
    return { processed, total: files.length };
}

module.exports = {
    AUDIO_EXTENSIONS,
    isAudioFile,
    collectAudioFiles,
    parseTrack,
    scanFiles,
    scanFolder
};
