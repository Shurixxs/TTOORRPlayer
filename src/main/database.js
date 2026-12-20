'use strict';

// SQLite-библиотека TTOORRPlayer (sql.js, WASM): треки, плейлисты, избранное.

const fs = require('node:fs');
const path = require('node:path');

function defaultLocateFile(file) {
    const candidates = [];
    if (process.resourcesPath) {
        candidates.push(path.join(
            process.resourcesPath, 'app.asar.unpacked', 'node_modules', 'sql.js', 'dist', file));
    }
    candidates.push(path.join(__dirname, '..', '..', 'node_modules', 'sql.js', 'dist', file));
    for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
            return candidate;
        }
    }
    return require.resolve('sql.js/dist/' + file);
}

function nowIso() {
    return new Date().toISOString();
}

function mapTrack(row) {
    if (!row) {
        return null;
    }
    return {
        id: Number(row.id),
        source: row.source || 'local',
        path: row.path === null || row.path === undefined ? null : String(row.path),
        url: row.url === null || row.url === undefined ? null : String(row.url),
        title: row.title || '',
        artist: row.artist || '',
        album: row.album || '',
        genre: row.genre || '',
        duration: Number(row.duration) || 0,
        year: row.year === null || row.year === undefined ? null : Number(row.year),
        trackNo: row.track_no === null || row.track_no === undefined ? null : Number(row.track_no),
        cover: row.cover === null || row.cover === undefined ? null : String(row.cover),
        replaygain: row.replaygain === null || row.replaygain === undefined
            ? null
            : Number(row.replaygain),
        lyrics: row.lyrics === null || row.lyrics === undefined ? '' : String(row.lyrics),
        addedAt: row.added_at || '',
        lastPlayed: row.last_played || null,
        pinned: Number(row.pinned) === 1,
        favorite: Number(row.favorite) === 1,
        favoriteAt: row.favorite_at ? String(row.favorite_at) : null,
        fileSize: Number(row.file_size) || 0,
        fileMtime: Number(row.file_mtime) || 0,
        preview: Number(row.preview) === 1
    };
}

function clampInt(value, min, max, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return fallback;
    }
    return Math.max(min, Math.min(max, Math.round(number)));
}

function normalizeDuplicateText(value) {
    return String(value || '')
        .toLowerCase()
        .replace(/\b(?:feat|ft|featuring)\.?\s+.*$/i, ' ')
        .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim()
        .replace(/\s+/g, ' ');
}

function duplicateKey(track) {
    const artist = normalizeDuplicateText(track.artist);
    const title = normalizeDuplicateText(track.title);
    if (!title) {
        return null;
    }
    return artist + '|' + title;
}

function mapPlayEvent(row) {
    return {
        id: Number(row.id),
        trackId: Number(row.track_id),
        startedAt: row.started_at || '',
        completed: Number(row.completed) === 1,
        skipped: Number(row.skipped) === 1,
        position: Number(row.position) || 0,
        duration: Number(row.duration) || 0,
        createdAt: row.created_at || ''
    };
}

class LibraryDatabase {
    constructor(dbPath, options = {}) {
        this.dbPath = path.resolve(dbPath);
        this.locateFile = options.locateFile || defaultLocateFile;
        this.db = null;
        this.suppressPersist = false;
    }

    static async open(dbPath, options = {}) {
        const instance = new LibraryDatabase(dbPath, options);
        await instance.openInternal();
        return instance;
    }

    async openInternal() {
        fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
        const initSqlJs = require('sql.js');
        const SQL = await initSqlJs({ locateFile: this.locateFile });
        let bytes = null;
        if (fs.existsSync(this.dbPath)) {
            bytes = fs.readFileSync(this.dbPath);
        }
        try {
            this.db = bytes && bytes.length > 0
                ? new SQL.Database(new Uint8Array(bytes))
                : new SQL.Database();
        } catch (error) {
            throw new Error('Не удалось открыть библиотеку: файл повреждён или не является SQLite');
        }
        this.db.run('PRAGMA foreign_keys = ON');
        this.createSchema();
        if (!fs.existsSync(this.dbPath)) {
            this.persist();
        }
    }

    createSchema() {
        this.db.run(`
            CREATE TABLE IF NOT EXISTS tracks (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                source      TEXT NOT NULL DEFAULT 'local',
                path        TEXT,
                url         TEXT,
                title       TEXT NOT NULL DEFAULT '',
                artist      TEXT NOT NULL DEFAULT '',
                album       TEXT NOT NULL DEFAULT '',
                genre       TEXT NOT NULL DEFAULT '',
                duration    REAL NOT NULL DEFAULT 0,
                year        INTEGER,
                track_no    INTEGER,
                cover       TEXT,
                replaygain  REAL,
                lyrics      TEXT NOT NULL DEFAULT '',
                added_at    TEXT NOT NULL,
                last_played TEXT,
                pinned      INTEGER NOT NULL DEFAULT 0,
                file_size   INTEGER NOT NULL DEFAULT 0,
                file_mtime  REAL NOT NULL DEFAULT 0,
                preview     INTEGER NOT NULL DEFAULT 0
            )
        `);
        this.db.run('CREATE INDEX IF NOT EXISTS idx_tracks_source ON tracks(source)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_tracks_path ON tracks(path)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_tracks_url ON tracks(url)');
        // Миграция старых library.db: колонка preview у треков.
        try {
            const trackColumns = this.query('PRAGMA table_info(tracks)')
                .map((column) => String(column.name));
            if (!trackColumns.includes('preview')) {
                this.db.run('ALTER TABLE tracks ADD COLUMN preview INTEGER NOT NULL DEFAULT 0');
            }
        } catch (error) {
            // Колонка уже существует или таблица недоступна — работаем без неё.
        }
        this.db.run(`
            CREATE TABLE IF NOT EXISTS playlists (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                name       TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        `);
        this.db.run(`
            CREATE TABLE IF NOT EXISTS playlist_tracks (
                playlist_id INTEGER NOT NULL,
                track_id    INTEGER NOT NULL,
                position    INTEGER NOT NULL,
                PRIMARY KEY (playlist_id, track_id),
                FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
                FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
            )
        `);
        this.db.run(`
            CREATE TABLE IF NOT EXISTS favorites (
                track_id   INTEGER PRIMARY KEY,
                created_at TEXT,
                FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
            )
        `);
        // Миграция старых library.db: колонка created_at у избранного.
        try {
            const favoriteColumns = this.query('PRAGMA table_info(favorites)')
                .map((column) => String(column.name));
            if (!favoriteColumns.includes('created_at')) {
                this.db.run('ALTER TABLE favorites ADD COLUMN created_at TEXT');
            }
        } catch (error) {
            // Колонка уже существует или таблица недоступна — работаем без неё.
        }
        this.db.run(`
            CREATE TABLE IF NOT EXISTS play_events (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                track_id   INTEGER NOT NULL,
                started_at TEXT NOT NULL,
                completed  INTEGER NOT NULL DEFAULT 0,
                skipped    INTEGER NOT NULL DEFAULT 0,
                position   REAL NOT NULL DEFAULT 0,
                duration   REAL NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
            )
        `);
        this.db.run('CREATE INDEX IF NOT EXISTS idx_play_events_track ON play_events(track_id)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_play_events_started ON play_events(started_at)');
    }

    beginBatch() {
        this.suppressPersist = true;
    }

    endBatch() {
        this.suppressPersist = false;
        this.persist();
    }

    persist() {
        if (!this.db || this.suppressPersist) {
            return;
        }
        const data = Buffer.from(this.db.export());
        const temp = this.dbPath + '.tmp-' + process.pid;
        fs.writeFileSync(temp, data, { mode: 0o600 });
        try {
            fs.renameSync(temp, this.dbPath);
        } catch (error) {
            try {
                fs.rmSync(temp, { force: true });
            } catch (ignored) {
                // ignore
            }
            throw error;
        }
    }

    close() {
        if (this.db) {
            try {
                this.db.close();
            } catch (error) {
                // ignore
            }
            this.db = null;
        }
    }

    transaction(work) {
        this.db.run('BEGIN');
        try {
            work();
            this.db.run('COMMIT');
        } catch (error) {
            try {
                this.db.run('ROLLBACK');
            } catch (rollbackError) {
                // ignore
            }
            throw error;
        }
    }

    query(sql, params = []) {
        const statement = this.db.prepare(sql);
        const rows = [];
        try {
            statement.bind(params);
            while (statement.step()) {
                rows.push(statement.getAsObject());
            }
        } finally {
            statement.free();
        }
        return rows;
    }

    // --- Треки -------------------------------------------------------------

    getTracks() {
        const rows = this.query(`
            SELECT t.*, CASE WHEN f.track_id IS NULL THEN 0 ELSE 1 END AS favorite,
                   f.created_at AS favorite_at
              FROM tracks t
              LEFT JOIN favorites f ON f.track_id = t.id
             ORDER BY t.title COLLATE NOCASE, t.artist COLLATE NOCASE
        `);
        return rows.map(mapTrack);
    }

    getTrack(id) {
        const rows = this.query(`
            SELECT t.*, CASE WHEN f.track_id IS NULL THEN 0 ELSE 1 END AS favorite,
                   f.created_at AS favorite_at
              FROM tracks t
              LEFT JOIN favorites f ON f.track_id = t.id
             WHERE t.id = ?
        `, [id]);
        return rows.length ? mapTrack(rows[0]) : null;
    }

    findDuplicates() {
        const tracks = this.getTracks();
        const buckets = new Map();
        for (const track of tracks) {
            const key = duplicateKey(track);
            if (!key) {
                continue;
            }
            if (!buckets.has(key)) {
                buckets.set(key, []);
            }
            buckets.get(key).push(track);
        }
        const groups = [];
        for (const [baseKey, list] of buckets.entries()) {
            if (list.length < 2) {
                continue;
            }
            const sorted = list.slice().sort((a, b) => (
                ((Number(a.duration) || 0) - (Number(b.duration) || 0))
                || ((a.source === b.source) ? 0 : (a.source === 'local' ? -1 : 1))
                || (a.id - b.id)
            ));
            let cluster = [];
            let anchor = 0;
            const flush = () => {
                if (cluster.length >= 2) {
                    groups.push({
                        key: baseKey + '@' + Math.round(anchor),
                        baseKey,
                        tracks: cluster.slice()
                    });
                }
                cluster = [];
            };
            for (const track of sorted) {
                const duration = Number(track.duration) || 0;
                if (cluster.length === 0) {
                    anchor = duration;
                    cluster.push(track);
                } else if (Math.abs(duration - anchor) <= 2) {
                    cluster.push(track);
                } else {
                    flush();
                    anchor = duration;
                    cluster.push(track);
                }
            }
            flush();
        }
        groups.sort((a, b) => (b.tracks.length - a.tracks.length) || a.key.localeCompare(b.key));
        return groups;
    }

    findLocalByPath(filePath) {
        const rows = this.query(
            "SELECT id FROM tracks WHERE source = 'local' AND path = ? LIMIT 1",
            [filePath]);
        return rows.length ? Number(rows[0].id) : null;
    }

    findOnlineByUrl(url) {
        const rows = this.query(
            "SELECT id FROM tracks WHERE source = 'online' AND url = ? LIMIT 1",
            [url]);
        return rows.length ? Number(rows[0].id) : null;
    }

    findByPath(filePath) {
        const rows = this.query(
            'SELECT id FROM tracks WHERE path = ? LIMIT 1',
            [filePath]);
        return rows.length ? Number(rows[0].id) : null;
    }

    upsertLocalTrack(data) {
        const existingId = this.findLocalByPath(data.path);
        if (existingId) {
            this.db.run(`
                UPDATE tracks
                   SET title = ?, artist = ?, album = ?, genre = ?, duration = ?,
                       year = ?, track_no = ?, cover = ?, replaygain = ?,
                       lyrics = CASE WHEN ? != '' THEN ? ELSE lyrics END,
                       file_size = ?, file_mtime = ?
                 WHERE id = ?
            `, [
                data.title, data.artist, data.album, data.genre, data.duration,
                data.year, data.trackNo, data.cover, data.replaygain,
                data.lyrics || '', data.lyrics || '',
                data.fileSize || 0, data.fileMtime || 0, existingId
            ]);
            this.persist();
            return existingId;
        }
        this.db.run(`
            INSERT INTO tracks
                (source, path, url, title, artist, album, genre, duration, year, track_no,
                 cover, replaygain, lyrics, added_at, file_size, file_mtime)
            VALUES ('local', ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            data.path, data.title, data.artist, data.album, data.genre, data.duration,
            data.year, data.trackNo, data.cover, data.replaygain, data.lyrics || '',
            nowIso(), data.fileSize || 0, data.fileMtime || 0
        ]);
        const id = Number(this.db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0]);
        this.persist();
        return id;
    }

    upsertOnlineTrack(data) {
        const existingId = this.findOnlineByUrl(data.url);
        if (existingId) {
            this.db.run(`
                UPDATE tracks
                   SET title = COALESCE(NULLIF(?, ''), title),
                       artist = COALESCE(NULLIF(?, ''), artist),
                       album = COALESCE(NULLIF(?, ''), album),
                       genre = COALESCE(NULLIF(?, ''), genre),
                       duration = CASE WHEN ? > 0 THEN ? ELSE duration END,
                       cover = COALESCE(?, cover),
                       path = COALESCE(?, path),
                       file_size = CASE WHEN ? > 0 THEN ? ELSE file_size END,
                       replaygain = COALESCE(?, replaygain),
                       lyrics = CASE WHEN ? != '' THEN ? ELSE lyrics END,
                       pinned = CASE WHEN ? = 1 THEN 1 ELSE pinned END,
                       preview = COALESCE(?, preview)
                 WHERE id = ?
            `, [
                data.title || '', data.artist || '', data.album || '', data.genre || '',
                data.duration || 0, data.duration || 0,
                data.cover || null, data.path || null,
                data.fileSize || 0, data.fileSize || 0,
                data.replaygain === undefined ? null : data.replaygain,
                data.lyrics || '', data.lyrics || '',
                data.pinned ? 1 : 0,
                data.preview === undefined || data.preview === null ? null : (data.preview ? 1 : 0),
                existingId
            ]);
            this.persist();
            return existingId;
        }
        this.db.run(`
            INSERT INTO tracks
                (source, path, url, title, artist, album, genre, duration,
                 cover, replaygain, lyrics, added_at, pinned, file_size, preview)
            VALUES ('online', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            data.path || null, data.url,
            data.title || data.url, data.artist || '', data.album || '', data.genre || '',
            data.duration || 0, data.cover || null,
            data.replaygain === undefined ? null : data.replaygain,
            data.lyrics || '', nowIso(),
            data.pinned ? 1 : 0, data.fileSize || 0,
            data.preview ? 1 : 0
        ]);
        const id = Number(this.db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0]);
        this.persist();
        return id;
    }

    updateTrack(id, patch) {
        const current = this.getTrack(id);
        if (!current) {
            return null;
        }
        const next = Object.assign({}, current, patch);
        this.db.run(`
            UPDATE tracks
               SET path = ?, title = ?, artist = ?, album = ?, genre = ?, duration = ?,
                   year = ?, track_no = ?,
                   cover = ?, replaygain = ?, lyrics = ?, pinned = ?, file_size = ?, file_mtime = ?,
                   last_played = ?, preview = ?
             WHERE id = ?
        `, [
            next.path, next.title, next.artist, next.album, next.genre, next.duration,
            next.year === null || next.year === undefined ? null : Number(next.year),
            next.trackNo === null || next.trackNo === undefined ? null : Number(next.trackNo),
            next.cover, next.replaygain, next.lyrics || '', next.pinned ? 1 : 0,
            next.fileSize || 0, next.fileMtime || 0, next.lastPlayed || null,
            next.source === 'online' && next.preview ? 1 : 0, id
        ]);
        this.persist();
        return this.getTrack(id);
    }

    removeTrack(id) {
        this.requireTrack(id);
        this.transaction(() => {
            this.db.run('DELETE FROM playlist_tracks WHERE track_id = ?', [id]);
            this.db.run('DELETE FROM favorites WHERE track_id = ?', [id]);
            this.db.run('DELETE FROM play_events WHERE track_id = ?', [id]);
            this.db.run('DELETE FROM tracks WHERE id = ?', [id]);
        });
        this.persist();
    }

    requireTrack(id) {
        if (!this.getTrack(id)) {
            throw new Error('Трек не найден');
        }
    }

    pruneLocalFolder(folder, foundPaths) {
        const normalizedFolder = path.resolve(folder);
        const prefix = normalizedFolder.endsWith(path.sep)
            ? normalizedFolder
            : normalizedFolder + path.sep;
        // Экранируем спецсимволы LIKE (%, _), чтобы папка с '_' не захватила соседние пути.
        const likePrefix = prefix.replace(/[\\%_]/g, '\\$&') + '%';
        const rows = this.query(
            "SELECT id, path FROM tracks WHERE source = 'local' AND (path = ? OR path LIKE ? ESCAPE '\\')",
            [normalizedFolder, likePrefix]);
        const found = new Set(foundPaths.map((value) => path.resolve(value)));
        const toRemove = rows
            .filter((row) => !found.has(path.resolve(String(row.path))))
            .map((row) => Number(row.id));
        if (toRemove.length === 0) {
            return 0;
        }
        this.transaction(() => {
            for (const id of toRemove) {
                this.db.run('DELETE FROM playlist_tracks WHERE track_id = ?', [id]);
                this.db.run('DELETE FROM favorites WHERE track_id = ?', [id]);
                this.db.run('DELETE FROM play_events WHERE track_id = ?', [id]);
                this.db.run('DELETE FROM tracks WHERE id = ?', [id]);
            }
        });
        this.persist();
        return toRemove.length;
    }

    touchPlayed(id) {
        this.db.run('UPDATE tracks SET last_played = ? WHERE id = ?', [nowIso(), id]);
        this.persist();
    }

    setPinned(id, pinned) {
        this.db.run('UPDATE tracks SET pinned = ? WHERE id = ?', [pinned ? 1 : 0, id]);
        this.persist();
    }

    // --- История прослушиваний ---------------------------------------------

    addPlayEvent(trackId, meta = {}) {
        const track = this.getTrack(trackId);
        if (!track) {
            return null;
        }
        const startedAt = meta && typeof meta.startedAt === 'string' && meta.startedAt
            ? meta.startedAt
            : nowIso();
        const duration = meta && Number.isFinite(Number(meta.duration)) && Number(meta.duration) > 0
            ? Number(meta.duration)
            : (Number(track.duration) || 0);
        this.db.run(`
            INSERT INTO play_events (track_id, started_at, completed, skipped, position, duration, created_at)
            VALUES (?, ?, 0, 0, 0, ?, ?)
        `, [trackId, startedAt, duration, nowIso()]);
        const id = Number(this.db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0]);
        this.persist();
        return id;
    }

    completePlayEvent(eventId, position) {
        const id = clampInt(eventId, 1, Number.MAX_SAFE_INTEGER, 0);
        if (!id) {
            return false;
        }
        const pos = Number(position);
        this.db.run(`
            UPDATE play_events
               SET completed = 1, skipped = 0,
                   position = CASE WHEN ? >= 0 THEN ? ELSE position END
             WHERE id = ?
        `, [Number.isFinite(pos) ? pos : -1, Number.isFinite(pos) ? pos : 0, id]);
        const changed = this.db.getRowsModified() === 1;
        this.persist();
        return changed;
    }

    skipPlayEvent(eventId, position) {
        const id = clampInt(eventId, 1, Number.MAX_SAFE_INTEGER, 0);
        if (!id) {
            return false;
        }
        const pos = Number(position);
        this.db.run(`
            UPDATE play_events
               SET skipped = 1, completed = 0,
                   position = CASE WHEN ? >= 0 THEN ? ELSE position END
             WHERE id = ?
        `, [Number.isFinite(pos) ? pos : -1, Number.isFinite(pos) ? pos : 0, id]);
        const changed = this.db.getRowsModified() === 1;
        this.persist();
        return changed;
    }

    getPlayEvents(options = {}) {
        const limit = clampInt(options.limit, 1, 5000, 500);
        const where = [];
        const params = [];
        if (options.from) {
            where.push('started_at >= ?');
            params.push(String(options.from));
        }
        if (options.to) {
            where.push('started_at <= ?');
            params.push(String(options.to));
        }
        const clause = where.length ? 'WHERE ' + where.join(' AND ') : '';
        params.push(limit);
        const rows = this.query(`
            SELECT * FROM play_events
            ${clause}
             ORDER BY started_at DESC, id DESC
             LIMIT ?
        `, params);
        return rows.map(mapPlayEvent);
    }

    getTopTracks(options = {}) {
        const limit = clampInt(options.limit, 1, 500, 100);
        const where = [];
        const params = [];
        if (options.from) {
            where.push('e.started_at >= ?');
            params.push(String(options.from));
        }
        if (options.to) {
            where.push('e.started_at <= ?');
            params.push(String(options.to));
        }
        const clause = where.length ? 'WHERE ' + where.join(' AND ') : '';
        params.push(limit);
        const rows = this.query(`
            SELECT t.*, CASE WHEN f.track_id IS NULL THEN 0 ELSE 1 END AS favorite,
                   f.created_at AS favorite_at,
                   COUNT(e.id) AS play_count,
                   COALESCE(SUM(e.completed), 0) AS completed_count,
                   COALESCE(SUM(e.skipped), 0) AS skipped_count,
                   MAX(e.started_at) AS last_started_at
              FROM play_events e
              JOIN tracks t ON t.id = e.track_id
              LEFT JOIN favorites f ON f.track_id = t.id
              ${clause}
             GROUP BY t.id
             ORDER BY completed_count DESC, play_count DESC, skipped_count ASC,
                      t.title COLLATE NOCASE, t.artist COLLATE NOCASE
             LIMIT ?
        `, params);
        return rows.map((row) => Object.assign(mapTrack(row), {
            playCount: Number(row.play_count) || 0,
            completedCount: Number(row.completed_count) || 0,
            skippedCount: Number(row.skipped_count) || 0,
            lastStartedAt: row.last_started_at || null
        }));
    }

    getForgottenTracks(options = {}) {
        const days = clampInt(options.days, 1, 3650, 30);
        const limit = clampInt(options.limit, 1, 500, 100);
        const cutoff = new Date(Date.now() - days * 86400000).toISOString();
        const rows = this.query(`
            SELECT t.*, CASE WHEN f.track_id IS NULL THEN 0 ELSE 1 END AS favorite,
                   f.created_at AS favorite_at
              FROM tracks t
              LEFT JOIN favorites f ON f.track_id = t.id
             WHERE t.last_played IS NULL OR t.last_played = '' OR t.last_played < ?
             ORDER BY CASE WHEN t.last_played IS NULL OR t.last_played = '' THEN 0 ELSE 1 END,
                      t.last_played ASC, t.title COLLATE NOCASE, t.artist COLLATE NOCASE
             LIMIT ?
        `, [cutoff, limit]);
        return rows.map(mapTrack);
    }

    getFavoriteTracksSince(dateIso, limit) {
        const since = typeof dateIso === 'string' && dateIso ? dateIso : nowIso();
        const max = clampInt(limit, 1, 500, 100);
        const rows = this.query(`
            SELECT t.*, 1 AS favorite, f.created_at AS favorite_at
              FROM favorites f
              JOIN tracks t ON t.id = f.track_id
             WHERE f.created_at IS NOT NULL AND f.created_at != '' AND f.created_at >= ?
             ORDER BY f.created_at DESC, t.title COLLATE NOCASE, t.artist COLLATE NOCASE
             LIMIT ?
        `, [since, max]);
        return rows.map(mapTrack);
    }

    // --- Статистика прослушиваний ------------------------------------------

    rangeFilter(from, to, column = 'started_at') {
        const where = [];
        const params = [];
        if (from) {
            where.push(`${column} >= ?`);
            params.push(String(from));
        }
        if (to) {
            where.push(`${column} <= ?`);
            params.push(String(to));
        }
        return {
            clause: where.length ? ' WHERE ' + where.join(' AND ') : '',
            params
        };
    }

    getListeningStats(options = {}) {
        const filter = this.rangeFilter(options.from, options.to);
        const rows = this.query(`
            SELECT COUNT(*) AS events,
                   COALESCE(SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END), 0) AS completed,
                   COALESCE(SUM(CASE WHEN skipped = 1 THEN 1 ELSE 0 END), 0) AS skipped,
                   COUNT(DISTINCT track_id) AS unique_tracks,
                   COALESCE(SUM(CASE WHEN completed = 1 THEN COALESCE(duration, 0) ELSE 0 END), 0) AS completed_sec,
                   COALESCE(SUM(CASE WHEN skipped = 1 THEN
                       CASE WHEN duration > 0 THEN MIN(position, duration) ELSE position END
                   ELSE 0 END), 0) AS skipped_sec
              FROM play_events${filter.clause}
        `, filter.params);
        const row = rows[0] || {};
        const events = Number(row.events) || 0;
        const completed = Number(row.completed) || 0;
        const skipped = Number(row.skipped) || 0;
        const completedSec = Number(row.completed_sec) || 0;
        const skippedSec = Number(row.skipped_sec) || 0;
        return {
            from: options.from || null,
            to: options.to || null,
            events,
            completed,
            skipped,
            open: Math.max(0, events - completed - skipped),
            uniqueTracks: Number(row.unique_tracks) || 0,
            completedSec,
            skippedSec,
            totalSec: completedSec + skippedSec
        };
    }

    getTopArtists(options = {}) {
        const limit = clampInt(options.limit, 1, 100, 10);
        const filter = this.rangeFilter(options.from, options.to, 'e.started_at');
        const params = filter.params.concat([limit]);
        const rows = this.query(`
            SELECT COALESCE(t.artist, '') AS artist,
                   COUNT(e.id) AS plays,
                   COALESCE(SUM(CASE WHEN e.completed = 1 THEN 1 ELSE 0 END), 0) AS completed,
                   COALESCE(SUM(CASE WHEN e.skipped = 1 THEN 1 ELSE 0 END), 0) AS skipped,
                   COALESCE(SUM(CASE WHEN e.completed = 1 THEN COALESCE(e.duration, 0)
                       WHEN e.skipped = 1 THEN
                           CASE WHEN e.duration > 0 THEN MIN(e.position, e.duration) ELSE e.position END
                       ELSE 0 END), 0) AS time_sec,
                   MAX(e.started_at) AS last_started_at
              FROM play_events e
              JOIN tracks t ON t.id = e.track_id${filter.clause}
             GROUP BY COALESCE(t.artist, '')
             ORDER BY completed DESC, plays DESC, time_sec DESC, artist COLLATE NOCASE
             LIMIT ?
        `, params);
        return rows.map((row) => ({
            artist: String(row.artist || ''),
            plays: Number(row.plays) || 0,
            completed: Number(row.completed) || 0,
            skipped: Number(row.skipped) || 0,
            timeSec: Number(row.time_sec) || 0,
            lastStartedAt: row.last_started_at || null
        }));
    }

    getTopGenres(options = {}) {
        const limit = clampInt(options.limit, 1, 100, 10);
        const filter = this.rangeFilter(options.from, options.to, 'e.started_at');
        const rows = this.query(`
            SELECT COALESCE(t.genre, '') AS genre,
                   COUNT(e.id) AS plays,
                   COALESCE(SUM(CASE WHEN e.completed = 1 THEN 1 ELSE 0 END), 0) AS completed,
                   COALESCE(SUM(CASE WHEN e.skipped = 1 THEN 1 ELSE 0 END), 0) AS skipped,
                   COALESCE(SUM(CASE WHEN e.completed = 1 THEN COALESCE(e.duration, 0)
                       WHEN e.skipped = 1 THEN
                           CASE WHEN e.duration > 0 THEN MIN(e.position, e.duration) ELSE e.position END
                       ELSE 0 END), 0) AS time_sec
              FROM play_events e
              JOIN tracks t ON t.id = e.track_id${filter.clause}
             GROUP BY COALESCE(t.genre, '')
        `, filter.params);
        const merged = new Map();
        for (const row of rows) {
            const parts = String(row.genre || '').split(/[,;]+/).map((part) => part.trim()).filter(Boolean);
            const labels = parts.length ? [...new Set(parts.map((part) => part.toLowerCase()))].map((key) => (
                parts.find((part) => part.toLowerCase() === key)
            )) : [''];
            for (const label of labels) {
                const key = label.toLowerCase();
                let entry = merged.get(key);
                if (!entry) {
                    entry = { genre: label, plays: 0, completed: 0, skipped: 0, timeSec: 0 };
                    merged.set(key, entry);
                }
                entry.plays += Number(row.plays) || 0;
                entry.completed += Number(row.completed) || 0;
                entry.skipped += Number(row.skipped) || 0;
                entry.timeSec += Number(row.time_sec) || 0;
            }
        }
        return [...merged.values()]
            .sort((a, b) => (b.completed - a.completed)
                || (b.plays - a.plays)
                || (b.timeSec - a.timeSec)
                || a.genre.localeCompare(b.genre))
            .slice(0, limit);
    }

    getListeningByDay(options = {}) {
        const filter = this.rangeFilter(options.from, options.to);
        const rows = this.query(`
            SELECT substr(started_at, 1, 10) AS day,
                   COUNT(*) AS plays,
                   COALESCE(SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END), 0) AS completed,
                   COALESCE(SUM(CASE WHEN skipped = 1 THEN 1 ELSE 0 END), 0) AS skipped,
                   COALESCE(SUM(CASE WHEN completed = 1 THEN COALESCE(duration, 0)
                       WHEN skipped = 1 THEN
                           CASE WHEN duration > 0 THEN MIN(position, duration) ELSE position END
                       ELSE 0 END), 0) AS time_sec
              FROM play_events${filter.clause}
             GROUP BY substr(started_at, 1, 10)
             ORDER BY day ASC
        `, filter.params);
        return rows.map((row) => ({
            day: String(row.day || ''),
            plays: Number(row.plays) || 0,
            completed: Number(row.completed) || 0,
            skipped: Number(row.skipped) || 0,
            timeSec: Number(row.time_sec) || 0
        }));
    }

    // --- Избранное ---------------------------------------------------------

    toggleFavorite(id) {
        this.requireTrack(id);
        const rows = this.query('SELECT track_id FROM favorites WHERE track_id = ?', [id]);
        if (rows.length) {
            this.db.run('DELETE FROM favorites WHERE track_id = ?', [id]);
            this.persist();
            return false;
        }
        this.db.run('INSERT INTO favorites (track_id, created_at) VALUES (?, ?)', [id, nowIso()]);
        this.persist();
        return true;
    }

    // --- Плейлисты ---------------------------------------------------------

    getPlaylists() {
        return this.query(`
            SELECT p.id, p.name, p.created_at AS createdAt,
                   (SELECT COUNT(*) FROM playlist_tracks pt WHERE pt.playlist_id = p.id) AS count
              FROM playlists p
             ORDER BY p.created_at, p.name COLLATE NOCASE
        `).map((row) => ({
            id: Number(row.id),
            name: row.name,
            createdAt: row.createdAt,
            count: Number(row.count)
        }));
    }

    createPlaylist(name) {
        const clean = String(name || '').trim();
        if (!clean) {
            throw new Error('Введите название плейлиста');
        }
        this.db.run(
            'INSERT INTO playlists (name, created_at) VALUES (?, ?)',
            [clean, nowIso()]);
        const id = Number(this.db.exec('SELECT last_insert_rowid() AS id')[0].values[0][0]);
        this.persist();
        return id;
    }

    renamePlaylist(id, name) {
        const clean = String(name || '').trim();
        if (!clean) {
            throw new Error('Введите название плейлиста');
        }
        this.db.run('UPDATE playlists SET name = ? WHERE id = ?', [clean, id]);
        const changed = this.db.getRowsModified() === 1;
        this.persist();
        return changed;
    }

    deletePlaylist(id) {
        this.transaction(() => {
            this.db.run('DELETE FROM playlist_tracks WHERE playlist_id = ?', [id]);
            this.db.run('DELETE FROM playlists WHERE id = ?', [id]);
        });
        this.persist();
    }

    getPlaylistTracks(id) {
        const rows = this.query(`
            SELECT t.*, CASE WHEN f.track_id IS NULL THEN 0 ELSE 1 END AS favorite,
                   f.created_at AS favorite_at
              FROM playlist_tracks pt
              JOIN tracks t ON t.id = pt.track_id
              LEFT JOIN favorites f ON f.track_id = t.id
             WHERE pt.playlist_id = ?
             ORDER BY pt.position, pt.track_id
        `, [id]);
        return rows.map(mapTrack);
    }

    addTrackToPlaylist(playlistId, trackId) {
        this.requireTrack(trackId);
        const existing = this.query(
            'SELECT 1 FROM playlist_tracks WHERE playlist_id = ? AND track_id = ?',
            [playlistId, trackId]);
        if (existing.length) {
            return false;
        }
        const rows = this.query(
            'SELECT COALESCE(MAX(position), -1) AS maxPos FROM playlist_tracks WHERE playlist_id = ?',
            [playlistId]);
        const position = Number(rows[0].maxPos) + 1;
        this.db.run(
            'INSERT INTO playlist_tracks (playlist_id, track_id, position) VALUES (?, ?, ?)',
            [playlistId, trackId, position]);
        this.persist();
        return true;
    }

    removeTrackFromPlaylist(playlistId, trackId) {
        this.db.run(
            'DELETE FROM playlist_tracks WHERE playlist_id = ? AND track_id = ?',
            [playlistId, trackId]);
        const changed = this.db.getRowsModified() === 1;
        this.persist();
        return changed;
    }

    // --- Кэш онлайн-треков -------------------------------------------------

    getUnpinnedCachedOnline() {
        const rows = this.query(`
            SELECT id, path, file_size AS fileSize
              FROM tracks
             WHERE source = 'online' AND pinned = 0 AND path IS NOT NULL AND path != ''
             ORDER BY CASE WHEN last_played IS NULL THEN 0 ELSE 1 END,
                      last_played ASC, added_at ASC
        `);
        return rows.map((row) => ({
            id: Number(row.id),
            path: String(row.path),
            fileSize: Number(row.fileSize) || 0
        }));
    }

    setTrackPath(id, filePath, fileSize) {
        this.db.run(
            'UPDATE tracks SET path = ?, file_size = ? WHERE id = ?',
            [filePath, fileSize || 0, id]);
        this.persist();
    }

    setTrackPreview(id, preview) {
        this.db.run(
            'UPDATE tracks SET preview = ? WHERE id = ?',
            [preview ? 1 : 0, id]);
        this.persist();
    }

    clearUnpinnedPaths() {
        this.db.run(
            "UPDATE tracks SET path = NULL, file_size = 0 WHERE source = 'online' AND pinned = 0");
        this.persist();
    }

}

module.exports = { LibraryDatabase, defaultLocateFile };
