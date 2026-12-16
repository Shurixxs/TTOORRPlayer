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
        fileSize: Number(row.file_size) || 0,
        fileMtime: Number(row.file_mtime) || 0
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
                file_mtime  REAL NOT NULL DEFAULT 0
            )
        `);
        this.db.run('CREATE INDEX IF NOT EXISTS idx_tracks_source ON tracks(source)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_tracks_path ON tracks(path)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_tracks_url ON tracks(url)');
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
                track_id INTEGER PRIMARY KEY,
                FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
            )
        `);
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
            SELECT t.*, CASE WHEN f.track_id IS NULL THEN 0 ELSE 1 END AS favorite
              FROM tracks t
              LEFT JOIN favorites f ON f.track_id = t.id
             ORDER BY t.title COLLATE NOCASE, t.artist COLLATE NOCASE
        `);
        return rows.map(mapTrack);
    }

    getTrack(id) {
        const rows = this.query(`
            SELECT t.*, CASE WHEN f.track_id IS NULL THEN 0 ELSE 1 END AS favorite
              FROM tracks t
              LEFT JOIN favorites f ON f.track_id = t.id
             WHERE t.id = ?
        `, [id]);
        return rows.length ? mapTrack(rows[0]) : null;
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
                       year = ?, track_no = ?, cover = ?, replaygain = ?, lyrics = ?,
                       file_size = ?, file_mtime = ?
                 WHERE id = ?
            `, [
                data.title, data.artist, data.album, data.genre, data.duration,
                data.year, data.trackNo, data.cover, data.replaygain, data.lyrics || '',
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
                       pinned = CASE WHEN ? = 1 THEN 1 ELSE pinned END
                 WHERE id = ?
            `, [
                data.title || '', data.artist || '', data.album || '', data.genre || '',
                data.duration || 0, data.duration || 0,
                data.cover || null, data.path || null,
                data.fileSize || 0, data.fileSize || 0,
                data.replaygain === undefined ? null : data.replaygain,
                data.lyrics || '', data.lyrics || '',
                data.pinned ? 1 : 0, existingId
            ]);
            this.persist();
            return existingId;
        }
        this.db.run(`
            INSERT INTO tracks
                (source, path, url, title, artist, album, genre, duration,
                 cover, replaygain, lyrics, added_at, pinned, file_size)
            VALUES ('online', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            data.path || null, data.url,
            data.title || data.url, data.artist || '', data.album || '', data.genre || '',
            data.duration || 0, data.cover || null,
            data.replaygain === undefined ? null : data.replaygain,
            data.lyrics || '', nowIso(),
            data.pinned ? 1 : 0, data.fileSize || 0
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
                   cover = ?, replaygain = ?, lyrics = ?, pinned = ?, file_size = ?,
                   last_played = ?
             WHERE id = ?
        `, [
            next.path, next.title, next.artist, next.album, next.genre, next.duration,
            next.cover, next.replaygain, next.lyrics || '', next.pinned ? 1 : 0,
            next.fileSize || 0, next.lastPlayed || null, id
        ]);
        this.persist();
        return this.getTrack(id);
    }

    removeTrack(id) {
        this.requireTrack(id);
        this.transaction(() => {
            this.db.run('DELETE FROM playlist_tracks WHERE track_id = ?', [id]);
            this.db.run('DELETE FROM favorites WHERE track_id = ?', [id]);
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
        const rows = this.query(
            "SELECT id, path FROM tracks WHERE source = 'local' AND (path = ? OR path LIKE ?)",
            [normalizedFolder, prefix + '%']);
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

    // --- Избранное ---------------------------------------------------------

    toggleFavorite(id) {
        this.requireTrack(id);
        const rows = this.query('SELECT track_id FROM favorites WHERE track_id = ?', [id]);
        if (rows.length) {
            this.db.run('DELETE FROM favorites WHERE track_id = ?', [id]);
            this.persist();
            return false;
        }
        this.db.run('INSERT INTO favorites (track_id) VALUES (?)', [id]);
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
            SELECT t.*, CASE WHEN f.track_id IS NULL THEN 0 ELSE 1 END AS favorite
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

    clearUnpinnedPaths() {
        this.db.run(
            "UPDATE tracks SET path = NULL, file_size = 0 WHERE source = 'online' AND pinned = 0");
        this.persist();
    }
}

module.exports = { LibraryDatabase, defaultLocateFile };
