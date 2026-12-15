// Exposes read-only desktop info (built-in server port, LAN addresses) to the game page.
const { contextBridge } = require('electron');

let info = null;
const arg = process.argv.find(a => a.startsWith('--tts-desktop='));
if (arg) { try { info = JSON.parse(Buffer.from(arg.slice('--tts-desktop='.length), 'base64').toString('utf8')); } catch { info = null; } }

contextBridge.exposeInMainWorld('TTS_DESKTOP', Object.freeze({ ...(info || {}), lan: Object.freeze([...(info?.lan || [])]) }));
