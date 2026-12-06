const { parentPort } = require('node:worker_threads');

let telegramClient = null;
let telegramPendingLogin = null;
let libraryPromise = null;

async function loadLibrary() {
  if (!libraryPromise) {
    libraryPromise = Promise.all([import('teleproto'), import('teleproto/sessions')]).then(([clientModule, sessionModule]) => ({
      TelegramClient: clientModule.TelegramClient,
      Api: clientModule.Api,
      StringSession: sessionModule.StringSession
    })).catch(error => { libraryPromise = null; throw error; });
  }
  return libraryPromise;
}

function userInfo(user) {
  return { id: String(user.id), name: [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || `Контакт ${user.id}`, username: user.username || '' };
}

async function createClient(account = {}) {
  const { TelegramClient, StringSession } = await loadLibrary();
  return new TelegramClient(new StringSession(account.session || ''), Number(account.apiId), String(account.apiHash), { connectionRetries: 5 });
}

async function ensureClient(account) {
  if (telegramClient && await telegramClient.checkAuthorization()) return telegramClient;
  if (!account?.session || !account?.apiId || !account?.apiHash) throw new Error('Сначала подключи личный аккаунт Telegram в разделе «Плагины»');
  const client = await createClient(account);
  await client.connect();
  if (!await client.checkAuthorization()) { await client.disconnect(); throw new Error('Сессия Telegram устарела — подключи аккаунт заново'); }
  telegramClient = client;
  return client;
}

async function finishLogin() {
  const pending = telegramPendingLogin;
  const me = await pending.client.getMe();
  if (await pending.client.isBot()) throw new Error('Вошёл бот-аккаунт. Нужен личный аккаунт Telegram.');
  const result = { session: pending.client.session.save(), user: userInfo(me) };
  if (telegramClient && telegramClient !== pending.client) { try { await telegramClient.disconnect(); } catch {} }
  telegramClient = pending.client;
  telegramPendingLogin = null;
  return result;
}

async function handle(method, payload) {
  if (method === 'send-code') {
    if (telegramPendingLogin?.client) { try { await telegramPendingLogin.client.disconnect(); } catch {} }
    const client = await createClient({ apiId: payload.apiId, apiHash: payload.apiHash });
    await client.connect();
    try {
      const result = await client.sendCode({ apiId: payload.apiId, apiHash: payload.apiHash }, payload.phone);
      telegramPendingLogin = { client, apiId: payload.apiId, apiHash: payload.apiHash, phone: payload.phone, phoneCodeHash: result.phoneCodeHash };
      return { codeSent: true, isCodeViaApp: result.isCodeViaApp };
    } catch (error) { await client.disconnect(); throw error; }
  }

  if (method === 'verify-code') {
    if (!telegramPendingLogin) throw new Error('Сначала запроси код входа Telegram');
    try {
      const { Api } = await loadLibrary();
      await telegramPendingLogin.client.invoke(new Api.auth.SignIn({ phoneNumber: telegramPendingLogin.phone, phoneCodeHash: telegramPendingLogin.phoneCodeHash, phoneCode: payload.code }));
    } catch (error) {
      if (error?.errorMessage === 'SESSION_PASSWORD_NEEDED' || /SESSION_PASSWORD_NEEDED/.test(error?.message || '')) return { passwordRequired: true };
      if (/PHONE_CODE_INVALID|PHONE_CODE_EXPIRED/.test(error?.errorMessage || error?.message || '')) throw new Error('Код неверный или устарел — запроси новый и попробуй снова');
      throw error;
    }
    return { connected: true, ...await finishLogin() };
  }

  if (method === 'verify-password') {
    if (!telegramPendingLogin) throw new Error('Сначала запроси код входа Telegram');
    await telegramPendingLogin.client.signInWithPassword(
      { apiId: telegramPendingLogin.apiId, apiHash: telegramPendingLogin.apiHash },
      { password: async () => payload.password }
    );
    return { connected: true, ...await finishLogin() };
  }

  if (method === 'status') {
    const client = await ensureClient(payload.account);
    return { connected: true, user: userInfo(await client.getMe()) };
  }

  if (method === 'chats') {
    const client = await ensureClient(payload.account);
    const dialogs = await client.getDialogs({ limit: 500 });
    const chats = dialogs.filter(dialog => dialog.entity && dialog.entity.className === 'User' && !dialog.entity.bot && !dialog.entity.deleted)
      .map(dialog => ({ id: String(dialog.entity.id), accessHash: String(dialog.entity.accessHash || ''), name: userInfo(dialog.entity).name, username: dialog.entity.username || '' }))
      .filter(user => user.id && user.accessHash).slice(0, 200);
    return { chats };
  }

  if (method === 'send') {
    const config = payload.config || {};
    const chatId = String(config.chatId || '').trim();
    const message = String(config.text || '');
    if (!/^\d+$/.test(chatId)) throw new Error('Выбери получателя Telegram из списка чатов');
    if (!message.trim()) throw new Error('Напиши текст сообщения Telegram');
    if (message.length > 4096) throw new Error('Сообщение Telegram не должно превышать 4096 символов');
    const client = await ensureClient(payload.account);
    const { Api } = await loadLibrary();
    let accessHash = String(config.accessHash || '').trim();
    // Telegram access hashes are signed 64-bit values and may be negative.
    // Resolve from the live dialog list if an older profile lacks the hash.
    if (!/^-?\d+$/.test(accessHash)) {
      const dialogs = await client.getDialogs({ limit: 500 });
      const target = dialogs.find(dialog => dialog.entity?.className === 'User' && String(dialog.entity.id) === chatId);
      accessHash = String(target?.entity?.accessHash ?? '');
    }
    if (!/^-?\d+$/.test(accessHash)) throw new Error('Не удалось найти выбранный чат. Обнови список чатов и выбери его снова.');
    const peer = new Api.InputPeerUser({ userId: BigInt(chatId), accessHash: BigInt(accessHash) });
    await client.sendMessage(peer, { message, parseMode: undefined });
    return { sent: true };
  }

  if (method === 'disconnect') {
    if (telegramClient) {
      try { const { Api } = await loadLibrary(); await telegramClient.invoke(new Api.auth.LogOut()); } catch {}
      try { await telegramClient.disconnect(); } catch {}
    }
    if (telegramPendingLogin?.client) { try { await telegramPendingLogin.client.disconnect(); } catch {} }
    telegramClient = null;
    telegramPendingLogin = null;
    return { connected: false };
  }

  throw new Error('Неизвестная команда Telegram');
}

parentPort.on('message', async request => {
  try {
    const result = await handle(request.method, request.payload || {});
    parentPort.postMessage({ id: request.id, ok: true, result });
  } catch (error) {
    parentPort.postMessage({ id: request.id, ok: false, error: error?.message || 'Ошибка Telegram' });
  }
});
