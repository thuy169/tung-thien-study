// ===================================================================================
//  ĐỊA CHỈ MÁY CHỦ ONLINE MẶC ĐỊNH cho bản cài đặt .exe
//  Sau khi đưa server lên mạng (xem README), điền địa chỉ vào đây rồi build lại exe,
//  ví dụ: 'wss://tung-thien-study.onrender.com/ws'
// ===================================================================================
export const DEFAULT_ONLINE_SERVER = 'wss://tung-thien-study.onrender.com/ws';

/** Server URL used when the player has not typed one. */
export function defaultServerUrl() {
  // Desktop app: online server if one is configured, otherwise the server built into the app.
  if (window.TTS_DESKTOP && DEFAULT_ONLINE_SERVER) return DEFAULT_ONLINE_SERVER;
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    // Page served by the game server itself (browser / LAN play) → same host.
    return (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
  }
  return DEFAULT_ONLINE_SERVER || 'ws://localhost:3000/ws';
}

const KEY = 'tts.settings.v1';
const DEFAULTS = { name: '', quality: 'high', lighting: 'golden', sensitivity: 1, volume: 0.7, showFps: false, serverUrl: '', thirdPerson: false, grade: 12, noel: false, weather: 'auto' };

export function loadSettings() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULTS }; }
}
const watchers = [];
/** fn runs after every save (the account uses it to send changes to the server). */
export function onSave(fn) { watchers.push(fn); }
export function saveSettings(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } for (const f of watchers) f(s); }

/** Pick a sensible default quality from the GPU / screen. */
export function guessQuality() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info');
    const r = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    if (/RTX|Radeon RX|GTX 1[06-9]|Apple M[1-9] (Pro|Max)/i.test(r)) return 'high';
    if (/Intel|UHD|Iris|Mali|Adreno/i.test(r)) return 'medium';
  } catch { /* ignore */ }
  return 'high';
}
