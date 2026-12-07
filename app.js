(() => {
  const VERSION = 1;
  const STORAGE_KEY = 'fifine-d6-studio.profile.v1';
  const PAGE_KEY = 'fifine-d6-studio.page';
  const captions = ['DESKTOP', 'BROWSER', 'MUSIC', 'MIC MUTE', 'CAMERA', 'DISCORD', 'OBS', 'SCENE 1', 'SCENE 2', 'RECORD', 'FOLDER', 'SEARCH', 'LIGHTS', 'TIMER', 'TOOLS'];
  const icons = ['⌘', '◉', '♫', '◌', '▣', '◍', '●', '▤', '▥', '◉', '⌑', '⌕', '✳', '◷', '⋯'];
  const colors = ['#7068ed', '#4b91d1', '#e58a4d', '#de637b', '#56a6a0', '#6f83d7', '#806ff2', '#4d79a5', '#a16cc9', '#d65763', '#6d9d6f', '#4f95a2', '#aa8559', '#697ba5', '#766d91'];
  let activeIconCategory = 'Все';
  let cachedStoreApps = null;
  let storeAppTarget = null;
  const iconCategories = ['Все', 'Встроенные', 'Приложения', 'Медиа', 'Стрим', 'Система', 'Утилиты'];
  const iconLibrary = [
    ['grid', 'Приложения', 'Приложения', '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'],
    ['browser', 'Браузер', 'Приложения', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>'],
    ['window', 'Окно', 'Приложения', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>'],
    ['mail', 'Почта', 'Приложения', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>'],
    ['calendar', 'Календарь', 'Приложения', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>'],
    ['folder', 'Папка', 'Приложения', '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'],
    ['file', 'Файл', 'Приложения', '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'],
    ['terminal', 'Терминал', 'Приложения', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>'],
    ['search', 'Поиск', 'Приложения', '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'],
    ['settings', 'Настройки', 'Приложения', '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 0 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3H3.7a1.8 1.8 0 0 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 0 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 0 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 0 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 0 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z"/>'],
    ['play', 'Плей', 'Медиа', '<path d="m8 5 12 7-12 7z"/>'],
    ['pause', 'Пауза', 'Медиа', '<path d="M8 5v14M16 5v14"/>'],
    ['skip-forward', 'Следующий трек', 'Медиа', '<path d="m5 5 10 7-10 7zM19 5v14"/>'],
    ['skip-back', 'Предыдущий трек', 'Медиа', '<path d="m19 5-10 7 10 7zM5 5v14"/>'],
    ['music', 'Музыка', 'Медиа', '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'],
    ['headphones', 'Наушники', 'Медиа', '<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><path d="M5 14h2v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2ZM19 14h-2v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2Z"/>'],
    ['mic', 'Микрофон', 'Медиа', '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/>'],
    ['volume', 'Громкость', 'Медиа', '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'],
    ['mute', 'Без звука', 'Медиа', '<path d="M11 5 6 9H3v6h3l5 4zM17 9l5 6M22 9l-5 6"/>'],
    ['radio', 'Радио', 'Медиа', '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="m5 7 14-4M7 12h.01M11 12h.01M15 12h.01M7 16h10"/>'],
    ['camera', 'Камера', 'Медиа', '<path d="M14 5 16 8h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h4l2-3z"/><circle cx="12" cy="14" r="3"/>'],
    ['video', 'Видео', 'Медиа', '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>'],
    ['monitor', 'Монитор', 'Стрим', '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'],
    ['message', 'Сообщения', 'Стрим', '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>'],
    ['gamepad', 'Геймпад', 'Стрим', '<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><path d="M6 7h12a4 4 0 0 1 3.9 3.2l1 5A3 3 0 0 1 18 18l-2-2H8l-2 2a3 3 0 0 1-4.9-2.8l1-5A4 4 0 0 1 6 7Z"/>'],
    ['broadcast', 'Эфир', 'Стрим', '<path d="M12 20v-8M8.5 16.5a5 5 0 0 1 0-9M15.5 7.5a5 5 0 0 1 0 9M5 20a10 10 0 0 1 0-16M19 4a10 10 0 0 1 0 16"/><circle cx="12" cy="9" r="1"/>'],
    ['heart', 'Избранное', 'Стрим', '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>'],
    ['star', 'Звезда', 'Стрим', '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>'],
    ['bell', 'Уведомления', 'Система', '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>'],
    ['clock', 'Таймер', 'Система', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
    ['power', 'Питание', 'Система', '<path d="M12 2v10M6.2 5.8a8 8 0 1 0 11.6 0"/>'],
    ['lock', 'Заблокировать', 'Система', '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/>'],
    ['wifi', 'Wi-Fi', 'Система', '<path d="M5 12.5a11 11 0 0 1 14 0M8 16a6.5 6.5 0 0 1 8 0M11 19.5a2 2 0 0 1 2 0"/>'],
    ['bluetooth', 'Bluetooth', 'Система', '<path d="m7 7 10 10-5 5V2l5 5L7 17"/>'],
    ['battery', 'Батарея', 'Система', '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4M14 10v4"/>'],
    ['sun', 'Яркость', 'Система', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/>'],
    ['moon', 'Ночной режим', 'Система', '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>'],
    ['keyboard', 'Клавиатура', 'Система', '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 15h8"/>'],
    ['mouse', 'Мышь', 'Система', '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>'],
    ['globe', 'Интернет', 'Система', '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>'],
    ['home', 'Дом', 'Система', '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/>'],
    ['check', 'Готово', 'Утилиты', '<path d="m5 12 4 4L19 6"/>'],
    ['close', 'Закрыть', 'Утилиты', '<path d="m18 6-12 12M6 6l12 12"/>'],
    ['plus', 'Добавить', 'Утилиты', '<path d="M12 5v14M5 12h14"/>'],
    ['minus', 'Убрать', 'Утилиты', '<path d="M5 12h14"/>'],
    ['refresh', 'Обновить', 'Утилиты', '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"/>'],
    ['upload', 'Загрузить', 'Утилиты', '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'],
    ['download', 'Скачать', 'Утилиты', '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'],
    ['link', 'Ссылка', 'Утилиты', '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'],
    ['share', 'Поделиться', 'Утилиты', '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>'],
    ['cloud', 'Облако', 'Утилиты', '<path d="M20 16.2A4.5 4.5 0 0 0 18 7.5a6 6 0 0 0-11.5 1A4 4 0 0 0 7 16.5h12"/>'],
    ['shield', 'Защита', 'Утилиты', '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>'],
    ['zap', 'Быстрое действие', 'Утилиты', '<path d="m13 2-3 8h7l-6 12 1-9H5l8-11z"/>'],
    ['printer', 'Печать', 'Утилиты', '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/>'],
    ['trash', 'Корзина', 'Утилиты', '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/>'],
    ['edit', 'Изменить', 'Утилиты', '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>'],
    ['eye', 'Показать', 'Утилиты', '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'],
    ['eye-off', 'Скрыть', 'Утилиты', '<path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.5 10.5 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3 4M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1 0 2-.2 2.8-.5"/>'],
    ['flag', 'Метка', 'Утилиты', '<path d="M4 22V4M4 4c5-4 11 4 16 0v12c-5 4-11-4-16 0"/>'],
    ['coffee', 'Перерыв', 'Утилиты', '<path d="M10 2v2M14 2v2M4 7h15v8a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5zM19 9h1a3 3 0 0 1 0 6h-1M3 22h18"/>'],
    ['map', 'Карта', 'Утилиты', '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>'],
    ['code', 'Код', 'Утилиты', '<path d="m8 17-5-5 5-5M16 7l5 5-5 5M14 4l-4 16"/>'],
    ['sliders', 'Микшер', 'Утилиты', '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>'],
    ['layers', 'Слои', 'Утилиты', '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>'],
    ['sparkles', 'Эффекты', 'Утилиты', '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 14l1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2zM5 2l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>'],
    ['sunrise', 'Утро', 'Утилиты', '<path d="M12 2v2M4.9 4.9l1.4 1.4M2 12h2M20 12h2M17.7 6.3l1.4-1.4M5 18h14M7 14a5 5 0 0 1 10 0M3 22h18"/>'],
    ['moon-star', 'Ночь', 'Утилиты', '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/><path d="m17 3 1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>'],
    ['target', 'Фокус', 'Утилиты', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'],
    ['compass', 'Навигация', 'Утилиты', '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>'],
    ['palette', 'Цвет', 'Утилиты', '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 22a10 10 0 1 1 10-10c0 2-1 3-3 3h-2a2 2 0 0 0-2 2c0 2-1 5-3 5Z"/>'],
    ['sparkle', 'Блеск', 'Утилиты', '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2zM19 16l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>'],
    ['coffee-cup', 'Кофе', 'Утилиты', '<path d="M5 8h13v7a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5zM18 10h1a3 3 0 0 1 0 6h-1M8 3v2M12 2v3M16 3v2"/>'],
    ['music-note', 'Нота', 'Медиа', '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>']
  ];
  const defaultsByAction = {
    hotkey: { mac: 'Command+Shift+M', windows: 'Ctrl+Shift+M' },
    command: { mac: 'echo "Replace with a shell command"', windows: 'echo Replace with a PowerShell or cmd command' },
    url: { url: 'https://example.com' },
    app: { mac: '', windows: '' },
    media: { command: 'playPause' },
    page: { pageId: '' },
    telegram: { chatId: '', accessHash: '', text: '' },
    macro: { steps: [{ type: 'hotkey', mac: 'Command+Shift+M', windows: 'Ctrl+Shift+M', delayMs: 150 }] },
    obs: { websocket: { host: '127.0.0.1', port: 4455, passwordEnv: 'OBS_WEBSOCKET_PASSWORD' }, request: 'SetCurrentProgramScene', args: { sceneName: '' } },
    discord: { mac: 'Command+Shift+M', windows: 'Ctrl+Shift+M' },
    http: { method: 'POST', url: 'http://127.0.0.1:8080/action', headers: {}, body: {} },
    plugin: { pluginId: 'my.plugin.action', version: 1, payload: {} }
  };
  const helpByAction = {
    hotkey: 'D6 нажмёт это сочетание за тебя. Укажи его отдельно для Mac и Windows — профиль будет работать на обоих.',
    command: 'Команда выполнится в терминале (Mac) или PowerShell/cmd (Windows) на компьютере, к которому подключён D6.',
    url: 'Ссылка откроется в браузере по умолчанию.',
    app: 'Выбери программу на компьютере. Если она уже открыта, нажатие клавиши выведет её окно вперёд.',
    media: 'Медиаклавиши отправляются активному источнику воспроизведения. При первом нажатии macOS запросит разрешение на их отправку. После разрешения управляй видео в браузере, музыкой и другими приложениями.',
    page: 'Клавиша откроет другую страницу раскладки D6.',
    telegram: 'Отправит сообщение от твоего личного аккаунта Telegram в выбранный чат.',
    macro: 'Макрос выполняет несколько действий подряд. Шаги и паузы (delayMs) задаются в JSON ниже.',
    obs: 'Выбери, что сделать в OBS. Если OBS не подключён, подключи его один раз в разделе «Плагины».',
    discord: 'D6 нажмёт сочетание, которое ты назначил в Discord → Настройки пользователя → Горячие клавиши.',
    http: 'Отправит запрос к локальному или сетевому сервису. Метод, адрес, заголовки и тело задаются в JSON ниже.',
    plugin: 'Для своего плагина: укажи pluginId и параметры payload в JSON ниже.'
  };
  const jsonOnlyTypes = new Set(['macro', 'http', 'plugin']);
  const obsRequestHelp = {
    ToggleStream: 'Клавиша запустит эфир, а повторное нажатие — остановит.',
    ToggleRecord: 'Клавиша начнёт запись, а повторное нажатие — остановит.',
    ToggleRecordPause: 'Клавиша поставит запись на паузу или продолжит её.',
    ToggleReplayBuffer: 'Клавиша включит или выключит буфер повтора OBS.',
    SaveReplayBuffer: 'Клавиша сохранит последние секунды из буфера повтора (буфер должен быть включён).',
    ToggleVirtualCam: 'Клавиша включит или выключит виртуальную камеру OBS.'
  };

  const $ = (id) => document.getElementById(id);
  let selected = 1;
  let toastTimer;
  let dirty = false;
  let profile = loadProfile();
  let d6Device = null;
  let deviceConnecting = false;
  let autoConnectScanning = false;
  let hidListenersReady = false;
  let deviceHeartbeatTimer = null;
  let rgbAnimationTimer = null;
  let gifAnimationTimer = null;
  let gifAnimationRunning = false;
  let gifAnimationGeneration = 0;
  let rgbFramePending = false;
  let deviceImageTransferRunning = false;
  let deviceImageTransferQueue = Promise.resolve();
  const deviceImageCache = new Map();
  const gifDecoderCache = new Map();
  let panoramaDimensionsSource = '';
  let panoramaDimensions = null;
  let deviceWriteQueue = Promise.resolve();
  let isApplyingProfile = false;
  let sessionToken = '';
  let updatePollTimer = null;
  let updateState = { status: 'idle', latest: '', progress: 0, message: '' };
  let localPlatform = /win/i.test(navigator.platform) ? 'windows' : /mac/i.test(navigator.platform) ? 'mac' : '';
  let localServiceReady = false;
  let obsSessionPassword = '';
  let obsScenes = [];
  let obsState = 'off';          // off | connecting | connected | error
  let obsError = '';
  let obsRetryTimer = null;
  let obsRetryAttempt = 0;
  let obsConnectSequence = 0;
  let telegramState = 'off';
  let telegramUserName = '';
  let deviceStatus = 'off';      // off | connected | error
  let appliedThisSession = false;
  let lastAppliedFingerprint = '';
  let autoSyncTimer = null;
  let autoSyncPending = false;
  // What each of the 15 screens currently shows, so only changed screens are re-sent.
  const KEY_TO_SCREEN = [11,12,13,14,15,6,7,8,9,10,1,2,3,4,5];
  let sentScreens = new Array(15).fill(null);
  let lastScreenBytes = new Array(15).fill(null);
  let lastSentBrightness = null;
  const keyJpegCache = new Map();
  function resetDeviceScreenState() {
    sentScreens = new Array(15).fill(null);
    lastScreenBytes = new Array(15).fill(null);
    lastSentBrightness = null;
    lastAppliedFingerprint = '';
  }
  function sameBytes(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  let activeTab = 'action';
  let installedIconPacks = [];

  function blankKey(i) {
    return { label: `Клавиша ${i}`, caption: '', icon: icons[i - 1], iconId: null, iconSize: 100, iconRadius: 22, color: colors[(i - 1) % colors.length], image: null, imageTransform: { rotation: 0, flipX: false, flipY: false }, accentEnabled: true,
      action: { type: 'hotkey', config: structuredClone(defaultsByAction.hotkey) } };
  }
  function freshProfile() {
    const keys = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [String(i + 1), blankKey(i + 1)]));
    return {
      format: 'fifine-d6-profile', version: VERSION,
      meta: { name: 'Мой профиль', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      device: { model: 'FIFINE AmpliGame D6', vendorId: '3142', productIds: ['0007', '0060'], brightness: 100 },
      obsConnection: { host: '127.0.0.1', port: 4455 },
      integrations: { obs: { enabled: false }, discord: { enabled: false }, telegram: { enabled: false, user: null, chats: [] } },
      wallpaper: { enabled: false, image: null, imageName: '' },
      keys,
      pages: [{ id: 'page-1', name: 'Страница 1', keys: structuredClone(keys) }], activePageId: 'page-1',
      rgb: { enabled: true, mode: 'rainbow', color: '#7c6cff', brightness: 100 },
      platform: { macOS: {}, windows: {} }
    };
  }
  function normalizeProfile(raw) {
    const base = freshProfile();
    if (!raw || typeof raw !== 'object') return base;
    const merged = { ...base, ...raw, meta: { ...base.meta, ...(raw.meta || {}) }, device: { ...base.device, ...(raw.device || {}) }, rgb: { ...base.rgb, ...(raw.rgb || {}) }, wallpaper: { ...base.wallpaper, ...(raw.wallpaper || {}) }, obsConnection: { ...base.obsConnection, ...(raw.obsConnection || {}) }, integrations: { ...base.integrations, ...(raw.integrations || {}), obs: { ...base.integrations.obs, ...(raw.integrations?.obs || {}) }, discord: { ...base.integrations.discord, ...(raw.integrations?.discord || {}) }, telegram: { ...base.integrations.telegram, ...(raw.integrations?.telegram || {}) } }, platform: { ...base.platform, ...(raw.platform || {}) }, keys: { ...base.keys } };
    merged.integrations.telegram.enabled = merged.integrations.telegram.enabled === true;
    merged.integrations.telegram.chats = Array.isArray(merged.integrations.telegram.chats) ? merged.integrations.telegram.chats.filter(chat => chat && /^\d+$/.test(String(chat.id))).map(chat => ({ id: String(chat.id), accessHash: String(chat.accessHash || ''), name: String(chat.name || chat.username || `Контакт ${chat.id}`).slice(0, 100), username: String(chat.username || '').slice(0, 64) })).slice(0, 200) : [];
    merged.wallpaper.image = typeof merged.wallpaper.image === 'string' ? merged.wallpaper.image : null;
    merged.wallpaper.imageName = String(merged.wallpaper.imageName || '');
    merged.wallpaper.enabled = merged.wallpaper.enabled === true && !!merged.wallpaper.image;
    for (let i = 1; i <= 15; i++) {
      const def = blankKey(i), src = raw.keys?.[i] || raw.keys?.[String(i)] || {};
      merged.keys[i] = { ...def, ...src, accentEnabled: src.accentEnabled ?? !src.monochrome, action: { ...def.action, ...(src.action || {}) } };
      const transform = src.imageTransform || {};
      merged.keys[i].imageTransform = { rotation: ((Math.round((Number(transform.rotation) || 0) / 90) * 90) % 360 + 360) % 360, flipX: transform.flipX === true, flipY: transform.flipY === true };
      if (!iconLibrary.some(icon => icon[0] === merged.keys[i].iconId)) merged.keys[i].iconId = null;
      delete merged.keys[i].monochrome;
      if (!merged.keys[i].action.config) merged.keys[i].action.config = structuredClone(defaultsByAction[merged.keys[i].action.type] || {});
    }
    merged.pages = Array.isArray(raw.pages) ? raw.pages.filter(page => page && typeof page === 'object').slice(0, 20).map((page, index) => ({ id: String(page.id || `page-${index + 1}`), name: String(page.name || `Страница ${index + 1}`).slice(0, 32), keys: normalizeKeys(page.keys) })) : [];
    if (!merged.pages.length) merged.pages = [{ id: 'page-1', name: 'Страница 1', keys: structuredClone(merged.keys) }];
    merged.activePageId = merged.pages.some(page => page.id === raw.activePageId) ? raw.activePageId : merged.pages[0].id;
    merged.keys = merged.pages.find(page => page.id === merged.activePageId).keys;
    merged.format = 'fifine-d6-profile'; merged.version = VERSION;
    return merged;
  }
  function normalizeKeys(source) {
    const keys = {};
    for (let i = 1; i <= 15; i++) {
      const def = blankKey(i), src = source?.[i] || source?.[String(i)] || {};
      keys[i] = { ...def, ...src, action: { ...def.action, ...(src.action || {}) }, imageTransform: { ...def.imageTransform, ...(src.imageTransform || {}) } };
    }
    return keys;
  }
  function loadProfile() {
    try { return normalizeProfile(JSON.parse(localStorage.getItem(STORAGE_KEY))); }
    catch { return freshProfile(); }
  }
  // Long image sources (data: URLs) are replaced by short stable ids, so
  // fingerprints stay cheap even when a key carries a large embedded picture.
  const sourceIds = new Map();
  let nextSourceId = 1;
  function sourceId(value) {
    if (!value || typeof value !== 'string') return value || null;
    if (value.length < 160) return value;
    let id = sourceIds.get(value);
    if (!id) {
      if (sourceIds.size > 400) sourceIds.clear();
      id = `#src${nextSourceId++}`; sourceIds.set(value, id);
    }
    return id;
  }
  function keyVisualFingerprint(key = {}) {
    const t = key.imageTransform || {};
    return JSON.stringify([key.caption || '', key.icon || '', key.iconId || '', sourceId(key.iconImage), key.iconSize ?? 100, key.iconRadius ?? 22, key.color || '', sourceId(key.image), Number(t.rotation) || 0, !!t.flipX, !!t.flipY, sourceId(key.appIcon), key.accentEnabled !== false]);
  }
  function panoramaFingerprint(wallpaper = profile.wallpaper) {
    return wallpaper?.enabled && wallpaper.image ? `pano:${sourceId(wallpaper.image)}` : '';
  }
  function screenFingerprints(keys = profile.keys, wallpaper = profile.wallpaper) {
    const pano = panoramaFingerprint(wallpaper);
    return Array.from({ length: 15 }, (_, i) => pano ? `${pano}:${i}` : keyVisualFingerprint(keys[String(i + 1)]));
  }
  function deviceVisualFingerprint(keys = profile.keys, wallpaper = profile.wallpaper) {
    return screenFingerprints(keys, wallpaper).join('|');
  }
  function queueDeviceSync(delay = 300) {
    if (!d6Device) return;
    if (!isApplyingProfile && deviceVisualFingerprint() === lastAppliedFingerprint) { autoSyncPending = false; return; }
    autoSyncPending = true;
    clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(() => {
      autoSyncTimer = null;
      if (!d6Device) { autoSyncPending = false; return; }
      if (isApplyingProfile) return;
      if (deviceVisualFingerprint() === lastAppliedFingerprint) { autoSyncPending = false; return; }
      autoSyncPending = false;
      void applyProfileToDevice({ quiet: true });
    }, delay);
  }
  function saveProfileNow() {
    clearTimeout(queueSave.timer);
    persistCurrentDeckPage();
    profile.meta.name = $('profileName').value.trim() || 'Мой профиль';
    profile.meta.updatedAt = new Date().toISOString();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); dirty = false; $('saveStatus').textContent = 'Сохранено на этом компьютере'; return true; }
    catch { $('saveStatus').textContent = 'Не удалось сохранить — сохрани профиль в файл'; return false; }
  }
  function persistCurrentDeckPage() {
    if (!profile.pages?.length) return;
    // The active page shares its keys object with profile.keys, so edits land
    // in the page directly and no deep copy is needed on every save.
    const active = profile.pages.find(page => page.id === profile.activePageId);
    if (active && active.keys !== profile.keys) active.keys = profile.keys;
  }
  function renderDeckPages() {
    const bar = $('deckPages'); if (!bar) return;
    bar.replaceChildren();
    for (const page of profile.pages) {
      const button = document.createElement('button'); button.type = 'button'; button.className = `deck-page${page.id === profile.activePageId ? ' active' : ''}`; button.textContent = page.name;
      button.addEventListener('click', () => void activateDeckPage(page.id)); bar.append(button);
    }
    if (profile.pages.length < 20) {
      const add = document.createElement('button'); add.type = 'button'; add.className = 'deck-page-add'; add.textContent = '+ Страница';
      add.addEventListener('click', () => {
        persistCurrentDeckPage(); const page = { id: `page-${crypto.randomUUID()}`, name: `Страница ${profile.pages.length + 1}`, keys: Object.fromEntries(Array.from({ length: 15 }, (_, i) => [String(i + 1), blankKey(i + 1)])) };
        profile.pages.push(page); void activateDeckPage(page.id);
      }); bar.append(add);
    }
  }
  async function activateDeckPage(id) {
    if (dirty && !flushFields()) return;
    persistCurrentDeckPage();
    const page = profile.pages.find(item => item.id === id); if (!page || page.id === profile.activePageId) return;
    profile.activePageId = page.id; profile.keys = page.keys; selected = 1;
    fillInspector(); renderGrid(); renderDeckPages(); scheduleIdleSave(); queueDeviceSync(0);
    toast(`Открыта ${page.name}`);
  }
  // Writing the whole profile to localStorage is the most expensive thing the
  // editor does, so it runs once typing pauses and only when the browser is idle.
  const idle = window.requestIdleCallback ? (fn) => requestIdleCallback(fn, { timeout: 1200 }) : (fn) => setTimeout(fn, 0);
  function scheduleIdleSave(delay = 0) {
    dirty = true;
    clearTimeout(queueSave.timer);
    queueSave.timer = setTimeout(() => idle(() => { if (dirty) { saveProfileNow(); updateStatus(); } }), delay);
  }
  function queueSave() {
    if (!dirty) $('saveStatus').textContent = 'Сохраняю…';
    scheduleIdleSave(500);
    renderGrid();
    queueDeviceSync();
  }
  function toast(message) {
    const node = $('toast'); node.textContent = message; node.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove('show'), 3200);
  }
  function readConfig() { try { return JSON.parse($('actionConfig').value || '{}'); } catch { return null; } }
  function writeConfig(config) { $('actionConfig').value = JSON.stringify(config, null, 2); }

  /* ───────── навигация ───────── */
  function showPage(name) {
    if (!['device', 'plugins', 'keys'].includes(name)) name = 'device';
    document.querySelectorAll('.page').forEach(page => { page.hidden = page.id !== `page-${name}`; });
    document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.page === name));
    try { localStorage.setItem(PAGE_KEY, name); } catch {}
    if (location.hash !== `#${name}`) history.replaceState(null, '', `#${name}`);
    window.scrollTo({ top: 0 });
  }
  function showTab(name) {
    activeTab = name;
    document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab.dataset.tab === name));
    document.querySelectorAll('.tab-panel').forEach(panel => { panel.hidden = panel.dataset.panel !== name; });
  }

  /* ───────── статус (всегда на виду) ───────── */
  function setPill(id, kind, text) {
    const pill = $(id); pill.classList.remove('ok', 'warn', 'err', 'busy');
    if (kind) pill.classList.add(kind);
    pill.querySelector('b').textContent = text;
  }
  function setDot(id, kind) { const dot = $(id); dot.className = `nav-dot${kind ? ` ${kind}` : ''}`; }
  function isKeyCustomized(i) {
    const key = profile.keys[String(i)], def = blankKey(i);
    return !!(key.image || key.iconImage || key.appIcon || key.caption || key.iconId || key.icon !== def.icon || (key.label && key.label !== def.label) || key.action?.type !== 'hotkey' || JSON.stringify(key.action?.config) !== JSON.stringify(def.action.config));
  }
  function updateStatus() {
    // D6
    if (deviceStatus === 'connected') setPill('d6Pill', 'ok', 'подключён');
    else if (deviceStatus === 'error') setPill('d6Pill', 'err', 'ошибка');
    else setPill('d6Pill', localServiceReady ? 'warn' : '', 'не подключён');
    $('navDeviceStatus').textContent = deviceStatus === 'connected' ? 'Подключено' : deviceStatus === 'error' ? 'Ошибка подключения' : 'Не подключено';
    setDot('navDeviceDot', deviceStatus === 'connected' ? 'ok' : deviceStatus === 'error' ? 'err' : 'warn');

    // OBS
    const obsText = { off: 'не подключён', connecting: 'подключаюсь…', connected: `подключён · сцен: ${obsScenes.length}`, error: 'ошибка' }[obsState];
    setPill('obsPill', { off: '', connecting: 'busy', connected: 'ok', error: 'err' }[obsState], obsText);
    const discordOn = !!profile.integrations?.discord?.enabled;
    setPill('discordPill', discordOn ? 'ok' : '', discordOn ? 'включён' : 'выключен');
    const telegramOn = telegramState === 'connected';
    const pluginsOn = [obsState === 'connected' && 'OBS', discordOn && 'Discord', telegramOn && 'Telegram'].filter(Boolean);
    $('navPluginsStatus').textContent = pluginsOn.length ? `Подключено: ${pluginsOn.join(', ')}` : obsState === 'error' ? 'OBS: ошибка подключения' : 'OBS, Discord и Telegram';
    setDot('navPluginsDot', obsState === 'error' ? 'err' : pluginsOn.length ? 'ok' : '');

    // Клавиши
    const customized = Array.from({ length: 15 }, (_, i) => i + 1).filter(isKeyCustomized).length;
    $('navKeysStatus').textContent = customized ? `Настроено: ${customized} из 15` : 'Действия и картинки';
    setDot('navKeysDot', customized ? 'ok' : '');

    // Отправка
    const connected = !!d6Device;
    $('applyButton').disabled = !connected || isApplyingProfile;
    $('sendFromDevice').disabled = !connected || isApplyingProfile;
    $('applyHint').textContent = !connected ? 'Подключи D6 — изменения будут загружаться автоматически' : isApplyingProfile ? 'Обновляю экраны D6…' : 'Изменения отправляются автоматически';
    $('applyButton').textContent = isApplyingProfile ? 'Обновляю…' : 'Синхронизировать';
    $('sendFromDevice').textContent = isApplyingProfile ? 'Обновляю…' : 'Синхронизировать';
    const hint = $('connectionHint');
    hint.textContent = connected ? '● D6 подключён' : 'D6 не подключён';
    hint.classList.toggle('on', connected);

    // Чек-лист
    $('stepDevice').classList.toggle('done', connected);
    $('stepObs').classList.toggle('done', obsState === 'connected' || discordOn || telegramState === 'connected');
    $('stepKeys').classList.toggle('done', customized > 0);
    $('stepApply').classList.toggle('done', appliedThisSession);
  }

  /* ───────── сетка клавиш ───────── */
  function keyData() { return profile.keys[String(selected)]; }
  function usesAppIcon(key) { return !key.image && !!key.appIcon && !key.icon && !key.iconId && !key.iconImage; }
  function updateImageField(key) {
    $('imageName').textContent = key.image ? (key.imageName || 'Своя картинка') : key.iconImage ? `Значок: ${key.iconImageName || 'из пака'}` : key.appIcon ? `Иконка ${key.appIconName || 'программы'}` : 'Добавить картинку';
    $('removeImage').hidden = !key.image;
    $('restoreAppIcon').hidden = !key.appIcon || (!key.image && !key.icon && !key.iconId && !key.iconImage);
  }
  function updateImageTransformControls(key) {
    const transform = key.imageTransform || { rotation: 0, flipX: false, flipY: false };
    const hasTransformableImage = !!(key.image || key.iconImage || key.iconId || key.appIcon);
    ['rotateImageLeft', 'rotateImageRight', 'flipImageHorizontal', 'flipImageVertical'].forEach(id => { $(id).disabled = !hasTransformableImage; });
    $('flipImageHorizontal').classList.toggle('active', transform.flipX === true);
    $('flipImageVertical').classList.toggle('active', transform.flipY === true);
    $('imageTransformValue').textContent = `Поворот: ${Number(transform.rotation) || 0}°`;
  }
  function updatePanoramaControls() {
    const wallpaper = profile.wallpaper || { enabled: false, image: null, imageName: '' };
    $('panoramaEnabled').checked = wallpaper.enabled === true && !!wallpaper.image;
    $('panoramaImageName').textContent = wallpaper.image ? (wallpaper.imageName || 'Общее изображение выбрано') : 'Выбрать картинку или GIF';
    $('removePanoramaImage').hidden = !wallpaper.image;
  }
  function updateImageTransform(change) {
    const key = keyData();
    if (!key.image) return;
    key.imageTransform = { rotation: 0, flipX: false, flipY: false, ...(key.imageTransform || {}), ...change };
    updateImageTransformControls(key); renderGrid(); queueSave();
  }
  function iconMarkup(id, color = 'currentColor') {
    const item = iconLibrary.find(icon => icon[0] === id);
    if (!item) return '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item[3]}</svg>`;
  }
  function clearPackedIcon(key) {
    delete key.iconImage; delete key.iconImageName; delete key.iconImagePackId; delete key.iconImageFile;
  }
  async function readPackIconData(pack, icon) {
    const src = `/api/icon-packs/asset/${pack.id}/${encodeURIComponent(icon.file)}`;
    const response = await fetch(src);
    if (!response.ok) throw new Error('Не удалось прочитать иконку из пака');
    const blob = await response.blob();
    return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); });
  }
  async function uploadImageAsset(blob, fileName) {
    if (!localServiceReady) throw new Error('Сохранять картинки можно в приложении D6 Studio');
    const response = await fetch('/api/image', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'X-D6-Token': sessionToken, 'X-D6-Filename': encodeURIComponent(fileName || 'image') }, body: blob });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'Не удалось сохранить картинку');
    return result;
  }
  function blobAsDataUrl(blob) {
    return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); });
  }
  async function migrateEmbeddedWallpaper() {
    const image = profile.wallpaper?.image;
    if (!localServiceReady) return;
    if (/^data:image\//i.test(image || '')) {
      const blob = await (await fetch(image)).blob();
      const result = await uploadImageAsset(blob, profile.wallpaper.imageName || 'panorama');
      profile.wallpaper.image = result.image;
      saveProfileNow(); updatePanoramaControls(); renderGrid();
    }
    for (const page of profile.pages || []) for (const key of Object.values(page.keys || {})) {
      if (!/^data:image\//i.test(key.image || '')) continue;
      const saved = await uploadImageAsset(await (await fetch(key.image)).blob(), key.imageName || 'key-image'); key.image = saved.image;
    }
    const activePage = profile.pages?.find(page => page.id === profile.activePageId);
    if (activePage) profile.keys = activePage.keys;
    saveProfileNow();
  }
  async function selectPackIcon(pack, icon) {
    try {
      const data = await readPackIconData(pack, icon);
      const key = keyData(); key.iconImage = data; key.iconImageName = icon.name; key.iconImagePackId = pack.id; key.iconImageFile = icon.file;
      if (!key.image) key.imageTransform = { rotation: 0, flipX: false, flipY: false };
      key.icon = ''; key.iconId = null; $('keyIcon').value = '';
      updateImageField(key); updateImageTransformControls(key); renderGrid(); updateIconSelection(); queueSave();
      toast(`Иконка «${icon.name}» добавлена на клавишу`);
    } catch (error) { toast(error.message || 'Не удалось добавить иконку'); }
  }
  async function selectPackIconAsImage(pack, icon) {
    try {
      const data = await readPackIconData(pack, icon);
      const key = keyData(); key.image = data; key.imageName = icon.name.replace(/\.(?:png|gif)$/i, '');
      key.imagePackId = pack.id; key.imagePackFile = icon.file;
      key.imageTransform = { rotation: 0, flipX: false, flipY: false };
      key.icon = ''; key.iconId = null; clearPackedIcon(key); $('keyIcon').value = '';
      updateImageField(key); updateImageTransformControls(key); renderGrid(); updateIconSelection(); queueSave();
      toast(`Картинка «${key.imageName}» добавлена на клавишу`);
    } catch (error) { toast(error.message || 'Не удалось добавить картинку'); }
  }
  async function loadIconPacks() {
    if (!localServiceReady) return;
    try {
      const response = await fetch('/api/icon-packs');
      if (!response.ok) return;
      const result = await response.json(); installedIconPacks = Array.isArray(result.packs) ? result.packs : [];
      if (installedIconPacks.length) $('iconPackStatus').textContent = `Импортировано наборов: ${installedIconPacks.length}`;
      renderIconLibrary();
    } catch {}
  }
  async function importStreamDeckIconPack(file) {
    if (!localServiceReady) { toast('Импорт наборов иконок доступен в приложении D6 Studio'); return; }
    if (!file.name.toLowerCase().endsWith('.streamdeckiconpack')) { toast('Выбери файл .streamDeckIconPack'); return; }
    const button = $('importIconPackButton'); button.disabled = true;
    $('iconPackStatus').textContent = 'Распаковываю набор…';
    try {
      const response = await fetch('/api/import-icon-pack', {
        method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'X-D6-Token': sessionToken, 'X-D6-Filename': encodeURIComponent(file.name) },
        body: file
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Не удалось импортировать набор');
      installedIconPacks = [...installedIconPacks.filter(pack => pack.id !== result.pack.id), result.pack];
      activeIconCategory = `pack:${result.pack.id}`;
      $('iconPackStatus').textContent = `«${result.pack.name}»: ${result.pack.icons.length} иконок${result.pack.author ? ` · ${result.pack.author}` : ''}`;
      renderIconLibrary(); toast(`Импортирован набор «${result.pack.name}»`);
    } catch (error) {
      $('iconPackStatus').textContent = 'Не удалось импортировать набор';
      toast(error.message || 'Не удалось импортировать набор иконок');
    } finally { button.disabled = false; }
  }
  function showIconHoverPreview(source, label, anchor) {
    const preview = $('iconHoverPreview'), image = $('iconHoverImage');
    if (!preview || !image) return;
    image.src = source; $('iconHoverLabel').textContent = label || '';
    preview.classList.add('show'); preview.setAttribute('aria-hidden', 'false');
    const rect = anchor.getBoundingClientRect(), width = 168, height = 190, gap = 10;
    let left = rect.right + gap;
    if (left + width > innerWidth - 8) left = rect.left - width - gap;
    if (left < 8) left = Math.max(8, Math.min(innerWidth - width - 8, rect.left + rect.width / 2 - width / 2));
    const top = Math.max(8, Math.min(innerHeight - height - 8, rect.top + rect.height / 2 - height / 2));
    preview.style.left = `${left}px`; preview.style.top = `${top}px`;
  }
  function hideIconHoverPreview() {
    const preview = $('iconHoverPreview');
    if (!preview) return;
    preview.classList.remove('show'); preview.setAttribute('aria-hidden', 'true');
  }
  // The gallery can hold thousands of pack icons, so it is rebuilt only when the
  // search, category or installed packs change. Selecting a key just moves the
  // highlight (updateIconSelection), and all clicks/hover use one delegated listener.
  function findPackIcon(packId, file) {
    const pack = installedIconPacks.find(item => item.id === packId);
    return { pack, icon: pack?.icons.find(item => item.file === file) };
  }
  function updateIconSelection() {
    const gallery = $('iconGallery'); if (!gallery) return;
    const key = keyData();
    gallery.querySelector('.icon-choice.selected')?.classList.remove('selected');
    let match = null;
    if (key.iconId) match = gallery.querySelector(`.icon-choice[data-icon-id="${CSS.escape(key.iconId)}"]`);
    else {
      const packId = key.iconImagePackId || key.imagePackId, file = key.iconImageFile || key.imagePackFile;
      if (packId && file) match = gallery.querySelector(`.icon-choice[data-pack="${CSS.escape(packId)}"][data-file="${CSS.escape(file)}"]`);
    }
    match?.classList.add('selected');
  }
  function renderIconLibrary() {
    const categoryRoot = $('iconCategories'), gallery = $('iconGallery');
    if (!categoryRoot || !gallery) return;
    const query = ($('iconSearch')?.value || '').trim().toLocaleLowerCase();
    const matchesSearch = (...values) => !query || values.flat().filter(Boolean).join(' ').toLocaleLowerCase().includes(query);
    const categories = [...iconCategories, ...installedIconPacks.map(pack => `pack:${pack.id}`)];
    if (!categories.includes(activeIconCategory)) activeIconCategory = 'Все';
    const chips = document.createDocumentFragment();
    for (const category of categories) {
      const pack = category.startsWith('pack:') ? installedIconPacks.find(item => item.id === category.slice(5)) : null;
      const label = pack?.name || category;
      const chip = document.createElement('button'); chip.type = 'button'; chip.className = `icon-category${activeIconCategory === category ? ' active' : ''}`; chip.textContent = label;
      chip.dataset.category = category;
      if (pack?.author) chip.title = `${pack.name} — ${pack.author}`;
      chips.append(chip);
    }
    categoryRoot.replaceChildren(chips);
    const items = document.createDocumentFragment();
    const builtInVisible = !!query || activeIconCategory === 'Все' || activeIconCategory === 'Встроенные' || iconCategories.includes(activeIconCategory);
    for (const item of builtInVisible ? iconLibrary.filter(icon => (!!query || activeIconCategory === 'Все' || activeIconCategory === 'Встроенные' || icon[2] === activeIconCategory) && matchesSearch(icon[1], icon[2])) : []) {
      const button = document.createElement('button'); button.type = 'button';
      button.className = 'icon-choice';
      button.dataset.iconId = item[0];
      button.title = item[1]; button.setAttribute('aria-label', item[1]);
      button.innerHTML = `${iconMarkup(item[0])}<small>${item[1]}</small>`;
      items.append(button);
    }
    for (const pack of installedIconPacks.filter(item => !!query || activeIconCategory === 'Все' || activeIconCategory === `pack:${item.id}`)) {
      for (const icon of pack.icons.filter(item => matchesSearch(item.name, item.file, item.tags, pack.name, pack.author))) {
        const card = document.createElement('div'); card.className = 'pack-icon-card';
        const button = document.createElement('button'); button.type = 'button';
        button.className = 'icon-choice pack-icon-choice';
        button.dataset.pack = pack.id; button.dataset.file = icon.file;
        button.title = `${icon.name}${icon.tags?.length ? ` · ${icon.tags.slice(0, 5).join(', ')}` : ''}`;
        button.setAttribute('aria-label', icon.name);
        const image = document.createElement('img'); image.loading = 'lazy'; image.decoding = 'async'; image.alt = ''; image.src = `/api/icon-packs/asset/${pack.id}/${encodeURIComponent(icon.file)}`;
        const label = document.createElement('small'); label.textContent = icon.name;
        button.append(image, label);
        const imageButton = document.createElement('button'); imageButton.type = 'button'; imageButton.className = 'pack-icon-as-image';
        imageButton.textContent = 'Как картинку'; imageButton.title = `Использовать «${icon.name}» как картинку на всю клавишу`;
        imageButton.setAttribute('aria-label', imageButton.title);
        card.append(button, imageButton); items.append(card);
      }
    }
    if (!items.childElementCount) {
      const empty = document.createElement('small'); empty.className = 'icon-search-empty'; empty.textContent = query ? 'Ничего не найдено' : 'В этой категории пока нет иконок'; items.append(empty);
    }
    hideIconHoverPreview();
    gallery.replaceChildren(items);
    updateIconSelection();
  }
  function iconPreviewFor(element) {
    const choice = element.closest('.pack-icon-card')?.querySelector('.icon-choice') || element.closest('.icon-choice');
    if (!choice) return null;
    if (choice.dataset.iconId) {
      const item = iconLibrary.find(icon => icon[0] === choice.dataset.iconId);
      return item ? { source: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconMarkup(item[0], '#9f486c'))}`, label: item[1], anchor: choice } : null;
    }
    const image = choice.querySelector('img');
    return image ? { source: image.src, label: choice.getAttribute('aria-label'), anchor: choice.closest('.pack-icon-card') || choice } : null;
  }
  function wireIconLibrary() {
    const gallery = $('iconGallery'), categoryRoot = $('iconCategories');
    if (!gallery || !categoryRoot) return;
    categoryRoot.addEventListener('click', event => {
      const chip = event.target.closest('[data-category]'); if (!chip) return;
      activeIconCategory = chip.dataset.category; renderIconLibrary();
    });
    gallery.addEventListener('click', event => {
      const asImage = event.target.closest('.pack-icon-as-image');
      if (asImage) {
        const choice = asImage.closest('.pack-icon-card')?.querySelector('.icon-choice');
        const { pack, icon } = findPackIcon(choice?.dataset.pack, choice?.dataset.file);
        if (pack && icon) void selectPackIconAsImage(pack, icon);
        return;
      }
      const choice = event.target.closest('.icon-choice'); if (!choice) return;
      if (choice.dataset.iconId) {
        const key = keyData(); clearPackedIcon(key); key.iconId = choice.dataset.iconId; key.icon = '';
        $('keyIcon').value = ''; updateImageField(key); updateImageTransformControls(key); renderGrid(); updateIconSelection(); queueSave();
        return;
      }
      const { pack, icon } = findPackIcon(choice.dataset.pack, choice.dataset.file);
      if (pack && icon) void selectPackIcon(pack, icon);
    });
    let hovered = null;
    const show = event => {
      const preview = iconPreviewFor(event.target);
      if (!preview) { hovered = null; hideIconHoverPreview(); return; }
      if (preview.anchor === hovered) return;
      hovered = preview.anchor; showIconHoverPreview(preview.source, preview.label, preview.anchor);
    };
    gallery.addEventListener('pointerover', show);
    gallery.addEventListener('focusin', show);
    gallery.addEventListener('pointerleave', () => { hovered = null; hideIconHoverPreview(); });
    gallery.addEventListener('focusout', () => { hovered = null; hideIconHoverPreview(); });
    gallery.addEventListener('scroll', () => { hovered = null; hideIconHoverPreview(); }, { passive: true });
  }
  // The grid is redrawn at most once per animation frame, and only tiles whose
  // look actually changed are touched; typing a caption updates one tile.
  let gridFrame = 0;
  function renderGrid() {
    if (gridFrame) return;
    gridFrame = requestAnimationFrame(() => { gridFrame = 0; renderGridNow(); });
  }
  function renderGridNow() {
    const grid = $('keyGrid'), panorama = profile.wallpaper?.enabled && profile.wallpaper?.image;
    grid.classList.toggle('panorama-mode', !!panorama);
    if (grid.childElementCount !== 15 || !grid.firstElementChild?._d6Index) {
      grid.replaceChildren();
      for (let i = 1; i <= 15; i++) {
        const btn = document.createElement('button'); btn.type = 'button'; btn._d6Index = i;
        btn.addEventListener('click', () => selectKey(i));
        grid.append(btn);
      }
    }
    const dimensions = panorama ? loadPanoramaDimensions(profile.wallpaper.image) : null;
    const ratio = dimensions ? dimensions.width / dimensions.height : 5 / 3;
    const renderedHeight = ratio >= 5 / 3 ? 3 : 5 / ratio;
    const renderedWidth = ratio >= 5 / 3 ? ratio * 3 : 5;
    const overflowX = Math.max(0, renderedWidth - 5) / 2, overflowY = Math.max(0, renderedHeight - 3) / 2;
    const buttons = grid.children;
    for (let i = 1; i <= 15; i++) {
      const key = profile.keys[String(i)], btn = buttons[i - 1];
      const type = key.action?.type;
      const signature = `${i === selected}|${panorama ? `${sourceId(profile.wallpaper.image)}|${renderedWidth}|${renderedHeight}` : ''}|${keyVisualFingerprint(key)}|${type}|${key.label}`;
      if (btn._d6Signature === signature) continue;
      btn._d6Signature = signature;
      const appIcon = usesAppIcon(key);
      const libraryIcon = iconLibrary.some(icon => icon[0] === key.iconId);
      btn.className = `deck-key${i === selected ? ' selected' : ''}${(key.image || panorama) ? ' has-image' : ''}${panorama ? ' panorama-tile' : ''}${appIcon ? ' has-app-icon' : ''}${libraryIcon ? ' has-library-icon' : ''}${key.iconImage ? ' has-custom-icon' : ''}${key.accentEnabled === false ? ' no-accent' : ''}`;
      btn.setAttribute('aria-label', `Клавиша ${i}: ${key.label || 'без названия'}`);
      btn.title = `${key.label || `Клавиша ${i}`} — ${actionTitle(type)}`;
      btn.style.cssText = '';
      btn.style.setProperty('--accent', key.color || colors[(i - 1) % colors.length]);
      const iconScale = Math.max(50, Math.min(150, Number(key.iconSize ?? 100))) / 100;
      btn.style.setProperty('--icon-font-size', `calc(clamp(18px, 2vw, 27px) * ${iconScale})`);
      btn.style.setProperty('--app-icon-size', `${58 * iconScale}%`);
      btn.style.setProperty('--icon-radius', `${Math.max(0, Math.min(50, Number(key.iconRadius ?? 22)))}%`);
      if (panorama) {
        const row = Math.floor((i - 1) / 5), column = (i - 1) % 5;
        btn.style.setProperty('--key-image', `url("${profile.wallpaper.image}")`);
        btn.style.setProperty('--panorama-background-size', `${renderedWidth * 100}% ${renderedHeight * 100}%`);
        btn.style.setProperty('--panorama-position', `${((column + overflowX) / (renderedWidth - 1)) * 100}% ${((row + overflowY) / (renderedHeight - 1)) * 100}%`);
      } else if (key.image) btn.style.setProperty('--key-image', `url("${key.image}")`);
      const imageTransform = key.imageTransform || {};
      btn.style.setProperty('--image-transform', `rotate(${Number(imageTransform.rotation) || 0}deg) scaleX(${imageTransform.flipX ? -1 : 1}) scaleY(${imageTransform.flipY ? -1 : 1})`);
      if (appIcon) btn.style.setProperty('--app-icon', `url("${key.appIcon}")`);
      if (key.iconImage) btn.style.setProperty('--custom-icon', `url("${key.iconImage}")`);
      btn.innerHTML = `<span class="tile-wash"></span><span class="key-icon"></span><span class="key-caption"></span>`;
      if (type === 'obs' || type === 'discord') { const dot = document.createElement('span'); dot.className = `key-kind ${type}`; btn.append(dot); }
      if (libraryIcon) btn.querySelector('.key-icon').innerHTML = iconMarkup(key.iconId);
      else btn.querySelector('.key-icon').textContent = key.icon || (key.appIcon || key.iconImage ? '' : '＋');
      btn.querySelector('.key-caption').textContent = key.caption || (type ? actionName(type) : '');
    }
  }
  function loadPanoramaDimensions(source) {
    if (panoramaDimensionsSource === source) return panoramaDimensions;
    panoramaDimensionsSource = source; panoramaDimensions = null;
    const image = new Image();
    image.onload = () => {
      if (profile.wallpaper?.image !== source) return;
      panoramaDimensions = { width: image.naturalWidth, height: image.naturalHeight };
      renderGrid();
    };
    image.src = source;
    return null;
  }
  function actionName(type) { return ({ hotkey: 'HOTKEY', command: 'COMMAND', url: 'LINK', app: 'APP', media: 'MEDIA', macro: 'MACRO', obs: 'OBS', discord: 'DISCORD', telegram: 'TELEGRAM', http: 'HTTP', plugin: 'PLUGIN' })[type] || 'ACTION'; }
  function actionTitle(type) { return ({ hotkey: 'сочетание клавиш', command: 'команда', url: 'ссылка', app: 'приложение', media: 'управление медиа', macro: 'макрос', obs: 'OBS Studio', discord: 'Discord', telegram: 'сообщение Telegram', http: 'HTTP-запрос', plugin: 'плагин' })[type] || 'действие'; }
  function selectKey(n) { if (dirty) flushFields(); selected = n; renderGrid(); fillInspector(); }

  /* ───────── панель настройки клавиши ───────── */
  function fillInspector() {
    const k = keyData();
    $('selectedTitle').textContent = k.label || `Клавиша ${selected}`;
    $('selectedNumber').textContent = String(selected).padStart(2, '0');
    $('keyLabel').value = k.label || '';
    $('keyCaption').value = k.caption || '';
    $('keyColor').value = validColor(k.color) ? k.color : colors[(selected - 1) % colors.length];
    $('keyHex').textContent = $('keyColor').value.toUpperCase();
    $('keyIcon').value = k.icon || '';
    updateIconSelection();
    $('iconSize').value = k.iconSize ?? 100;
    $('iconSizeValue').textContent = `${$('iconSize').value}%`;
    $('iconRadius').value = k.iconRadius ?? 22;
    $('iconRadiusValue').textContent = `${$('iconRadius').value}%`;
    $('accentEnabled').checked = k.accentEnabled !== false;
    updateImageField(k);
    updateImageTransformControls(k);
    updatePanoramaControls();
    const type = k.action?.type || 'hotkey';
    $('actionType').value = defaultsByAction[type] ? type : 'plugin';
    writeConfig(k.action?.config ?? defaultsByAction[type] ?? {});
    $('actionConfig').classList.remove('invalid');
    refreshActionUi();
    renderIntegrations();
    showTab(activeTab);
  }
  function refreshActionUi() {
    renderActionForm();
    renderActionPresets();
    fillObsPanel();
    updateActionHelp();
    $('advancedAction').open = jsonOnlyTypes.has($('actionType').value) || ($('actionType').value === 'obs' && $('obsActionSelect').value === 'custom');
  }
  function updateActionHelp(errorText) {
    const help = $('actionHelp');
    help.classList.toggle('error', !!errorText);
    if (errorText) { help.textContent = errorText; return; }
    const type = $('actionType').value, config = readConfig() || {};
    let text = helpByAction[type] || helpByAction.plugin;
    if (type === 'obs') {
      if (config.request === 'SetCurrentProgramScene') text = config.args?.sceneName ? `Клавиша переключит OBS на сцену «${config.args.sceneName}».` : 'Выбери сцену, на которую переключится OBS.';
      else if (config.request === 'ToggleInputMute') text = config.args?.inputName ? `Клавиша выключит или включит звук источника «${config.args.inputName}».` : 'Впиши имя источника звука из микшера OBS.';
      else if (obsRequestHelp[config.request]) text = obsRequestHelp[config.request];
      else text = 'Своё действие OBS: укажи request и args в JSON ниже (имена из документации obs-websocket).';
    }
    if (type === 'app') {
      const key = localPlatform === 'windows' ? 'windows' : 'mac';
      const selectedApp = config[key];
      const appPath = typeof selectedApp === 'string' ? selectedApp : selectedApp?.path || '';
      const appName = typeof selectedApp === 'object' && selectedApp ? selectedApp.name : '';
      text = selectedApp?.appId ? `${appName || 'Приложение Microsoft Store'} запустится по нажатию клавиши.` : appPath ? `${appName || appPath} запустится по нажатию клавиши. Если окно уже открыто, оно выйдет на передний план.` : 'Выбери программу на этом компьютере кнопкой «Выбрать программу». Для профиля на другой системе укажи её отдельно.';
    }
    if (type === 'url' && /discord\.com\/channels\/SERVER_ID/.test(config.url || '')) text = 'Открой нужный канал в Discord, нажми на него правой кнопкой → «Копировать ссылку» и вставь ссылку сюда.';
    help.textContent = text;
  }

  function renderIntegrations() {
    $('obsHost').value = profile.obsConnection?.host || '127.0.0.1';
    $('obsPort').value = profile.obsConnection?.port || 4455;
    const badge = $('obsIntegrationStatus');
    badge.className = `plugin-badge${{ connected: ' ok', error: ' err', connecting: ' busy' }[obsState] || ''}`;
    badge.textContent = { off: 'Не подключён', connecting: obsRetryTimer ? 'Повторяю подключение…' : 'Подключаюсь…', connected: 'Подключён', error: 'Ошибка' }[obsState];
    $('obsIntegrationCard').classList.toggle('connected', obsState === 'connected');
    $('connectObsButton').textContent = obsState === 'connecting' ? (obsRetryTimer ? 'Автоподключение…' : 'Подключаюсь…') : obsState === 'connected' ? 'Переподключить' : 'Подключить OBS';
    $('connectObsButton').classList.toggle('primary', obsState !== 'connected');
    $('connectObsButton').classList.toggle('quiet', obsState === 'connected');
    $('connectObsButton').disabled = obsState === 'connecting' && !obsRetryTimer;
    $('obsGoKeys').hidden = obsState !== 'connected';
    const list = $('obsSceneList');
    list.replaceChildren();
    if (obsState === 'connected') {
      const note = document.createElement('small');
      note.textContent = obsScenes.length ? 'Найденные сцены — выбери любую в настройке клавиши:' : 'В OBS пока нет сцен.';
      const chips = document.createElement('div'); chips.className = 'scene-chips';
      for (const scene of obsScenes) { const chip = document.createElement('span'); chip.textContent = scene.name; if (scene.current) { chip.className = 'current'; chip.title = 'Сейчас в эфире'; } chips.append(chip); }
      list.append(note, chips); list.hidden = false;
    } else if ((obsState === 'error' || obsState === 'connecting') && obsError) {
      const note = document.createElement('small'); note.textContent = obsError; list.append(note); list.hidden = false;
    } else list.hidden = true;

    const discordOn = !!profile.integrations?.discord?.enabled;
    $('discordEnabled').checked = discordOn;
    const dBadge = $('discordIntegrationStatus');
    dBadge.className = `plugin-badge${discordOn ? ' ok' : ''}`;
    dBadge.textContent = discordOn ? 'Включён' : 'Выключен';
    $('discordIntegrationCard').classList.toggle('connected', discordOn);
    $('discordGoKeys').hidden = !discordOn;
    const telegramBadge = $('telegramIntegrationStatus');
    telegramBadge.className = `plugin-badge${{ connected: ' ok', connecting: ' busy', error: ' err' }[telegramState] || ''}`;
    telegramBadge.textContent = telegramState === 'connected' ? (telegramUserName || 'Аккаунт подключён') : telegramState === 'connecting' ? 'Подключаюсь…' : telegramState === 'code' ? 'Ждёт код' : telegramState === 'password' ? 'Нужен пароль' : telegramState === 'error' ? 'Ошибка' : 'Не подключён';
    $('telegramIntegrationCard').classList.toggle('connected', telegramState === 'connected');
    $('connectTelegramButton').textContent = telegramState === 'connecting' ? 'Подключаю…' : telegramState === 'code' || telegramState === 'password' ? 'Отправить новый код' : 'Подключить аккаунт';
    $('connectTelegramButton').disabled = telegramState === 'connecting' || telegramState === 'connected';
    $('connectTelegramButton').hidden = telegramState === 'connected';
    $('telegramCredentials').hidden = telegramState === 'connected';
    $('telegramCodeStep').hidden = telegramState !== 'code';
    $('telegramPasswordStep').hidden = telegramState !== 'password';
    $('disconnectTelegramButton').hidden = telegramState !== 'connected';
    $('refreshTelegramChatsButton').disabled = telegramState !== 'connected';
    $('telegramGoKeys').hidden = telegramState !== 'connected';
    const chatList = $('telegramChatList'); chatList.replaceChildren();
    if (profile.integrations.telegram.chats.length) {
      const note = document.createElement('small'); note.textContent = 'Личные диалоги аккаунта — выбери контакт в настройке действия клавиши:';
      const chips = document.createElement('div'); chips.className = 'scene-chips';
      for (const chat of profile.integrations.telegram.chats) { const chip = document.createElement('span'); chip.textContent = `${chat.name}${chat.username ? ` · ${chat.username}` : ''}`; chips.append(chip); }
      chatList.append(note, chips); chatList.hidden = false;
    } else chatList.hidden = true;
    updateStatus();
  }

  async function telegramRequest(path, body = {}) {
    if (!localServiceReady) throw new Error('Telegram работает только в приложении D6 Studio');
    const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-D6-Token': sessionToken }, body: JSON.stringify(body) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'Не удалось подключиться к Telegram');
    return result;
  }
  async function connectTelegram() {
    telegramState = 'connecting'; renderIntegrations();
    try {
      await telegramRequest('/api/telegram/send-code', { apiId: $('telegramApiId').value.trim(), apiHash: $('telegramApiHash').value.trim(), phone: $('telegramPhone').value.trim() });
      telegramState = 'code'; $('telegramCode').focus(); renderIntegrations();
      toast('Код отправлен в Telegram. Введи его ниже.');
    } catch (error) {
      telegramState = 'error'; renderIntegrations(); toast(error.message || 'Не удалось запросить код Telegram');
    }
  }
  async function verifyTelegramCode() {
    try {
      const result = await telegramRequest('/api/telegram/verify-code', { code: $('telegramCode').value.trim() });
      if (result.passwordRequired) { telegramState = 'password'; renderIntegrations(); $('telegramPassword').focus(); return; }
      await finishTelegramLogin(result);
    } catch (error) { toast(error.message || 'Не удалось подтвердить код Telegram'); }
  }
  async function verifyTelegramPassword() {
    try { await finishTelegramLogin(await telegramRequest('/api/telegram/verify-password', { password: $('telegramPassword').value })); }
    catch (error) { toast(error.message || 'Не удалось войти в Telegram'); }
  }
  async function finishTelegramLogin(result) {
    profile.integrations.telegram.enabled = true;
    profile.integrations.telegram.user = result.user || null;
    telegramUserName = result.user?.username ? `@${result.user.username}` : (result.user?.name || 'Аккаунт подключён');
    telegramState = 'connected'; $('telegramApiHash').value = ''; $('telegramCode').value = ''; $('telegramPassword').value = '';
    saveProfileNow(); renderIntegrations();
    const chats = await refreshTelegramChats({ quiet: true });
    toast(`Telegram подключён от твоего имени. Найдено личных диалогов: ${chats.length}`);
  }
  async function refreshTelegramChats({ quiet = false } = {}) {
    try {
      const result = await telegramRequest('/api/telegram/chats');
      profile.integrations.telegram.chats = result.chats || [];
      saveProfileNow(); renderIntegrations();
      if ($('actionType').value === 'telegram') renderActionForm();
      if (!quiet) {
        if (!profile.integrations.telegram.chats.length) toast('В личных диалогах Telegram пока нет контактов');
        else toast(`Найдено контактов: ${profile.integrations.telegram.chats.length}`);
      }
      return profile.integrations.telegram.chats;
    } catch (error) { if (!quiet) toast(error.message || 'Не удалось обновить список чатов'); return []; }
  }
  async function autoConnectTelegram() {
    if (!profile.integrations.telegram.enabled || !localServiceReady) return;
    telegramState = 'connecting'; renderIntegrations();
    try {
      const result = await telegramRequest('/api/telegram/status');
      if (!result.connected) throw new Error('Войди в Telegram на этом компьютере');
      profile.integrations.telegram.user = result.user; telegramUserName = result.user?.username ? `@${result.user.username}` : result.user?.name || ''; telegramState = 'connected';
      renderIntegrations(); await refreshTelegramChats({ quiet: true });
    } catch (error) { telegramState = 'off'; renderIntegrations(); console.info('[D6 Studio] Telegram account is not connected on this computer:', error.message); }
  }
  async function disconnectTelegram() {
    try { await telegramRequest('/api/telegram/disconnect'); } catch (error) { toast(error.message || 'Не удалось отключить Telegram'); return; }
    telegramState = 'off'; telegramUserName = '';
    profile.integrations.telegram.enabled = false; profile.integrations.telegram.user = null; profile.integrations.telegram.chats = [];
    saveProfileNow(); renderIntegrations();
    if ($('actionType').value === 'telegram') renderActionForm();
  }

  function fillObsPanel() {
    const panel = $('obsScenePickerPanel');
    const visible = $('actionType').value === 'obs';
    panel.hidden = !visible;
    if (!visible) return;
    const config = readConfig() || {};
    const request = config.request || 'SetCurrentProgramScene';
    const select = $('obsActionSelect');
    select.value = [...select.options].some(o => o.value === request) ? request : 'custom';
    const connected = obsState === 'connected';
    const status = $('obsConnectionStatus');
    status.textContent = connected ? `● Подключён · сцен: ${obsScenes.length}` : obsState === 'connecting' ? (obsRetryTimer ? 'Ожидаю OBS, повторяю подключение автоматически…' : 'Подключаюсь…') : 'Не подключён';
    status.classList.toggle('ok', connected);
    const needsScene = select.value === 'SetCurrentProgramScene';
    $('obsOffline').hidden = connected || !needsScene;
    $('obsSceneRow').hidden = !needsScene;
    $('obsInputRow').hidden = select.value !== 'ToggleInputMute';
    if (select.value === 'ToggleInputMute') $('obsInputName').value = config.args?.inputName || '';
    if (!needsScene) return;
    const savedScene = config.args?.sceneName || '';
    const scenes = $('obsSceneSelect');
    scenes.replaceChildren();
    if (!obsScenes.length && !savedScene) {
      scenes.add(new Option('Сначала подключи OBS', ''));
      scenes.disabled = true;
      return;
    }
    scenes.add(new Option('Выбери сцену…', ''));
    for (const scene of obsScenes) scenes.add(new Option(scene.current ? `${scene.name}  (сейчас в эфире)` : scene.name, scene.name));
    if (savedScene && !obsScenes.some(s => s.name === savedScene)) scenes.add(new Option(`${savedScene}${connected ? '  (нет в OBS)' : ''}`, savedScene));
    scenes.disabled = false;
    scenes.value = savedScene;
  }
  function updateObsConfig() {
    const request = $('obsActionSelect').value;
    const config = readConfig() || structuredClone(defaultsByAction.obs);
    config.websocket = { ...(defaultsByAction.obs.websocket), ...(config.websocket || {}), ...(profile.obsConnection || {}) };
    if (request === 'custom') {
      writeConfig(config); $('advancedAction').open = true; fillObsPanel(); updateActionHelp(); return;
    }
    config.request = request;
    if (request === 'SetCurrentProgramScene') config.args = { sceneName: $('obsSceneSelect').value || (config.args?.sceneName ?? '') };
    else if (request === 'ToggleInputMute') config.args = { inputName: $('obsInputName').value.trim() || config.args?.inputName || '' };
    else config.args = {};
    writeConfig(config);
    flushFields();
    fillObsPanel();
    updateActionHelp();
  }

  function renderActionForm() {
    const root = $('actionForm');
    root.replaceChildren();
    const type = $('actionType').value;
    const config = readConfig() || {};
    const fields = {
      hotkey: [['mac', 'Сочетание на Mac', 'Например, Command+Shift+M'], ['windows', 'Сочетание на Windows', 'Например, Ctrl+Shift+M']],
      discord: [['mac', 'Сочетание на Mac', 'Например, Command+Shift+M'], ['windows', 'Сочетание на Windows', 'Например, Ctrl+Shift+M']],
      url: [['url', 'Ссылка', 'https://…']],
      command: [['mac', 'Команда на Mac', 'Команда или путь к скрипту'], ['windows', 'Команда на Windows', 'PowerShell или cmd']]
    }[type] || [];
    if (type === 'app') {
      for (const [key, label, placeholder] of [['mac', 'Приложение на Mac', '/Applications/Имя.app'], ['windows', 'Приложение на Windows', 'Путь к .exe или ярлыку .lnk']]) {
        const wrapper = document.createElement('label'); wrapper.className = 'field-label'; wrapper.textContent = label.toUpperCase();
        const row = document.createElement('div'); row.className = 'app-picker-row';
        const input = document.createElement('input'); input.type = 'text'; input.placeholder = placeholder;
        const entry = config[key]; input.value = typeof entry === 'string' ? entry : entry?.appId ? entry.name || 'Приложение Microsoft Store' : entry?.path || '';
        input.readOnly = !!entry?.appId;
        input.addEventListener('input', () => {
          const next = readConfig(); if (!next) return;
          const current = next[key];
          next[key] = current && typeof current === 'object' ? { ...current, path: input.value } : input.value;
          writeConfig(next); flushFields();
        });
        row.append(input);
        if (localPlatform && key === localPlatform) {
          const choose = document.createElement('button'); choose.type = 'button'; choose.className = 'button quiet small'; choose.textContent = 'Выбрать программу';
          choose.addEventListener('click', () => pickApp(key, input)); row.append(choose);
          if (localPlatform === 'windows') {
            const storeChoose = document.createElement('button'); storeChoose.type = 'button'; storeChoose.className = 'button quiet small'; storeChoose.textContent = 'Store…'; storeChoose.title = 'Выбрать приложение Microsoft Store';
            storeChoose.addEventListener('click', () => void openStoreAppPicker(key, input)); row.append(storeChoose);
          }
        }
        wrapper.append(row); root.append(wrapper);
      }
      const note = document.createElement('small'); note.className = 'hint'; note.textContent = 'Пути для Mac и Windows сохраняются отдельно. Выбери программу на каждой системе, где будешь использовать профиль.'; root.append(note);
    }
    if (type === 'media') {
      const commandField = document.createElement('label'); commandField.className = 'field-label'; commandField.textContent = 'МЕДИАДЕЙСТВИЕ';
      const commandSelect = document.createElement('select');
      const commands = [['playPause', 'Воспроизведение / пауза'], ['next', 'Следующий трек'], ['previous', 'Предыдущий трек'], ['volumeUp', 'Громкость +'], ['volumeDown', 'Громкость −'], ['mute', 'Выключить / включить звук']];
      for (const [value, label] of commands) commandSelect.add(new Option(label, value));
      commandSelect.value = commands.some(([value]) => value === config.command) ? config.command : 'playPause';
      commandSelect.addEventListener('change', () => { const next = readConfig(); if (!next) return; next.command = commandSelect.value; writeConfig(next); flushFields(); });
      commandField.append(commandSelect); root.append(commandField);
      const note = document.createElement('small'); note.className = 'hint'; note.textContent = 'Команда идёт активному медиаплееру. При первом нажатии macOS запросит разрешение на отправку медиаклавиш. Браузерный сайт должен поддерживать системное управление воспроизведением.'; root.append(note);
    }
    if (type === 'telegram') {
      const currentChat = profile.integrations.telegram.chats.find(chat => chat.id === String(config.chatId || ''));
      if (currentChat?.accessHash && !config.accessHash) { config.accessHash = currentChat.accessHash; writeConfig(config); }
      const recipient = document.createElement('label'); recipient.className = 'field-label'; recipient.textContent = 'ПОЛУЧАТЕЛЬ';
      const select = document.createElement('select'); select.add(new Option('Выбери чат…', ''));
      for (const chat of profile.integrations.telegram.chats) select.add(new Option(`${chat.name}${chat.username ? ` · @${chat.username.replace(/^@/, '')}` : ''}`, chat.id));
      if (config.chatId && !profile.integrations.telegram.chats.some(chat => chat.id === String(config.chatId))) select.add(new Option(`Контакт ${config.chatId}`, String(config.chatId)));
      select.value = String(config.chatId || '');
      select.addEventListener('change', () => { const next = readConfig(); if (!next) return; const chat = profile.integrations.telegram.chats.find(item => item.id === select.value); next.chatId = select.value; next.accessHash = chat?.accessHash || ''; writeConfig(next); flushFields(); });
      recipient.append(select); root.append(recipient);
      const message = document.createElement('label'); message.className = 'field-label'; message.textContent = 'ТЕКСТ СООБЩЕНИЯ';
      const text = document.createElement('textarea'); text.rows = 4; text.maxLength = 4096; text.placeholder = 'Напиши сообщение…'; text.value = String(config.text || '');
      text.addEventListener('input', () => { const next = readConfig(); if (!next) return; next.text = text.value; writeConfig(next); flushFields(); });
      message.append(text); root.append(message);
      const note = document.createElement('small'); note.className = 'hint';
      note.textContent = telegramState === 'connected' ? 'Сообщение отправится от имени твоего Telegram-аккаунта. Список контактов можно обновить в разделе «Плагины».' : 'Сначала подключи личный аккаунт в разделе «Плагины». На новом компьютере нужно будет войти заново.';
      root.append(note);
    }
    if (type === 'page') {
      const wrapper = document.createElement('label'); wrapper.className = 'field-label'; wrapper.textContent = 'ОТКРЫТЬ СТРАНИЦУ';
      const select = document.createElement('select');
      for (const page of profile.pages) select.add(new Option(page.name, page.id));
      select.value = config.pageId || profile.pages[0]?.id || '';
      select.addEventListener('change', () => { const next = readConfig(); if (!next) return; next.pageId = select.value; writeConfig(next); flushFields(); });
      wrapper.append(select); root.append(wrapper);
      const note = document.createElement('small'); note.className = 'hint'; note.textContent = 'Создавай страницы кнопкой «+ Страница» над сеткой D6.'; root.append(note);
    }
    for (const [key, label, placeholder] of fields) {
      const wrapper = document.createElement('label'); wrapper.className = 'field-label'; wrapper.textContent = label.toUpperCase();
      const input = document.createElement('input'); input.type = 'text'; input.placeholder = placeholder; input.value = typeof config[key] === 'string' ? config[key] : '';
      input.addEventListener('input', () => {
        const next = readConfig(); if (!next) return;
        next[key] = input.value; writeConfig(next); flushFields();
      });
      wrapper.append(input); root.append(wrapper);
    }
    if (type === 'hotkey' || type === 'discord') {
      const note = document.createElement('small'); note.className = 'hint';
      note.textContent = 'Пиши через «+»: Command, Ctrl, Shift, Option/Alt и клавишу. Например, Ctrl+Shift+F5.';
      root.append(note);
    }
    if (type === 'discord' && !profile.integrations?.discord?.enabled) {
      const note = document.createElement('small'); note.className = 'action-form-note';
      note.innerHTML = 'Discord выключен в разделе <a href="#plugins" data-goto="plugins">«Плагины»</a> — там же написано, как настроить сочетания в Discord.';
      root.append(note);
    }
    if (jsonOnlyTypes.has(type)) {
      const note = document.createElement('small'); note.className = 'action-form-note';
      note.textContent = 'Это действие настраивается в блоке «Дополнительно: параметры в JSON» ниже.';
      root.append(note);
    }
  }

  async function requestObsScenes(body) {
    const response = await fetch('/api/obs/scenes', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-D6-Token': sessionToken },
      body: JSON.stringify(body)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'Не удалось подключиться к OBS');
    return Array.isArray(result.scenes) ? result.scenes : [];
  }
  function friendlyObsError(message) {
    if (/ECONNREFUSED|connect|socket hang up|Таймаут/i.test(message)) return 'OBS не отвечает. Проверь, что OBS запущен и сервер WebSocket включён (Инструменты → Настройки сервера WebSocket).';
    if (/парол|auth/i.test(message)) return 'OBS не принял пароль. Скопируй его заново в OBS: «Показать данные для подключения».';
    return message;
  }
  async function connectObs() {
    if (!localServiceReady) { toast('Подключение к OBS работает только в приложении D6 Studio'); return; }
    clearTimeout(obsRetryTimer); obsRetryTimer = null; obsRetryAttempt = 0;
    const sequence = ++obsConnectSequence;
    const host = $('obsHost').value.trim() || '127.0.0.1';
    const port = Number($('obsPort').value || 4455);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      obsState = 'error'; obsError = 'Порт должен быть числом от 1 до 65535 (обычно 4455).';
      renderIntegrations(); toast(obsError); return;
    }
    profile.integrations.obs.enabled = true;
    profile.obsConnection = { host, port };
    queueSave();
    obsState = 'connecting'; obsError = ''; renderIntegrations(); fillObsPanel();
    const password = $('obsPassword').value;
    try {
      obsScenes = await requestObsScenes({ host, port, password, remember: $('obsRememberPassword').checked, forget: !$('obsRememberPassword').checked });
      if (sequence !== obsConnectSequence) return;
      obsSessionPassword = password;
      obsState = 'connected'; obsError = ''; obsRetryAttempt = 0;
      queueSave();
      $('obsPassword').value = '';
      toast(`OBS подключён. Найдено сцен: ${obsScenes.length}. Теперь выбери сцену в разделе «Клавиши».`);
    } catch (error) {
      if (sequence !== obsConnectSequence) return;
      obsSessionPassword = '';
      obsState = 'error'; obsError = friendlyObsError(error.message);
      toast(`OBS: ${obsError}`);
    } finally {
      if (sequence === obsConnectSequence) { renderIntegrations(); fillObsPanel(); updateActionHelp(); }
    }
  }
  function isTransientObsError(message) { return /ECONNREFUSED|ETIMEDOUT|ECONNRESET|connect|socket hang up|Таймаут|OBS не отвечает/i.test(String(message || '')); }
  function retryObsConnection(error, sequence) {
    if (sequence !== obsConnectSequence || !profile.integrations?.obs?.enabled) return;
    const delays = [1200, 2500, 5000, 10000, 20000, 30000];
    const delay = delays[Math.min(obsRetryAttempt, delays.length - 1)];
    obsRetryAttempt += 1;
    obsState = 'connecting';
    obsError = `${friendlyObsError(error)} Повторяю подключение автоматически.`;
    renderIntegrations(); fillObsPanel();
    clearTimeout(obsRetryTimer);
    obsRetryTimer = setTimeout(() => { obsRetryTimer = null; void autoConnectObs(); }, delay);
    renderIntegrations(); fillObsPanel();
  }
  async function autoConnectObs() {
    clearTimeout(obsRetryTimer); obsRetryTimer = null;
    if (!profile.integrations?.obs?.enabled || !localServiceReady) return;
    const sequence = ++obsConnectSequence;
    const endpoint = profile.obsConnection || { host: '127.0.0.1', port: 4455 };
    obsState = 'connecting'; renderIntegrations(); fillObsPanel();
    try {
      obsScenes = await requestObsScenes({ host: endpoint.host, port: endpoint.port });
      if (sequence !== obsConnectSequence) return;
      obsState = 'connected'; obsError = ''; obsRetryAttempt = 0;
    } catch (error) {
      if (sequence !== obsConnectSequence) return;
      obsSessionPassword = '';
      if (isTransientObsError(error.message)) retryObsConnection(error.message, sequence);
      else { obsState = 'error'; obsError = `Не удалось подключиться автоматически. ${friendlyObsError(error.message)}`; }
    }
    if (sequence === obsConnectSequence) { renderIntegrations(); fillObsPanel(); }
  }
  function validColor(v) { return /^#[0-9a-f]{6}$/i.test(v || ''); }
  function flushFields() {
    const k = keyData();
    k.label = $('keyLabel').value.trim() || `Клавиша ${selected}`;
    k.caption = $('keyCaption').value.trim();
    k.color = $('keyColor').value;
    k.icon = $('keyIcon').value.trim();
    k.iconSize = Number($('iconSize').value);
    k.iconRadius = Number($('iconRadius').value);
    k.accentEnabled = $('accentEnabled').checked;
    profile.meta.name = $('profileName').value.trim() || 'Мой профиль';
    try {
      const type = $('actionType').value;
      const config = JSON.parse($('actionConfig').value || '{}');
      k.action = { type, config };
      $('actionConfig').classList.remove('invalid');
      updateActionHelp();
    } catch (e) {
      $('actionConfig').classList.add('invalid');
      updateActionHelp(`Ошибка в JSON: ${e.message}. Изменения действия не сохранены, пока ошибка не исправлена.`);
      return false;
    }
    $('selectedTitle').textContent = k.label;
    $('keyHex').textContent = k.color.toUpperCase();
    renderGrid(); queueSave(); return true;
  }
  function setRgbFromInputs() {
    const animated = rgb => !(rgb.mode === 'solid' || rgb.enabled === false || Number(rgb.brightness) <= 0);
    const wasAnimated = animated(profile.rgb || {});
    profile.rgb = { enabled: $('rgbEnabled').checked, mode: $('rgbMode').value, color: $('rgbColor').value, brightness: Number($('ringBrightness').value) };
    profile.device.brightness = Number($('screenBrightness').value);
    $('ringBrightnessValue').textContent = `${profile.rgb.brightness}%`;
    queueSave();
    if (!d6Device) return;
    // A running animation reads profile.rgb on every frame, so colour and
    // brightness changes need no restart; static modes send one coalesced frame.
    if (animated(profile.rgb) !== wasAnimated || (animated(profile.rgb) && !rgbAnimationTimer)) startRgbAnimation();
    else if (!animated(profile.rgb)) requestRgbFrame();
  }
  function fillRgb() {
    const rgb = profile.rgb || {};
    $('screenBrightness').value = profile.device?.brightness ?? 100;
    $('brightnessValue').textContent = `${$('screenBrightness').value}%`;
    $('rgbEnabled').checked = rgb.enabled !== false;
    $('rgbMode').value = rgb.mode || 'rainbow';
    $('rgbColor').value = validColor(rgb.color) ? rgb.color : '#7c6cff';
    $('rgbHex').textContent = $('rgbColor').value.toUpperCase();
    $('ringBrightness').value = rgb.brightness ?? 100;
    $('ringBrightnessValue').textContent = `${$('ringBrightness').value}%`;
  }
  async function downloadProfile() {
    if (!flushFields()) { showPage('keys'); showTab('action'); toast('Сначала исправь ошибку в JSON действия'); return; }
    profile.meta.name = $('profileName').value.trim() || 'Мой профиль';
    profile.meta.updatedAt = new Date().toISOString();
    const exportProfile = structuredClone(profile);
    try {
      const allKeyPages = [exportProfile.keys, ...(exportProfile.pages || []).map(page => page.keys)];
      const allImages = [exportProfile.wallpaper, ...allKeyPages.flatMap(keys => Object.values(keys || {}))];
      for (const owner of allImages) {
        const image = owner?.image;
        if (!image || /^data:/i.test(image)) continue;
        const response = await fetch(image);
        if (!response.ok) throw new Error('Не удалось загрузить сохранённую картинку профиля');
        owner.image = await blobAsDataUrl(await response.blob());
      }
    } catch (error) { toast(error.message || 'Не удалось подготовить профиль для экспорта'); return; }
    const data = new Blob([JSON.stringify(exportProfile, null, 2)], { type: 'application/vnd.fifine.d6-profile+json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(data);
    a.download = `${safeFilename(profile.meta.name)}.d6profile`;
    document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
    toast('Профиль сохранён в файл вместе с картинками');
  }
  function safeFilename(s) { return (s || 'd6-profile').replace(/[^\p{L}\p{N}_ -]/gu, '').trim().replace(/\s+/g, '-').slice(0, 50) || 'd6-profile'; }
  async function importProfile(file) {
    try {
      const imported = normalizeProfile(JSON.parse(await file.text()));
      if (/^data:image\//i.test(imported.wallpaper.image || '')) {
        const blob = await (await fetch(imported.wallpaper.image)).blob();
        const saved = await uploadImageAsset(blob, imported.wallpaper.imageName || 'panorama');
        imported.wallpaper.image = saved.image;
      }
      for (const page of imported.pages || []) for (const key of Object.values(page.keys || {})) {
        if (/^data:image\//i.test(key.image || '')) key.image = (await uploadImageAsset(await (await fetch(key.image)).blob(), key.imageName || 'key-image')).image;
      }
      const importedActive = imported.pages?.find(page => page.id === imported.activePageId);
      if (importedActive) imported.keys = importedActive.keys;
      profile = imported; selected = 1;
      $('profileName').value = profile.meta.name || 'Мой профиль';
      fillRgb(); fillInspector(); renderGrid(); renderDeckPages(); queueSave();
      if (obsState !== 'connected') void autoConnectObs();
      toast('Профиль загружен. Изменения автоматически появятся на подключённом D6.');
    } catch (err) { toast(`Не удалось открыть профиль: ${err.message}`); }
  }
  const actionPresets = {
    discord: [
      { label: 'Вкл/выкл микрофон', type: 'discord', config: { mac: 'Command+Shift+M', windows: 'Ctrl+Shift+M' }, caption: 'MIC' },
      { label: 'Вкл/выкл звук', type: 'discord', config: { mac: 'Command+Shift+D', windows: 'Ctrl+Shift+D' }, caption: 'DEAFEN' },
      { label: 'Открыть канал', type: 'url', config: { url: 'https://discord.com/channels/SERVER_ID/CHANNEL_ID' } }
    ]
  };
  function renderActionPresets() {
    const root = $('actionPresets');
    root.replaceChildren();
    for (const preset of actionPresets[$('actionType').value] || []) {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'mini-chip'; button.textContent = preset.label;
      button.addEventListener('click', () => applyActionPreset(preset));
      root.append(button);
    }
  }
  function applyActionPreset(preset) {
    $('actionType').value = preset.type;
    writeConfig(structuredClone(preset.config));
    if (preset.caption && !$('keyCaption').value.trim()) $('keyCaption').value = preset.caption;
    flushFields();
    refreshActionUi();
  }
  async function pickApp(platformKey, input) {
    if (!localServiceReady) { toast('Выбор программы доступен в приложении D6 Studio'); return; }
    try {
      const response = await fetch('/api/pick-app', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-D6-Token': sessionToken }, body: JSON.stringify({ currentPath: input.value }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Не удалось выбрать программу');
      if (result.canceled) return;
      const config = readConfig() || {};
      config[platformKey] = { path: result.path, name: result.name };
      writeConfig(config); flushFields(); input.readOnly = false; input.value = result.path; updateActionHelp();
      const key = keyData(); key.appIcon = null; key.appIconName = result.name; key.icon = ''; key.iconId = null; clearPackedIcon(key);
      updateImageField(key); saveProfileNow(); renderGrid();
      toast(`Выбрано: ${result.name}`);
      void loadPickedAppIcon(result.path, result.name, platformKey, key);
    } catch (error) { toast(error.message || 'Не удалось выбрать программу'); }
  }
  function renderStoreAppChoices() {
    const root = $('storeAppList'), empty = $('storeAppEmpty'), query = $('storeAppSearch').value.trim().toLocaleLowerCase();
    root.replaceChildren();
    const matches = (cachedStoreApps || []).filter(app => `${app.name} ${app.appId}`.toLocaleLowerCase().includes(query));
    for (const app of matches) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'store-app-option'; button.setAttribute('role', 'option');
      const name = document.createElement('b'); name.textContent = app.name;
      const id = document.createElement('small'); id.textContent = app.appId;
      button.append(name, id); button.addEventListener('click', () => chooseStoreApp(app)); root.append(button);
    }
    empty.hidden = matches.length > 0;
    empty.textContent = matches.length ? '' : query ? 'Ничего не найдено.' : 'Windows не нашла установленных приложений Microsoft Store.';
  }
  async function openStoreAppPicker(platformKey, input) {
    if (!localServiceReady) { toast('Выбор приложений Microsoft Store доступен в приложении D6 Studio'); return; }
    storeAppTarget = { platformKey, input };
    $('storeAppModal').hidden = false;
    $('storeAppSearch').value = '';
    $('storeAppList').replaceChildren();
    $('storeAppEmpty').hidden = false; $('storeAppEmpty').textContent = 'Загружаю список приложений…';
    try {
      if (!cachedStoreApps) {
        const response = await fetch('/api/store-apps', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-D6-Token': sessionToken }, body: '{}' });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Не удалось получить список приложений');
        cachedStoreApps = Array.isArray(result.apps) ? result.apps : [];
      }
      renderStoreAppChoices(); $('storeAppSearch').focus();
    } catch (error) {
      closeStoreAppPicker(); toast(error.message || 'Не удалось загрузить приложения Microsoft Store');
    }
  }
  function chooseStoreApp(app) {
    if (!storeAppTarget) return;
    const { platformKey, input } = storeAppTarget;
    const config = readConfig() || {};
    config[platformKey] = { appId: app.appId, name: app.name };
    writeConfig(config); flushFields(); input.value = app.name; input.readOnly = true; updateActionHelp();
    const key = keyData(); key.appIcon = null; key.appIconName = app.name; key.icon = '▣'; key.iconId = null; clearPackedIcon(key);
    updateImageField(key); saveProfileNow(); renderGrid(); queueDeviceSync();
    closeStoreAppPicker(); toast(`Выбрано: ${app.name}`);
  }
  function closeStoreAppPicker() { $('storeAppModal').hidden = true; storeAppTarget = null; }
  async function loadPickedAppIcon(appPath, appName, platformKey, key) {
    // Let macOS finish closing its native file picker before extracting the app's saved icon.
    await new Promise(resolve => setTimeout(resolve, 700));
    try {
      const response = await fetch('/api/app-icon', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-D6-Token': sessionToken }, body: JSON.stringify({ path: appPath }) });
      if (!response.ok) return;
      const result = await response.json();
      const saved = key.action?.config?.[platformKey];
      const savedPath = typeof saved === 'string' ? saved : saved?.path || '';
      if (savedPath !== appPath) return;
      if (result.icon) key.appIcon = result.icon;
      key.appIconName = appName;
      if (key === keyData()) updateImageField(key);
      saveProfileNow(); renderGrid(); queueDeviceSync();
    } catch { queueDeviceSync(); }
  }
  async function loadProgramIcons() {
    const platformKey = localPlatform === 'windows' ? 'windows' : localPlatform === 'mac' ? 'mac' : '';
    if (!platformKey || !localServiceReady) return;
    const missing = Object.values(profile.keys).filter(key => key.action?.type === 'app' && !key.appIcon);
    let changed = false;
    await Promise.all(missing.map(async key => {
      const selectedApp = key.action?.config?.[platformKey];
      const appPath = typeof selectedApp === 'string' ? selectedApp : selectedApp?.path || '';
      if (!appPath) return;
      try {
        const response = await fetch('/api/app-icon', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-D6-Token': sessionToken }, body: JSON.stringify({ path: appPath }) });
        if (!response.ok) return;
        const result = await response.json();
        if (result.icon) { key.appIcon = result.icon; key.appIconName = selectedApp?.name || 'программы'; changed = true; }
      } catch {}
    }));
    if (changed) {
      saveProfileNow(); renderGrid(); queueDeviceSync();
      if (profile.keys[String(selected)]) updateImageField(keyData());
    }
  }
  function onActionTypeChange() {
    const type = $('actionType').value;
    const config = structuredClone(defaultsByAction[type]);
    if (type === 'page') config.pageId = profile.pages.find(page => page.id !== profile.activePageId)?.id || profile.pages[0]?.id || '';
    if (type === 'obs') config.websocket = { ...config.websocket, ...(profile.obsConnection || {}) };
    writeConfig(config);
    flushFields();
    refreshActionUi();
  }
  function wire() {
    $('storeAppClose').addEventListener('click', closeStoreAppPicker);
    $('storeAppModal').addEventListener('click', event => { if (event.target.matches('[data-store-app-close]')) closeStoreAppPicker(); });
    $('storeAppSearch').addEventListener('input', renderStoreAppChoices);
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && !$('storeAppModal').hidden) closeStoreAppPicker(); });
    document.querySelectorAll('.nav-item').forEach(item => item.addEventListener('click', () => showPage(item.dataset.page)));
    document.addEventListener('click', event => {
      const target = event.target.closest('[data-goto]');
      if (!target) return;
      event.preventDefault(); showPage(target.dataset.goto);
    });
    document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => showTab(tab.dataset.tab)));
    window.addEventListener('hashchange', () => showPage(location.hash.slice(1)));

    $('profileName').addEventListener('input', () => { profile.meta.name = $('profileName').value; queueSave(); });
    ['keyLabel', 'keyCaption', 'keyIcon'].forEach(id => $(id).addEventListener('input', () => {
      if (id === 'keyIcon') { keyData().iconId = null; clearPackedIcon(keyData()); }
      flushFields();
      if (id === 'keyIcon') { updateImageField(keyData()); updateIconSelection(); }
    }));
    $('accentEnabled').addEventListener('change', flushFields);
    $('keyColor').addEventListener('input', flushFields);
    ['iconSize', 'iconRadius'].forEach(id => $(id).addEventListener('input', () => {
      $(`${id}Value`).textContent = `${$(id).value}%`;
      flushFields();
    }));
    $('actionType').addEventListener('change', onActionTypeChange);
    $('connectObsButton').addEventListener('click', connectObs);
    $('connectTelegramButton').addEventListener('click', connectTelegram);
    ['telegramApiId', 'telegramApiHash', 'telegramPhone'].forEach(id => $(id).addEventListener('keydown', e => { if (e.key === 'Enter') connectTelegram(); }));
    $('telegramCode').addEventListener('keydown', e => { if (e.key === 'Enter') verifyTelegramCode(); });
    $('telegramPassword').addEventListener('keydown', e => { if (e.key === 'Enter') verifyTelegramPassword(); });
    $('verifyTelegramCodeButton').addEventListener('click', verifyTelegramCode);
    $('verifyTelegramPasswordButton').addEventListener('click', verifyTelegramPassword);
    $('refreshTelegramChatsButton').addEventListener('click', refreshTelegramChats);
    $('disconnectTelegramButton').addEventListener('click', disconnectTelegram);
    $('obsPassword').addEventListener('keydown', e => { if (e.key === 'Enter') connectObs(); });
    $('discordEnabled').addEventListener('change', () => { profile.integrations.discord.enabled = $('discordEnabled').checked; queueSave(); renderIntegrations(); if ($('actionType').value === 'discord') renderActionForm(); });
    $('obsActionSelect').addEventListener('change', updateObsConfig);
    $('obsSceneSelect').addEventListener('change', updateObsConfig);
    $('obsInputName').addEventListener('input', () => { clearTimeout(wire.inputTimer); wire.inputTimer = setTimeout(updateObsConfig, 300); });
    $('actionConfig').addEventListener('input', () => {
      try { JSON.parse($('actionConfig').value || '{}'); $('actionConfig').classList.remove('invalid'); }
      catch { $('actionConfig').classList.add('invalid'); }
      clearTimeout(wire.actionTimer);
      wire.actionTimer = setTimeout(() => { if (flushFields()) { renderActionForm(); fillObsPanel(); } }, 500);
    });
    $('imageFile').addEventListener('change', async (e) => {
      const file = e.target.files?.[0]; e.target.value = ''; if (!file) return;
      if (!file.type.startsWith('image/')) { toast('Выбери файл с картинкой: PNG, JPG или GIF'); return; }
      try {
        const saved = await uploadImageAsset(file, file.name);
        keyData().image = saved.image; keyData().imageName = file.name; keyData().imageTransform = { rotation: 0, flipX: false, flipY: false }; delete keyData().imagePackId; delete keyData().imagePackFile; updateImageField(keyData()); updateImageTransformControls(keyData()); saveProfileNow(); renderGrid(); queueDeviceSync(); toast('Картинка добавлена');
      } catch (error) { toast(error.message || 'Не удалось сохранить картинку'); }
    });
    $('rotateImageLeft').addEventListener('click', () => updateImageTransform({ rotation: ((Number(keyData().imageTransform?.rotation || 0) - 90) % 360 + 360) % 360 }));
    $('rotateImageRight').addEventListener('click', () => updateImageTransform({ rotation: (Number(keyData().imageTransform?.rotation || 0) + 90) % 360 }));
    $('flipImageHorizontal').addEventListener('click', () => updateImageTransform({ flipX: !keyData().imageTransform?.flipX }));
    $('flipImageVertical').addEventListener('click', () => updateImageTransform({ flipY: !keyData().imageTransform?.flipY }));
    $('removeImage').addEventListener('click', () => {
      const k = keyData(); k.image = null; delete k.imageName; delete k.imagePackId; delete k.imagePackFile;
      k.imageTransform = { rotation: 0, flipX: false, flipY: false };
      updateImageField(k); updateImageTransformControls(k); saveProfileNow(); renderGrid(); queueDeviceSync();
    });
    $('restoreAppIcon').addEventListener('click', () => {
      const k = keyData(); k.image = null; delete k.imageName; delete k.imagePackId; delete k.imagePackFile; k.icon = ''; k.iconId = null;
      k.imageTransform = { rotation: 0, flipX: false, flipY: false };
      clearPackedIcon(k);
      updateImageField(k); updateImageTransformControls(k); saveProfileNow(); renderGrid(); queueDeviceSync(); toast('Иконка программы восстановлена');
    });
    ['rgbEnabled', 'rgbMode', 'rgbColor', 'ringBrightness', 'screenBrightness'].forEach(id => $(id).addEventListener('input', () => {
      if (id === 'screenBrightness') $('brightnessValue').textContent = `${$('screenBrightness').value}%`;
      if (id === 'rgbColor') $('rgbHex').textContent = $('rgbColor').value.toUpperCase();
      setRgbFromInputs();
      if (id === 'ringBrightness') $('ringBrightnessValue').textContent = `${$('ringBrightness').value}%`;
    }));
    $('screenBrightness').addEventListener('change', () => { if (!d6Device) return; const value = Number($('screenBrightness').value); sendBrightness(value).then(() => { lastSentBrightness = value; }).catch(showDeviceError); });
    $('exportButton').addEventListener('click', downloadProfile);
    $('importButton').addEventListener('click', () => $('importFile').click());
    $('importFile').addEventListener('change', e => { const f = e.target.files?.[0]; if (f) importProfile(f); e.target.value = ''; });
    $('importIconPackButton').addEventListener('click', () => $('iconPackFile').click());
    $('iconPackFile').addEventListener('change', e => { const file = e.target.files?.[0]; if (file) void importStreamDeckIconPack(file); e.target.value = ''; });
    $('iconSearch').addEventListener('input', () => { clearTimeout(wire.iconSearchTimer); wire.iconSearchTimer = setTimeout(renderIconLibrary, 120); });
    wireIconLibrary();
    $('panoramaEnabled').addEventListener('change', () => {
      if (dirty && !flushFields()) { updatePanoramaControls(); return; }
      if ($('panoramaEnabled').checked && !profile.wallpaper.image) { toast('Сначала выбери общее изображение'); updatePanoramaControls(); return; }
      profile.wallpaper.enabled = $('panoramaEnabled').checked;
      updatePanoramaControls(); saveProfileNow(); renderGrid(); queueDeviceSync(80);
      if (profile.wallpaper.enabled) toast('Режим единого полотна включён');
    });
    $('panoramaImageFile').addEventListener('change', async e => {
      const file = e.target.files?.[0]; e.target.value = ''; if (!file) return;
      if (!file.type.startsWith('image/')) { toast('Выбери PNG, JPG или GIF'); return; }
      if (dirty && !flushFields()) return;
      $('panoramaImageName').textContent = 'Сохраняю файл…';
      try {
        const saved = await uploadImageAsset(file, file.name);
        profile.wallpaper = { enabled: true, image: saved.image, imageName: file.name };
        updatePanoramaControls(); saveProfileNow(); renderGrid(); queueDeviceSync(80);
        toast('Общее изображение применено ко всем 15 экранам');
      } catch (error) { updatePanoramaControls(); toast(error.message || 'Не удалось загрузить изображение'); }
    });
    $('removePanoramaImage').addEventListener('click', () => {
      if (dirty && !flushFields()) return;
      profile.wallpaper = { enabled: false, image: null, imageName: '' };
      updatePanoramaControls(); saveProfileNow(); renderGrid(); queueDeviceSync(80); toast('Режим общего изображения выключен');
    });
    $('resetButton').addEventListener('click', () => {
      if (!confirm('Вернуть все 15 клавиш к примеру? Текущие действия, подписи и картинки будут удалены. Если раскладка нужна, сначала нажми «Сохранить в файл».')) return;
      const keepIntegrations = profile.integrations, keepObs = profile.obsConnection;
      profile = freshProfile(); profile.integrations = keepIntegrations; profile.obsConnection = keepObs;
      selected = 1; $('profileName').value = profile.meta.name; fillRgb(); fillInspector(); renderGrid(); queueSave(); toast('Клавиши сброшены к примеру');
    });
    $('connectButton').addEventListener('click', connectDevice);
    $('applyButton').addEventListener('click', () => applyProfileToDevice({ force: true }));
    $('sendFromDevice').addEventListener('click', () => applyProfileToDevice({ force: true }));
    window.addEventListener('beforeunload', () => { if (!dirty) return; try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch {} });
  }
  function setDeviceState(kind, detail) {
    deviceStatus = kind === 'connected' ? 'connected' : kind === 'error' ? 'error' : 'off';
    const box = document.querySelector('.device-state');
    box.classList.remove('connected', 'error', 'ready');
    box.classList.add(kind || (localServiceReady ? 'ready' : 'off'));
    const card = $('connectCard');
    card.classList.toggle('connected', kind === 'connected');
    card.classList.toggle('error', kind === 'error');
    $('deviceDetail').textContent = detail;
    $('connectButton').textContent = d6Device ? 'Отключить D6' : deviceConnecting && kind !== 'error' ? 'Подключаю…' : kind === 'error' ? 'Попробовать снова' : 'Подключить D6';
    $('connectButton').classList.toggle('primary', !d6Device);
    $('connectButton').classList.toggle('quiet', !!d6Device);
    $('connectHelp').textContent = d6Device
      ? 'Картинки и подписи обновляются автоматически при подключении и после изменений.'
      : kind === 'error'
        ? 'Проверь кабель USB-C, закрой другие программы для D6 (например, фирменную FIFINE) и попробуй снова.'
        : localServiceReady
          ? 'Studio подключится сама, если D6 уже разрешён. При первом подключении нажми «Подключить D6» и подтверди устройство.'
          : 'Подключение к D6 доступно только в приложении D6 Studio.';
    updateStatus();
  }
  function frame(cmd, extra = [], size = 1024) {
    const out = new Uint8Array(size);
    out.set([0x43, 0x52, 0x54, 0, 0]);
    out.set(cmd, 5);
    out.set(extra, 5 + cmd.length);
    return out;
  }
  async function sendFrame(data) {
    if (!d6Device?.opened) throw new Error('D6 не подключён');
    const write = deviceWriteQueue.then(() => {
      if (!d6Device?.opened) throw new Error('D6 не подключён');
      return d6Device.sendReport(0, data);
    });
    deviceWriteQueue = write.catch(() => {});
    await write;
  }
  function hexRgb(hex) {
    const value = (hex || '#7c6cff').replace('#', '');
    return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
  }
  function hslRgb(h, s = 1, l = 0.5) {
    const hue = ((h % 1) + 1) % 1;
    const f = n => {
      const k = (n + hue * 12) % 12;
      const a = s * Math.min(l, 1 - l);
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    return [f(0), f(8), f(4)];
  }
  function ringColors(time) {
    const rgb = profile.rgb || {};
    const base = hexRgb(rgb.color);
    const count = 23, phase = time / 7000;
    if (rgb.enabled === false || Number(rgb.brightness) <= 0) return Array.from({ length: count }, () => [0, 0, 0]);
    return Array.from({ length: count }, (_, i) => {
      if (rgb.mode === 'rainbow') return hslRgb(i / count + phase * 0.12);
      if (rgb.mode === 'circle') return hslRgb(i / count * 2 + phase * 0.22, 0.95, 0.42);
      if (rgb.mode === 'buffer') {
        const head = Math.floor(time / 180) % count;
        const distance = (head - i + count) % count;
        return base.map(v => Math.round(v * ([1, 0.72, 0.4, 0.16, 0.04][distance] || 0.02)));
      }
      if (rgb.mode === 'meteor') {
        const head = Math.floor(time / 140) % count;
        const distance = (head - i + count) % count;
        const factor = distance === 0 ? 1 : distance === 1 ? 0.78 : distance === 2 ? 0.5 : distance === 3 ? 0.24 : 0.025;
        return base.map(v => Math.round(v * factor));
      }
      return base;
    }).map(color => color.map(v => Math.max(0, Math.min(255, Math.round(v * (Number(rgb.brightness ?? 100) / 100))))));
  }
  async function sendRgbFrame(time = Date.now()) {
    if (!d6Device?.opened) return;
    if (deviceImageTransferRunning) { await deviceImageTransferQueue; time = Date.now(); }
    // Report 0 is passed separately; payload is CRT, command 0x41, brightness, mode 0x12, then 23 RGB triplets.
    const report = new Uint8Array(1024);
    // The D6 plugin protocol uses 100 for full brightness (not 255).
    report.set([0x43, 0x52, 0x54, 0x41, Math.max(0, Math.min(100, Math.round(Number(profile.rgb?.brightness ?? 100)))), 18]);
    const colors = ringColors(time);
    colors.forEach((color, i) => report.set(color, 6 + i * 3));
    await sendFrame(report);
  }
  // Coalesce static RGB updates: dragging a slider fires dozens of events per
  // second, but only the latest colour needs to reach the ring.
  let rgbFrameQueued = false;
  function requestRgbFrame() {
    if (!d6Device || isApplyingProfile) return;
    if (rgbFramePending) { rgbFrameQueued = true; return; }
    rgbFramePending = true;
    sendRgbFrame(Date.now()).catch(showDeviceError).finally(() => {
      rgbFramePending = false;
      if (rgbFrameQueued) { rgbFrameQueued = false; requestRgbFrame(); }
    });
  }
  function startRgbAnimation() {
    clearInterval(rgbAnimationTimer);
    rgbAnimationTimer = null;
    if (!d6Device) return;
    const mode = profile.rgb?.mode || 'rainbow';
    if (mode === 'solid' || profile.rgb?.enabled === false || Number(profile.rgb?.brightness) <= 0) { requestRgbFrame(); return; }
    // ~30 fps; a frame is skipped while the previous one is still in the USB queue.
    rgbAnimationTimer = setInterval(() => {
      if (!d6Device || isApplyingProfile || rgbFramePending) return;
      rgbFramePending = true;
      sendRgbFrame(Date.now()).catch(showDeviceError).finally(() => { rgbFramePending = false; });
    }, 33);
  }
  function isGifImage(source) { return /^data:image\/gif(?:[;,])/i.test(source || '') || /\.gif(?:[?#]|$)/i.test(source || ''); }
  function gifDelayMs(frame) {
    const duration = Number(frame?.duration);
    return Math.max(50, Math.min(5000, Math.round((Number.isFinite(duration) && duration > 0 ? duration : 100_000) / 1000)));
  }
  async function gifDecoderState(source) {
    let state = gifDecoderCache.get(source);
    if (!state) {
      state = { ready: null, decoder: null, frameCount: 0, frameIndex: 0, currentFrame: null, nextAt: 0, advancing: false };
      state.ready = (async () => {
        if (typeof ImageDecoder === 'undefined' || !await ImageDecoder.isTypeSupported('image/gif')) throw new Error('В этой версии Electron нет декодера GIF');
        const bytes = await (await fetch(source)).arrayBuffer();
        const decoder = new ImageDecoder({ data: new Uint8Array(bytes), type: 'image/gif' });
        await decoder.tracks.ready;
        const frameCount = decoder.tracks.selectedTrack?.frameCount || 0;
        if (!frameCount || frameCount > 1000) { decoder.close(); throw new Error('В GIF нет кадров или их слишком много'); }
        const decoded = await decoder.decode({ frameIndex: 0 });
        state.decoder = decoder; state.frameCount = frameCount; state.currentFrame = decoded.image;
        state.nextAt = performance.now() + gifDelayMs(decoded.image);
        return state;
      })();
      gifDecoderCache.set(source, state);
    }
    return state.ready;
  }
  async function loadDeviceImage(source) {
    if (isGifImage(source)) {
      try { return (await gifDecoderState(source)).currentFrame; } catch (error) { console.warn('[D6 Studio] GIF decoder unavailable; using first frame:', error); }
    }
    let cached = deviceImageCache.get(source);
    if (!cached) {
      const image = new Image();
      const ready = new Promise((resolve, reject) => { image.onload = () => resolve(image); image.onerror = () => reject(new Error('Не удалось загрузить изображение клавиши')); });
      cached = { image, ready };
      deviceImageCache.set(source, cached);
      image.src = source;
    }
    return cached.ready;
  }
  async function advanceGifFrame(state) {
    if (state.frameCount < 2 || state.advancing || performance.now() < state.nextAt) return false;
    state.advancing = true;
    try {
      let changed = false, now = performance.now(), decoded;
      // HID uploads can take longer than one GIF frame. Skip expired frames
      // instead of displaying them late and making the animation trail behind.
      for (let skipped = 0; now >= state.nextAt && skipped < state.frameCount; skipped++) {
        const nextIndex = (state.frameIndex + 1) % state.frameCount;
        decoded = await state.decoder.decode({ frameIndex: nextIndex });
        state.currentFrame?.close?.();
        state.currentFrame = decoded.image; state.frameIndex = nextIndex;
        state.nextAt += gifDelayMs(decoded.image);
        changed = true; now = performance.now();
      }
      return changed;
    } finally { state.advancing = false; }
  }
  function sendImageToScreen(bytes, screenId) {
    const transfer = deviceImageTransferQueue.then(async () => {
      deviceImageTransferRunning = true;
      try {
        await sendFrame(frame([0x42,0x41,0x54], [0,0,(bytes.length >> 8) & 255,bytes.length & 255,screenId]));
        for (let offset = 0; offset < bytes.length; offset += 1024) {
          const chunk = new Uint8Array(1024); chunk.set(bytes.subarray(offset, offset + 1024)); await sendFrame(chunk);
        }
        await sendFrame(frame([0x53,0x54,0x50]));
      } finally { deviceImageTransferRunning = false; }
    });
    deviceImageTransferQueue = transfer.catch(() => {});
    return transfer;
  }
  // Canvases are reused between GIF frames instead of allocating 16 new ones each time.
  const panoramaCanvas = document.createElement('canvas'); panoramaCanvas.width = 560; panoramaCanvas.height = 336;
  const panoramaTiles = Array.from({ length: 15 }, () => { const c = document.createElement('canvas'); c.width = 112; c.height = 112; return c; });
  async function panoramaTileJpegs(source) {
    const image = await loadDeviceImage(source);
    const sourceW = image.naturalWidth || image.displayWidth || image.width, sourceH = image.naturalHeight || image.displayHeight || image.height;
    const fullWidth = 560, fullHeight = 336, scale = Math.max(fullWidth / sourceW, fullHeight / sourceH);
    const fullContext = panoramaCanvas.getContext('2d');
    fullContext.clearRect(0, 0, fullWidth, fullHeight);
    fullContext.drawImage(image, (fullWidth - sourceW * scale) / 2, (fullHeight - sourceH * scale) / 2, sourceW * scale, sourceH * scale);
    // Encode all 15 tiles in parallel; the browser compresses them off the main thread.
    return Promise.all(panoramaTiles.map(async (tile, index) => {
      const context = tile.getContext('2d');
      context.setTransform(-1, 0, 0, -1, 112, 112);
      context.drawImage(panoramaCanvas, (index % 5) * 112, Math.floor(index / 5) * 112, 112, 112, 0, 0, 112, 112);
      const blob = await new Promise(resolve => tile.toBlob(resolve, 'image/jpeg', 0.82));
      if (!blob) throw new Error('Не удалось подготовить изображение для экрана D6');
      return new Uint8Array(await blob.arrayBuffer());
    }));
  }
  function keyHasGif(key) {
    return isGifImage(key?.image) || isGifImage(key?.iconImage);
  }
  function stopGifAnimation() {
    gifAnimationGeneration++;
    clearInterval(gifAnimationTimer);
    gifAnimationTimer = null;
  }
  async function startGifAnimation() {
    stopGifAnimation();
    const generation = gifAnimationGeneration;
    const wallpaper = profile.wallpaper;
    if (d6Device && wallpaper?.enabled && wallpaper.image) {
      if (!isGifImage(wallpaper.image)) return;
      const state = await gifDecoderState(wallpaper.image).catch(error => { console.warn('[D6 Studio] Cannot decode panorama GIF:', error); return null; });
      if (generation !== gifAnimationGeneration || !d6Device?.opened || !state || state.frameCount < 2) return;
      const keyToScreen = [11,12,13,14,15,6,7,8,9,10,1,2,3,4,5];
      gifAnimationTimer = setInterval(async () => {
        if (!d6Device?.opened || isApplyingProfile || gifAnimationRunning) return;
        gifAnimationRunning = true;
        try {
          if (await advanceGifFrame(state)) {
            const tiles = await panoramaTileJpegs(wallpaper.image);
            // Many GIFs only move in part of the frame: skip tiles whose pixels did not change.
            for (let index = 0; index < 15 && d6Device?.opened && !isApplyingProfile; index++) {
              if (sameBytes(tiles[index], lastScreenBytes[index])) continue;
              await sendImageToScreen(tiles[index], keyToScreen[index]);
              lastScreenBytes[index] = tiles[index];
            }
          }
        } catch (error) { if (d6Device?.opened) showDeviceError(error); }
        finally { gifAnimationRunning = false; }
      }, 50);
      return;
    }
    if (!d6Device || !Object.values(profile.keys).some(keyHasGif)) return;
    const sources = [...new Set(Object.values(profile.keys).flatMap(key => [key?.image, key?.iconImage]).filter(isGifImage))];
    const states = await Promise.all(sources.map(source => gifDecoderState(source).catch(error => { console.warn('[D6 Studio] Cannot decode GIF:', error); return null; })));
    if (generation !== gifAnimationGeneration || !d6Device?.opened) return;
    const stateBySource = new Map(sources.map((source, index) => [source, states[index]]));
    if (!states.some(state => state?.frameCount > 1)) return;
    const keyToScreen = [11,12,13,14,15,6,7,8,9,10,1,2,3,4,5];
    gifAnimationTimer = setInterval(async () => {
      if (!d6Device?.opened || isApplyingProfile || gifAnimationRunning) return;
      gifAnimationRunning = true;
      try {
        const changedSources = new Set();
        for (const [source, state] of stateBySource) {
          if (state && await advanceGifFrame(state)) changedSources.add(source);
        }
        if (!changedSources.size) return;
        const indexes = [];
        for (let index = 0; index < 15; index++) {
          const key = profile.keys[String(index + 1)];
          if ([key?.image, key?.iconImage].some(source => changedSources.has(source))) indexes.push(index);
        }
        // Encode every animated key first (in parallel), then stream them over USB.
        const frames = await Promise.all(indexes.map(index => profileKeyJpeg(profile.keys[String(index + 1)], 0.82)));
        for (let i = 0; i < indexes.length; i++) {
          const index = indexes[i];
          if (!d6Device?.opened || isApplyingProfile) break;
          if (sameBytes(frames[i], lastScreenBytes[index])) continue;
          await sendImageToScreen(frames[i], keyToScreen[index]);
          lastScreenBytes[index] = frames[i];
        }
      } catch (error) { if (d6Device?.opened) showDeviceError(error); }
      finally { gifAnimationRunning = false; }
    }, 50);
  }
  async function sendBrightness(value) {
    const n = Math.max(0, Math.min(100, Math.round(value)));
    await sendFrame(frame([0x4c, 0x49, 0x47], [0, 0, n]));
  }
  function reportLength(device, kind, reportId) {
    const all = [];
    const visit = xs => xs.forEach(x => { all.push(x); visit(x.children || []); });
    visit(device.collections);
    const prop = kind === 'output' ? 'outputReports' : 'inputReports';
    const collection = all.find(x => x.usagePage === 0xffa0 && (x[prop] || []).length) || all.find(x => (x[prop] || []).length);
    const reports = collection?.[prop].filter(x => x.reportId === reportId) || [];
    if (!reports.length) return null;
    return Math.ceil(reports.reduce((sum, r) => sum + r.items.reduce((bits, item) => bits + item.reportSize * item.reportCount, 0), 0) / 8);
  }
  async function attachDevice(device) {
    if (!device || d6Device || deviceConnecting) return;
    const button = $('connectButton');
    deviceConnecting = true;
    button.disabled = true;
    setDeviceState('', 'Подключаю…');
    try {
      await device.open();
      const outSize = reportLength(device, 'output', 0);
      if (outSize !== 1024) throw new Error(`D6 сообщил размер выходного HID-отчёта ${outSize ?? 'неизвестен'}, ожидалось 1024 байта`);
      d6Device = device;
      resetDeviceScreenState();
      device.addEventListener('inputreport', onD6Input);
      ensureHidListeners();
      deviceConnecting = false;
      setDeviceState('connected', 'Подключён');
      await sendFrame(frame([0x44, 0x49, 0x53]));
      await sendBrightness(profile.device?.brightness ?? 100);
      await sendFrame(frame([0x43, 0x4c, 0x45], [0, 0, 0, 0xff]));
      await sendFrame(frame([0x53, 0x54, 0x50]));
      deviceHeartbeatTimer = setInterval(() => { if (!deviceImageTransferRunning) sendFrame(frame([0x43,0x4f,0x4e,0x4e,0x45,0x43,0x54])).catch(showDeviceError); }, 8000);
      await applyProfileToDevice({ force: true });
    } catch (e) {
      if (device.opened) try { await device.close(); } catch {}
      clearInterval(deviceHeartbeatTimer); deviceHeartbeatTimer = null;
      clearInterval(rgbAnimationTimer); rgbAnimationTimer = null;
      stopGifAnimation();
      d6Device = null; deviceConnecting = false; showDeviceError(e);
    } finally {
      deviceConnecting = false;
      button.disabled = false;
      if (d6Device) setDeviceState('connected', 'Подключён');
    }
  }
  function ensureHidListeners() {
    if (hidListenersReady || !navigator.hid) return;
    navigator.hid.addEventListener('disconnect', onD6Disconnect);
    navigator.hid.addEventListener('connect', onD6Connect);
    hidListenersReady = true;
  }
  async function autoConnectDevice(attempt = 0) {
    if (!localServiceReady || !navigator.hid || d6Device || deviceConnecting || autoConnectScanning) return;
    ensureHidListeners();
    autoConnectScanning = true;
    try {
      const known = await navigator.hid.getDevices();
      const device = known.find(d => d.vendorId === 0x3142 && d.productId === 0x0060);
      if (device && !d6Device) await attachDevice(device);
      else if (!device && attempt < 3) setTimeout(() => void autoConnectDevice(attempt + 1), 900);
    } catch (error) {
      console.warn('[D6 Studio] automatic D6 connection failed:', error);
    } finally {
      autoConnectScanning = false;
    }
  }
  function onD6Connect(event) {
    if (event.device.vendorId === 0x3142 && event.device.productId === 0x0060) void autoConnectDevice();
  }
  async function connectDevice() {
    if (d6Device) {
      try { await sendFrame(frame([0x48, 0x41, 0x4e])); await d6Device.close(); } catch {}
      clearInterval(deviceHeartbeatTimer); deviceHeartbeatTimer = null;
      clearInterval(rgbAnimationTimer); rgbAnimationTimer = null;
      stopGifAnimation();
      d6Device = null; setDeviceState('', 'Не подключён'); toast('D6 отключён'); return;
    }
    if (deviceConnecting) return;
    if (!navigator.hid) { toast('Подключение по USB доступно только в приложении D6 Studio'); return; }
    if (!localServiceReady) { toast('Подключение к D6 доступно только в приложении D6 Studio'); return; }
    const button = $('connectButton');
    button.disabled = true; deviceConnecting = true; button.textContent = 'Подключаю…';
    try {
      const known = await navigator.hid.getDevices();
      let device = known.find(d => d.vendorId === 0x3142 && d.productId === 0x0060) || null;
      if (!device) {
        const chosen = await navigator.hid.requestDevice({ filters: [{ vendorId: 0x3142, productId: 0x0060 }] });
        device = chosen[0] || null;
      }
      if (!device) { setDeviceState('error', 'D6 не найден'); toast('D6 не найден. Проверь кабель USB-C и попробуй снова.'); return; }
      deviceConnecting = false;
      await attachDevice(device);
    } catch (e) {
      deviceConnecting = false; showDeviceError(e);
    } finally {
      deviceConnecting = false;
      button.disabled = false;
    }
  }
  function onD6Input(event) {
    if (event.reportId !== 0) return;
    const data = new Uint8Array(event.data.buffer, event.data.byteOffset, event.data.byteLength);
    if (data[0] !== 0x41 || data[1] !== 0x43 || data[2] !== 0x4b) return;
    const keyIndex = data[9], state = data[10];
    if (keyIndex < 1 || keyIndex > 15 || state !== 1) return;
    void triggerKeyAction(keyIndex);
  }
  function onD6Disconnect(event) {
    if (event.device !== d6Device) return;
    clearInterval(deviceHeartbeatTimer); deviceHeartbeatTimer = null;
    clearInterval(rgbAnimationTimer); rgbAnimationTimer = null;
    stopGifAnimation();
    d6Device = null; setDeviceState('', 'Не подключён'); toast('D6 отключён — кабель вынут или пульт выключен');
  }
  async function triggerKeyAction(keyIndex) {
    const binding = profile.keys[String(keyIndex)]?.action;
    if (!binding) return;
    if (binding.type === 'page') { await activateDeckPage(binding.config?.pageId); return; }
    if (!localServiceReady) { toast('Локальный исполнитель действий недоступен'); return; }
    try {
      const response = await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-D6-Token': sessionToken }, body: JSON.stringify({ action: binding, runtime: { obsPassword: obsSessionPassword } }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Не удалось выполнить действие');
    } catch (e) { toast(`Клавиша ${keyIndex}: ${e.message}`); }
  }
  // 0.92 is visually identical on the 112×112 LCD but noticeably smaller,
  // so each key needs fewer 1 KB USB reports.
  async function profileKeyJpeg(key, quality = 0.92) {
    const canvas = document.createElement('canvas'); canvas.width = 112; canvas.height = 112;
    const ctx = canvas.getContext('2d');
    // The D6 panel is mounted upside down relative to its USB image coordinates.
    // Rotate the complete tile (art, icon and caption) so it reads upright on-device.
    ctx.translate(112, 112);
    ctx.rotate(Math.PI);
    const accentEnabled = key.accentEnabled !== false;
    const gradient = ctx.createLinearGradient(0, 0, 112, 112);
    gradient.addColorStop(0, accentEnabled ? (key.color || '#7068ed') : '#25262b'); gradient.addColorStop(1, '#16171d');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 112, 112);
    if (key.image) {
      const img = await loadDeviceImage(key.image);
      // Match the editor's background-size: cover without distorting the source.
      const sourceW = img.naturalWidth || img.displayWidth || img.width, sourceH = img.naturalHeight || img.displayHeight || img.height;
      const transform = key.imageTransform || {}, rotation = ((Number(transform.rotation) || 0) % 360 + 360) % 360;
      const rotatedW = rotation % 180 ? sourceH : sourceW, rotatedH = rotation % 180 ? sourceW : sourceH;
      const scale = Math.max(112 / rotatedW, 112 / rotatedH);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(0, 0, 112, 112, 9);
      ctx.clip();
      ctx.translate(56, 56); ctx.rotate(rotation * Math.PI / 180);
      ctx.scale(transform.flipX ? -1 : 1, transform.flipY ? -1 : 1);
      ctx.globalAlpha = 0.8;
      ctx.drawImage(img, -sourceW * scale / 2, -sourceH * scale / 2, sourceW * scale, sourceH * scale);
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    const vectorIcon = iconLibrary.some(icon => icon[0] === key.iconId);
    const overlayIcon = key.iconImage || (vectorIcon ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconMarkup(key.iconId, '#ffffff'))}` : '');
    if (overlayIcon) {
      const img = await loadDeviceImage(overlayIcon);
      const sourceW = img.naturalWidth || img.displayWidth || img.width, sourceH = img.naturalHeight || img.displayHeight || img.height;
      const size = 68 * Math.max(50, Math.min(150, Number(key.iconSize ?? 100))) / 100, scale = Math.min(size / sourceW, size / sourceH);
      const width = sourceW * scale, height = sourceH * scale;
      const x = (112 - width) / 2, y = (108 - height) / 2;
      const radius = Math.min(width, height) * Math.max(0, Math.min(50, Number(key.iconRadius ?? 22))) / 100;
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); ctx.clip();
      if (key.image) ctx.drawImage(img, x, y, width, height);
      else {
        const transform = key.imageTransform || {};
        ctx.translate(x + width / 2, y + height / 2);
        ctx.rotate(((Number(transform.rotation) || 0) % 360) * Math.PI / 180);
        ctx.scale(transform.flipX ? -1 : 1, transform.flipY ? -1 : 1);
        ctx.drawImage(img, -width / 2, -height / 2, width, height);
      }
      ctx.restore();
    }
    if (usesAppIcon(key)) {
      const img = await loadDeviceImage(key.appIcon);
      const sourceW = img.naturalWidth || img.displayWidth || img.width, sourceH = img.naturalHeight || img.displayHeight || img.height;
      const size = 68 * Math.max(50, Math.min(150, Number(key.iconSize ?? 100))) / 100, scale = Math.min(size / sourceW, size / sourceH);
      const width = sourceW * scale, height = sourceH * scale;
      const x = (112 - width) / 2, y = (108 - height) / 2;
      const radius = Math.min(width, height) * Math.max(0, Math.min(50, Number(key.iconRadius ?? 22))) / 100;
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); ctx.clip();
      const transform = key.imageTransform || {};
      ctx.translate(x + width / 2, y + height / 2);
      ctx.rotate(((Number(transform.rotation) || 0) % 360) * Math.PI / 180);
      ctx.scale(transform.flipX ? -1 : 1, transform.flipY ? -1 : 1);
      ctx.drawImage(img, -width / 2, -height / 2, width, height); ctx.restore();
    }
    if (accentEnabled) {
      const wash = ctx.createLinearGradient(0, 0, 112, 112);
      wash.addColorStop(0, key.color || '#7068ed'); wash.addColorStop(1, '#14151c');
      ctx.globalAlpha = 0.28; ctx.fillStyle = wash; ctx.fillRect(0, 0, 112, 112); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const hasLibraryIcon = iconLibrary.some(icon => icon[0] === key.iconId);
    const glyph = hasLibraryIcon || key.iconImage ? '' : key.icon || (!key.appIcon && !key.image ? '·' : '');
    if (glyph) { ctx.font = `${30 * Math.max(50, Math.min(150, Number(key.iconSize ?? 100))) / 100}px system-ui, sans-serif`; ctx.fillText(glyph, 56, 56, 100); }
    if (key.caption) {
      const scrim = ctx.createLinearGradient(0, 72, 0, 112);
      scrim.addColorStop(0, 'rgba(9,10,13,0)'); scrim.addColorStop(1, 'rgba(9,10,13,.82)');
      ctx.fillStyle = scrim; ctx.fillRect(0, 72, 112, 40);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 8px ui-monospace, monospace'; ctx.textBaseline = 'bottom';
      ctx.fillText(key.caption.slice(0, 18).toUpperCase(), 56, 106, 104);
    }
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob) throw new Error('Не удалось подготовить изображение');
    return new Uint8Array(await blob.arrayBuffer());
  }
  async function applyProfileToDevice(options = {}) {
    const quiet = options?.quiet === true;
    const force = options?.force === true;
    if (!d6Device) return;
    if (isApplyingProfile) { autoSyncPending = true; return; }
    if (!quiet && dirty && !flushFields()) { showPage('keys'); showTab('action'); toast('Сначала исправь ошибку в JSON действия'); return; }
    clearTimeout(autoSyncTimer); autoSyncTimer = null; autoSyncPending = false;
    stopGifAnimation();
    const wallpaper = profile.wallpaper;
    const panorama = !!(wallpaper?.enabled && wallpaper.image);
    const fingerprints = screenFingerprints(profile.keys, wallpaper);
    const sendingFingerprint = fingerprints.join('|');
    const sendingBrightness = profile.device?.brightness ?? 100;
    // Only screens whose picture changed are re-encoded and re-sent; a full
    // refresh happens on connection and when "Синхронизировать" is pressed.
    const changed = [];
    for (let index = 0; index < 15; index++) if (force || sentScreens[index] !== fingerprints[index]) changed.push(index);
    let applied = false;
    isApplyingProfile = true; updateStatus();
    clearInterval(rgbAnimationTimer); rgbAnimationTimer = null;
    try {
      await deviceImageTransferQueue;
      if (force || lastSentBrightness !== sendingBrightness) { await sendBrightness(sendingBrightness); lastSentBrightness = sendingBrightness; }
      if (changed.length) {
        let images;
        if (panorama) {
          const tiles = await panoramaTileJpegs(wallpaper.image);
          images = changed.map(index => tiles[index]);
        } else {
          images = await Promise.all(changed.map(async index => {
            const key = profile.keys[String(index + 1)], fp = fingerprints[index];
            if (!keyHasGif(key) && keyJpegCache.has(fp)) return keyJpegCache.get(fp);
            const bytes = await profileKeyJpeg(key);
            if (!keyHasGif(key)) {
              keyJpegCache.set(fp, bytes);
              if (keyJpegCache.size > 90) keyJpegCache.delete(keyJpegCache.keys().next().value);
            }
            return bytes;
          }));
        }
        for (let i = 0; i < changed.length; i++) {
          const index = changed[i];
          if (changed.length > 1) $('applyButton').textContent = `Отправляю ${i + 1}/${changed.length}…`;
          await sendImageToScreen(images[i], KEY_TO_SCREEN[index]);
          sentScreens[index] = fingerprints[index]; lastScreenBytes[index] = images[i];
          if (i < changed.length - 1) await new Promise(resolve => setTimeout(resolve, 18));
        }
      }
      appliedThisSession = true;
      lastAppliedFingerprint = sendingFingerprint;
      applied = true;
      if (!quiet) toast('Готово: картинки, яркость и подсветка отправлены на D6');
    } catch (e) { showDeviceError(e); }
    finally {
      isApplyingProfile = false;
      if (d6Device) startRgbAnimation();
      if (applied && d6Device) startGifAnimation();
      updateStatus();
      const needsResync = applied && d6Device && deviceVisualFingerprint() !== lastAppliedFingerprint;
      autoSyncPending = false;
      if (needsResync) queueDeviceSync(250);
    }
  }
  function showDeviceError(error) {
    setDeviceState('error', 'Ошибка подключения'); toast(error?.message || String(error));
  }
  async function startLocalService() {
    try {
      const response = await fetch('/api/session');
      if (!response.ok) throw new Error('Local service unavailable');
      const data = await response.json(); sessionToken = data.token; localPlatform = data.platform; localServiceReady = true;
      const versionNode = $('appVersion'); if (versionNode) versionNode.textContent = data.version;
      if ($('actionType').value === 'app') renderActionForm();
      $('serviceWarning').hidden = true;
      setDeviceState('', 'Не подключён');
      try { await migrateEmbeddedWallpaper(); } catch (error) { console.warn('[D6 Studio] Could not move panorama image to local storage:', error); }
      void autoConnectDevice();
      void loadProgramIcons();
      void loadIconPacks();
      void autoConnectObs();
      void autoConnectTelegram();
      void checkForUpdates();
    } catch {
      localServiceReady = false;
      $('serviceWarning').hidden = false;
      setDeviceState('', 'Режим редактора');
    }
  }
  async function checkForUpdates() {
    if (!localServiceReady || !sessionToken) return;
    clearTimeout(updatePollTimer);
    try {
      const response = await fetch('/api/update/check', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-D6-Token': sessionToken }, body: '{}' });
      if (!response.ok) return;
      const result = await response.json();
      if (!result.available) { $('updateNotice').hidden = true; return; }
      updateState = result;
      $('updateVersion').textContent = `v${result.latest}`;
      $('updateNotice').hidden = false;
      renderUpdateStatus();
      void pollUpdateStatus();
    } catch { /* update check is best effort; offline use remains unaffected */ }
  }
  function renderUpdateStatus() {
    const text = $('updateStatusText'), button = $('updateAction');
    const platform = localPlatform;
    if (updateState.status === 'checking') {
      text.textContent = 'Проверяем пакет обновления…'; button.textContent = 'Подготовка…'; button.disabled = true;
    } else if (updateState.status === 'downloading') {
      text.textContent = `Скачивается автоматически${updateState.progress > 0 ? ` · ${updateState.progress}%` : '…'}`;
      button.textContent = updateState.progress > 0 ? `${updateState.progress}%` : 'Скачиваем…'; button.disabled = true;
    } else if (updateState.status === 'downloaded') {
      text.textContent = platform === 'mac' ? 'Загрузка завершена. Нажми, чтобы открыть DMG и заменить приложение.' : 'Обновление загружено и готово к установке.';
      button.textContent = platform === 'mac' ? 'Открыть DMG' : 'Перезапустить и обновить'; button.disabled = false;
    } else if (updateState.status === 'error') {
      text.textContent = updateState.message || 'Не удалось скачать обновление.'; button.textContent = 'Повторить'; button.disabled = false;
    } else {
      text.textContent = 'Скачиваем обновление автоматически…'; button.textContent = 'Скачиваем…'; button.disabled = true;
    }
  }
  async function pollUpdateStatus() {
    if ($('updateNotice').hidden || !sessionToken) return;
    try {
      const response = await fetch('/api/update/status', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-D6-Token': sessionToken }, body: '{}' });
      if (response.ok) { updateState = await response.json(); renderUpdateStatus(); }
    } catch { /* retry while a download is in progress */ }
    if (['checking', 'downloading'].includes(updateState.status)) updatePollTimer = setTimeout(() => void pollUpdateStatus(), 1200);
  }
  async function applyDownloadedUpdate() {
    if (updateState.status !== 'downloaded') { void checkForUpdates(); return; }
    try {
      const response = await fetch('/api/update/install', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-D6-Token': sessionToken }, body: '{}' });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) { toast(result.error || 'Не удалось открыть установщик'); return; }
      if (localPlatform === 'mac') toast('Открылся DMG. Перетащи Fifine D6 Studio в «Программы» и подтверди замену.');
      else { $('updateStatusText').textContent = 'Перезапускаем студию и применяем обновление…'; $('updateAction').disabled = true; }
    } catch (error) { toast(error.message || 'Не удалось открыть установщик'); }
  }
  $('profileName').value = profile.meta.name || 'Мой профиль';
  wire();
  $('updateDismiss')?.addEventListener('click', () => { $('updateNotice').hidden = true; });
  $('updateAction')?.addEventListener('click', () => void applyDownloadedUpdate());
  showPage(location.hash.slice(1) || (() => { try { return localStorage.getItem(PAGE_KEY); } catch { return null; } })() || 'device');
  renderDeckPages(); fillRgb(); renderIconLibrary(); fillInspector(); renderGrid(); setDeviceState('', 'Не подключён'); void startLocalService();
})();
