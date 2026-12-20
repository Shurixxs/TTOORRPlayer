'use strict';

const { contextBridge, ipcRenderer, webUtils } = require('electron');

function invoke(channel, ...args) {
    return ipcRenderer.invoke(channel, ...args);
}

contextBridge.exposeInMainWorld('playerApi', {
    getState: () => invoke('app:state'),
    updateSettings: (patch) => invoke('settings:update', patch),
    savePlayback: (playback) => invoke('playback:save', playback),

    getTracks: () => invoke('library:tracks'),
    getSmartTracks: (type, params) => invoke('library:smart-tracks', type, params),
    getListeningStats: (range) => invoke('stats:listening', range),
    getTopArtists: (range) => invoke('stats:top-artists', range),
    getTopGenres: (range) => invoke('stats:top-genres', range),
    getListeningByDay: (range) => invoke('stats:by-day', range),
    addFiles: () => invoke('library:add-files'),
    addFolder: () => invoke('library:add-folder'),
    addPaths: (paths) => invoke('library:add-paths', paths),
    getPathForFile: (file) => webUtils.getPathForFile(file),
    rescanLibrary: () => invoke('library:rescan'),
    removeFolder: (folder) => invoke('library:remove-folder', folder),
    removeTrack: (id) => invoke('library:remove-track', id),
    showItemInFolder: (filePath) => invoke('library:show-in-folder', filePath),
    updateMetadata: (id, patch, writeToFile) => invoke('library:update-metadata', { id, patch, writeToFile }),
    chooseCover: () => invoke('library:choose-cover'),
    findDuplicates: () => invoke('library:find-duplicates'),
    findLyrics: () => invoke('library:find-lyrics'),
    findLyricsOne: (trackId) => invoke('library:find-lyrics-one', trackId),
    cancelFindLyrics: () => invoke('library:find-lyrics-cancel'),
    updateMiniState: (state) => invoke('mini:update-state', state),
    toggleMiniPlayer: () => invoke('mini:toggle'),
    getMiniState: () => invoke('mini:state'),
    miniCommand: (command) => invoke('mini:command', command),
    miniExpand: () => invoke('mini:expand'),
    miniClose: () => invoke('mini:close'),
    toggleFavorite: (id) => invoke('library:toggle-favorite', id),
    setPinned: (id, pinned) => invoke('library:set-pinned', id, pinned),

    listPlaylists: () => invoke('playlists:list'),
    createPlaylist: (name) => invoke('playlists:create', name),
    renamePlaylist: (id, name) => invoke('playlists:rename', id, name),
    deletePlaylist: (id) => invoke('playlists:delete', id),
    getPlaylistTracks: (id) => invoke('playlists:tracks', id),
    addTrackToPlaylist: (playlistId, trackId) => invoke('playlists:add-track', playlistId, trackId),
    removeTrackFromPlaylist: (playlistId, trackId) => invoke('playlists:remove-track', playlistId, trackId),
    importPlaylist: () => invoke('playlists:import'),
    exportPlaylist: (id) => invoke('playlists:export', id),

    addOnline: (url, pin) => invoke('online:add', url, pin),
    ensureCached: (id) => invoke('online:ensure-cached', id),
    removeCache: (id) => invoke('online:remove-cache', id),
    getCacheInfo: () => invoke('online:cache-info'),
    clearCache: () => invoke('online:clear-cache'),

    importSpotifyText: (text, fileName) => invoke('transfer:import-spotify-text', text, fileName),
    importYandex: (urls) => invoke('transfer:import-yandex', urls),

    yandexStatus: () => invoke('yandex:status'),
    yandexLogin: () => invoke('yandex:login'),
    yandexLogout: () => invoke('yandex:logout'),

    trackChanged: (info) => invoke('player:track-changed', info),
    completePlayEvent: (eventId, position) => invoke('player:complete-event', eventId, position),
    skipPlayEvent: (eventId, position) => invoke('player:skip-event', eventId, position),
    minimizeWindow: () => invoke('window:minimize'),
    toggleMaximizeWindow: () => invoke('window:toggle-maximize'),
    closeWindow: () => invoke('window:close'),
    openDataDir: () => invoke('app:open-data-dir'),
    quit: () => invoke('app:quit'),

    onMaximizedChanged: (callback) => ipcRenderer.on('window:maximized', (event, maximized) => callback(maximized)),
    onCommand: (callback) => ipcRenderer.on('player:command', (event, command) => callback(command)),
    onMiniState: (callback) => ipcRenderer.on('mini:state-changed', (event, state) => callback(state)),
    onLibraryChanged: (callback) => ipcRenderer.on('library:changed', () => callback()),
    onLibraryProgress: (callback) => ipcRenderer.on('library:progress', (event, info) => callback(info)),
    onOnlineProgress: (callback) => ipcRenderer.on('online:progress', (event, info) => callback(info)),
    onLyricsProgress: (callback) => ipcRenderer.on('lyrics:progress', (event, info) => callback(info)),
    onTransferProgress: (callback) => ipcRenderer.on('transfer:progress', (event, info) => callback(info))
});
