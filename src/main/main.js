'use strict';

// Главный процесс TTOORRPlayer: окно, IPC, трей, медиа-клавиши,
// локальный медиа-сервер, библиотека, плейлисты и онлайн-треки.

const {
    app, BrowserWindow, dialog, ipcMain, Menu, Notification,
    Tray, nativeImage, globalShortcut, shell, session
} = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { execFile } = require('node:child_process');

const { LibraryDatabase } = require('./database');
const { Settings } = require('./settings');
const { MediaServer } = require('./media-server');
const { OnlineService } = require('./online');
const { TransferService } = require('./transfer');
const metadata = require('./metadata');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const APP_NAME = 'TTOORRPlayer';
const AUDIO_EXTENSIONS = ['mp3', 'flac', 'wav', 'ogg', 'opus', 'm4a', 'aac'];
const YANDEX_PARTITION = 'persist:ttoorrplayer-yandex';

let mainWindow = null;
let tray = null;
let database = null;
let settings = null;
let mediaServer = null;
let online = null;
let transfer = null;
let dataDir = null;
let coversDir = null;
let cacheDir = null;
let forceQuit = false;
let ytdlpPath = null;
let ytdlpVersion = null;
let watchers = new Map();
let rescanTimers = new Map();
let currentTrackInfo = null;

function resolveDataDir() {
    const argument = process.argv.find((value) => value.startsWith('--data='));
    if (argument) {
        return path.resolve(argument.slice('--data='.length));
    }
    if (process.env.TTOORRPLAYER_DATA && process.env.TTOORRPLAYER_DATA.trim()) {
        return path.resolve(process.env.TTOORRPLAYER_DATA.trim());
    }
    return path.join(os.homedir(), '.ttoorrplayer');
}

function resolveYtDlp() {
    const candidates = [];
    if (app.isPackaged && process.resourcesPath) {
        candidates.push(path.join(process.resourcesPath, 'yt-dlp.exe'));
        candidates.push(path.join(process.resourcesPath, 'yt-dlp'));
    }
    candidates.push(path.join(__dirname, '..', '..', 'vendor', 'yt-dlp.exe'));
    candidates.push(path.join(__dirname, '..', '..', 'vendor', 'yt-dlp'));
    for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
            return candidate;
        }
    }
    return null;
}

function errorMessage(error) {
    if (error === null || error === undefined) {
        return 'Неизвестная ошибка';
    }
    const message = error.message ? String(error.message) : '';
    return message.trim().length > 0 ? message : (error.name || 'Неизвестная ошибка');
}

function isTrustedSender(event) {
    try {
        const url = event.senderFrame ? event.senderFrame.url : '';
        return typeof url === 'string'
            && url.startsWith('file://')
            && url.includes('/src/renderer/index.html');
    } catch (error) {
        return false;
    }
}

function safeHandle(channel, handler) {
    ipcMain.handle(channel, async (event, ...args) => {
        if (!isTrustedSender(event)) {
            return { ok: false, error: 'Доступ запрещён' };
        }
        try {
            return await handler(...args);
        } catch (error) {
            return { ok: false, error: errorMessage(error) };
        }
    });
}

function sendToRenderer(channel, payload) {
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send(channel, payload);
    }
}

function localized(ru, en) {
    const language = settings ? settings.getSettings().language : 'ru';
    return language === 'en' ? en : ru;
}

function yandexSession() {
    return session.fromPartition(YANDEX_PARTITION);
}

function isYandexCookieDomain(domain) {
    const host = String(domain || '').replace(/^\./, '').toLowerCase();
    return /(^|\.)yandex\.(ru|com|net|kz|by|uz)$/.test(host);
}

async function getYandexCookies() {
    try {
        const cookies = await yandexSession().cookies.get({});
        const now = Date.now() / 1000;
        return cookies
            .filter((cookie) => isYandexCookieDomain(cookie.domain)
                && (!cookie.expirationDate || cookie.expirationDate > now))
            .map((cookie) => `${cookie.name}=${cookie.value}`)
            .join('; ');
    } catch (error) {
        return '';
    }
}

async function getYandexAccountState() {
    try {
        const cookies = await yandexSession().cookies.get({});
        const now = Date.now() / 1000;
        const active = cookies.filter((cookie) => isYandexCookieDomain(cookie.domain)
            && (!cookie.expirationDate || cookie.expirationDate > now));
        const loginCookie = active.find((cookie) => cookie.name === 'yandex_login');
        const hasSession = active.some((cookie) => (
            cookie.name === 'Session_id'
            || cookie.name === 'sessionid2'
            || cookie.name === 'yandex_login')
            && cookie.value
            && cookie.value !== 'deleted');
        return { loggedIn: hasSession, login: loginCookie ? loginCookie.value : '' };
    } catch (error) {
        return { loggedIn: false, login: '' };
    }
}

function blurHelperPath() {
    if (app.isPackaged) {
        return path.join(process.resourcesPath, 'win-blur-helper.exe');
    }
    return path.join(__dirname, '..', '..', 'vendor', 'win-blur-helper.exe');
}

function windowHandleValue(window) {
    const handle = window.getNativeWindowHandle();
    if (handle.length >= 8) {
        return handle.readBigUInt64LE(0).toString();
    }
    return String(handle.readUInt32LE(0));
}

// Размытие фона делает DWM через accent policy (Windows 10/11).
// На Windows 11 22H2+ можно было бы использовать setBackgroundMaterial,
// но helper работает и на более старых сборках Windows 11.
function applyWindowAppearance() {
    if (!mainWindow || process.platform !== 'win32' || mainWindow.isDestroyed()) {
        return;
    }
    const current = settings ? settings.getSettings() : {};
    const opacity = Math.max(0, Math.min(100, Number(current.windowOpacity)));
    const blurred = Boolean(current.windowBlur) && Number.isFinite(opacity) && opacity < 100;
    const helper = blurHelperPath();
    if (!fs.existsSync(helper)) {
        return;
    }
    let handle;
    try {
        handle = windowHandleValue(mainWindow);
    } catch (error) {
        return;
    }
    execFile(helper, [handle, blurred ? '3' : '0'], { windowsHide: true }, (error) => {
        if (error) {
            console.warn('[TTOORRPlayer] Не удалось применить размытие окна:', error.message);
        }
    });
}

function createWindow() {
    const window = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 980,
        minHeight: 640,
        frame: false,
        transparent: true,
        backgroundColor: '#00000000',
        hasShadow: true,
        show: false,
        title: APP_NAME,
        icon: path.join(__dirname, '..', 'renderer', 'assets', 'app_icon.png'),
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, '..', 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            spellcheck: false,
            devTools: !app.isPackaged
        }
    });
    mainWindow = window;
    window.removeMenu();
    applyWindowAppearance();
    window.once('ready-to-show', () => window.show());
    window.on('maximize', () => sendToRenderer('window:maximized', true));
    window.on('unmaximize', () => sendToRenderer('window:maximized', false));
    window.on('show', () => applyWindowAppearance());
    window.on('close', (event) => {
        const current = settings ? settings.getSettings() : {};
        if (!forceQuit && current.trayEnabled && current.closeToTray) {
            event.preventDefault();
            window.hide();
        }
    });
    window.on('closed', () => {
        mainWindow = null;
    });
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    window.webContents.on('will-navigate', (event) => event.preventDefault());
    window.webContents.on('render-process-gone', () => {
        forceQuit = true;
        if (mainWindow) {
            mainWindow.close();
        }
    });
    window.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
    return window;
}

function showWindow() {
    if (!mainWindow) {
        createWindow();
    }
    if (mainWindow.isMinimized()) {
        mainWindow.restore();
    }
    mainWindow.show();
    mainWindow.focus();
}

function sendCommand(command) {
    sendToRenderer('player:command', command);
}

function trayLabels() {
    return {
        playPause: localized('Плей/пауза', 'Play/Pause'),
        next: localized('Следующий трек', 'Next track'),
        prev: localized('Предыдущий трек', 'Previous track'),
        show: localized('Показать окно', 'Show window'),
        quit: localized('Выход', 'Quit')
    };
}

function updateTrayMenu() {
    if (!tray) {
        return;
    }
    const labels = trayLabels();
    const menu = Menu.buildFromTemplate([
        { label: labels.playPause, click: () => sendCommand('play-pause') },
        { label: labels.prev, click: () => sendCommand('prev') },
        { label: labels.next, click: () => sendCommand('next') },
        { type: 'separator' },
        { label: labels.show, click: showWindow },
        { type: 'separator' },
        { label: labels.quit, click: () => { forceQuit = true; app.quit(); } }
    ]);
    tray.setContextMenu(menu);
    if (currentTrackInfo) {
        tray.setToolTip(APP_NAME + ' — ' + currentTrackInfo.title);
    } else {
        tray.setToolTip(APP_NAME);
    }
}

function applyTraySetting() {
    const enabled = settings.getSettings().trayEnabled;
    if (!enabled) {
        if (tray) {
            tray.destroy();
            tray = null;
        }
        return;
    }
    if (tray) {
        updateTrayMenu();
        return;
    }
    try {
        const iconPath = path.join(__dirname, '..', 'renderer', 'assets', 'app_icon.png');
        const image = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
        tray = new Tray(image);
        tray.setToolTip(APP_NAME);
        tray.on('click', showWindow);
        updateTrayMenu();
    } catch (error) {
        tray = null;
    }
}

function registerMediaKeys() {
    globalShortcut.unregisterAll();
    if (!settings.getSettings().globalMediaKeys) {
        return;
    }
    const bindings = [
        ['MediaPlayPause', 'play-pause'],
        ['MediaNextTrack', 'next'],
        ['MediaPreviousTrack', 'prev'],
        ['MediaStop', 'stop']
    ];
    for (const [accelerator, command] of bindings) {
        try {
            globalShortcut.register(accelerator, () => sendCommand(command));
        } catch (error) {
            // Комбинация может быть занята ОС или другим приложением.
        }
    }
}

function scheduleFolderRescan(folder) {
    const key = path.resolve(folder);
    if (rescanTimers.has(key)) {
        clearTimeout(rescanTimers.get(key));
    }
    rescanTimers.set(key, setTimeout(async () => {
        rescanTimers.delete(key);
        await rescanFolder(key);
        sendToRenderer('library:changed');
    }, 2000));
}

async function rescanFolder(folder) {
    try {
        await metadata.scanFolder(folder, database, coversDir, (processed, total, name) => {
            if (processed === total || processed % 5 === 0) {
                sendToRenderer('library:progress', { processed, total, name });
            }
        });
    } catch (error) {
        // Папка могла стать недоступной.
    }
}

function watchFolder(folder) {
    if (watchers.has(folder)) {
        return;
    }
    try {
        const watcher = fs.watch(folder, { recursive: true }, () => scheduleFolderRescan(folder));
        watcher.on('error', () => {
            try {
                watcher.close();
            } catch (error) {
                // ignore
            }
            watchers.delete(folder);
        });
        watchers.set(folder, watcher);
    } catch (error) {
        // Рекурсивное слежение не поддерживается или папка недоступна.
    }
}

function rebuildWatchers() {
    for (const watcher of watchers.values()) {
        try {
            watcher.close();
        } catch (error) {
            // ignore
        }
    }
    watchers.clear();
    for (const timer of rescanTimers.values()) {
        clearTimeout(timer);
    }
    rescanTimers.clear();
    for (const folder of settings.getSettings().libraryFolders) {
        if (fs.existsSync(folder)) {
            watchFolder(folder);
        }
    }
}

function parseM3u(text, baseDir) {
    const entries = [];
    const lines = String(text || '').split(/\r?\n/);
    let title = '';
    for (const raw of lines) {
        const line = raw.trim();
        if (!line) {
            continue;
        }
        if (line.startsWith('#EXTINF:')) {
            const comma = line.indexOf(',');
            if (comma >= 0) {
                title = line.slice(comma + 1).trim();
            }
            continue;
        }
        if (line.startsWith('#')) {
            continue;
        }
        entries.push({ value: line, title });
        title = '';
    }
    return entries;
}

function parsePls(text, baseDir) {
    const entries = [];
    const lines = String(text || '').split(/\r?\n/);
    const files = new Map();
    const titles = new Map();
    for (const raw of lines) {
        const line = raw.trim();
        let match = /^File(\d+)=(.*)$/i.exec(line);
        if (match) {
            files.set(match[1], match[2].trim());
            continue;
        }
        match = /^Title(\d+)=(.*)$/i.exec(line);
        if (match) {
            titles.set(match[1], match[2].trim());
        }
    }
    for (const [key, value] of files.entries()) {
        entries.push({ value, title: titles.get(key) || '' });
    }
    return entries;
}

function resolveLocalEntry(value, baseDir) {
    if (/^[a-z]+:\/\//i.test(value)) {
        return null;
    }
    if (path.isAbsolute(value)) {
        return value;
    }
    const normalized = value.replace(/\\/g, path.sep);
    return path.resolve(baseDir, normalized);
}

async function importPlaylistFile(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const text = fs.readFileSync(filePath, 'utf8');
    const baseDir = path.dirname(filePath);
    const entries = ext === '.pls' ? parsePls(text, baseDir) : parseM3u(text, baseDir);
    const name = path.basename(filePath, ext);
    let playlistId = null;
    const existing = database.getPlaylists().find((item) => item.name === name);
    playlistId = existing ? existing.id : database.createPlaylist(name);
    const errors = [];
    const added = [];
    for (const entry of entries) {
        try {
            if (/^https?:\/\//i.test(entry.value)) {
                const track = await online.addUrl(entry.value, false);
                database.addTrackToPlaylist(playlistId, track.id);
                added.push(track.id);
                continue;
            }
            const localPath = resolveLocalEntry(entry.value, baseDir);
            if (!localPath || !fs.existsSync(localPath)) {
                errors.push(entry.value);
                continue;
            }
            const stats = await metadata.scanFiles([localPath], database, coversDir);
            if (stats.processed > 0) {
                const trackId = database.findLocalByPath(path.resolve(localPath));
                if (trackId) {
                    database.addTrackToPlaylist(playlistId, trackId);
                    added.push(trackId);
                }
            }
        } catch (error) {
            errors.push(entry.value + ': ' + errorMessage(error));
        }
    }
    return { playlistId, name, added: added.length, errors };
}

function playlistToM3u(playlistId) {
    const playlist = database.getPlaylists().find((item) => item.id === playlistId);
    if (!playlist) {
        throw new Error('Плейлист не найден');
    }
    const tracks = database.getPlaylistTracks(playlistId);
    const lines = ['#EXTM3U'];
    for (const track of tracks) {
        const label = (track.artist ? track.artist + ' - ' : '') + track.title;
        lines.push(`#EXTINF:${Math.round(track.duration || 0)},${label}`);
        lines.push(track.source === 'online' && track.url ? track.url : (track.path || ''));
    }
    return lines.join('\n') + '\n';
}

function registerIpc() {
    safeHandle('app:state', async () => {
        if (ytdlpVersion === null && ytdlpPath) {
            ytdlpVersion = await online.getYtDlpVersion();
        }
        return {
            ok: true,
            appVersion: app.getVersion(),
            dataDir,
            maximized: Boolean(mainWindow && mainWindow.isMaximized()),
            settings: settings.getSettings(),
            playback: settings.getPlayback(),
            media: mediaServer ? { base: mediaServer.base, token: mediaServer.token } : null,
            online: {
                ytdlpPath,
                ytdlpVersion,
                cache: online.cacheInfo()
            }
        };
    });

    safeHandle('settings:update', (patch) => {
        const updated = settings.updateSettings(patch);
        applyTraySetting();
        registerMediaKeys();
        if (Object.prototype.hasOwnProperty.call(patch || {}, 'cacheLimitMb')) {
            online.enforceCacheLimit();
        }
        if (Object.prototype.hasOwnProperty.call(patch || {}, 'libraryFolders')) {
            rebuildWatchers();
        }
        if (Object.prototype.hasOwnProperty.call(patch || {}, 'windowOpacity')
                || Object.prototype.hasOwnProperty.call(patch || {}, 'windowBlur')) {
            applyWindowAppearance();
        }
        return { ok: true, settings: updated, cache: online.cacheInfo() };
    });

    safeHandle('playback:save', (playback) => {
        settings.savePlayback(playback);
        return { ok: true };
    });

    safeHandle('library:tracks', () => ({ ok: true, tracks: database.getTracks() }));

    safeHandle('library:add-files', async () => {
        const result = await dialog.showOpenDialog(mainWindow, {
            title: localized('Добавить аудиофайлы', 'Add audio files'),
            properties: ['openFile', 'multiSelections'],
            filters: [{ name: localized('Аудио', 'Audio'), extensions: AUDIO_EXTENSIONS }]
        });
        if (result.canceled || result.filePaths.length === 0) {
            return { ok: true, canceled: true, processed: 0, tracks: database.getTracks() };
        }
        const stats = await metadata.scanFiles(
            result.filePaths,
            database,
            coversDir,
            (processed, total, name) => sendToRenderer('library:progress', { processed, total, name })
        );
        return { ok: true, processed: stats.processed, tracks: database.getTracks() };
    });

    safeHandle('library:add-folder', async () => {
        const result = await dialog.showOpenDialog(mainWindow, {
            title: localized('Добавить папку с музыкой', 'Add music folder'),
            properties: ['openDirectory']
        });
        if (result.canceled || result.filePaths.length === 0) {
            return { ok: true, canceled: true, processed: 0, tracks: database.getTracks() };
        }
        const folder = path.resolve(result.filePaths[0]);
        const folders = settings.getSettings().libraryFolders.slice();
        if (!folders.includes(folder)) {
            folders.push(folder);
            settings.updateSettings({ libraryFolders: folders });
        }
        const stats = await metadata.scanFolder(
            folder,
            database,
            coversDir,
            (processed, total, name) => sendToRenderer('library:progress', { processed, total, name })
        );
        watchFolder(folder);
        return {
            ok: true,
            processed: stats.processed,
            tracks: database.getTracks(),
            settings: settings.getSettings()
        };
    });

    safeHandle('library:add-paths', async (paths) => {
        if (!Array.isArray(paths) || paths.some((item) => typeof item !== 'string')) {
            throw new Error('Некорректный список путей');
        }
        const files = [];
        const foldersToAdd = [];
        for (const item of paths) {
            if (!fs.existsSync(item)) {
                continue;
            }
            const resolved = path.resolve(item);
            const stat = fs.statSync(resolved);
            if (stat.isDirectory()) {
                foldersToAdd.push(resolved);
            } else if (stat.isFile()) {
                files.push(resolved);
            }
        }
        let processed = 0;
        const onProgress = (done, total, name) => sendToRenderer('library:progress', {
            processed: done, total, name
        });
        if (files.length > 0) {
            const stats = await metadata.scanFiles(files, database, coversDir, onProgress);
            processed += stats.processed;
        }
        const folders = settings.getSettings().libraryFolders.slice();
        let foldersChanged = false;
        for (const folder of foldersToAdd) {
            if (!folders.includes(folder)) {
                folders.push(folder);
                foldersChanged = true;
            }
            const stats = await metadata.scanFolder(folder, database, coversDir, onProgress);
            processed += stats.processed;
            watchFolder(folder);
        }
        if (foldersChanged) {
            settings.updateSettings({ libraryFolders: folders });
        }
        return {
            ok: true,
            processed,
            tracks: database.getTracks(),
            settings: settings.getSettings()
        };
    });

    safeHandle('library:rescan', async () => {
        const folders = settings.getSettings().libraryFolders;
        let processed = 0;
        for (const folder of folders) {
            if (fs.existsSync(folder)) {
                const stats = await metadata.scanFolder(
                    folder,
                    database,
                    coversDir,
                    (done, total, name) => sendToRenderer('library:progress', {
                        processed: done, total, name
                    })
                );
                processed += stats.processed;
            }
        }
        return { ok: true, processed, tracks: database.getTracks() };
    });

    safeHandle('library:remove-folder', (folder) => {
        const resolved = path.resolve(folder);
        const folders = settings.getSettings().libraryFolders
            .filter((item) => path.resolve(item) !== resolved);
        settings.updateSettings({ libraryFolders: folders });
        const watcher = watchers.get(resolved);
        if (watcher) {
            try {
                watcher.close();
            } catch (error) {
                // ignore
            }
            watchers.delete(resolved);
        }
        return { ok: true, settings: settings.getSettings() };
    });

    safeHandle('library:remove-track', (id) => {
        const track = database.getTrack(id);
        if (!track) {
            throw new Error('Трек не найден');
        }
        if (track.source === 'online' && track.path && fs.existsSync(track.path)) {
            try {
                fs.rmSync(track.path, { force: true });
            } catch (error) {
                // ignore
            }
        }
        database.removeTrack(id);
        return { ok: true, tracks: database.getTracks(), playlists: database.getPlaylists() };
    });

    safeHandle('library:toggle-favorite', (id) => {
        const favorite = database.toggleFavorite(id);
        return { ok: true, favorite, tracks: database.getTracks() };
    });

    safeHandle('library:set-pinned', (id, pinned) => {
        database.setPinned(id, Boolean(pinned));
        return { ok: true, track: database.getTrack(id), tracks: database.getTracks() };
    });

    safeHandle('playlists:list', () => ({ ok: true, playlists: database.getPlaylists() }));

    safeHandle('playlists:create', (name) => {
        const id = database.createPlaylist(name);
        return { ok: true, id, playlists: database.getPlaylists() };
    });

    safeHandle('playlists:rename', (id, name) => {
        const changed = database.renamePlaylist(id, name);
        return { ok: true, changed, playlists: database.getPlaylists() };
    });

    safeHandle('playlists:delete', (id) => {
        database.deletePlaylist(id);
        return { ok: true, playlists: database.getPlaylists() };
    });

    safeHandle('playlists:tracks', (id) => ({
        ok: true,
        tracks: database.getPlaylistTracks(id)
    }));

    safeHandle('playlists:add-track', (playlistId, trackId) => {
        const added = database.addTrackToPlaylist(playlistId, trackId);
        return { ok: true, added, playlists: database.getPlaylists() };
    });

    safeHandle('playlists:remove-track', (playlistId, trackId) => {
        const removed = database.removeTrackFromPlaylist(playlistId, trackId);
        return {
            ok: true,
            removed,
            playlists: database.getPlaylists(),
            tracks: database.getPlaylistTracks(playlistId)
        };
    });

    safeHandle('playlists:import', async () => {
        const result = await dialog.showOpenDialog(mainWindow, {
            title: localized('Импорт плейлиста', 'Import playlist'),
            properties: ['openFile'],
            filters: [{ name: 'M3U / PLS', extensions: ['m3u', 'm3u8', 'pls'] }]
        });
        if (result.canceled || result.filePaths.length === 0) {
            return { ok: true, canceled: true };
        }
        const info = await importPlaylistFile(result.filePaths[0]);
        return {
            ok: true,
            playlistId: info.playlistId,
            added: info.added,
            errors: info.errors,
            tracks: database.getTracks(),
            playlists: database.getPlaylists()
        };
    });

    safeHandle('playlists:export', async (playlistId) => {
        const playlist = database.getPlaylists().find((item) => item.id === playlistId);
        if (!playlist) {
            throw new Error('Плейлист не найден');
        }
        const result = await dialog.showSaveDialog(mainWindow, {
            title: localized('Экспорт плейлиста', 'Export playlist'),
            defaultPath: playlist.name + '.m3u8',
            filters: [{ name: 'M3U8', extensions: ['m3u8', 'm3u'] }]
        });
        if (result.canceled || !result.filePath) {
            return { ok: true, canceled: true };
        }
        fs.writeFileSync(result.filePath, playlistToM3u(playlistId), 'utf8');
        return { ok: true, path: result.filePath };
    });

    safeHandle('online:add', async (url, pin) => {
        const track = await online.addUrl(url, Boolean(pin));
        return {
            ok: true,
            track,
            tracks: database.getTracks(),
            cache: online.cacheInfo()
        };
    });

    safeHandle('online:ensure-cached', async (id) => {
        const track = await online.ensureCached(id);
        return {
            ok: true,
            track,
            tracks: database.getTracks(),
            cache: online.cacheInfo()
        };
    });

    safeHandle('online:remove-cache', (id) => {
        const track = database.getTrack(id);
        if (!track) {
            throw new Error('Трек не найден');
        }
        if (track.source === 'online' && track.path && fs.existsSync(track.path)) {
            try {
                fs.rmSync(track.path, { force: true });
            } catch (error) {
                // ignore
            }
        }
        database.setTrackPath(id, null, 0);
        return { ok: true, track: database.getTrack(id), tracks: database.getTracks(), cache: online.cacheInfo() };
    });

    safeHandle('online:cache-info', () => ({ ok: true, cache: online.cacheInfo() }));

    safeHandle('online:clear-cache', () => {
        const freed = online.clearUnpinnedCache();
        return {
            ok: true,
            freed,
            tracks: database.getTracks(),
            cache: online.cacheInfo()
        };
    });

    safeHandle('transfer:import-spotify-text', async (text, fileName) => {
        const result = await transfer.importSpotifyText(
            typeof text === 'string' ? text : '',
            typeof fileName === 'string' ? path.basename(fileName) : 'Spotify.json',
            (payload) => sendToRenderer('transfer:progress', payload));
        return {
            ok: true,
            imported: [result],
            failed: [],
            tracks: database.getTracks(),
            playlists: database.getPlaylists(),
            cache: online.cacheInfo()
        };
    });

    safeHandle('transfer:import-yandex', async (urls) => {
        const list = Array.isArray(urls) ? urls.slice(0, 20) : [];
        const result = await transfer.importYandexUrls(list, (payload) => {
            sendToRenderer('transfer:progress', payload);
        });
        return {
            ok: true,
            imported: result.imported,
            failed: result.failed,
            totalAdded: result.totalAdded,
            tracks: database.getTracks(),
            playlists: database.getPlaylists(),
            cache: online.cacheInfo()
        };
    });

    safeHandle('yandex:status', async () => ({ ok: true, ...(await getYandexAccountState()) }));

    safeHandle('yandex:login', async () => {
        const current = await getYandexAccountState();
        if (current.loggedIn) {
            return { ok: true, ...current };
        }
        if (!mainWindow || mainWindow.isDestroyed()) {
            throw new Error(localized('Окно приложения недоступно', 'Application window is unavailable'));
        }
        return new Promise((resolve) => {
            let finished = false;
            const authSession = yandexSession();
            const authWindow = new BrowserWindow({
                parent: mainWindow,
                modal: true,
                width: 520,
                height: 760,
                minWidth: 420,
                minHeight: 560,
                title: localized('Вход в Яндекс Музыку', 'Sign in to Yandex Music'),
                autoHideMenuBar: true,
                backgroundColor: '#101014',
                webPreferences: {
                    session: authSession,
                    contextIsolation: true,
                    nodeIntegration: false,
                    sandbox: true
                }
            });
            authWindow.setMenuBarVisibility(false);
            authWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
            const finish = async () => {
                if (finished) {
                    return;
                }
                finished = true;
                clearInterval(timer);
                const state = await getYandexAccountState();
                if (!authWindow.isDestroyed()) {
                    authWindow.close();
                }
                resolve({ ok: true, ...state });
            };
            const timer = setInterval(async () => {
                if (finished) {
                    return;
                }
                const state = await getYandexAccountState();
                if (state.loggedIn) {
                    finish();
                }
            }, 1200);
            authWindow.on('closed', async () => {
                if (finished) {
                    return;
                }
                finished = true;
                clearInterval(timer);
                resolve({ ok: true, ...(await getYandexAccountState()) });
            });
            authWindow.loadURL('https://music.yandex.ru/').catch(() => {});
        });
    });

    safeHandle('yandex:logout', async () => {
        await yandexSession().clearStorageData();
        return { ok: true, loggedIn: false, login: '' };
    });

    safeHandle('player:track-changed', (info) => {
        const track = info && Number.isInteger(info.id) ? database.getTrack(info.id) : null;
        if (track) {
            database.touchPlayed(track.id);
            currentTrackInfo = track;
            const coverPath = track.cover ? path.join(coversDir, track.cover) : null;
            if (settings.getSettings().notifications && Notification.isSupported()) {
                try {
                    const notification = new Notification({
                        title: track.title || APP_NAME,
                        body: [track.artist, track.album].filter(Boolean).join(' — '),
                        icon: coverPath && fs.existsSync(coverPath) ? coverPath : undefined,
                        silent: true
                    });
                    notification.on('click', showWindow);
                    notification.show();
                } catch (error) {
                    // Уведомления могут быть запрещены ОС.
                }
            }
            if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.setTitle(track.title
                    ? `${track.title} — ${APP_NAME}`
                    : APP_NAME);
            }
            updateTrayMenu();
        }
        return { ok: true };
    });

    safeHandle('window:minimize', () => {
        if (mainWindow) {
            mainWindow.minimize();
        }
        return { ok: true };
    });

    safeHandle('window:toggle-maximize', () => {
        if (!mainWindow) {
            return { ok: true, maximized: false };
        }
        if (mainWindow.isMaximized()) {
            mainWindow.unmaximize();
        } else {
            mainWindow.maximize();
        }
        return { ok: true, maximized: mainWindow.isMaximized() };
    });

    safeHandle('window:close', () => {
        if (mainWindow) {
            mainWindow.close();
        }
        return { ok: true };
    });

    safeHandle('app:open-data-dir', async () => {
        await shell.openPath(dataDir);
        return { ok: true };
    });

    safeHandle('app:quit', () => {
        forceQuit = true;
        app.quit();
        return { ok: true };
    });
}

async function start() {
    dataDir = resolveDataDir();
    coversDir = path.join(dataDir, 'covers');
    cacheDir = path.join(dataDir, 'cache');
    fs.mkdirSync(coversDir, { recursive: true });
    fs.mkdirSync(cacheDir, { recursive: true });

    database = await LibraryDatabase.open(path.join(dataDir, 'library.db'));
    settings = new Settings(path.join(dataDir, 'settings.json'));
    ytdlpPath = resolveYtDlp();

    mediaServer = new MediaServer({
        coversDir,
        resolveMedia: (trackId) => {
            const track = database.getTrack(trackId);
            if (!track || !track.path) {
                return null;
            }
            return fs.existsSync(track.path) ? track.path : null;
        }
    });
    const mediaInfo = await mediaServer.start();
    mediaServer.base = mediaInfo.base;
    mediaServer.token = mediaInfo.token;

    online = new OnlineService({
        database,
        settings,
        cacheDir,
        coversDir,
        ytdlpPath,
        parseTrack: metadata.parseTrack,
        getYandexCookies: () => getYandexCookies(),
        onProgress: (payload) => sendToRenderer('online:progress', payload)
    });
    transfer = new TransferService({
        database,
        settings,
        online,
        getLanguage: () => settings.getSettings().language,
        getYandexCookies: () => getYandexCookies()
    });
    if (ytdlpPath) {
        ytdlpVersion = await online.getYtDlpVersion();
    }

    Menu.setApplicationMenu(null);
    registerIpc();
    createWindow();
    applyTraySetting();
    registerMediaKeys();
    rebuildWatchers();
    online.cleanupOrphanCache();
    online.enforceCacheLimit();

    if (settings.getSettings().libraryFolders.length > 0) {
        setTimeout(() => {
            (async () => {
                for (const folder of settings.getSettings().libraryFolders) {
                    if (fs.existsSync(folder)) {
                        await metadata.scanFolder(folder, database, coversDir, (processed, total, name) => {
                            if (processed === total || processed % 5 === 0) {
                                sendToRenderer('library:progress', { processed, total, name });
                            }
                        });
                    }
                }
                sendToRenderer('library:changed');
            })().catch(() => {});
        }, 1000);
    }
}

function cleanup() {
    globalShortcut.unregisterAll();
    for (const watcher of watchers.values()) {
        try {
            watcher.close();
        } catch (error) {
            // ignore
        }
    }
    watchers.clear();
    for (const timer of rescanTimers.values()) {
        clearTimeout(timer);
    }
    rescanTimers.clear();
    if (tray) {
        try {
            tray.destroy();
        } catch (error) {
            // ignore
        }
        tray = null;
    }
    if (mediaServer) {
        mediaServer.stop();
        mediaServer = null;
    }
    if (database) {
        database.close();
        database = null;
    }
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
    app.quit();
} else {
    app.on('second-instance', () => {
        showWindow();
    });

    app.whenReady().then(start).catch((error) => {
        dialog.showErrorBox(
            APP_NAME,
            'Не удалось запустить приложение: ' + errorMessage(error));
        app.quit();
    });

    app.on('window-all-closed', () => {
        const current = settings ? settings.getSettings() : null;
        if (forceQuit || !current || !current.closeToTray || !current.trayEnabled) {
            app.quit();
        }
    });

    app.on('before-quit', () => {
        forceQuit = true;
        cleanup();
    });
}
