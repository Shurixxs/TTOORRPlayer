'use strict';

// Локальный HTTP-сервер для отдачи аудио и обложек в renderer.
// Слушает только 127.0.0.1, использует случайный порт и токен в пути,
// поддерживает Range-запросы (перемотка) и CORS для Web Audio API.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const MIME = {
    '.mp3': 'audio/mpeg',
    '.flac': 'audio/flac',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.opus': 'audio/ogg',
    '.m4a': 'audio/mp4',
    '.aac': 'audio/aac',
    '.webm': 'audio/webm',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif'
};

class MediaServer {
    constructor(options) {
        this.resolveMedia = options.resolveMedia; // (trackId) => filePath|null
        this.coversDir = options.coversDir;
        this.token = crypto.randomBytes(16).toString('hex');
        this.server = null;
        this.port = 0;
    }

    start() {
        return new Promise((resolve, reject) => {
            this.server = http.createServer((request, response) => {
                try {
                    this.handle(request, response);
                } catch (error) {
                    this.sendStatus(response, 500);
                }
            });
            this.server.on('error', reject);
            this.server.listen(0, '127.0.0.1', () => {
                this.port = this.server.address().port;
                resolve({ base: `http://127.0.0.1:${this.port}`, token: this.token });
            });
        });
    }

    stop() {
        if (this.server) {
            try {
                this.server.close();
            } catch (error) {
                // Сервер уже остановлен.
            }
            this.server = null;
        }
    }

    handle(request, response) {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
            this.sendStatus(response, 405);
            return;
        }
        const url = new URL(request.url, 'http://127.0.0.1');
        const parts = url.pathname.split('/').filter(Boolean);
        if (parts.length !== 3 || parts[1] !== this.token) {
            this.sendStatus(response, 404);
            return;
        }
        if (parts[0] === 'm') {
            const trackId = Number.parseInt(parts[2], 10);
            if (!Number.isInteger(trackId)) {
                this.sendStatus(response, 404);
                return;
            }
            const filePath = this.resolveMedia(trackId);
            if (!filePath || !fs.existsSync(filePath)) {
                this.sendStatus(response, 404);
                return;
            }
            this.serveFile(request, response, filePath, true);
            return;
        }
        if (parts[0] === 'c') {
            const name = path.basename(decodeURIComponent(parts[2]));
            const filePath = path.join(this.coversDir, name);
            if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
                this.sendStatus(response, 404);
                return;
            }
            this.serveFile(request, response, filePath, false);
            return;
        }
        this.sendStatus(response, 404);
    }

    sendStatus(response, status) {
        if (!response.headersSent) {
            response.writeHead(status, {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'text/plain; charset=utf-8'
            });
        }
        response.end();
    }

    serveFile(request, response, filePath, supportRange) {
        const stat = fs.statSync(filePath);
        const total = stat.size;
        const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
        const headers = {
            'Content-Type': type,
            'Accept-Ranges': supportRange ? 'bytes' : 'none',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'no-cache'
        };

        let start = 0;
        let end = total - 1;
        let status = 200;
        const rangeHeader = supportRange ? request.headers.range : null;
        if (rangeHeader) {
            const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
            if (!match) {
                response.writeHead(416, { 'Content-Range': `bytes */${total}` });
                response.end();
                return;
            }
            if (match[1] === '' && match[2] === '') {
                response.writeHead(416, { 'Content-Range': `bytes */${total}` });
                response.end();
                return;
            }
            if (match[1] === '') {
                const suffix = Number.parseInt(match[2], 10);
                start = Math.max(0, total - suffix);
            } else {
                start = Number.parseInt(match[1], 10);
                if (match[2] !== '') {
                    end = Math.min(total - 1, Number.parseInt(match[2], 10));
                }
            }
            if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
                response.writeHead(416, { 'Content-Range': `bytes */${total}` });
                response.end();
                return;
            }
            status = 206;
            headers['Content-Range'] = `bytes ${start}-${end}/${total}`;
        }
        headers['Content-Length'] = total === 0 ? 0 : end - start + 1;
        response.writeHead(status, headers);
        if (request.method === 'HEAD' || total === 0) {
            response.end();
            return;
        }
        const stream = fs.createReadStream(filePath, { start, end });
        stream.on('error', () => {
            try {
                response.destroy();
            } catch (error) {
                // ignore
            }
        });
        stream.pipe(response);
    }
}

module.exports = { MediaServer };
