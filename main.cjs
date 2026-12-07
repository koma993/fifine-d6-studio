const { app, autoUpdater, BrowserWindow, dialog, Menu, nativeImage, safeStorage, shell, Tray } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const zlib = require('node:zlib');
const { spawn } = require('node:child_process');
const { Worker } = require('node:worker_threads');
const { Readable, Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const WebSocket = require('ws');

const ROOT = __dirname;
const HOST = '127.0.0.1';
const PORT = 8765;
const TOKEN = crypto.randomBytes(32).toString('hex');
const OBS_SECRET_PATH = path.join(app.getPath('userData'), 'obs-password.enc');
const TELEGRAM_SECRET_PATH = path.join(app.getPath('userData'), 'telegram-user-session.enc');
const LEGACY_TELEGRAM_BOT_PATH = path.join(app.getPath('userData'), 'telegram-bot-token.enc');
const ICON_PACKS_DIR = path.join(app.getPath('userData'), 'icon-packs');
const WALLPAPERS_DIR = path.join(app.getPath('userData'), 'wallpapers');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.png': 'image/png', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };
let server;
let mainWindow;
let tray = null;
let isQuitting = false;
let startMinimized = process.argv.includes('--start-minimized');
let obsLive = null;
let telegramWorker = null;
let telegramRequestId = 0;
let telegramLoginCredentials = null;
const telegramRequests = new Map();
let updaterState = { available: false, status: 'idle', latest: '', progress: 0, message: '' };
let macUpdateInstallerPath = '';
let windowsAutoUpdaterReady = false;
let windowsUpdateManifest = '';

function setUpdaterState(patch) { updaterState = { ...updaterState, ...patch }; }

function setupWindowsAutoUpdater(port) {
  if (process.platform !== 'win32' || !app.isPackaged || process.windowsStore) return;
  if (!fs.existsSync(path.resolve(path.dirname(process.execPath), '..', 'Update.exe'))) return;
  autoUpdater.on('checking-for-update', () => setUpdaterState({ status: 'checking', progress: 0, message: '' }));
  autoUpdater.on('update-available', () => setUpdaterState({ status: 'downloading', progress: 0, message: '' }));
  autoUpdater.on('download-progress', progress => setUpdaterState({ status: 'downloading', progress: Math.max(0, Math.min(100, Math.round(progress.percent || 0))) }));
  autoUpdater.on('update-downloaded', () => setUpdaterState({ status: 'downloaded', progress: 100, message: '' }));
  autoUpdater.on('update-not-available', () => {
    if (updaterState.available && updaterState.latest) setUpdaterState({ status: 'error', message: 'Сервер обновлений не нашёл пакет. Нажми, чтобы попробовать ещё раз.' });
  });
  autoUpdater.on('error', error => setUpdaterState({ status: 'error', message: error?.message || 'Не удалось скачать обновление.' }));
  autoUpdater.setFeedURL({ url: `http://${HOST}:${port}/updates/win32/${app.getVersion()}` });
  windowsAutoUpdaterReady = true;
}

async function prepareWindowsUpdateManifest(release) {
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const manifestAsset = assets.find(asset => asset.name === 'RELEASES');
  const packageAsset = assets.find(asset => /^FifineD6Studio-\d+\.\d+\.\d+-full\.nupkg$/i.test(asset.name || ''));
  if (!manifestAsset?.browser_download_url || !packageAsset?.browser_download_url) throw new Error('В релизе отсутствует Windows-пакет Squirrel');
  const response = await fetch(manifestAsset.browser_download_url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`Не удалось получить RELEASES из GitHub (${response.status})`);
  const contents = (await response.text()).replace(/^\uFEFF/, '');
  const entry = contents.split(/\r?\n/).map(line => line.trim()).find(Boolean);
  const match = entry?.match(/^([a-f0-9]{40})\s+(\S+)\s+(\d+)$/i);
  if (!match || path.basename(match[2]) !== packageAsset.name || Number(match[3]) !== Number(packageAsset.size)) throw new Error('RELEASES не совпадает с Windows-пакетом релиза');
  windowsUpdateManifest = `${match[1]} ${packageAsset.browser_download_url} ${match[3]}\r\n`;
}

async function downloadMacUpdate(asset, latest) {
  if (!asset?.browser_download_url || !asset.browser_download_url.startsWith('https://github.com/koma993/fifine-d6-studio/releases/download/')) {
    setUpdaterState({ status: 'error', message: 'Не найдена ссылка на установщик для этого Mac.' }); return;
  }
  const filePath = path.join(app.getPath('temp'), 'Fifine-D6-Studio-update.dmg');
  macUpdateInstallerPath = filePath;
  try {
    const response = await fetch(asset.browser_download_url, { signal: AbortSignal.timeout(300_000) });
    if (!response.ok || !response.body) throw new Error(`Сервер установщика ответил ${response.status}`);
    const total = Number(response.headers.get('content-length')) || Number(asset.size) || 0;
    let received = 0;
    const progress = new Transform({ transform(chunk, encoding, callback) {
      received += chunk.length;
      if (total > 0) setUpdaterState({ progress: Math.max(0, Math.min(99, Math.round(received / total * 100))) });
      callback(null, chunk);
    } });
    await pipeline(Readable.fromWeb(response.body), progress, fs.createWriteStream(filePath));
    setUpdaterState({ latest, status: 'downloaded', progress: 100, message: '' });
  } catch (error) {
    try { fs.rmSync(filePath, { force: true }); } catch {}
    setUpdaterState({ status: 'error', message: error.message || 'Не удалось скачать установщик.' });
  }
}

function handleSquirrelStartup() {
  if (process.platform !== 'win32') return false;
  const event = process.argv[1];
  if (!event?.startsWith('--squirrel-')) return false;
  const appExe = path.basename(process.execPath);
  const updateExe = path.resolve(path.dirname(process.execPath), '..', 'Update.exe');
  const action = event === '--squirrel-install' || event === '--squirrel-updated' ? 'createShortcut' : event === '--squirrel-uninstall' ? 'removeShortcut' : '';
  if (!action) { app.quit(); return true; }
  const child = spawn(updateExe, [`--${action}=${appExe}`], { detached: true, stdio: 'ignore', windowsHide: true });
  child.once('error', () => app.quit());
  child.once('close', () => app.quit());
  child.unref();
  return true;
}

function showMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) { void createWindow(); return; }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function setupWindowsTray() {
  if (process.platform !== 'win32' || tray) return;
  const iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect x="1" y="1" width="30" height="30" rx="9" fill="#f064a3"/><path d="M9 10h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2l-5 4v-4H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z" fill="#fff"/><path d="M11 14h10M11 17h10M11 20h6" stroke="#f064a3" stroke-width="1.6" stroke-linecap="round"/></svg>';
  tray = new Tray(nativeImage.createFromDataURL(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`).resize({ width: 32, height: 32 }));
  tray.setToolTip('Fifine D6 Studio');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Открыть Fifine D6 Studio', click: showMainWindow },
    { type: 'separator' },
    { label: 'Выход', click: () => { isQuitting = true; app.quit(); } }
  ]));
  tray.on('click', showMainWindow);
  tray.on('double-click', showMainWindow);
}

function setupWindowsStartup() {
  if (process.platform !== 'win32' || !app.isPackaged || process.windowsStore) return;
  const setupFlag = path.join(app.getPath('userData'), 'windows-startup-configured');
  if (fs.existsSync(setupFlag)) return;
  const appExe = path.basename(process.execPath);
  const squirrelLauncher = path.resolve(path.dirname(process.execPath), '..', appExe);
  try {
    app.setLoginItemSettings({ openAtLogin: true, path: squirrelLauncher, args: ['--start-minimized'] });
    fs.mkdirSync(path.dirname(setupFlag), { recursive: true });
    fs.writeFileSync(setupFlag, '1');
  } catch (error) { console.warn('[D6 Studio] Could not enable Windows startup:', error); }
}

function sendJson(res, status, value) {
  const body = Buffer.from(JSON.stringify(value));
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': body.length });
  res.end(body);
}
function savedObsPassword() {
  try { if (safeStorage.isEncryptionAvailable() && fs.existsSync(OBS_SECRET_PATH)) return safeStorage.decryptString(fs.readFileSync(OBS_SECRET_PATH)); } catch {}
  return '';
}
function saveObsPassword(password) {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('Безопасное хранилище паролей недоступно на этом компьютере');
  fs.mkdirSync(path.dirname(OBS_SECRET_PATH), { recursive: true });
  if (password) fs.writeFileSync(OBS_SECRET_PATH, safeStorage.encryptString(password), { mode: 0o600 });
  else if (fs.existsSync(OBS_SECRET_PATH)) fs.unlinkSync(OBS_SECRET_PATH);
}
function savedTelegramAccount() {
  try { if (safeStorage.isEncryptionAvailable() && fs.existsSync(TELEGRAM_SECRET_PATH)) return JSON.parse(safeStorage.decryptString(fs.readFileSync(TELEGRAM_SECRET_PATH))); } catch {}
  return null;
}
function saveTelegramAccount(account) {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('Безопасное хранилище паролей недоступно на этом компьютере');
  fs.mkdirSync(path.dirname(TELEGRAM_SECRET_PATH), { recursive: true });
  if (account) fs.writeFileSync(TELEGRAM_SECRET_PATH, safeStorage.encryptString(JSON.stringify(account)), { mode: 0o600 });
  else if (fs.existsSync(TELEGRAM_SECRET_PATH)) fs.unlinkSync(TELEGRAM_SECRET_PATH);
}
function rejectTelegramRequests(error) {
  for (const [id, request] of telegramRequests) {
    clearTimeout(request.timer);
    request.reject(error);
    telegramRequests.delete(id);
  }
}
function getTelegramWorker() {
  if (telegramWorker) return telegramWorker;
  const worker = new Worker(path.join(ROOT, 'telegram-worker.cjs'));
  telegramWorker = worker;
  worker.on('message', response => {
    const request = telegramRequests.get(response.id);
    if (!request) return;
    clearTimeout(request.timer);
    telegramRequests.delete(response.id);
    if (response.ok) request.resolve(response.result);
    else request.reject(new Error(response.error || 'Ошибка Telegram'));
  });
  worker.on('error', error => {
    if (telegramWorker === worker) telegramWorker = null;
    rejectTelegramRequests(error);
  });
  worker.on('exit', code => {
    if (telegramWorker === worker) telegramWorker = null;
    if (code !== 0) rejectTelegramRequests(new Error('Telegram-процесс завершился с ошибкой'));
  });
  return worker;
}
function telegramCall(method, payload = {}) {
  const id = ++telegramRequestId;
  const worker = getTelegramWorker();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { telegramRequests.delete(id); reject(new Error('Telegram долго отвечает. Попробуй подключиться ещё раз.')); }, 90_000);
    telegramRequests.set(id, { resolve, reject, timer });
    try { worker.postMessage({ id, method, payload }); }
    catch (error) { clearTimeout(timer); telegramRequests.delete(id); reject(error); }
  });
}

function listWindowsStoreApps() {
  const script = "$ErrorActionPreference='Stop'; $apps=Get-StartApps | Where-Object { $_.AppID -match '^[^!]+![^!]+$' } | Select-Object Name,AppID | Sort-Object Name; $apps | ConvertTo-Json -Compress";
  return new Promise((resolve, reject) => {
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '', stderr = '', settled = false;
    const timer = setTimeout(() => { child.kill(); finish(new Error('Поиск приложений Microsoft Store занял слишком много времени')); }, 15_000);
    const finish = error => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      if (error) return reject(error);
      try {
        const parsed = JSON.parse(stdout || '[]');
        const apps = (Array.isArray(parsed) ? parsed : [parsed]).filter(item => item && item.Name && item.AppID).map(item => ({ name: String(item.Name).trim(), appId: String(item.AppID).trim() })).filter(item => item.name && /^[A-Za-z0-9._-]+![A-Za-z0-9._-]+$/.test(item.appId));
        resolve(apps);
      } catch { reject(new Error(stderr.trim() || 'Не удалось прочитать список приложений Microsoft Store')); }
    };
    child.stdout.on('data', chunk => { stdout += chunk.toString(); if (stdout.length > 2_000_000) { child.kill(); finish(new Error('Список приложений Microsoft Store слишком большой')); } });
    child.stderr.on('data', chunk => { stderr += chunk.toString(); if (stderr.length > 16_000) stderr = stderr.slice(-16_000); });
    child.on('error', error => finish(new Error(`Не удалось запустить поиск приложений: ${error.message}`)));
    child.on('close', code => code === 0 ? finish() : finish(new Error(stderr.trim() || `Не удалось получить приложения Microsoft Store (код ${code})`)));
  });
}

// Runs a helper program without blocking Electron's main thread. The previous
// synchronous spawn froze the whole app (window, HTTP server, D6 key handling)
// for as long as osascript or PowerShell took to start — often 0.3–1 s per press.
function runProcess(command, args, { timeout = 8000 } = {}) {
  return new Promise(resolve => {
    let stdout = '', stderr = '', settled = false, timer = null;
    const done = result => { if (settled) return; settled = true; clearTimeout(timer); resolve({ stdout, stderr, ...result }); };
    let child;
    try { child = spawn(command, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); }
    catch (error) { return done({ status: null, error }); }
    timer = setTimeout(() => { child.kill(); done({ status: null, error: new Error('Команда не ответила вовремя') }); }, timeout);
    child.stdout.setEncoding('utf8'); child.stdout.on('data', chunk => { if (stdout.length < 2_000_000) stdout += chunk; });
    child.stderr.setEncoding('utf8'); child.stderr.on('data', chunk => { if (stderr.length < 16_000) stderr += chunk; });
    child.once('error', error => done({ status: null, error }));
    child.once('close', status => done({ status }));
  });
}

// Windows: one PowerShell process is started in advance and kept running with
// System.Windows.Forms and the media-key API already loaded. Each D6 press then
// costs a single line on stdin instead of launching PowerShell (~0.5–1 s).
const WINDOWS_INPUT_WORKER_SCRIPT = String.raw`
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class D6StudioInputKeys {
  [DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extraInfo);
}
'@
[Console]::Out.WriteLine('ready'); [Console]::Out.Flush()
while ($true) {
  $line = [Console]::In.ReadLine()
  if ($null -eq $line) { break }
  $parts = $line.Split(' ')
  if ($parts.Length -lt 3) { continue }
  try {
    $value = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($parts[2]))
    if ($parts[1] -eq 'keys') { [System.Windows.Forms.SendKeys]::SendWait($value) }
    elseif ($parts[1] -eq 'media') { $k = [byte][int]$value; [D6StudioInputKeys]::keybd_event($k, 0, 0, [UIntPtr]::Zero); [D6StudioInputKeys]::keybd_event($k, 0, 2, [UIntPtr]::Zero) }
    [Console]::Out.WriteLine($parts[0] + ' ok')
  } catch {
    [Console]::Out.WriteLine($parts[0] + ' err ' + [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($_.Exception.Message)))
  }
  [Console]::Out.Flush()
}
`;
let windowsInputWorker = null;
function windowsPowerShellPath() {
  return path.join(process.env.SystemRoot || process.env.WINDIR || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
}
function getWindowsInputWorker() {
  if (windowsInputWorker && !windowsInputWorker.dead) return windowsInputWorker;
  const child = spawn(windowsPowerShellPath(), ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(WINDOWS_INPUT_WORKER_SCRIPT, 'utf16le').toString('base64')], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
  const worker = { child, pending: new Map(), nextId: 1, dead: false, buffer: '' };
  let readyResolve, readyReject;
  worker.ready = new Promise((resolve, reject) => { readyResolve = resolve; readyReject = reject; });
  worker.ready.catch(() => {});
  const kill = () => {
    if (worker.dead) return;
    worker.dead = true; clearTimeout(readyTimer);
    readyReject(new Error('PowerShell остановлен'));
    for (const item of worker.pending.values()) { clearTimeout(item.timer); item.reject(new Error('PowerShell остановлен')); }
    worker.pending.clear();
    try { child.kill(); } catch {}
    if (windowsInputWorker === worker) windowsInputWorker = null;
  };
  const readyTimer = setTimeout(kill, 15_000);
  worker.kill = kill;
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', chunk => {
    worker.buffer += chunk;
    let newline;
    while ((newline = worker.buffer.indexOf('\n')) >= 0) {
      const line = worker.buffer.slice(0, newline).trim(); worker.buffer = worker.buffer.slice(newline + 1);
      if (line === 'ready') { clearTimeout(readyTimer); readyResolve(); continue; }
      const [id, status, message] = line.split(' ');
      const item = worker.pending.get(Number(id)); if (!item) continue;
      worker.pending.delete(Number(id)); clearTimeout(item.timer);
      if (status === 'ok') item.resolve();
      else item.reject(new Error(message ? Buffer.from(message, 'base64').toString('utf8') : 'Не удалось отправить клавишу'));
    }
  });
  child.once('error', kill);
  child.once('exit', kill);
  child.stdin.on('error', kill);
  windowsInputWorker = worker;
  return worker;
}
async function windowsInput(op, value) {
  const worker = getWindowsInputWorker();
  await worker.ready;
  return new Promise((resolve, reject) => {
    const id = worker.nextId++;
    const timer = setTimeout(() => { worker.pending.delete(id); reject(new Error('PowerShell не ответил')); worker.kill(); }, 6000);
    worker.pending.set(id, { resolve, reject, timer });
    worker.child.stdin.write(`${id} ${op} ${Buffer.from(String(value), 'utf8').toString('base64')}\n`);
  });
}

async function macAppIconDataUrl(appPath) {
  if (!appPath.toLowerCase().endsWith('.app')) return null;
  const resources = path.join(appPath, 'Contents', 'Resources');
  const plistPath = path.join(appPath, 'Contents', 'Info.plist');
  const info = await runProcess('/usr/bin/plutil', ['-extract', 'CFBundleIconFile', 'raw', plistPath], { timeout: 3000 });
  const iconName = info.status === 0 ? info.stdout.trim() : '';
  const candidates = [];
  if (iconName) candidates.push(path.join(resources, path.extname(iconName) ? iconName : `${iconName}.icns`));
  candidates.push(path.join(resources, `${path.basename(appPath, '.app')}.icns`), path.join(resources, 'AppIcon.icns'));
  let iconPath = candidates.find(candidate => fs.existsSync(candidate));
  if (!iconPath && fs.existsSync(resources)) {
    try { iconPath = fs.readdirSync(resources).filter(name => name.toLowerCase().endsWith('.icns')).map(name => path.join(resources, name)).sort()[0]; } catch {}
  }
  if (!iconPath) return null;
  const output = path.join(os.tmpdir(), `fifine-d6-icon-${process.pid}-${crypto.randomUUID()}.png`);
  try {
    const converted = await runProcess('/usr/bin/sips', ['-s', 'format', 'png', '-Z', '256', iconPath, '--out', output], { timeout: 8000 });
    if (converted.status !== 0) return null;
    return `data:image/png;base64,${(await fs.promises.readFile(output)).toString('base64')}`;
  } catch { return null; }
  finally { try { fs.unlinkSync(output); } catch {} }
}

function readJson(req, limit = 256_000) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', chunk => { raw += chunk; if (raw.length > limit) { reject(new Error('Запрос слишком большой')); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(raw)); } catch { reject(new Error('Некорректный JSON')); } });
    req.on('error', reject);
  });
}

function readBinary(req, limit = 1_000_000_000) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0, rejected = false;
    req.on('data', chunk => {
      if (rejected) return;
      size += chunk.length;
      if (size > limit) {
        rejected = true;
        reject(new Error('Файл слишком большой (максимум 1 ГБ)'));
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => { if (!rejected) resolve(Buffer.concat(chunks, size)); });
    req.on('error', error => { if (!rejected) reject(error); });
  });
}

function unzipArchive(buffer) {
  const min = Math.max(0, buffer.length - 65_557);
  let eocd = -1;
  for (let i = buffer.length - 22; i >= min; i--) if (buffer.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('В файле нет ZIP-каталога');
  if (buffer.readUInt16LE(eocd + 4) !== 0 || buffer.readUInt16LE(eocd + 6) !== 0) throw new Error('Многочастные ZIP-архивы не поддерживаются');
  const count = buffer.readUInt16LE(eocd + 10), directorySize = buffer.readUInt32LE(eocd + 12), directoryOffset = buffer.readUInt32LE(eocd + 16);
  if (!count || count > 5000 || directoryOffset + directorySize > eocd) throw new Error('Некорректный ZIP-архив');
  const files = new Map(); let offset = directoryOffset, total = 0;
  for (let i = 0; i < count; i++) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) throw new Error('Некорректная запись ZIP');
    const flags = buffer.readUInt16LE(offset + 8), method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20), size = buffer.readUInt32LE(offset + 24);
    const nameLength = buffer.readUInt16LE(offset + 28), extraLength = buffer.readUInt16LE(offset + 30), commentLength = buffer.readUInt16LE(offset + 32);
    const localOffset = buffer.readUInt32LE(offset + 42), name = buffer.subarray(offset + 46, offset + 46 + nameLength).toString('utf8');
    offset += 46 + nameLength + extraLength + commentLength;
    if (!name || name.includes('..') || name.startsWith('/') || name.includes('\\') || (flags & 1)) throw new Error('В паке есть небезопасный путь');
    if (name.endsWith('/')) continue;
    if (size > 64_000_000 || compressedSize > buffer.length || total + size > 1_000_000_000) throw new Error('В паке слишком большие файлы');
    if (buffer.readUInt32LE(localOffset) !== 0x04034b50) throw new Error('Некорректный заголовок ZIP');
    const localNameLength = buffer.readUInt16LE(localOffset + 26), localExtraLength = buffer.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength, dataEnd = dataStart + compressedSize;
    if (dataEnd > buffer.length) throw new Error('ZIP-архив обрезан');
    if (method !== 0 && method !== 8) throw new Error('Формат сжатия этого ZIP не поддерживается');
    total += size; files.set(name, { method, compressedSize, size, dataStart, dataEnd });
  }
  return files;
}

function readZipEntry(buffer, entry) {
  const compressed = buffer.subarray(entry.dataStart, entry.dataEnd);
  const data = entry.method === 0 ? Buffer.from(compressed) : zlib.inflateRawSync(compressed, { maxOutputLength: entry.size });
  if (data.length !== entry.size) throw new Error('Размер файла в ZIP не совпадает');
  return data;
}

function iconPackSignature(name, author, icons, imageFor) {
  const hash = crypto.createHash('sha256');
  hash.update(JSON.stringify([name, author, icons.map(icon => icon.file).sort()]));
  for (const icon of [...icons].sort((a, b) => a.file.localeCompare(b.file))) hash.update(imageFor(icon.file));
  return hash.digest('hex');
}

function listIconPacks() {
  try {
    const seen = new Set();
    return fs.readdirSync(ICON_PACKS_DIR, { withFileTypes: true }).filter(entry => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name)).flatMap(entry => {
      try {
        const pack = JSON.parse(fs.readFileSync(path.join(ICON_PACKS_DIR, entry.name, 'pack.json'), 'utf8'));
        const icons = Array.isArray(pack.icons) ? pack.icons : [];
        const signature = pack.signature || iconPackSignature(pack.name, pack.author || '', icons, filename => fs.readFileSync(path.join(ICON_PACKS_DIR, entry.name, 'images', filename)));
        if (seen.has(signature)) return [];
        seen.add(signature);
        return [{ id: entry.name, name: pack.name, author: pack.author || '', license: pack.license || '', signature, icons }];
      } catch { return []; }
    });
  } catch { return []; }
}

function installIconPack(archive, fileName) {
  if (!archive.length) throw new Error('Файл пака пустой');
  const files = unzipArchive(archive);
  const manifestEntry = [...files.keys()].find(name => /(^|\/)manifest\.json$/i.test(name));
  if (!manifestEntry) throw new Error('В ZIP не найден manifest.json пакета Stream Deck');
  const root = manifestEntry.slice(0, manifestEntry.lastIndexOf('/') + 1);
  let manifest, entries;
  try { manifest = JSON.parse(readZipEntry(archive, files.get(manifestEntry)).toString('utf8')); }
  catch { throw new Error('Не удалось прочитать manifest.json пака'); }
  const iconsEntry = files.get(`${root}icons.json`);
  if (!iconsEntry) throw new Error('В паке не найден список icons.json');
  try { entries = JSON.parse(readZipEntry(archive, iconsEntry).toString('utf8')); }
  catch { throw new Error('Не удалось прочитать список icons.json'); }
  if (!Array.isArray(entries) || !entries.length || entries.length > 500) throw new Error('В паке нет допустимого списка иконок');
  const name = String(manifest.Name || path.basename(fileName || '', path.extname(fileName || '')) || 'Icon Pack').slice(0, 120), author = String(manifest.Author || '').slice(0, 120);
  const packId = crypto.randomUUID();
  const packDir = path.join(ICON_PACKS_DIR, packId), imagesDir = path.join(packDir, 'images');
  fs.mkdirSync(imagesDir, { recursive: true });
  try {
    const icons = [];
    for (const item of entries) {
      const filename = path.posix.basename(String(item.path || ''));
      if (!/^[\w.-]+\.(?:png|gif)$/i.test(filename)) continue;
      const entry = files.get(`${root}icons/${filename}`);
      if (!entry) continue;
      const image = readZipEntry(archive, entry);
      const isPng = filename.toLowerCase().endsWith('.png') && image.length >= 24 && image.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
      const isGif = filename.toLowerCase().endsWith('.gif') && image.length >= 14 && image.subarray(0, 6).toString('ascii').startsWith('GIF8');
      if (!isPng && !isGif) continue;
      fs.writeFileSync(path.join(imagesDir, filename), image, { flag: 'wx' });
      icons.push({ file: filename, name: String(item.name || filename).replace(/\.(?:png|gif)$/i, '').slice(0, 80), tags: Array.isArray(item.tags) ? item.tags.map(tag => String(tag).slice(0, 40)).slice(0, 30) : [] });
    }
    if (!icons.length) throw new Error('В паке не найдены PNG- или GIF-иконки');
    const signature = iconPackSignature(name, author, icons, filename => fs.readFileSync(path.join(imagesDir, filename)));
    const existing = listIconPacks().find(pack => pack.signature === signature);
    if (existing) { fs.rmSync(packDir, { recursive: true, force: true }); return existing; }
    const pack = { name, author, signature, license: String(manifest.License || '').slice(0, 240), source: String(manifest.URL || '').slice(0, 500), icons };
    fs.writeFileSync(path.join(packDir, 'pack.json'), JSON.stringify(pack, null, 2));
    return { id: packId, ...pack };
  } catch (error) {
    fs.rmSync(packDir, { recursive: true, force: true });
    throw error;
  }
}

function isAuthorized(req) {
  const origin = `http://${HOST}:${server.address().port}`;
  const actual = Buffer.from(req.headers['x-d6-token'] || '');
  const expected = Buffer.from(TOKEN);
  return req.socket.remoteAddress === '127.0.0.1' && req.headers.host === `${HOST}:${server.address().port}` && req.headers.origin === origin && actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

function serveStatic(req, res) {
  const pathname = new URL(req.url, `http://${HOST}`).pathname;
  const name = pathname === '/' ? 'index.html' : decodeURIComponent(pathname.slice(1));
  const allowed = new Set(['index.html', 'app.css', 'overrides.css', 'app.js', 'assets/hello-kitty.png']);
  if (!allowed.has(name)) return sendJson(res, 404, { error: 'Not found' });
  const file = path.join(ROOT, name);
  fs.readFile(file, (error, data) => {
    if (error) return sendJson(res, 404, { error: 'Not found' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(data);
  });
}

function createServer() {
  return http.createServer(async (req, res) => {
    const requestPath = new URL(req.url, `http://${HOST}`).pathname;
    if (req.method === 'GET' && /^\/updates\/win32\/\d+\.\d+\.\d+\/RELEASES$/i.test(requestPath)) {
      if (process.platform !== 'win32' || req.socket.remoteAddress !== '127.0.0.1' || req.headers.host !== `${HOST}:${server.address().port}`) return sendJson(res, 403, { error: 'Forbidden' });
      if (!windowsUpdateManifest) return sendJson(res, 503, { error: 'Windows update manifest is not ready' });
      const body = Buffer.from(windowsUpdateManifest, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': body.length });
      return res.end(body);
    }
    if (req.method === 'GET' && req.url === '/api/session') {
      res.setHeader('Cache-Control', 'no-store');
      return sendJson(res, 200, { token: TOKEN, platform: process.platform === 'win32' ? 'windows' : process.platform === 'darwin' ? 'mac' : 'linux', version: app.getVersion() });
    }
    if (req.method === 'POST' && req.url === '/api/update/check') {
      if (!isAuthorized(req)) return sendJson(res, 403, { error: 'Forbidden' });
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        let response;
        try {
          response = await fetch(`https://api.github.com/repos/koma993/fifine-d6-studio/releases?per_page=20&d6=${Date.now()}`, {
            headers: { Accept: 'application/vnd.github+json', 'Cache-Control': 'no-cache', 'User-Agent': 'Fifine-D6-Studio', 'X-GitHub-Api-Version': '2022-11-28' },
            signal: controller.signal
          });
        } finally { clearTimeout(timer); }
        if (!response.ok) return sendJson(res, 502, { error: 'Не удалось проверить обновление' });
        const releases = await response.json();
        if (!Array.isArray(releases)) return sendJson(res, 502, { error: 'GitHub вернул некорректный список релизов' });
        const parse = value => String(value).match(/^v?(\d+)\.(\d+)\.(\d+)$/)?.slice(1, 4).map(Number);
        const stableReleases = releases.filter(item => !item.draft && !item.prerelease && parse(item.tag_name)).sort((a, b) => {
          const left = parse(a.tag_name), right = parse(b.tag_name);
          for (let i = 0; i < 3; i++) if (left[i] !== right[i]) return right[i] - left[i];
          return 0;
        });
        const release = stableReleases[0];
        if (!release) return sendJson(res, 200, { current: app.getVersion(), available: false });
        const latest = String(release.tag_name || '').replace(/^v/, '');
        const currentParts = parse(app.getVersion()), latestParts = parse(latest);
        const available = !!(currentParts && latestParts && latestParts.some((part, index) => {
          for (let i = 0; i < index; i++) if (latestParts[i] !== currentParts[i]) return false;
          return part > currentParts[index];
        }));
        if (!available) {
          setUpdaterState({ available: false, status: 'idle', latest: '', progress: 0, message: '' });
          return sendJson(res, 200, { current: app.getVersion(), latest, available: false });
        }
        if (!app.isPackaged) return sendJson(res, 200, { current: app.getVersion(), latest, available: false });
        const alreadyRunning = updaterState.latest === latest && ['checking', 'downloading', 'downloaded'].includes(updaterState.status);
        if (!alreadyRunning) {
          updaterState = { available: true, status: 'checking', latest, progress: 0, message: '' };
          if (process.platform === 'win32' && !process.windowsStore && windowsAutoUpdaterReady) {
            try { await prepareWindowsUpdateManifest(release); autoUpdater.checkForUpdates(); }
            catch (error) { setUpdaterState({ status: 'error', message: error.message || 'Не удалось запустить обновление.' }); }
          } else if (process.platform === 'win32') {
            setUpdaterState({ status: 'error', message: 'Установи D6 Studio через Setup.exe, чтобы включить автообновление.' });
          } else if (process.platform === 'darwin') {
            const asset = (release.assets || []).find(item => item.name?.toLowerCase().endsWith(`-${process.arch}.dmg`));
            if (!asset) setUpdaterState({ status: 'error', message: 'Не найден установщик для архитектуры этого Mac.' });
            else { setUpdaterState({ status: 'downloading', progress: 0 }); void downloadMacUpdate(asset, latest); }
          } else setUpdaterState({ status: 'error', message: 'Автообновление не поддерживается на этой платформе.' });
        }
        return sendJson(res, 200, { current: app.getVersion(), latest, available: true, status: updaterState.status, progress: updaterState.progress, message: updaterState.message });
      } catch (error) {
        return sendJson(res, 502, { error: error.name === 'AbortError' ? 'Проверка обновлений заняла слишком много времени' : 'Не удалось проверить обновление' });
      }
    }
    if (req.method === 'POST' && (req.url === '/api/update/status' || req.url === '/api/update/install')) {
      if (!isAuthorized(req)) return sendJson(res, 403, { error: 'Forbidden' });
      if (req.url === '/api/update/status') return sendJson(res, 200, updaterState);
      if (updaterState.status !== 'downloaded') return sendJson(res, 409, { error: 'Обновление ещё не скачано' });
      if (process.platform === 'win32' && !process.windowsStore) {
        sendJson(res, 200, { ok: true });
        setTimeout(() => autoUpdater.quitAndInstall(), 250);
        return;
      }
      if (process.platform === 'darwin' && macUpdateInstallerPath && fs.existsSync(macUpdateInstallerPath)) {
        const error = await shell.openPath(macUpdateInstallerPath);
        if (error) return sendJson(res, 500, { error });
        return sendJson(res, 200, { ok: true });
      }
      return sendJson(res, 501, { error: 'Установка недоступна на этой платформе' });
    }
    if (req.method === 'GET' && req.url === '/api/icon-packs') return sendJson(res, 200, { packs: listIconPacks() });
    if (req.method === 'GET' && req.url.startsWith('/api/icon-packs/asset/')) {
      const match = req.url.match(/^\/api\/icon-packs\/asset\/([0-9a-f-]{36})\/([\w.-]+\.(?:png|gif))$/i);
      if (!match) return sendJson(res, 404, { error: 'Icon not found' });
      const iconPath = path.join(ICON_PACKS_DIR, match[1], 'images', match[2]);
      fs.readFile(iconPath, (error, data) => {
        if (error) return sendJson(res, 404, { error: 'Icon not found' });
        res.writeHead(200, { 'Content-Type': MIME[path.extname(match[2]).toLowerCase()], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
        res.end(data);
      });
      return;
    }
    if (req.method === 'GET' && req.url.startsWith('/api/wallpapers/')) {
      const match = req.url.match(/^\/api\/wallpapers\/([0-9a-f-]{36}\.(?:png|jpe?g|gif))$/i);
      if (!match) return sendJson(res, 404, { error: 'Image not found' });
      fs.readFile(path.join(WALLPAPERS_DIR, match[1]), (error, data) => {
        if (error) return sendJson(res, 404, { error: 'Image not found' });
        res.writeHead(200, { 'Content-Type': MIME[path.extname(match[1]).toLowerCase()], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
        res.end(data);
      });
      return;
    }
    if (req.method === 'GET') return serveStatic(req, res);
    if (req.method !== 'POST' || !['/api/run', '/api/obs/scenes', '/api/telegram/send-code', '/api/telegram/verify-code', '/api/telegram/verify-password', '/api/telegram/status', '/api/telegram/chats', '/api/telegram/disconnect', '/api/pick-app', '/api/store-apps', '/api/app-icon', '/api/import-icon-pack', '/api/wallpaper', '/api/image'].includes(req.url)) return sendJson(res, 404, { error: 'Not found' });
    if (!isAuthorized(req)) return sendJson(res, 403, { error: 'Unauthorized local request' });
    try {
      if (req.url === '/api/import-icon-pack') {
        const archive = await readBinary(req);
        let fileName = 'Icon Pack';
        try { fileName = path.basename(decodeURIComponent(req.headers['x-d6-filename'] || fileName)); } catch {}
        return sendJson(res, 200, { pack: installIconPack(archive, fileName) });
      }
      if (req.url === '/api/wallpaper' || req.url === '/api/image') {
        const image = await readBinary(req);
        let filename = 'panorama';
        try { filename = path.basename(decodeURIComponent(req.headers['x-d6-filename'] || filename)); } catch {}
        const signature = image.subarray(0, 12).toString('hex');
        const isPng = signature.startsWith('89504e470d0a1a0a');
        const isJpeg = signature.startsWith('ffd8ff');
        const isGif = image.subarray(0, 6).toString('ascii').startsWith('GIF8');
        if (!isPng && !isJpeg && !isGif) throw new Error('Поддерживаются PNG, JPG и GIF');
        const extension = isPng ? '.png' : isJpeg ? '.jpg' : '.gif';
        fs.mkdirSync(WALLPAPERS_DIR, { recursive: true });
        const id = crypto.randomUUID();
        fs.writeFileSync(path.join(WALLPAPERS_DIR, `${id}${extension}`), image, { flag: 'wx' });
        return sendJson(res, 200, { image: `/api/wallpapers/${id}${extension}`, fileName: filename });
      }
      const payload = await readJson(req, 256_000);
      if (req.url === '/api/pick-app') {
        const isMac = process.platform === 'darwin';
        const defaultPath = isMac ? '/Applications' : process.platform === 'win32' ? path.join(os.homedir(), 'AppData', 'Roaming', 'Microsoft', 'Windows', 'Start Menu', 'Programs') : os.homedir();
        // Let macOS treat .app bundles as selectable files, not folders to browse into.
        const properties = ['openFile'];
        const filters = isMac ? [{ name: 'Приложения', extensions: ['app'] }] : process.platform === 'win32' ? [{ name: 'Программы и ярлыки', extensions: ['exe', 'lnk'] }] : [];
        const result = await dialog.showOpenDialog(mainWindow, { title: 'Выбери программу', buttonLabel: 'Выбрать', defaultPath: payload.currentPath && fs.existsSync(payload.currentPath) ? payload.currentPath : defaultPath, properties, filters, message: 'Выбери приложение, которое будет запускаться этой клавишей.' });
        if (result.canceled || !result.filePaths[0]) return sendJson(res, 200, { canceled: true });
        const selectedPath = result.filePaths[0];
        if (isMac && !selectedPath.toLowerCase().endsWith('.app')) throw new Error('Выбери приложение с расширением .app');
        if (process.platform === 'win32' && !/\.(exe|lnk)$/i.test(selectedPath)) throw new Error('Выбери программу .exe или ярлык .lnk');
        const name = path.basename(selectedPath).replace(/\.app$/i, '');
        return sendJson(res, 200, { canceled: false, path: selectedPath, name });
      }
      if (req.url === '/api/store-apps') {
        if (process.platform !== 'win32') throw new Error('Приложения Microsoft Store можно выбрать только в Windows');
        return sendJson(res, 200, { apps: await listWindowsStoreApps() });
      }
      if (req.url === '/api/app-icon') {
        const iconPath = String(payload.path || '').trim();
        if (!iconPath || !fs.existsSync(iconPath)) return sendJson(res, 200, { icon: null });
        let icon = null;
        if (process.platform === 'darwin') {
          icon = await macAppIconDataUrl(iconPath);
        } else {
          try {
            const nativeIcon = await app.getFileIcon(iconPath, { size: 'large' });
            if (!nativeIcon.isEmpty()) icon = nativeIcon.toDataURL();
          } catch {}
        }
        return sendJson(res, 200, { icon });
      }
      if (req.url === '/api/obs/scenes') {
        const host = String(payload.host || '127.0.0.1').trim();
        const port = Number(payload.port || 4455);
        if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Порт OBS должен быть от 1 до 65535');
        if (payload.remember === true && payload.password) saveObsPassword(String(payload.password).slice(0, 512));
        if (payload.forget === true) saveObsPassword('');
        const password = String(payload.password || savedObsPassword() || process.env.OBS_WEBSOCKET_PASSWORD || '');
        const data = await obsRequest({ host, port, password, request: 'GetSceneList', args: {} });
        const scenes = Array.isArray(data.scenes) ? data.scenes : [];
        return sendJson(res, 200, { scenes: scenes.filter(s => s.sceneName).map(s => ({ name: s.sceneName, current: s.sceneName === data.currentProgramSceneName })) });
      }
      if (req.url === '/api/telegram/send-code') {
        const apiId = Number(payload.apiId);
        const apiHash = String(payload.apiHash || '').trim();
        const phone = String(payload.phone || '').replace(/[\s()-]/g, '');
        if (!Number.isInteger(apiId) || apiId < 1 || !/^[a-f0-9]{32}$/i.test(apiHash)) throw new Error('Проверь API ID и API Hash из my.telegram.org');
        if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw new Error('Введи номер телефона в международном формате, например +371…');
        telegramLoginCredentials = { apiId, apiHash, phone };
        const result = await telegramCall('send-code', { apiId, apiHash, phone });
        return sendJson(res, 200, result);
      }
      if (req.url === '/api/telegram/verify-code' || req.url === '/api/telegram/verify-password') {
        if (!telegramLoginCredentials) throw new Error('Сначала запроси код входа Telegram');
        let result;
        if (req.url === '/api/telegram/verify-code') {
          const code = String(payload.code || '').replace(/\s/g, '');
          if (!/^\d{4,8}$/.test(code)) throw new Error('Введи код из Telegram');
          result = await telegramCall('verify-code', { code });
        } else {
          const password = String(payload.password || '');
          if (!password) throw new Error('Введи пароль двухэтапной проверки Telegram');
          result = await telegramCall('verify-password', { password });
        }
        if (result.passwordRequired) return sendJson(res, 200, result);
        const account = { ...telegramLoginCredentials, session: result.session, user: result.user };
        saveTelegramAccount(account);
        telegramLoginCredentials = null;
        try { fs.unlinkSync(LEGACY_TELEGRAM_BOT_PATH); } catch {}
        return sendJson(res, 200, { connected: true, user: account.user });
      }
      if (req.url === '/api/telegram/status') {
        const account = savedTelegramAccount();
        if (!account?.session) return sendJson(res, 200, { connected: false });
        try { return sendJson(res, 200, await telegramCall('status', { account })); }
        catch { return sendJson(res, 200, { connected: false }); }
      }
      if (req.url === '/api/telegram/chats') {
        return sendJson(res, 200, await telegramCall('chats', { account: savedTelegramAccount() }));
      }
      if (req.url === '/api/telegram/disconnect') {
        if (telegramWorker) { try { await telegramCall('disconnect'); } catch {} }
        telegramLoginCredentials = null; saveTelegramAccount(null);
        try { fs.unlinkSync(LEGACY_TELEGRAM_BOT_PATH); } catch {}
        return sendJson(res, 200, { connected: false });
      }
      if (!payload.action || typeof payload.action !== 'object') throw new Error('В запросе нет действия');
      const runtime = { obsPassword: String(payload.runtime?.obsPassword || '').slice(0, 512) };
      const result = await executeAction(payload.action, runtime);
      return sendJson(res, 202, { ok: true, result: result || null });
    } catch (error) {
      return sendJson(res, 502, { error: error.message || 'Не удалось выполнить запрос' });
    }
  });
}

function wsMessage(socket, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { cleanup(); reject(new Error('Таймаут ответа OBS')); }, timeout);
    const onMessage = data => { cleanup(); try { resolve(JSON.parse(data.toString())); } catch { reject(new Error('OBS прислал некорректный ответ')); } };
    const onError = error => { cleanup(); reject(error); };
    function cleanup() { clearTimeout(timer); socket.off('message', onMessage); socket.off('error', onError); }
    socket.once('message', onMessage); socket.once('error', onError);
  });
}

async function openObsConnection({ host, port, password }) {
  if (obsLive?.host === host && obsLive?.port === port && obsLive.socket.readyState === WebSocket.OPEN) return obsLive;
  if (obsLive?.socket.readyState === WebSocket.OPEN) obsLive.socket.close();
  const socket = new WebSocket(`ws://${host}:${port}`, { handshakeTimeout: 5000 });
  await new Promise((resolve, reject) => { socket.once('open', resolve); socket.once('error', reject); });
  const hello = await wsMessage(socket), auth = hello?.d?.authentication;
  const identify = { op: 1, d: { rpcVersion: 1, eventSubscriptions: 0 } };
  if (auth) {
    const secret = crypto.createHash('sha256').update(password + auth.salt).digest('base64');
    identify.d.authentication = crypto.createHash('sha256').update(secret + auth.challenge).digest('base64');
  }
  socket.send(JSON.stringify(identify));
  const identified = await wsMessage(socket);
  if (identified.op !== 2) { socket.close(); throw new Error('OBS не принял подключение. Проверь пароль WebSocket.'); }
  const connection = { host, port, socket, pending: new Map() };
  socket.on('message', raw => {
    let message; try { message = JSON.parse(raw.toString()); } catch { return; }
    const id = message?.d?.requestId, pending = connection.pending.get(id);
    if (!pending) return;
    connection.pending.delete(id); clearTimeout(pending.timer);
    const response = message.d;
    if (message.op !== 7 || !response.requestStatus?.result) pending.reject(new Error(response.requestStatus?.comment || 'OBS отклонил запрос'));
    else pending.resolve(response.responseData || {});
  });
  socket.on('close', () => { if (obsLive === connection) obsLive = null; for (const p of connection.pending.values()) { clearTimeout(p.timer); p.reject(new Error('Соединение с OBS закрыто')); } connection.pending.clear(); });
  obsLive = connection;
  return connection;
}
async function obsRequest({ host = '127.0.0.1', port = 4455, password = '', request = 'GetVersion', args = {} }) {
  const connection = await openObsConnection({ host, port, password });
  const requestId = crypto.randomUUID();
  const response = new Promise((resolve, reject) => {
    const timer = setTimeout(() => { connection.pending.delete(requestId); reject(new Error('Таймаут ответа OBS')); }, 5000);
    connection.pending.set(requestId, { resolve, reject, timer });
  });
  connection.socket.send(JSON.stringify({ op: 6, d: { requestType: request, requestId, requestData: args || {} } }));
  return response;
}

function platformValue(config, key) {
  const value = config[process.platform === 'win32' ? 'windows' : 'mac'];
  if (value && typeof value === 'object') return String(value[key] || '').trim();
  return typeof value === 'string' ? value.trim() : '';
}

const WINDOWS_WINDOW_ACTIVATION_SCRIPT = String.raw`$focusType = @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public static class D6WindowFocus {
  private delegate bool EnumWindowsProc(IntPtr hwnd, IntPtr lParam);
  [DllImport("user32.dll")] private static extern bool EnumWindows(EnumWindowsProc callback, IntPtr lParam);
  [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr hwnd);
  [DllImport("user32.dll")] private static extern bool IsIconic(IntPtr hwnd);
  [DllImport("user32.dll")] private static extern int GetWindowTextLength(IntPtr hwnd);
  [DllImport("user32.dll")] private static extern IntPtr GetWindow(IntPtr hwnd, uint command);
  [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint processId);
  [DllImport("user32.dll")] private static extern IntPtr GetForegroundWindow();
  [DllImport("kernel32.dll")] private static extern uint GetCurrentThreadId();
  [DllImport("user32.dll")] private static extern bool AttachThreadInput(uint attach, uint attachTo, bool value);
  [DllImport("user32.dll")] private static extern bool ShowWindow(IntPtr hwnd, int command);
  [DllImport("user32.dll")] private static extern bool BringWindowToTop(IntPtr hwnd);
  [DllImport("user32.dll")] private static extern bool SetForegroundWindow(IntPtr hwnd);
  [DllImport("user32.dll")] private static extern IntPtr SetActiveWindow(IntPtr hwnd);
  [DllImport("user32.dll")] private static extern IntPtr SetFocus(IntPtr hwnd);
  public static IntPtr FindWindow(int processId) {
    IntPtr best = IntPtr.Zero; int bestScore = -1;
    EnumWindows((hwnd, _) => {
      uint owner; GetWindowThreadProcessId(hwnd, out owner);
      if (owner != (uint)processId) return true;
      int score = (IsWindowVisible(hwnd) ? 4 : 0) + (GetWindowTextLength(hwnd) > 0 ? 2 : 0) + (GetWindow(hwnd, 4) == IntPtr.Zero ? 1 : 0);
      if (score >= 2 && score > bestScore) { best = hwnd; bestScore = score; }
      return true;
    }, IntPtr.Zero);
    return best;
  }
  public static bool Activate(int processId) {
    IntPtr hwnd = FindWindow(processId);
    if (hwnd == IntPtr.Zero) return false;
    // Keep an already-visible window's bounds intact; restore only a minimized one.
    if (IsIconic(hwnd)) ShowWindow(hwnd, 9);
    else if (!IsWindowVisible(hwnd)) ShowWindow(hwnd, 5);
    uint windowProcessId, foregroundProcessId;
    uint windowThread = GetWindowThreadProcessId(hwnd, out windowProcessId), currentThread = GetCurrentThreadId();
    IntPtr foregroundWindow = GetForegroundWindow(); uint foregroundThread = foregroundWindow == IntPtr.Zero ? 0 : GetWindowThreadProcessId(foregroundWindow, out foregroundProcessId);
    bool attachedWindow = windowThread != 0 && currentThread != windowThread && AttachThreadInput(currentThread, windowThread, true);
    bool attachedForeground = foregroundThread != 0 && foregroundThread != currentThread && foregroundThread != windowThread && AttachThreadInput(currentThread, foregroundThread, true);
    BringWindowToTop(hwnd);
    SetForegroundWindow(hwnd);
    SetActiveWindow(hwnd);
    SetFocus(hwnd);
    if (attachedForeground) AttachThreadInput(currentThread, foregroundThread, false);
    if (attachedWindow) AttachThreadInput(currentThread, windowThread, false);
    // Windows may return false even after accepting the activation request.
    // Once a matching top-level window was found and restore/activation was
    // requested, treat it as handled so we don't start a duplicate instance.
    return true;
  }
}
'@
Add-Type -TypeDefinition $focusType`;

function runWindowsPowerShell(script, timeoutMs = 25_000) {
  return new Promise((resolve, reject) => {
    let stdout = '', stderr = '', timedOut = false;
    const powershellExe = path.join(process.env.SystemRoot || process.env.WINDIR || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    const child = spawn(powershellExe, ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    child.stdout.setEncoding('utf8'); child.stdout.on('data', chunk => { if (stdout.length < 16_000) stdout += chunk; });
    child.stderr.setEncoding('utf8'); child.stderr.on('data', chunk => { if (stderr.length < 16_000) stderr += chunk; });
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.once('close', code => {
      clearTimeout(timer);
      if (timedOut) return reject(new Error('PowerShell не успел выполнить действие за 25 секунд'));
      if (code !== 0) return reject(new Error(stderr.trim() || `PowerShell завершился с кодом ${code}`));
      resolve(stdout.trim());
    });
  });
}

async function runApp(config) {
  const platformKey = process.platform === 'win32' ? 'windows' : 'mac';
  const selected = config[platformKey];
  const target = typeof selected === 'string' ? selected.trim() : String(selected?.path || '').trim();
  if (!target && !(process.platform === 'win32' && selected && typeof selected === 'object' && selected.appId)) throw new Error(`Не выбрано приложение для ${platformKey === 'windows' ? 'Windows' : 'Mac'}`);
  if (process.platform === 'darwin') {
    const result = await runProcess('open', ['-a', target], { timeout: 10000 });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error((result.stderr || 'Не удалось открыть приложение').trim());
    return 'opened';
  }
  if (process.platform === 'win32' && selected && typeof selected === 'object' && selected.appId) {
    const appId = String(selected.appId).trim();
    if (!/^[A-Za-z0-9._-]+![A-Za-z0-9._-]+$/.test(appId)) throw new Error('Некорректный идентификатор приложения Microsoft Store');
    const encodedId = Buffer.from(appId, 'utf8').toString('base64');
    const encodedName = Buffer.from(String(selected.name || '').trim(), 'utf8').toString('base64');
    const script = `${WINDOWS_WINDOW_ACTIVATION_SCRIPT}
$appId = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${encodedId}'))
$appName = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${encodedName}'))
if ($appId -notmatch '^[A-Za-z0-9._-]+![A-Za-z0-9._-]+$') { throw 'Некорректный идентификатор приложения' }
$processName = (($appName -split '\\s+')[0] -replace '[^A-Za-z0-9_-]', '')
$processes = @()
if ($processName) { $processes = @(Get-Process -Name $processName -ErrorAction SilentlyContinue | Sort-Object @{ Expression = { if ($_.MainWindowHandle -ne [IntPtr]::Zero) { 0 } else { 1 } } }, StartTime) }
$focused = $false
foreach ($proc in $processes) { if ([D6WindowFocus]::Activate($proc.Id)) { $focused = $true; break } }
if ($focused) { 'focused' } else {
  Start-Process -FilePath (Join-Path $env:WINDIR 'explorer.exe') -ArgumentList ('shell:AppsFolder\\' + $appId)
  'opened'
}`;
    return (await runWindowsPowerShell(script)).endsWith('focused') ? 'focused' : 'opened';
  }
  if (process.platform === 'win32') {
    const encodedTarget = Buffer.from(target, 'utf8').toString('base64');
    const script = `${WINDOWS_WINDOW_ACTIVATION_SCRIPT}
$target = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${encodedTarget}'))
if ($target -match '\\.lnk$') {
  $shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($target)
  $target = $shortcut.TargetPath
}
if (-not (Test-Path -LiteralPath $target -PathType Leaf)) { throw ('Программа не найдена: ' + $target) }
$target = [System.IO.Path]::GetFullPath($target)
$processName = [System.IO.Path]::GetFileNameWithoutExtension($target)
$processes = @(Get-Process -Name $processName -ErrorAction SilentlyContinue | Sort-Object @{ Expression = { if ($_.MainWindowHandle -ne [IntPtr]::Zero) { 0 } else { 1 } } }, StartTime)
$focused = $false
foreach ($proc in $processes) { if ([D6WindowFocus]::Activate($proc.Id)) { $focused = $true; break } }
if ($focused) { 'focused' } else { 'launch' }`;
    // Let PowerShell handle only shortcut resolution and existing-window focus.
    // Launching a regular EXE from a hidden PowerShell child can silently fail
    // for GUI apps, so start the executable directly from Electron instead.
    try {
      const result = await runWindowsPowerShell(script, 5_000);
      if (result.endsWith('focused')) return 'focused';
    } catch { /* Fall back to the native Windows launch path below. */ }
    const launchTarget = /\.lnk$/i.test(target) ? path.join(process.env.SystemRoot || process.env.WINDIR || 'C:\\Windows', 'explorer.exe') : target;
    const launchArgs = launchTarget === target ? [] : [target];
    return new Promise((resolve, reject) => {
      const child = spawn(launchTarget, launchArgs, {
        cwd: path.dirname(target), detached: true, stdio: 'ignore', windowsHide: false
      });
      child.once('error', reject);
      child.once('spawn', () => { child.unref(); resolve('opened'); });
    });
  }
  throw new Error('Запуск приложений поддерживается в macOS и Windows');
}

async function runHotkey(config) {
  const combo = platformValue(config, 'hotkey') || String(config[process.platform === 'win32' ? 'windows' : 'mac'] || '');
  if (!combo) throw new Error('Не задана комбинация для этой платформы');
  const parts = combo.replace(/\s/g, '').toLowerCase().split('+').filter(Boolean);
  const aliases = { cmd: 'command', meta: 'command', win: 'command', ctrl: 'control', alt: 'option' };
  for (let i = 0; i < parts.length; i++) parts[i] = aliases[parts[i]] || parts[i];
  if (process.platform === 'darwin') {
    const modifiers = { command: 'command', control: 'control', shift: 'shift', option: 'option' };
    const using = parts.slice(0, -1).filter(p => modifiers[p]).map(p => `${modifiers[p]} down`);
    const key = parts.at(-1);
    const codes = { return:36, enter:36, tab:48, space:49, delete:51, escape:53, esc:53, left:123, right:124, down:125, up:126, f1:122, f2:120, f3:99, f4:118, f5:96, f6:97, f7:98, f8:100, f9:101, f10:109, f11:103, f12:111 };
    const command = codes[key] ? `key code ${codes[key]}` : `keystroke "${key.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
    const script = `tell application "System Events" to ${command}${using.length ? ` using {${using.join(', ')}}` : ''}`;
    const result = await runProcess('osascript', ['-e', script], { timeout: 5000 });
    if (result.status !== 0) throw new Error(result.stderr || result.error?.message || 'Не удалось отправить горячую клавишу');
  } else if (process.platform === 'win32') {
    const prefix = parts.slice(0, -1).map(p => ({ control:'^', shift:'+', option:'%', command:'#' }[p] || '')).join('');
    const key = parts.at(-1).toUpperCase();
    const special = new Set(['ENTER','TAB','SPACE','ESC','LEFT','RIGHT','UP','DOWN','DELETE','BACKSPACE','HOME','END','PGUP','PGDN']);
    const sendKeys = prefix + (special.has(key) ? `{${key}}` : key);
    try { await windowsInput('keys', sendKeys); return; } catch (error) { console.warn('[D6 Studio] fast hotkey path failed, falling back:', error.message); }
    const escaped = sendKeys.replace(/'/g, "''");
    const result = await runProcess('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', `Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('${escaped}')`], { timeout: 8000 });
    if (result.status !== 0) throw new Error(result.stderr || result.error?.message || 'Не удалось отправить горячую клавишу');
  } else throw new Error('Горячие клавиши доступны в macOS и Windows');
}

async function runMediaAction(config) {
  const command = String(config.command || 'playPause');
  const allowed = new Set(['playPause', 'next', 'previous', 'volumeUp', 'volumeDown', 'mute']);
  if (!allowed.has(command)) throw new Error('Неизвестная команда управления музыкой');
  if (process.platform === 'win32') {
    const virtualKeys = { playPause: 0xB3, next: 0xB0, previous: 0xB1, volumeUp: 0xAF, volumeDown: 0xAE, mute: 0xAD };
    const key = virtualKeys[command];
    try { await windowsInput('media', key); return; } catch (error) { console.warn('[D6 Studio] fast media-key path failed, falling back:', error.message); }
    const script = `
$source = @'
using System;
using System.Runtime.InteropServices;
public static class D6StudioMediaKeys {
  [DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extraInfo);
}
'@
Add-Type -TypeDefinition $source
[D6StudioMediaKeys]::keybd_event([byte]${key}, [byte]0, [uint32]0, [UIntPtr]::Zero)
[D6StudioMediaKeys]::keybd_event([byte]${key}, [byte]0, [uint32]2, [UIntPtr]::Zero)
`;
    const result = await runProcess('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], { timeout: 8000 });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error((result.stderr || 'Не удалось отправить медиаклавишу').trim());
    return;
  }
  if (process.platform !== 'darwin') throw new Error('Управление музыкой доступно в macOS и Windows');

  if (command === 'volumeUp' || command === 'volumeDown' || command === 'mute') {
    const script = command === 'mute'
      ? 'set isMuted to output muted of (get volume settings)\nset volume output muted (not isMuted)'
      : `set currentVolume to output volume of (get volume settings)\n${command === 'volumeUp' ? 'if currentVolume < 95 then set currentVolume to currentVolume + 5 else set currentVolume to 100' : 'if currentVolume > 5 then set currentVolume to currentVolume - 5 else set currentVolume to 0'}\nset volume output volume currentVolume`;
    const result = await runProcess('osascript', ['-e', script], { timeout: 5000 });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error((result.stderr || 'Не удалось изменить системную громкость').trim());
    return;
  }

  const helperPath = app.isPackaged
    ? path.join(process.resourcesPath, 'mac-media-key-helper')
    : path.join(ROOT, 'assets', 'mac-media-key-helper');
  if (!fs.existsSync(helperPath)) throw new Error('Не найден системный модуль медиаклавиш. Переустанови D6 Studio.');
  const result = await runProcess(helperPath, [command], { timeout: 5000 });
  if (result.error) throw result.error;
  if (result.status === 3) throw new Error('macOS не разрешила медиаклавиши. Разреши FIFINE D6 Studio в запросе macOS и нажми клавишу ещё раз.');
  if (result.status !== 0) throw new Error((result.stderr || 'Не удалось отправить системную медиаклавишу').trim());
}

async function executeAction(action, runtime = {}, depth = 0) {
  if (depth > 8) throw new Error('Слишком глубокая вложенность действий');
  const config = action.config && typeof action.config === 'object' ? action.config : {};
  switch (action.type) {
    case 'hotkey': case 'discord': return runHotkey(config);
    case 'media': return runMediaAction(config);
    case 'telegram': return sendTelegramMessage(config);
    case 'command': case 'plugin': {
      const command = platformValue(config, action.type === 'plugin' ? 'command' : 'command') || String(config.command || config[process.platform === 'win32' ? 'windows' : 'mac'] || '');
      if (!command.trim()) throw new Error('Не задана команда для этой платформы');
      const child = spawn(command, { shell: true, detached: true, stdio: 'ignore' }); child.unref(); return;
    }
    case 'url': {
      const url = String(config.url || '').trim();
      if (!/^(https?:|mailto:)/i.test(url)) throw new Error('Укажи ссылку http://, https:// или mailto:');
      await shell.openExternal(url); return;
    }
    case 'app': {
      return runApp(config);
    }
    case 'http': {
      const url = String(config.url || ''); if (!/^https?:\/\//i.test(url)) throw new Error('HTTP action requires an http(s) URL');
      const response = await fetch(url, { method: String(config.method || 'GET').toUpperCase(), headers: config.headers || {}, body: config.body == null ? undefined : (typeof config.body === 'string' ? config.body : JSON.stringify(config.body)), signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`); return;
    }
    case 'obs': {
      const settings = config.websocket || {};
      return obsRequest({ host: settings.host || '127.0.0.1', port: Number(settings.port || 4455), password: runtime.obsPassword || process.env[settings.passwordEnv || 'OBS_WEBSOCKET_PASSWORD'] || '', request: config.request || 'GetVersion', args: config.args || {} });
    }
    case 'macro': {
      const steps = Array.isArray(config.steps) ? config.steps.slice(0, 100) : [];
      for (const step of steps) {
        if (!step || typeof step !== 'object') continue;
        const nested = step.config || step;
        await executeAction({ type: step.type || 'command', config: nested }, runtime, depth + 1);
        await new Promise(resolve => setTimeout(resolve, Math.max(0, Math.min(5000, Number(step.delayMs || 100)))));
      }
      return;
    }
    default: throw new Error(`Неизвестный тип действия: ${action.type}`);
  }
}

async function sendTelegramMessage(config) {
  return telegramCall('send', { config, account: savedTelegramAccount() });
}

function setupHid(window) {
  const ses = window.webContents.session;
  ses.setPermissionCheckHandler((_contents, permission) => permission === 'hid');
  ses.setPermissionRequestHandler((_contents, permission, callback) => callback(permission === 'hid'));
  ses.setDevicePermissionHandler(details => details.deviceType === 'hid' && details.device.vendorId === 0x3142 && details.device.productId === 0x0060);
  ses.on('select-hid-device', (event, details, callback) => {
    event.preventDefault();
    const device = details.deviceList.find(d => d.vendorId === 0x3142 && d.productId === 0x0060);
    callback(device?.deviceId);
  });
}

async function createWindow() {
  if (!server?.listening) {
    server = createServer();
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(PORT, HOST, resolve); });
  }
  const port = server.address().port;
  setupWindowsAutoUpdater(port);
  mainWindow = new BrowserWindow({ width: 1440, height: 980, minWidth: 980, minHeight: 700, title: 'Fifine D6 Studio', show: false, webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false } });
  setupHid(mainWindow);
  mainWindow.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  mainWindow.on('ready-to-show', () => { if (!startMinimized) mainWindow?.show(); startMinimized = false; });
  mainWindow.on('close', event => {
    if (process.platform === 'win32' && !isQuitting) { event.preventDefault(); mainWindow?.hide(); }
  });
  mainWindow.on('closed', () => { mainWindow = null; });
  await mainWindow.loadURL(`http://${HOST}:${port}/`);
}

if (!handleSquirrelStartup()) {
  if (!app.requestSingleInstanceLock()) app.quit();
  else {
    app.on('second-instance', () => showMainWindow());
    app.whenReady().then(() => {
      setupWindowsTray();
      setupWindowsStartup();
      return createWindow();
    }).then(() => {
      // Start the hotkey helper ahead of time so the first D6 press is instant too.
      if (process.platform === 'win32') setTimeout(() => { try { getWindowsInputWorker(); } catch {} }, 1500);
    }).catch(error => { console.error(error); dialog.showErrorBox('Fifine D6 Studio', `Не удалось запустить приложение: ${error.message}\nЗакрой старую версию D6 Studio и попробуй снова.`); app.quit(); });
  }
}
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin' && process.platform !== 'win32') app.quit(); });
app.on('before-quit', () => {
  isQuitting = true;
  if (tray) { tray.destroy(); tray = null; }
  if (server) server.close();
  if (telegramWorker) { const worker = telegramWorker; telegramWorker = null; void worker.terminate(); }
  if (windowsInputWorker) windowsInputWorker.kill();
  rejectTelegramRequests(new Error('Приложение закрывается'));
});
