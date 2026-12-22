// F9: lay a photograph half transparent over the game, with the camera put exactly where the photograph was taken.
// The picture is picked from your own disk (folder reference/, see its README) and never leaves the browser.
// A file name such as "dinh_21.158471_105.470470_h43_p5_f60.jpg" fills in latitude, longitude, heading, pitch and field of view.
import { lonLatToWorld, worldToLonLat, headingToYaw, yawToHeading } from './geo.js';
const FIELDS = [['lat', 'Vĩ độ', 0.000001], ['lon', 'Kinh độ', 0.000001], ['h', 'Hướng (0 = Bắc)', 1], ['p', 'Ngẩng (°)', 1], ['f', 'Góc rộng ngang FOV (°)', 1], ['y', 'Cao máy (m)', 0.1], ['o', 'Độ mờ ảnh (%)', 5]];

export class RefCam {
  /** c: { camera, player, world, town } */
  constructor(c) { this.c = c; this.on = false; }
  toggle() { this.on ? this.close() : this.open(); }
  open() {
    this.on = true; const { player, camera } = this.c, [lon, lat] = worldToLonLat(player.pos.x, player.pos.z); this.fov0 ??= camera.fov;
    if (!this.box) {
      const img = this.img = document.createElement('img'); img.alt = 'Ảnh tham chiếu'; img.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:cover;pointer-events:none;z-index:20;display:none';
      const box = this.box = document.createElement('div'); box.className = 'glass'; box.style.cssText = 'position:fixed;left:14px;top:120px;z-index:30;width:250px;padding:12px;display:grid;gap:6px;font-size:12.5px;pointer-events:auto';
      box.innerHTML = `<b>So ảnh thật (F9)</b><input type="file" accept="image/*">${FIELDS.map(([k, n, s]) => `<label style="display:flex;justify-content:space-between;gap:8px;align-items:center">${n}<input data-k="${k}" type="number" step="${s}" style="width:104px"></label>`).join('')}<button class="btn small">Đặt máy ảnh</button>`;
      box.querySelector('input[type=file]').onchange = (e) => { const f = e.target.files[0]; if (!f) return; URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(f); img.style.display = ''; const m = /(-?\d+\.\d+)_(-?\d+\.\d+)(?:_h(\d+\.?\d*))?(?:_p(-?\d+\.?\d*))?(?:_f(\d+\.?\d*))?/.exec(f.name); if (m) { ['lat', 'lon', 'h', 'p', 'f'].forEach((k, i) => { if (m[i + 1] !== undefined) this.set(k, m[i + 1]); }); this.go(); } };
      box.querySelector('button').onclick = () => this.go(); box.querySelector('[data-k=o]').oninput = () => { img.style.opacity = this.val('o') / 100; };
      document.body.append(img, box);
    }
    this.box.style.display = 'grid'; if (this.img.src) this.img.style.display = '';
    for (const [k, v] of Object.entries({ lat: lat.toFixed(6), lon: lon.toFixed(6), h: Math.round(yawToHeading(player.yaw)), p: Math.round(player.pitch * 180 / Math.PI), f: 75, y: 1.6, o: 50 })) this.set(k, v);
    this.img.style.opacity = 0.5; player.unlock();
  }
  set(k, v) { this.box.querySelector(`[data-k=${k}]`).value = v; }
  val(k) { return Number(this.box.querySelector(`[data-k=${k}]`).value) || 0; }
  async go() { const [x, z] = lonLatToWorld(this.val('lon'), this.val('lat')); await this.c.town.ensureAround(x, z); this.c.player.teleport(x, this.c.world.heightAt(x, z, 0.5), z, headingToYaw(this.val('h'))); this.shot = { x, z, yaw: headingToYaw(this.val('h')) }; }
  close() { this.on = false; this.shot = null; this.box.style.display = this.img.style.display = 'none'; const { camera } = this.c; camera.fov = this.fov0; camera.updateProjectionMatrix(); }
  /** After the player has placed the camera: hold it exactly at the spot of the photograph. */
  update() {
    if (!this.on || !this.shot) return; const { camera, world } = this.c, s = this.shot;
    camera.position.set(s.x, world.heightAt(s.x, s.z, 0.5) + this.val('y'), s.z); camera.rotation.set(this.val('p') * Math.PI / 180, s.yaw, 0);
    const v = 2 * Math.atan(Math.tan(this.val('f') * Math.PI / 360) / camera.aspect) * 180 / Math.PI; if (Math.abs(camera.fov - v) > 0.01) { camera.fov = v; camera.updateProjectionMatrix(); }
  }
}
