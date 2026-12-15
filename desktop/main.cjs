// Tùng Thiện Study — Windows desktop app (Electron).
// The app starts its own game server in the background (LAN host), then opens the game window on it.
//  • No online server configured  → rooms are hosted on this PC; friends on the same Wi-Fi join via the LAN address.
//  • DEFAULT_ONLINE_SERVER set in client/js/config.js → players connect to the online server by default.
const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('node:path');
const os = require('node:os');
const { pathToFileURL } = require('node:url');

process.env.TTS_EMBEDDED = '1';
process.env.PORT = process.env.TTS_PORT || '3000';

// Let integrated GPUs on older drivers still get WebGL2.
app.commandLine.appendSwitch('ignore-gpu-blocklist');

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null;

function lanAddresses(port) {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) out.push(`ws://${a.address}:${port}/ws`);
  }
  return out;
}

function createWindow(port) {
  const info = { port, lan: lanAddresses(port), version: app.getVersion() };
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1024, minHeight: 640,
    backgroundColor: '#0b1220', title: 'Tùng Thiện Study', autoHideMenuBar: true, show: false,
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, sandbox: true, nodeIntegration: false,
      backgroundThrottling: false,
      additionalArguments: ['--tts-desktop=' + Buffer.from(JSON.stringify(info)).toString('base64')],
    },
  });
  win.removeMenu();
  win.once('ready-to-show', () => win.show());
  // External links open in the normal browser; the game never opens new windows itself.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(`http://localhost:${port}/`)) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (input.key === 'F12' && input.control && input.shift) win.webContents.toggleDevTools();
  });
  win.loadURL(`http://localhost:${port}/`);
  // Developer check: TTS_DEBUG=<folder> logs page errors and saves screenshots of the window there.
  if (process.env.TTS_DEBUG) {
    const fs = require('node:fs');
    win.webContents.on('console-message', (_e, level, message) => { if (level >= 2) console.log('[page]', message); });
    const shot = (name) => win.webContents.capturePage().then(img => fs.writeFileSync(path.join(process.env.TTS_DEBUG, name), img.toPNG()));
    setTimeout(() => shot('desktop-menu.png'), 9000);
    setTimeout(() => win.webContents.executeJavaScript("TTS.S.inRoom || document.getElementById('createBtn').click()").catch(() => {}), 10000);
    setTimeout(() => shot('desktop-game.png').then(() => { if (process.env.TTS_DEBUG_QUIT) app.quit(); }), 14000);
  }
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());

app.whenReady().then(async () => {
  try {
    const mod = await import(pathToFileURL(path.join(__dirname, '..', 'server', 'server.js')).href);
    const port = await mod.serverReady;
    createWindow(port);
  } catch (e) {
    dialog.showErrorBox('Tùng Thiện Study', 'Không khởi động được máy chủ trò chơi:\n' + (e && e.message ? e.message : e));
    app.quit();
  }
});
