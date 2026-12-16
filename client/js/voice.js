// Voice chat (WebRTC, peer-to-peer audio; the game server only relays the signalling messages).
//  • Proximity voice: with the mic on, your voice goes to everyone within ~35 m; the further away, the quieter.
//  • Phone calls: a call links two players wherever they are, at full volume.
// One RTCPeerConnection per direction: "out" (I send my mic to that player) and "in" (I receive theirs), so two
// players turning their mics on at once never collide.
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];
const HEAR = 30;          // m: inaudible beyond this
const SEND = 35, DROP = 45;

export class Voice {
  /** send(type, data) → server; onChange() → refresh the HUD */
  constructor(send, onChange) {
    this.send = send; this.onChange = onChange || (() => {});
    this.mic = false; this.stream = null; this.callPeer = null;
    this.outs = new Map(); this.ins = new Map();
    this.volume = 1; this.lastSync = 0;
    this.supported = !!(navigator.mediaDevices?.getUserMedia && window.RTCPeerConnection);
  }
  async ensureStream() {
    if (this.stream) return this.stream;
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    return this.stream;
  }
  releaseIfIdle() {
    if (this.mic || this.callPeer != null || !this.stream) return;
    this.stream.getTracks().forEach(t => t.stop()); this.stream = null;   // browser mic indicator goes off
  }
  /** Turn proximity voice on/off. Throws if the browser refuses the microphone. */
  async setMic(on) {
    if (on) await this.ensureStream();
    this.mic = !!on; this.send('mic', { on: this.mic });
    this.lastSync = 0; this.onChange();
    if (!on) { for (const id of [...this.outs.keys()]) if (id !== this.callPeer) this.closeOut(id, true); this.releaseIfIdle(); }
  }
  async startCall(id) { await this.ensureStream(); this.callPeer = id; this.lastSync = 0; this.onChange(); }
  endCall() {
    const id = this.callPeer; this.callPeer = null;
    if (id != null && !this.mic) this.closeOut(id, true);
    this.lastSync = 0; this.releaseIfIdle(); this.onChange();
  }

  /** Every frame: positions = Map(id → {x,y,z}) of other players, me = my position. */
  update(now, me, positions) {
    // volume by distance (phone partner: full volume)
    for (const [id, r] of this.ins) {
      const p = positions.get(id);
      let g = 0;
      if (id === this.callPeer) g = 1;
      else if (p) { const d = Math.hypot(p.x - me.x, (p.y - me.y) * 1.5, p.z - me.z); g = Math.max(0, 1 - d / HEAR) ** 1.4; }
      r.el.volume = Math.min(1, g * this.volume);
    }
    if (now - this.lastSync < 1000) return;
    this.lastSync = now;
    if (!this.stream) return;
    const want = new Set();
    if (this.callPeer != null) want.add(this.callPeer);
    if (this.mic) for (const [id, p] of positions) {
      const d = Math.hypot(p.x - me.x, p.y - me.y, p.z - me.z);
      if (d < SEND || (this.outs.has(id) && d < DROP)) want.add(id);
    }
    for (const id of want) if (!this.outs.has(id)) this.openOut(id);
    for (const id of [...this.outs.keys()]) if (!want.has(id)) this.closeOut(id, true);
  }

  pc(id, ch) {
    const pc = new RTCPeerConnection({ iceServers: ICE });
    pc.pending = [];
    pc.onicecandidate = (e) => { if (e.candidate) this.send('sig', { to: id, k: 'ice', ch, d: e.candidate.toJSON() }); };
    return pc;
  }
  async openOut(id) {
    const pc = this.pc(id, 'o'); this.outs.set(id, pc);
    for (const t of this.stream.getTracks()) pc.addTrack(t, this.stream);
    pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState) && this.outs.get(id) === pc) { this.outs.delete(id); this.lastSync = 0; } };
    try {
      const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
      this.send('sig', { to: id, k: 'offer', ch: 'o', d: { type: offer.type, sdp: offer.sdp } });
    } catch (e) { console.warn('voice offer', e); this.closeOut(id, false); }
  }
  closeOut(id, tell) {
    const pc = this.outs.get(id); if (!pc) return;
    this.outs.delete(id); try { pc.close(); } catch { /* closed */ }
    if (tell) this.send('sig', { to: id, k: 'bye', ch: 'o' });
  }
  closeIn(id) {
    const r = this.ins.get(id); if (!r) return;
    this.ins.delete(id); try { r.pc.close(); } catch { /* closed */ }
    r.el.srcObject = null; r.el.remove();
    this.onChange();
  }
  async flush(pc) { for (const c of pc.pending.splice(0)) await pc.addIceCandidate(c).catch(() => {}); }

  /** Signalling message from another player (k: offer / answer / ice / bye). */
  async onSignal(from, k, d, ch) {
    try {
      if (k === 'offer') {
        this.closeIn(from);
        const pc = this.pc(from, 'i');
        const el = document.createElement('audio'); el.autoplay = true; el.style.display = 'none'; document.body.appendChild(el);
        const r = { pc, el }; this.ins.set(from, r);
        pc.ontrack = (e) => { el.srcObject = e.streams[0] || new MediaStream([e.track]); el.play().catch(() => {}); this.onChange(); };
        pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState) && this.ins.get(from) === r) this.closeIn(from); };
        await pc.setRemoteDescription(d); await this.flush(pc);
        const ans = await pc.createAnswer(); await pc.setLocalDescription(ans);
        this.send('sig', { to: from, k: 'answer', ch: 'i', d: { type: ans.type, sdp: ans.sdp } });
      } else if (k === 'answer') {
        const pc = this.outs.get(from); if (!pc) return;
        await pc.setRemoteDescription(d); await this.flush(pc);
      } else if (k === 'ice') {
        const pc = ch === 'o' ? this.ins.get(from)?.pc : this.outs.get(from); if (!pc || !d) return;
        if (pc.remoteDescription) await pc.addIceCandidate(d).catch(() => {}); else pc.pending.push(d);
      } else if (k === 'bye') {
        if (ch === 'o') this.closeIn(from); else this.closeOut(from, false);
      }
    } catch (e) { console.warn('voice signal', k, e); }
  }
  /** A player left the room. */
  drop(id) { this.closeOut(id, false); this.closeIn(id); if (this.callPeer === id) this.endCall(); }
  /** Who I can currently hear (receiving audio from), for the HUD. */
  get hearing() { return [...this.ins.keys()]; }
  dispose() {
    for (const id of [...this.outs.keys()]) this.closeOut(id, true);
    for (const id of [...this.ins.keys()]) this.closeIn(id);
    this.mic = false; this.callPeer = null; this.releaseIfIdle();
  }
}
