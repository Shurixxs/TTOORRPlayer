<div align="center">

# 🎵 TTOORRPlayer

**Локальный музыкальный плеер для Windows** — библиотека, онлайн-треки, умные плейлисты, статистика, редактор тегов и мини-плеер.

[![Version](https://img.shields.io/badge/version-1.0.1-5b8cff?style=flat-square)](CHANGELOG.md)
[![License](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0078D6?style=flat-square)]()
[![Electron](https://img.shields.io/badge/Electron-45-47848F?style=flat-square&logo=electron&logoColor=white)]()

<img src="docs/screenshots/player.png" alt="TTOORRPlayer — тёмная тема" width="100%">

</div>

TTOORRPlayer — настольный плеер для Windows, который держит всю музыку в одном окне: локальные файлы, онлайн-треки через `yt-dlp`, плейлисты и перенос библиотек из Spotify и Яндекс Музыки. Внутри — 10-полосный эквалайзер, кроссфейд, умные плейлисты по истории прослушиваний, статистика, встроенный редактор метаданных и поиск дубликатов. Интерфейс полностью локализован (RU/EN), поддерживает пять тем, прозрачность окна с размытием и отдельное окно мини-плеера.

## Скриншоты

<!--
  Замените/добавьте файлы в docs/screenshots/ и раскомментируйте нужные строки:
  - docs/screenshots/player.png       — тёмная тема (главный экран)
  - docs/screenshots/theme-glass.png  — тема «Стекло»
  - docs/screenshots/stats.png        — экран статистики (TODO: добавить скриншот)
  - docs/screenshots/mini-player.png  — мини-плеер (TODO: добавить скриншот)
-->

| | |
|:---:|:---:|
| <img src="docs/screenshots/player.png" width="100%"> Тёмная тема | <img src="docs/screenshots/theme-glass.png" width="100%"> Тема «Стекло» |
| <img src="docs/screenshots/theme-light.png" width="100%"> Светлая тема | <img src="docs/screenshots/pinned-sidebar.png" width="100%"> Закреплённая боковая панель |

<!--
| <img src="docs/screenshots/stats.png" width="100%"> Статистика прослушиваний | <img src="docs/screenshots/mini-player.png" width="100%"> Мини-плеер |
-->

## Возможности

### Библиотека и плеер
- Форматы: `mp3`, `flac`, `m4a/aac`, `ogg/opus`, `wav`; сканирование файлов и папок с прогрессом, чтение тегов, обложек и `.lrc`.
- Поиск, сортировка, фильтры, drag-and-drop файлов; плейлисты, очередь, «Избранное», «Недавно добавленные» / «Недавно прослушанные».
- Импорт и экспорт `.m3u` / `.m3u8` / `.pls`.
- 10-полосный эквалайзер с пресетами, нормализация громкости (ReplayGain), визуализация спектра.
- Настоящий кроссфейд на два аудиопотока (0–300 мс) с отдельным регулятором, плавные fade in/out, таймер сна с затуханием.
- Медиа-клавиши, системный трей, уведомления о смене трека, prefetch следующего онлайн-трека.

### Онлайн
- Загрузка через встроенный `yt-dlp` — по ссылке из плейлиста или по названию трека.
- Кэширование с настраиваемым лимитом, оффлайн-режим, сохранение онлайн-трека в локальную библиотеку.
- Мастер **«Из сервисов»**: Spotify (`YourLibrary.json`, JSON/CSV/TXT) и Яндекс Музыка (публичные плейлисты по ссылкам, вход в Яндекс ID, 320 kbps с Яндекс Плюсом).

### Умные плейлисты и статистика
- Таблица истории прослушиваний: «дослушан» (≥ 80 % или `ended`) и «пропущен» с позицией.
- 7 типов умных плейлистов: топ за месяц, забытые треки, лайки за месяц, по жанру, по году, длинные, короткие.
- Экран статистики: время и число прослушиваний, уникальные треки, дослушано/пропущено, топ-10 артистов и жанров, распределение по дням, «Забытое».

### Метаданные
- Встроенный редактор: название, исполнитель, альбом, жанр, год, номер трека, текст, обложка.
- Запись тегов прямо в файл (`node-taglib-sharp`) через атомарную замену temp-файла; обложки сохраняются в `covers/`.
- Для онлайн-треков правки сохраняются только в базе; наблюдатель за файлами не реагирует на собственную запись.

### Дубликаты
- Поиск по нормализованному ключу `исполнитель — название` (убираются скобки, `feat.`, пунктуация) с кластеризацией по длительности ±2 с.
- Локальные и онлайн-треки в одном списке; «Играть», «Оставить», «Удалить» (файл на диске не удаляется).

### Мини-плеер
- Отдельное компактное окно 400×112: обложка, трек, play/pause, prev/next, seek, громкость.
- Синхронизация с основным окном, тема и язык, показ при сворачивании, поведение при закрытии, `skipTaskbar`.

### Интерфейс и темы
- 5 тем: Тёмная, Светлая, Графит, Монохром, Стекло; ч/б обложки в «Монохроме».
- Собственный заголовок окна, прозрачность 0–100 % с режимами **Blur** и **Прозрачность**, скруглённые углы (DWM, Windows 11).
- Автоскрываемая боковая панель с закреплением, компактный player-bar, контекстное меню трека.

### Локализация
- Полная локализация RU/EN: интерфейс, диалоги, тосты, мини-плеер, статистика и настройки.

## Установка

### Готовый установщик
Скачайте `TTOORRPlayer-1.0.1-setup.exe` из раздела **[Releases](https://github.com/Shurixxs/TTOORRPlayer/releases/latest)**.

- Требования: Windows 10/11 x64; для онлайн-треков и импорта из сервисов нужен интернет.
- Установщик не подписан сертификатом, поэтому SmartScreen может показать предупреждение — «Подробнее» → «Выполнить в любом случае».

### Из исходников
Нужен Node.js 22+.

```bash
npm install
npm start
```

Проверка синтаксиса и сборка:

```bash
npm run check        # node --check по всем JS-файлам
npm run pack         # распакованная сборка в dist/win-unpacked
npm run dist         # установщик dist/TTOORRPlayer-1.0.1-setup.exe
```

Для сборки нужны `vendor/yt-dlp.exe` и `vendor/win-blur-helper.exe` (размытие фона и скругление углов окна).
`win-blur-helper.exe` уже лежит в репозитории, исходник — `build/win-blur-helper.cs`, пересборка:

```powershell
npm run build:helper
```

`yt-dlp.exe` в репозиторий не коммитится (крупный сторонний бинарник). Скачайте его перед сборкой:

```powershell
Invoke-WebRequest -Uri https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe -OutFile vendor/yt-dlp.exe
```

## Стек

| Слой | Технологии |
|---|---|
| Оболочка | Electron 45, `electron-builder` (NSIS x64) |
| UI | HTML/CSS/vanilla JS, 5 тем, RU/EN |
| Аудио | Web Audio API (два потока, кроссфейд, EQ, анализатор, нормализация) |
| База | `sql.js` (SQLite в памяти + файл `library.db`) |
| Метаданные | `music-metadata` (чтение), `node-taglib-sharp` (запись тегов) |
| Онлайн | `yt-dlp`, публичный API Яндекс Музыки |
| Локальный сервер | встроенный HTTP-сервер для аудио с Range/CORS и токеном |

## Структура проекта

```text
src/
  main/       main.js, database.js, metadata.js, online.js, transfer.js,
              media-server.js, settings.js
  renderer/   index.html, styles.css, app.js, audio.js, i18n.js,
              mini.html, mini.js, mini.css, assets/
  preload.js  безопасный мост IPC (contextIsolation)
build/        icon.png, win-blur-helper.cs, build-helper.ps1
vendor/       yt-dlp.exe (не в git), win-blur-helper.exe
docs/         screenshots/
```

## Данные приложения

Каталог `~/.ttoorrplayer` (в него не пишет репозиторий, он не коммитится):

| Файл / папка | Назначение |
|---|---|
| `library.db` | Треки, плейлисты, избранное, история прослушиваний |
| `settings.json` | Настройки и состояние воспроизведения |
| `covers/` | Обложки альбомов |
| `cache/` | Кэш онлайн-треков и cookies `yt-dlp` |

## Ссылки

- [Releases](https://github.com/Shurixxs/TTOORRPlayer/releases/latest)
- [CHANGELOG](CHANGELOG.md)
- [Release Notes 1.0.1](RELEASE_NOTES.md)

## Лицензия

MIT — см. [LICENSE](LICENSE).

В состав установщика входит `yt-dlp` (Unlicense) — см. https://github.com/yt-dlp/yt-dlp.
Используйте загрузку онлайн-треков только для контента, на который у вас есть права.
