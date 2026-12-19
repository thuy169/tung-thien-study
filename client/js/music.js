// Nhạc nền: phát lặp bằng trình phát nhúng chính thức của YouTube (không chép nhạc vào game).
// Đổi bài: thay ID bên dưới bằng phần sau "watch?v=" của video khác (video phải cho phép nhúng).
export const MUSIC = { id: 'rP3xXpCRAyA', title: 'what if it all works out, man? :)', by: 'safe place' };

export class Music {
  /** ctx: { settings, save(), onChange(on) } */
  constructor(ctx) { this.ctx = ctx; this.box = null; }
  get on() { return !!this.box; }
  toggle() { if (this.on) this.stop(); else this.start(); this.ctx.settings.music = this.on; this.ctx.save(); }
  start() {
    if (this.box) return;
    const b = this.box = document.createElement('div'); b.className = 'music-box glass';
    // the player has to stay visible while it plays (YouTube's rules), so it sits in a small box
    b.innerHTML = `<div class="mu-head"><span>🎵 Nhạc nền</span><input type="range" min="0" max="100" aria-label="Âm lượng nhạc"><button aria-label="Tắt nhạc" title="Tắt nhạc">✕</button></div>
      <iframe title="${MUSIC.title} – ${MUSIC.by}" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${MUSIC.id}?autoplay=1&loop=1&playlist=${MUSIC.id}&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}"></iframe>`;
    document.body.appendChild(b);
    const f = b.querySelector('iframe'), r = b.querySelector('input'); r.value = this.ctx.settings.musicVolume ?? 35;
    const send = (m) => f.contentWindow?.postMessage(JSON.stringify(m), 'https://www.youtube-nocookie.com');
    const volume = () => send({ event: 'command', func: 'setVolume', args: [Number(r.value)] });
    this.heard = (e) => { if (e.source === f.contentWindow && /onReady|initialDelivery/.test(String(e.data))) volume(); };
    addEventListener('message', this.heard);
    f.onload = () => { send({ event: 'listening', id: 1 }); setTimeout(volume, 1500); };
    r.oninput = () => { this.ctx.settings.musicVolume = Number(r.value); this.ctx.save(); volume(); };
    b.querySelector('button').onclick = () => this.toggle();
    this.ctx.onChange(true);
  }
  stop() { if (!this.box) return; removeEventListener('message', this.heard); this.box.remove(); this.box = null; this.ctx.onChange(false); }
}
