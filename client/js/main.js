// Tùng Thiện Study — client entry point: boot, main loop, networking glue, HUD.
import * as THREE from 'three';
import { Graphics, QUALITY } from './graphics.js';
import { World } from './world.js';
import { Lighting } from './lighting.js';
import { clockText, clockIcon } from './daytime.js';
import { Player, isTyping } from './player.js';
import { Avatar, EMOTE_KEYS, viewer } from './avatars.js';
import { pumpParts } from './body.js';
import { AudioEngine } from './audio.js';
import { Net, normaliseServerUrl } from './net.js';
import { StudyPanel } from './study.js';
import { Scratchpad } from './scratchpad.js';
import { loadSettings, saveSettings, onSave, defaultServerUrl, guessQuality } from './config.js';
import { Fuel } from './fuel.js';
import { Account } from './account.js';
import { openWardrobe } from './wardrobe.js';
import { validatePack } from '../shared/questionSchema.js';
import { CampusMap } from './map.js';
import { MiniMap } from './minimap.js';
import { Region } from './region.js';
import { watch as watchLanes } from './nt/nosv.js';
import { renderRich } from './mathtext.js';
import { FOOD, FOOD_CATS, SET_MEALS, trayKcal, trayPrice, priceOf, sanitizeTray, isHandheld } from './food.js';
import { ParkedBikes } from './bikes.js';
import { CarPark } from './carpark.js';
import { Crash } from './crash.js';
import { FoodView } from './foodview.js';
import { openComputer, openLabKit } from './computer.js';
import { foodThumb, BITES } from './foodart.js';
import { openMeal } from './meal.js';
import { openInstrument, playNote, openRobot, openPrinter, openCircuit } from './rooms.js';
import { openChemLab, openPhysLab, openBioLab } from './labs.js';
import { openPaint } from './paint.js';
import { openWall, renderWall, drawWallTexture } from './wall.js';
import { openShop } from './shops.js';
import { openStreetShop } from './streetshops.js';
import { Traffic, VEHICLES, VEHICLE_BY_CODE, vehicleSeats } from './traffic.js';
import { setVehicleQuality } from './carlod.js';
import { Jobs } from './jobs.js';
let park = null, crash = null, miniMap = null, jobs = null, friendRide = null, nearFriend = null;
import { Teachers, openTeacherChat } from './teachers.js';
import { Voice } from './voice.js';
import { NOEL } from './noel-config.js';
import { Noel } from './noel.js';
import { openSanta, openBag, giveGift, bagOf, GIFTS } from './gifts.js';
import { Boats } from './boats.js';
import { Weather, WEATHER, seasonWeather } from './weather.js';
import { landing } from './arrival.js';
import { Horizon } from './horizon.js';
import { placeText } from './heritage/facts.js';
import { RefCam } from './refcam.js';
import { worldToLonLat, yawToHeading } from './geo.js';
import { Police } from './police.js';
import { JunctionTraffic } from './nt/jtraffic.js';
import { useSettings, myHome } from './nt/flat-rent.js';
import { runLifts, onLift, liftCall } from './nt/lift.js';
import { PLACES } from './places.js';
import { Headlights } from './headlights.js';
import { HomeInteriors, openHome, openPed } from './homes.js';
import { isTouch, touchText, touchPrompt, TouchUI } from './touch.js';
import { Music } from './music.js';
import { People } from './nt/people.js';
import { openPhone, Calls, PHONES } from './phone.js';
import { Badminton } from './badminton.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const firstRun = !localStorage.getItem('tts.settings.v1');
const settings = loadSettings();
if (firstRun) settings.quality = guessQuality();
if (isTouch && !settings.touchTuned) { settings.touchTuned = true; settings.quality = (navigator.deviceMemory || 4) <= 3 ? 'low' : 'medium'; saveSettings(settings); }   // once: phones start on a light setting
let account = null, touch = null, town = null; const music = new Music({ settings, save: () => saveSettings(settings), onChange: (on) => { const b = document.getElementById('musicBtn'); b.textContent = on ? '🎵 Tắt nhạc (L)' : '🎵 Nhạc (L)'; } });

const progress = (p, t) => { $('loadBar').style.width = p + '%'; if (t) $('loadText').textContent = t; };
const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));

// ------------------------------------------------------------------ state
let people = null, traffic = null, jtraffic = null, teachers = null, voice = null, calls = null, noel = null, homes = null, boats = null, weather = null, police = null, fuel = null, horizon = null, refCam = null, badminton = null, stats = false;
const asks = new Map(); let askId = 0;
const S = {
  wall: [],
  inRoom: false, me: null, code: null, hostId: null,
  players: new Map(),          // id -> { id, name, color, avatar }
  pack: null, session: null, prevSession: null,
  studyOpen: false, drawerOpen: false,
  localPackText: '',
};
let gfx, world, lighting, player, audio, net, study, scratch, localAvatar, campusMap;

async function boot() {
  progress(8, 'Khởi tạo đồ họa…'); await nextFrame();
  gfx = new Graphics($('scene'));
  progress(20, 'Dựng khuôn viên: khối 2–6, sảnh tròn, sân, hồ…'); await nextFrame();
  world = new World(gfx.scene);
  town = new Region(world); town.init().catch((e) => console.warn(e));      // the whole Sơn Tây area, built piece by piece around the player
  world.onBallReturn = (b, mine) => { if (mine) toast('🏀 Bóng ra ngoài sân – đã đưa bóng về lại trong sân.'); };
  world.onBall = (b) => { audio.kick(); net?.send('ball', { i: b.i, p: b.pos.toArray().map(v => +v.toFixed(3)), v: b.vel.toArray().map(v => +v.toFixed(3)) }); };
  world.onScore = (kind, b, side) => {
    if (kind === 'volleyOut') { audio.whistle(); toast('🏐 Bóng ra ngoài sân!'); return; }
    audio.correct();
    if (kind === 'goal') { audio.whistle(); toast('⚽ VÀOOO! Bàn thắng đẹp!', 'ok'); }
    else if (kind === 'volley') { audio.whistle(); toast(`🏐 Bóng chạm sân ${side === 'west' ? 'phía tây' : 'phía đông'} – điểm cho đội bên kia!`, 'ok'); }
    else toast('🏀 Ghi điểm! +2', 'ok');
  };
  world.onBounce = (b) => { if (b.pos.distanceTo(player.pos) < 25) audio.bounce(0.7); };
  progress(65, 'Bầu trời, nắng chiều và bóng đổ…'); await nextFrame();
  lighting = new Lighting(gfx.renderer, gfx.scene, world); lighting.region = town; town.built = () => gfx.compiled();
  gfx.setQuality(settings.quality);
  lighting.setQuality(settings.quality);
  setVehicleQuality(settings.quality);
  lighting.whole();
  lighting.setPixelScale(gfx.pixelRatio);
  progress(80, 'Chuẩn bị nhân vật…'); await nextFrame();
  player = new Player(gfx.camera, gfx.canvas, world);
  traffic = new Traffic(gfx.scene); jtraffic = new JunctionTraffic(gfx.scene); boats = new Boats(gfx.scene); police = new Police(gfx.scene); bikes = new ParkedBikes(gfx.scene); foodView = new FoodView(gfx.scene); boats.onBump = () => { audio.bounce?.(0.6); };
  lighting.beams = new Headlights(gfx.scene, lighting, world);
  player.onLeaveRide = () => { traffic.riding = null; boats.mine = null; friendRide = null; };
  jobs = new Jobs({ world, player, region: town, settings, save: () => saveSettings(settings), addMoney, toast, get audio() { return audio; }, vnd, openInfo });
  fuel = new Fuel({ settings, save: () => saveSettings(settings), player, region: () => town, audio: () => audio, toast, vnd, free: () => settings.money - give.sent, charge: (n) => { settings.money -= n; showMoney(true); }, onOpen: () => updateControlState(), onClose: () => { updateControlState(); player.lock(); } });
  park = new CarPark({ scene: gfx.scene, settings, save: () => saveSettings(settings), send: (t, d) => net?.send(t, d), player, world, owned: () => ownVehicles() });
  crash = new Crash({ scene: gfx.scene, player, world, traffic, jtraffic, park, free: () => settings.money - give.sent, players: () => [...S.players.values()].filter(q => q.id !== S.me), settings, send: (t, d) => net?.send(t, d), toast, vnd, audio: () => audio, addMoney, solid: () => S.inRoom });
  badminton = new Badminton({ scene: gfx.scene, player, world, avatar: () => localAvatar, players: () => S.players, name: () => S.players.get(S.me)?.name || settings.name || 'Bạn', send: (t, d) => net?.send(t, d), toast, esc, audio: () => audio, refresh: () => updateControlState(), gifts: () => applyGifts(), drop: () => dropBall(), third: () => settings.thirdPerson });
  player.onTeleport = () => { police.stop(); badminton.stop('🏸 Bạn đã rời sân cầu lông.'); }; player.touch = isTouch; player.onWet = () => toast('🛟 Hồ sâu lắm! Đã đưa bạn về bến thuyền.');
  teachers = new Teachers(gfx.scene, world); homes = new HomeInteriors(world, gfx.scene); people = new People(gfx.scene, town);
  if (NOEL) { progress(86, 'Trang trí Noel…'); await nextFrame(); noel = new Noel({ scene: gfx.scene, world, quality: settings.quality }); document.body.classList.add('noel'); }
  weather = new Weather({ renderer: gfx.renderer, scene: gfx.scene, world, region: town }); applyWeather();
  horizon = new Horizon(gfx.scene, lighting); refCam = new RefCam({ camera: gfx.camera, player, world, town });
  refreshWall();
  if (/[?&]debug\b/.test(location.search)) window.__tt = { get player() { return player; }, get avatar() { return localAvatar; }, get traffic() { return traffic; }, get boats() { return boats; }, get teachers() { return teachers; }, get voice() { return voice; }, get calls() { return calls; }, get noel() { return noel; }, get police() { return police; }, throwSnow, world, gfx };
  player.sensitivity = settings.sensitivity;
  player.thirdPerson = settings.thirdPerson;
  audio = new AudioEngine(); audio.volume = settings.volume;
  player.onStep = () => audio.step();
  localAvatar = new Avatar('', '#5b8cff', { showLabel: false });
  localAvatar.root.visible = false;
  gfx.scene.add(localAvatar.root);
  study = new StudyPanel($('studyBody'), $('studyTitle'), $('studyEyebrow'), onStudyAction);
  progress(90, 'Nạp bộ câu hỏi mẫu…'); await nextFrame();
  await loadGradePack(settings.grade);

  // compile shaders up front to avoid hitches
  gfx.renderer.compile(gfx.scene, gfx.camera);
  progress(100, 'Sẵn sàng!');
  setupMenu(); setupHud(); setupModals(); setupFood(); if (isTouch) setupTouch();
  $('loading').classList.add('hidden');
  $('menu').classList.remove('hidden');
  requestAnimationFrame(loop);
}

// ------------------------------------------------------------------ menu
function setupMenu() {
  const fillSelect = (sel, obj, val) => { sel.innerHTML = Object.entries(obj).map(([k, v]) => `<option value="${k}" ${k === val ? 'selected' : ''}>${v.label}</option>`).join(''); };
  for (const id of ['menuQuality', 'setQuality']) fillSelect($(id), QUALITY, settings.quality);
  $('menuQuality').onchange = (e) => applyQuality(e.target.value);
  $('nameInput').value = settings.name;
  account = new Account({ settings, save: () => saveSettings(settings), wsUrl: () => normaliseServerUrl(settings.serverUrl) || defaultServerUrl(), box: $('accountBox'), onApply: () => { if (S.inRoom) { showMoney(); if (settings.look) { localAvatar.setLook(settings.look); net?.send('look', settings.look); } } } });
  onSave(() => account.changed());
  $('serverInput').value = settings.serverUrl;
  const showServer = () => { $('serverLabel').textContent = normaliseSafe(settings.serverUrl) || defaultServerUrl(); };
  showServer();
  const D = window.TTS_DESKTOP;
  if (D && D.lan?.length) {
    const li = $('lanInfo');
    li.innerHTML = 'Máy này đang chạy máy chủ trong mạng nội bộ. Bạn bè cùng Wi-Fi nhập địa chỉ: ' + D.lan.map(u => `<b>${esc(u)}</b>`).join(' hoặc ');
    li.classList.remove('hidden');
  }
  $('serverInput').oninput = (e) => { settings.serverUrl = e.target.value.trim(); saveSettings(settings); showServer(); };
  // grade picker: each grade has its own question file (questions/khoi-10.json …), "Tất cả" = the mixed sample pack
  document.querySelectorAll('#gradePick button').forEach(b => b.onclick = async () => {
    settings.grade = Number(b.dataset.grade); saveSettings(settings);
    await loadGradePack(settings.grade);
  });
  markGrade();
  $('codeInput').oninput = (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  $('createBtn').onclick = () => joinRoom(null);
  $('joinBtn').onclick = () => {
    const code = $('codeInput').value.trim();
    if (code.length !== 5) { $('menuError').textContent = 'Mã phòng gồm 5 ký tự.'; return; }
    joinRoom(code);
  };
  $('codeInput').onkeydown = (e) => { if (e.key === 'Enter') $('joinBtn').click(); };
}
/** Question file for a grade (0 = all grades). Teachers/students add their own questions to these JSON files. */
function gradeFile(g) { return g ? `questions/khoi-${g}.json` : 'questions/sample-pack.json'; }
async function loadGradePack(g) {
  let text = '';
  for (const file of [gradeFile(g), 'questions/sample-pack.json']) {
    try { const r = await fetch(file, { cache: 'no-store' }); if (r.ok) { text = await r.text(); break; } } catch { /* try next */ }
  }
  S.localPackText = text; S.grade = g;
  markGrade();
  return text;
}
function markGrade() {
  const g = settings.grade ?? 12;
  document.querySelectorAll('#gradePick button').forEach(b => b.classList.toggle('active', Number(b.dataset.grade) === g));
  const info = $('gradeInfo'); if (!info) return;
  let r = null; try { r = validatePack(S.localPackText); } catch { /* ignore */ }
  if (r?.ok) {
    const subs = [...new Set(r.pack.questions.map(q => r.pack.subjects.find(s => s.id === q.subject)?.name || q.subject))];
    info.innerHTML = `Bộ đề: <b>${esc(r.pack.pack?.title || r.pack.title || "")}</b> · ${r.pack.questions.length} câu · ${subs.map(esc).join(', ')}<br>Thêm đề của bạn vào file <code>client/${gradeFile(g)}</code> (hoặc nạp trong game: ${isTouch ? "nút 📚" : "Tab"} → Bộ câu hỏi).`;
  } else info.textContent = 'Chưa đọc được bộ đề của khối này.';
}
function normaliseSafe(s) { try { return normaliseServerUrl(s); } catch { return ''; } }

function applyQuality(q) {
  settings.quality = q; saveSettings(settings);
  gfx.setQuality(q); lighting.setQuality(q); setVehicleQuality(q); lighting.haze.apply(); lighting.setPixelScale(gfx.pixelRatio); noel?.setQuality(q); applyWeather();
  $('menuQuality').value = q; $('setQuality').value = q;
}
/** Real weather of the season (or the one chosen in the settings); with the Christmas decorations a little snow falls. */
function applyWeather() {
  const w = settings.weather in WEATHER && settings.weather !== 'auto' ? settings.weather : seasonWeather(lighting.hour);
  if (lighting.weather !== w) lighting.setWeather(w);
  weather?.set(NOEL ? 'snow' : w === 'drizzle' ? 'rain' : '', settings.quality);
}

async function joinRoom(code) {
  if (S.inRoom || (net && $('createBtn').disabled)) return; // already in a room or still connecting
  audio.init();
  await Promise.race([account.ready, new Promise(r => setTimeout(r, 4000))]);   // the account's wallet and clothes first
  if (S.inRoom) return;
  const name = $('nameInput').value.trim() || 'Học sinh';
  settings.name = name; saveSettings(settings);
  let url;
  try { url = normaliseServerUrl(settings.serverUrl) || defaultServerUrl(); } catch { $('menuError').textContent = 'Địa chỉ máy chủ không hợp lệ.'; return; }
  $('menuError').textContent = 'Đang kết nối…';
  $('createBtn').disabled = $('joinBtn').disabled = true;
  net = new Net();
  bindNet(net);
  try {
    await net.connect(url);
    const welcome = await new Promise((resolve, reject) => {
      net.on('welcome', resolve);
      net.on('error', (m) => reject(new Error(m.msg)));
      net.send('hello', { name, code });
      setTimeout(() => reject(new Error('Máy chủ không phản hồi.')), 6000);
    });
    enterRoom(welcome);
  } catch (e) {
    net.close(); net = null;
    $('menuError').textContent = e.message;
  } finally {
    $('createBtn').disabled = $('joinBtn').disabled = false;
  }
}

function enterRoom(w) {
  const r = w.room;
  give.to = null; give.sent = 0; S.inRoom = true; S.me = w.id; S.code = r.code; S.hostId = r.hostId; S.ai = !!w.ai;
  voice = new Voice((t, d) => net?.send(t, d), updateVoiceHud);
  calls = new Calls({ voice, send: (t, d) => net?.send(t, d), nameOf: (id) => S.players.get(id)?.name, toast, onState: updateVoiceHud });
  updateVoiceHud();
  S.pack = r.pack; S.session = r.session; S.prevSession = null;
  S.wall = r.wall || []; refreshWall(); S.notesList = (r.notes || []).slice();
  for (const p of r.players) { addPlayer(p); if (p.id !== w.id) park.hear(p.id, p.cars); } park.tell(true);
  const meState = r.players.find(p => p.id === w.id)?.state;
  if (meState) { player.pos.set(...meState.p); player.yaw = Math.PI / 2; player.pitch = 0.08; }
  scratch = scratch || new Scratchpad(null);
  scratch.net = net;
  scratch.setNotes(r.notes || []); scratch.setStrokes(r.strokes || []);
  $('menu').classList.add('hidden'); $('menuError').textContent = '';
  $('hud').classList.remove('hidden'); showMoney();
  $('roomCode').textContent = r.code === 'CHUNG' ? 'Trường chung' : r.code;
  const me = S.players.get(S.me);
  gfx.scene.remove(localAvatar.root); localAvatar.dispose();
  localAvatar = new Avatar(me.name, me.color, { showLabel: false });
  applyGifts();
  if (settings.look) { localAvatar.setLook(settings.look); net.send('look', settings.look); }
  gfx.scene.add(localAvatar.root);
  if (S.hostId === S.me && !S.pack && S.localPackText) {
    try { net.send('pack', { pack: JSON.parse(S.localPackText) }); } catch { /* ignore */ }
  }
  toast(`Đã vào phòng <b>${r.code}</b>. Gửi mã này cho bạn bè để học cùng!`, 'ok', 6000);
  player.lock(); updateControlState();   // phones never lock the pointer, so nothing else would switch the controls on
  if (settings.music ?? !isTouch) music.start();   // loops until it is switched off
  if (isTouch && innerWidth < innerHeight) setTimeout(() => toast('📱 Xoay ngang điện thoại để nhìn được rộng hơn.'), 1500);
  refresh();
  useSettings(settings); const flat = myHome(), house = flat && PLACES.find(p => p.name.startsWith('Chung cư Thanh Vị')); if (house) travel({ ...house, name: `Căn ${flat.no} – nhà của bạn`, spot: flat.spot, look: true });      // whoever rents a flat starts at home
}

function leaveRoom(reason) {
  music.stop(); calls?.hangup(true); calls?.chip.remove(); clearInterval(calls?.timer); calls = null;
  voice?.dispose(); voice = null; window.speechSynthesis?.cancel();
  for (const [, r] of asks) r(null); asks.clear();
  if (net) { const n = net; net = null; n.close(); }
  for (const p of S.players.values()) p.avatar?.dispose();
  S.players.clear();
  Object.assign(S, { inRoom: false, me: null, code: null, hostId: null, pack: null, session: null, prevSession: null });
  closeStudy(); closeDrawer(); document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
  $('hud').classList.add('hidden'); $('menu').classList.remove('hidden');
  $('menuError').textContent = reason || '';
  localAvatar.root.visible = false;
  if (player.holdBall >= 0) { const b = world.balls[player.holdBall]; if (b) b.holder = null; player.holdBall = -1; }
  if (player.bike && player.vehicle) park.leave(player.vehicle, player.pos, player.yaw); park.clear(); crash.clear(); badminton.clear(); clearFood(); foodView.set(null); bikes.clear(); player.ground = false; player.bike = false; setVehicle(''); player.ride = null; friendRide = null; jobs?.stop(); if (traffic) traffic.riding = null; if (boats) boats.mine = null;
  for (const b of world.balls) if (b.holder) b.holder = null;
  player.unlock(); player.enabled = false; player.seat = -1;
}

// ------------------------------------------------------------------ networking
function bindNet(n) {
  n.on('join', ({ player: p }) => { addPlayer(p); renderGive(); toast(`👋 <b>${esc(p.name)}</b> đã vào phòng`); audio.pop(); refresh(); });
  n.on('leave', ({ id }) => {
    voice?.drop(id); calls?.left(id);
    const p = S.players.get(id); if (!p) return;
    setRemoteHold(p, -1); park.gone(id);
    p.avatar?.dispose(); S.players.delete(id); renderGive();
    toast(`${esc(p.name)} đã rời phòng`); refresh();
  });
  n.on('cars', ({ id, l }) => { if (id !== S.me) park.hear(id, l); });
  n.on('crash', (m) => crash.hear(m)); n.on('lift', (m) => liftCall(m.l, m.f)); onLift((l, f) => net?.send('lift', { l, f }));
  n.on('crashed', (m) => crash.paid(m));
  n.on('paid', (m) => crash.claims.paid(m));
  n.on('caught', (m) => crash.claims.caught(m));
  n.on('bd', (m) => badminton.hear(m));
  n.on('host', ({ id }) => { S.hostId = id; if (id === S.me) toast('Bạn đã trở thành chủ phòng', 'ok'); refresh(); });
  n.on('st', ({ s }) => {
    for (const [id, x, y, z, ry, sit, , air, hb, tr, bk] of s) {
      if (id === S.me) continue;
      const p = S.players.get(id); if (!p?.avatar) continue;
      p.avatar.setState(x, y, z, ry, sit, world.seats, air);
      const veh = VEHICLE_BY_CODE[bk] || '', riding = bk === 1 || bk === 3 || !!veh;   // whoever gets off leaves the bike there for a minute; whoever gets on takes the one standing there
      if (p.riding && !riding && bk === 0 && !p.veh) bikes.park(p.avatar.root.position, p.avatar.ry, p.color, '', p.id); else if (!p.riding && riding) { if (!veh) bikes.takeNear(x, z); bikes.removeOwned(p.id); }
      p.riding = riding; p.veh = veh; p.avatar.setBike(riding, veh); p.avatar.wheelieOn = bk === 3;
      const pass = bk >= 1000 ? { d: (bk - 1000) >> 2, s: (bk - 1000) & 3 } : null;   // sitting on another player's vehicle
      if (pass && pass.d === S.me && p.pass?.d !== S.me) toast(`🧑‍🤝‍🧑 <b>${esc(p.name)}</b> đã ngồi lên xe của bạn.`, 'ok');
      p.pass = pass;
      if (bk === 2 || pass) { p.avatar.sitting = true; p.avatar.seatY = y + (pass ? friendPose(pass.d, pass.s)?.h ?? 0.5 : 0.45); }   // riding in a car / bus
      p.avatar.boat = null; p.boat = 0; if (bk >= 10 && bk < 100) boats.remote(p, bk, y);
      setRemoteHold(p, hb ?? -1);
      p.avatar.setTray(tr ? sanitizeTray(tr.split(',')) : null, !!tr && tr[0] === 'h');   // 'e,…' = carrying a tray (maybe empty), 'h,…' = food in the hand
      p.avatar.eating = !!tr && /^(ee|hh),./.test(tr);                                     // doubled letter = eating right now
    }
  });
  n.on('music', ({ id, k, n: note, v }) => {
    // hear other players' instruments, quieter the further away they are
    const p = S.players.get(id)?.avatar?.root?.position; if (!p) return;
    const d = Math.hypot(p.x - player.pos.x, p.y - player.pos.y, p.z - player.pos.z);
    if (d < 25) playNote(audio, k, note, (v || 0.8) * Math.max(0, 1 - d / 25) ** 1.5);
  });
  n.on('snow', ({ id, p, v }) => {
    noel?.throwBall(new THREE.Vector3(...p), new THREE.Vector3(...v), id); S.players.get(id)?.avatar?.shoot(true);
  });
  n.on('emote', ({ id, e }) => {
    if (id === S.me) localAvatar.showEmote(e);
    else S.players.get(id)?.avatar?.showEmote(e);
    audio.pop();
  });
  n.on('pack', ({ pack, by }) => { S.pack = pack; toast(`📚 ${esc(by)} đã nạp bộ “${esc(pack.title)}” (${pack.count} câu)`, 'ok'); refresh(); });
  n.on('session', ({ session }) => onSession(session));
  n.on('note', ({ note }) => { scratch.addNote(note); S.notesList?.push(note); (note.by === S.me ? localAvatar : S.players.get(note.by)?.avatar)?.showChat(note.text); if (!S.drawerOpen && note.by !== S.me) toast(`📝 <b>${esc(note.name)}:</b> ${esc(note.text.slice(0, 80))}`); });
  n.on('wall', ({ note }) => {
    S.wall.push(note); if (S.wall.length > 300) S.wall.shift(); refreshWall();
    if (note.by !== S.me) toast(`📌 <b>${esc(note.name)}</b> vừa dán một note lên Bảng lưu bút`);
    else toast('📌 Đã dán note lên Bảng lưu bút', 'ok');
  });
  n.on('look', ({ id, look }) => S.players.get(id)?.avatar?.setLook(look));
  n.on('answer', (m) => { const r = asks.get(m.rid); if (r) { asks.delete(m.rid); r(m.text || null, m); } });
  n.on('sig', ({ from, k, d, ch }) => { if (['offer', 'answer', 'ice', 'bye'].includes(k)) voice?.onSignal(from, k, d, ch); else calls?.onSig(from, k); });
  n.on('there', () => n.send('here'));      // somebody is about to give this player money: still on the line
  n.on('gave', ({ to, n: sum, err }) => {
    give.sent = 0; renderGive();
    if (err) { audio.wrong(); if ($('giveModal').classList.contains('hidden')) toast(esc(err), 'bad'); else $('giveError').textContent = err; return; }
    addMoney(-sum); audio.pop(); toast(`💸 Bạn đã cho <b>${esc(S.players.get(to)?.name || 'bạn ấy')}</b> ${vnd(sum)}. Ví còn ${vnd(settings.money)}.`, 'ok', 5000);
    if (!$('giveModal').classList.contains('hidden')) { $('giveModal').classList.add('hidden'); updateControlState(); player.lock(); }
  });
  n.on('money', ({ from, n: sum }) => { addMoney(sum); audio.correct(); toast(`💰 <b>${esc(S.players.get(from)?.name || 'Một bạn')}</b> cho bạn ${vnd(sum)}! Ví: ${vnd(settings.money)}`, 'ok', 7000); renderGive(); });
  n.on('mic', ({ id, on }) => { const p = S.players.get(id); if (!p) return; p.mic = on; p.avatar?.setMic(on); refresh(); });
  n.on('wallDel', ({ id }) => { S.wall = S.wall.filter(x => x.id !== id); refreshWall(); });
  n.on('stroke', ({ stroke }) => scratch.addStroke(stroke));
  n.on('clearBoard', ({ by }) => { scratch.clear(); toast(`${esc(by)} đã xóa bảng nháp`); });
  n.on('toast', ({ msg }) => toast(esc(msg)));
  n.on('ball', ({ i, p, v }) => world.setBall(i, p, v));
  n.on('error', ({ msg }) => { if (S.inRoom) toast(esc(msg), 'bad'); });
  n.on('latency', ({ rtt }) => { $('pingChip').textContent = `${Math.round(rtt)} ms`; });
  n.on('close', () => { if (S.inRoom && net === n) leaveRoom('Mất kết nối tới máy chủ.'); });
}

/** A remote player picked up / released a ball: attach it to their hands, or play the throw animation. */
function setRemoteHold(p, hb) {
  const prev = p.hb ?? -1;
  if (prev === hb) return;
  if (prev >= 0) { const b = world.balls[prev]; if (b && b.holder === p.id) b.holder = null; p.avatar?.shoot(); }
  p.hb = hb;
  if (hb >= 0 && world.balls[hb]) {
    // two people grabbed the same ball at once: the remote one wins, ours drops
    if (player.holdBall === hb) { player.holdBall = -1; localAvatar.holding = null; }
    world.balls[hb].holder = p.id;
  }
  if (p.avatar) p.avatar.holding = hb >= 0 ? world.balls[hb]?.kind || null : null;
}

function addPlayer(p) {
  if (S.players.has(p.id)) return;
  const entry = { id: p.id, name: p.name, color: p.color, avatar: null, mic: !!p.mic };
  if (p.id !== S.me) {
    entry.avatar = new Avatar(p.name, p.color);
    gfx.scene.add(entry.avatar.root);
    const st = p.state;
    entry.avatar.setState(st.p[0], st.p[1], st.p[2], st.ry, st.sit, world.seats, st.air);
    if (st.tr) entry.avatar.setTray(sanitizeTray(st.tr.split(',')));
    if (p.look) entry.avatar.setLook(p.look);
    entry.avatar.setBike(st.bk === 1 || !!VEHICLE_BY_CODE[st.bk], VEHICLE_BY_CODE[st.bk] || ''); if (st.bk >= 10 && st.bk < 100) boats.remote(entry, st.bk, st.p[1]);
    entry.avatar.setMic(!!p.mic);
  }
  S.players.set(p.id, entry);
  if (p.id !== S.me && p.state?.hb >= 0) setRemoteHold(entry, p.state.hb);
}

// ---- wallet (game money only): right answers earn it, shops and the canteen take it, the traffic police fine it
const vnd = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';
const MONEY_MAX = Number.MAX_SAFE_INTEGER;   // about 9 triệu tỷ: beyond this a computer no longer counts every single đồng
if (!Number.isFinite(settings.money)) settings.money = 100000;   // pocket money for a new student
/** 10.000đ – 100.000đ depending on how hard the question is. */
const rewardFor = (q) => { const base = [20000, 50000, 100000][Math.max(1, Math.min(3, Math.round(q?.difficulty || 1))) - 1]; return q?.type === 'boolean' ? base / 2 : base; };
/** The wallet in the top bar: every digit where there is room, else "10.000 tỷ" (small windows, phones); pointing at it always shows the exact sum. */
function showMoney(bump = false) {
  const el = $('money'), m = settings.money; el.textContent = el.title = vnd(m); el.style.color = m < 0 ? '#ff6b81' : '';
  if (m >= 1e9) { const keys = document.querySelector('.t-top')?.getBoundingClientRect(), end = keys?.width ? keys.left : innerWidth; if (Math.max(el.closest('.tb-right').getBoundingClientRect().right, $('timerBox').getBoundingClientRect().right) > end - 6) el.textContent = (m < 1e12 ? Math.floor(m / 1e7) / 100 : Math.floor(m / 1e9)).toLocaleString('vi-VN') + ' tỷ'; }
  if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
}
addEventListener('resize', () => { if (S.inRoom) showMoney(); });
function addMoney(n) { settings.money = Math.min(MONEY_MAX, settings.money + n); saveSettings(settings); showMoney(true); }
function reward(q) { const n = rewardFor(q); addMoney(n); toast(`💰 Trả lời đúng, được cộng <b>${vnd(n)}</b>. Ví: ${vnd(settings.money)}`, 'ok'); return n; }
function pay(price, what) {
  if (!(price > 0)) return true;
  if (settings.money - give.sent < price) { audio.wrong(); toast(`💸 Không đủ tiền mua <b>${esc(what)}</b>: cần ${vnd(price)}, ví có ${vnd(settings.money)}. Trả lời đúng câu hỏi (Tab) để kiếm thêm nhé!`, 'bad', 6000); return false; }
  addMoney(-price); return true;
}
const FINES = [500000, 1000000, 2000000, 5000000, 10000000, 20000000, 50000000];
/** A traffic fine: it grows with every arrest within the hour, and from the 5th one the vehicle you are on is taken away. */
function fine() {
  const o = settings.offence || {}, now = Date.now(), k = (now - (o.t || 0) < 36e5 ? o.n || 0 : 0) + 1, n = FINES[Math.min(k, FINES.length) - 1];
  settings.offence = { n: k, t: now }; let seized = '';
  const id = player.bike ? player.vehicle : '';
  if (k >= 5 && id && ownVehicles().includes(id)) {
    seized = VEHICLES[id].name; settings.owned = (settings.owned || []).filter(x => x !== 'veh:' + id);
    player.bike = false; setVehicle(''); player.vel.set(0, 0, 0); park.drop(id);
  }
  addMoney(-n); if (seized) toast(`🚫 Vi phạm lần thứ ${k}: <b>${esc(seized)}</b> đã bị công an thu. Muốn đi lại phải mua lại ở mục <b>Xe (X)</b>.`, 'bad', 9000);
  toast(`👮 Vi phạm lần thứ ${k}: bạn bị phạt <b>${vnd(n)}</b>. ${settings.money < 0 ? `Ví đang nợ ${vnd(-settings.money)}, trả lời đúng câu hỏi để trả nợ nhé.` : `Ví còn ${vnd(settings.money)}.`}`, 'bad', 7000);
  return { sum: n, n: k, seized };
}

// ---- give money to another player: pick who and how much; the wallet is charged when the server says it went through
const give = { to: null, n: 0, sent: 0 };      // sent: a gift the server has not answered yet; it is already spoken for
const GIVE_MIN = 1000, GIVE_QUICK = [10000, 50000, 100000, 500000, 1000000, 10000000], GIVE_BIG = [1e8, 1e9, 1e10, 1e11, 1e12];   // the big ones show up only in a wallet that can pay them
function openGive() { give.n = 0; $('giveAmount').value = ''; $('giveError').textContent = ''; openModal('giveModal'); renderGive(); updateControlState(); audio.click(); }
function renderGive() {
  if ($('giveModal').classList.contains('hidden')) return;
  const dist = (p) => { const o = p.avatar?.root?.position; return o ? Math.hypot(o.x - player.pos.x, o.z - player.pos.z) : 1e9; };
  const list = [...S.players.values()].filter(p => p.id !== S.me).sort((a, b) => dist(a) - dist(b));
  if (!list.some(p => p.id === give.to)) give.to = list.length === 1 && !give.n ? list[0].id : null;   // several people, or the chosen one has just left: never guess who
  $('giveWallet').textContent = vnd(settings.money);
  $('giveWho').innerHTML = list.length ? list.map(p => `<button class="pill ${p.id === give.to ? 'active' : ''}" style="--c:${esc(p.color)}" data-who="${p.id}"><i></i>${esc(p.name)} <small>${Math.round(dist(p))} m</small></button>`).join('') : '<span class="muted">Chưa có ai khác trong trường. Rủ bạn bè vào chơi cùng nhé!</span>';
  $('giveQuick').innerHTML = [...GIVE_QUICK, ...GIVE_BIG.filter(n => n <= settings.money)].map(n => `<button class="pill ${n === give.n ? 'active' : ''}" data-n="${n}" ${n > settings.money ? 'disabled' : ''}>${n >= 1e9 ? (n / 1e9).toLocaleString('vi-VN') + ' tỷ' : vnd(n)}</button>`).join('');
  const who = S.players.get(give.to);
  $('giveSend').disabled = !who || !(give.n > 0) || !!give.sent;
  $('giveSend').textContent = give.sent ? 'Đang chuyển tiền…' : who && give.n > 0 ? `Cho ${who.name} ${vnd(give.n)}` : !who ? 'Chọn người nhận' : 'Chọn số tiền';
}
function sendGive() {
  if ($('giveSend').disabled || give.sent) return;
  if (!(give.n >= GIVE_MIN)) { $('giveError').textContent = `Số tiền ít nhất là ${vnd(GIVE_MIN)}.`; return; }
  if (give.n > settings.money) { $('giveError').textContent = `Ví của bạn chỉ có ${vnd(settings.money)}.`; return; }
  $('giveError').textContent = ''; give.sent = give.n; net?.send('give', { to: give.to, n: give.n }); renderGive();
}
function setupGive() {
  $('giveBtn').onclick = () => { $('giveBtn').blur(); openGive(); };
  $('giveWho').onclick = (e) => { const b = e.target.closest('[data-who]'); if (b) { give.to = Number(b.dataset.who); audio.click(); renderGive(); } };
  $('giveQuick').onclick = (e) => { const b = e.target.closest('[data-n]'); if (b) { give.n = Number(b.dataset.n); $('giveAmount').value = give.n.toLocaleString('vi-VN'); $('giveError').textContent = ''; audio.click(); renderGive(); } };
  $('giveAmount').oninput = (e) => { give.n = Math.min(MONEY_MAX, Number(e.target.value.replace(/\D/g, '').slice(0, 16))); e.target.value = give.n ? give.n.toLocaleString('vi-VN') : ''; $('giveError').textContent = ''; renderGive(); };
  $('giveAmount').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); sendGive(); } };
  $('giveSend').onclick = sendGive;
}

function onSession(s) {
  const prev = S.session;
  S.session = s;
  if (s && s.status === 'question' && (!prev || prev.status === 'finished')) {
    toast(s.mode === 'sprint' ? '⚡ Co-op Sprint bắt đầu! Cùng giải thật nhanh.' : '📖 Phiên Team Study bắt đầu!', 'ok');
    openStudy();
  }
  if (s && prev && s.status === 'question' && (prev.index !== s.index || prev.status !== 'question')) audio.pop();
  if (s?.status === 'reveal' && prev?.status === 'question') {
    if (s.revealed.correct) { audio.correct(); toast(`✔ Chính xác! +${s.revealed.gained} điểm`, 'ok'); }
    else { audio.wrong(); toast('✘ Chưa đúng – xem lời giải trên bảng', 'bad'); }
    if (s.revealed.right?.includes(S.me)) reward(s.revealed);
  }
  if (s?.status === 'finished' && prev?.status !== 'finished') { audio.correct(); openStudy(); }
  refresh();
}

function onStudyAction(a, data) {
  audio.click();
  switch (a) {
    case 'vote': net?.send('vote', { value: data }); break;
    case 'start': net?.send('start', { opts: data }); break;
    case 'pack': openModal('packModal'); break;
    case 'hint': case 'lock': case 'next': case 'end': case 'reset': net?.send(a); break;
  }
}

// ------------------------------------------------------------------ HUD
function setupHud() {
  $('roomChip').onclick = () => { navigator.clipboard?.writeText(S.code || ''); toast('Đã sao chép mã phòng'); };
  $('leaveBtn').onclick = () => leaveRoom('');
  $('settingsBtn').onclick = () => openModal('settingsModal');
  $('micBtn').onclick = () => toggleMic();
  $('phoneBtn').onclick = () => openPhoneUI(); $('bagBtn').onclick = () => openGiftBag(); $('clothesBtn').onclick = () => openClothes();
  $('carBtn').onclick = () => { $('carBtn').blur(); openGarage(); };
  $('jobBtn').onclick = () => { $('jobBtn').blur(); openJobs(); };
  $('infoBody').addEventListener('click', (e) => { const b = e.target.closest('[data-veh],[data-buy],[data-job]'); if (!b) return;
    if (b.dataset.job) { if (jobs.click(b.dataset.job) === 'close') { $('infoModal').classList.add('hidden'); updateControlState(); player.lock(); } else jobs.open(); return; }
    if (b.dataset.buy) { buyVehicle(b.dataset.buy); return; } summonVehicle(b.dataset.veh); });
  $('sitBtn').onclick = () => { $('sitBtn').blur(); toggleSit(); }; $('wheelieBtn').onclick = () => { $('wheelieBtn').blur(); player.wheelieUntil = performance.now() + 4000; };
  setupGive(); $('musicBtn').onclick = () => { $('musicBtn').blur(); music.toggle(); };
  $('miniQuestion').onclick = () => openStudy();
  $('snowHint').classList.toggle('hidden', !NOEL);
  $('closeStudy').onclick = () => closeStudy(true);
  $('closeDrawer').onclick = () => closeDrawer(true);
  $('openNotesBtn').onclick = () => (S.drawerOpen ? closeDrawer() : openDrawer());
  $('scene').addEventListener('click', () => { audio.init(); window.focus(); if (S.inRoom && !anyPanelOpen() && player.drag < 8) player.lock(); });      // a drag only turns the view
  player.onLockFail = () => { $('clickHint').textContent = 'Giữ chuột trái và kéo để xoay góc nhìn · WASD để đi'; };
  document.addEventListener('pointerlockchange', updateControlState);
  document.addEventListener('keyup', (e) => { if (e.code === 'KeyE') releaseCharge(); if (e.code === 'KeyR') player.wheelieKey = false; });
  window.addEventListener('blur', () => { mouseEat = false; player.wheelieKey = false; });
  document.addEventListener('mousedown', (e) => { if (e.button !== 0 || !S.inRoom || anyPanelOpen() || (document.pointerLockElement && badminton.use())) return;
    if (player.tray && player.hand) { if (document.pointerLockElement || e.target === $('scene')) mouseEat = true; }
    else if (document.pointerLockElement) { if (player.tray?.length && !player.bike && !player.ride) startEating(); else startCharge(); }
  });
  document.addEventListener('mouseup', (e) => { if (e.button === 0) { mouseEat = false; releaseCharge(); } });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'F3') { e.preventDefault(); stats = !stats; $('fps').classList.toggle('hidden', !stats && !settings.showFps); $('fps').classList.toggle('full', stats); return; }
    if (!S.inRoom) return;
    if (e.code === 'F9') { e.preventDefault(); refCam.toggle(); return; }
    const modal = document.querySelector('.modal:not(.hidden)');
    if (e.key === 'Escape') {
      if (modal) { modal.classList.add('hidden'); updateControlState(); if (modal.id === 'teacherModal') window.speechSynthesis?.cancel(); }
      else if (S.drawerOpen) closeDrawer();
      else if (S.studyOpen) closeStudy();
      return;
    }
    if (e.code === 'Tab') {
      e.preventDefault();
      if (modal) return;
      S.studyOpen ? closeStudy(true) : openStudy();
      return;
    }
    if (isTyping(e)) return;
    if (e.code === 'Space') e.preventDefault();   // jump — never scroll the page or press a focused button
    if (modal || e.repeat) return;
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); openQuickChat(); return; }
    if (e.code === 'KeyN') { S.drawerOpen ? closeDrawer(true) : openDrawer(); return; }
    if (e.code === 'KeyM') { openMap(); return; }
    if (e.code === 'KeyP') { openPhoneUI(); return; }
    if (e.code === 'KeyB') { toggleMic(); return; }
    if (anyPanelOpen()) return;
    if (e.code === 'KeyE') interact();
    if (e.code === 'KeyQ') { if (player.bike) { if (fuel.action()) getOffBike(); } else if (!badminton.leave()) dropBall(); }      // beside a petrol pump E fills up, Q gets off
    if (e.code === 'KeyF') throwSnow();
    if (e.code === 'KeyC') toggleSit();
    if (e.code === 'KeyR' && player.bike) player.wheelieKey = true;
    if (e.code === 'KeyG') openGiftBag();
    if (e.code === 'KeyO') openClothes();
    if (e.code === 'KeyX') openGarage();
    if (e.code === 'KeyJ') openJobs();
    if (e.code === 'KeyT') { e.preventDefault(); openGive(); }
    if (e.code === 'KeyL') music.toggle();
    if (e.code === 'KeyV') toggleView();
    const m = e.code.match(/^Digit([1-6])$/);
    if (m) sendEmote(EMOTE_KEYS[Number(m[1]) - 1]);
  });
}

function toggleView() { player.thirdPerson = !player.thirdPerson; settings.thirdPerson = player.thirdPerson; saveSettings(settings); $('setThird').checked = player.thirdPerson; }
// ---- phones and tablets
function setupTouch() {
  document.querySelector('.controls-help').innerHTML = '<b>Điều khiển:</b> Cần bên trái để đi (đẩy hết cỡ để chạy) · Vuốt màn hình để nhìn quanh · ✋ tương tác · 💼 việc làm · 🚗 xe của bạn · 📚 bảng học tập · 💬 chat · ☰ bản đồ, điện thoại, cho tiền và các mục khác';
  document.querySelector('.menu-card .muted.small[style]').textContent = 'Mọi người cùng chơi chung một ngôi trường – vào là gặp nhau, bấm 💬 để chat.';
  $('setSens').parentElement.firstChild.data = 'Độ nhạy khi vuốt ';
  const full = document.documentElement.requestFullscreen ? [['⛶', document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().then(() => screen.orientation?.lock?.('landscape')).catch(() => {}))]] : [];
  touch = new TouchUI({
    player, canvas: $('scene'), open: anyPanelOpen, refresh: updateControlState,
    act: { down: () => { audio.init(); if (player.enabled) interact(); }, up: () => releaseCharge() },
    eat: (on) => { if (player.hand) mouseEat = on; else if (on && player.tray?.length && player.enabled) startEating(); },
    drop: () => { if (player.bike) { if (fuel.action()) getOffBike(); } else dropBall(); }, snow: () => throwSnow(), sit: () => toggleSit(), wheelie: (on) => { player.wheelieKey = on; },
    study: () => openStudy(), chat: () => openQuickChat(), emote: (i) => sendEmote(EMOTE_KEYS[i]), jobs: () => openJobs(), car: () => openGarage(),
    menu: () => [['💼', 'Việc làm', openJobs], ['🚗', 'Xe của bạn', openGarage], ['🗺️', 'Bản đồ', openMap], ['📝', 'Ghi chú', openDrawer], ['📱', 'Điện thoại', openPhoneUI], [voice?.mic ? '🎙️' : '🔇', voice?.mic ? 'Tắt micro' : 'Bật micro', toggleMic], ['💸', 'Cho tiền', openGive], ['🎁', 'Túi quà', openGiftBag], ['👕', 'Trang phục', openClothes],
      ['🎵', music.on ? 'Tắt nhạc' : 'Bật nhạc', () => music.toggle()], ['👁️', 'Góc nhìn', toggleView], ['⚙️', 'Cài đặt', () => openModal('settingsModal')], ...full.map(([a, , f]) => [a, document.fullscreenElement ? 'Thu nhỏ' : 'Toàn màn hình', f]), ['🚪', 'Rời trường', () => leaveRoom('')]],
  });
}
function updateTouch(prompt) {
  const p = player, held = p.holdBall >= 0, sitting = p.seat >= 0 || p.ground, shown = !prompt.classList.contains('hidden'), free = !p.bike && !p.ride;
  if (shown) { const sp = prompt.querySelector('span'); sp.textContent = touchPrompt(sp.textContent); }
  $('timerBox').classList.toggle('idle', !S.session);
  touch.update({
    act: badminton.on ? badminton.act : held ? (holdingBasket() ? 'Giữ ném' : 'Ném') : p.bike && fuel.action() ? (fuel.action() === 'pump' ? 'Đổ xăng' : 'Cứu hộ') : p.ride || p.bike ? 'Xuống' : crash.claims.near() ? 'Bắt đền' : 'Dùng', off: p.bike && !!fuel.action(), ready: shown && !(p.hand && !currentInteract && !sitting && free),
    eat: !!p.tray?.length && free && !S.eating, hand: p.hand, drop: held || !!p.tray || (p.bike && !!fuel.action()), wheelie: p.bike, snow: !!noel && free && !held && !p.tray && !sitting, sit: free && !held, up: sitting, jump: free && !sitting,
  });
}

// quick chat: Enter → type → Enter sends (shown in the shared notes and as a bubble above your head)
function openQuickChat() {
  let box = document.getElementById('quickChat');
  if (!box) {
    box = document.createElement('div'); box.id = 'quickChat'; box.className = 'quick-chat hidden';
    box.innerHTML = isTouch ? '<input maxlength="200" enterkeyhint="send" placeholder="Nhập tin nhắn…"><button class="btn primary small">Gửi</button><button class="btn small" data-no>✕</button>' : '<input maxlength="200" placeholder="Nhập tin nhắn… (Enter gửi · Esc hủy)"><span>💬</span>';
    document.body.appendChild(box);
    const inp = box.querySelector('input');
    const close = () => { box.classList.add('hidden'); inp.blur(); updateControlState(); player.lock(); };
    const post = () => { const t = inp.value.trim(); if (t) net?.send('note', { text: t }); inp.value = ''; close(); };
    box.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.no !== undefined) inp.value = ''; post(); });
    inp.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') post();
      if (e.key === 'Escape') { inp.value = ''; close(); }
    });
  }
  box.classList.remove('hidden'); document.exitPointerLock?.();
  if (isTouch) box.querySelector('input').focus(); else setTimeout(() => box.querySelector('input').focus(), 0);   // phones open the keyboard only during the tap itself
}
let lastEmote = 0;
function sendEmote(key) {
  const now = performance.now();
  if (now - lastEmote < 800) return;
  lastEmote = now;
  net?.send('emote', { e: key });
}

let currentInteract = null, bikes = null, foodView = null;
// ------------------------------------------------------------------ canteen: choose dishes, carry the tray, eat, return it
let foodSel = [];
function openFood() {
  if (player.tray) { toast(player.tray.length ? player.hand ? 'Bạn đang cầm đồ ăn rồi – ăn nốt đã nhé (hoặc nhấn Q để cất).' : 'Bạn đang cầm khay rồi – nhấn E để ăn nhé!' : 'Mang khay đi trả trước khi lấy suất mới.'); return; }
  if (player.holdBall >= 0) dropBall();
  renderFood(); openModal('foodModal'); audio.click();
}
function renderFood() {
  $('foodSets').innerHTML = SET_MEALS.map((m, i) => `<button data-set="${i}">${esc(m.name)} · ${vnd(trayPrice(m.items))}</button>`).join('');
  $('foodCats').innerHTML = FOOD_CATS.map(c => `<div class="food-cat"><h4>${esc(c.name)} <small>${c.hint}</small></h4><div class="food-items">${
    Object.entries(FOOD).filter(([, f]) => f.cat === c.id && !f.shop).map(([id, f]) => `<button class="food-item ${foodSel.includes(id) ? 'on' : ''}" data-food="${id}"><img class="fimg" src="${foodThumb(id)}" alt=""><span class="nm">${esc(f.name)}</span><span class="kc">${f.kcal} kcal · ${vnd(priceOf(id))}</span></button>`).join('')
  }</div></div>`).join('');
  const slot = (cat, cls = cat) => { const ids = foodSel.filter(id => FOOD[id].cat === cat); return `<div class="slot ${cls} ${ids.length ? '' : 'empty'}">${ids.length ? ids.map(id => `<img class="fimg sm" title="${esc(FOOD[id].name)}" src="${foodThumb(id)}" alt="">`).join('') : esc(FOOD_CATS.find(c => c.id === cat).name)}</div>`; };
  $('foodTray').innerHTML = slot('base') + slot('main') + slot('veg') + slot('soup') + `<div class="slot ${foodSel.some(id => ['dessert', 'drink'].includes(FOOD[id].cat)) ? '' : 'empty'}">${foodSel.filter(id => ['dessert', 'drink'].includes(FOOD[id].cat)).map(id => `<img class="fimg sm" title="${esc(FOOD[id].name)}" src="${foodThumb(id)}" alt="">`).join('') || 'Tráng miệng<br>Đồ uống'}</div>`;
  const k = trayKcal(foodSel), has = (c) => foodSel.some(id => FOOD[id].cat === c);
  const chk = (ok, t) => `<span class="${ok ? 'ok' : 'no'}">${ok ? '✓' : '✗'} ${t}</span>`;
  $('foodSummary').innerHTML = `<b>${foodSel.length ? foodSel.map(id => esc(FOOD[id].name)).join(', ') : 'Chưa chọn món nào'}</b>
    <div class="kbar"><i style="width:${Math.min(100, k / 9)}%"></i></div>Năng lượng: <b>${k} kcal</b> ${k > 900 ? '(hơi nhiều!)' : k >= 550 ? '(vừa đủ bữa trưa)' : ''}<br>
    ${chk(has('base'), 'Tinh bột')} · ${chk(has('main'), 'Đạm')} · ${chk(has('veg'), 'Rau xanh')} · ${chk(has('soup'), 'Canh')}`;
  $('foodTake').disabled = !has('base'); $('foodTake').textContent = foodSel.length ? `🍱 Lấy khay – ${vnd(trayPrice(foodSel))}` : '🍱 Lấy khay';
}
function setupFood() {
  $('foodModal').addEventListener('click', (e) => {
    const set = e.target.closest('[data-set]'), item = e.target.closest('[data-food]');
    if (set) { foodSel = SET_MEALS[+set.dataset.set].items.slice(); audio.click(); renderFood(); }
    if (item) {
      const id = item.dataset.food, f = FOOD[id], cat = FOOD_CATS.find(c => c.id === f.cat);
      if (foodSel.includes(id)) foodSel = foodSel.filter(x => x !== id);
      else { const same = foodSel.filter(x => FOOD[x].cat === f.cat); if (same.length >= cat.pick) foodSel = foodSel.filter(x => x !== same[0]); foodSel.push(id); }
      audio.click(); renderFood();
    }
  });
  $('foodClear').onclick = () => { foodSel = []; renderFood(); };
  $('foodTake').onclick = () => {
    const items = sanitizeTray(foodSel); if (!items.some(id => FOOD[id].cat === 'base') || !pay(trayPrice(items), 'suất ăn')) return;
    const how = giveFood(items);
    $('foodModal').classList.add('hidden'); updateControlState(); player.lock();
    audio.pop(); toast(`🍱 Đã lấy ${player.hand ? 'đồ ăn' : 'khay'} (${trayKcal(items)} kcal). ${how}`, 'ok', 6000);
  };
}
// ---- food in the hand (drinks, fruit, bread…) or on a tray: eaten anywhere, sitting, standing or walking
let mouseEat = false; const handEat = { t: 0, left: 0, id: null, kcal: 0 };
function giveFood(items) {
  player.tray = items; player.hand = isHandheld(items); handEat.id = null; handEat.kcal = 0; mouseEat = false;
  localAvatar.setTray(items.slice(), player.hand); foodView.set(items, player.hand, localAvatar);
  return player.hand ? '<b>Giữ chuột trái</b> để ăn uống, vừa đi vừa ăn cũng được · <b>C</b> ngồi xuống.' : 'Nhấn <b>E</b> để ăn ngay tại chỗ · <b>C</b> ngồi xuống bất kỳ đâu.';
}
function clearFood() { player.tray = null; player.hand = false; player.eatingNow = false; S.eating = null; mouseEat = false; handEat.id = null; localAvatar.setTray(null); foodView.set(null); }
function updateHandEat(dt) {
  const on = mouseEat && player.hand && !!player.tray?.length && player.enabled && !player.bike && !player.ride;
  if (on) {
    const id = player.tray[0], total = BITES[FOOD[id].cat] || 3;
    if (handEat.id !== id) { handEat.id = id; handEat.left = total; handEat.t = -0.35; }   // first the hand goes up
    handEat.t += dt;
    if (handEat.t >= 0.8) {
      handEat.t = 0; handEat.left--; handEat.kcal += FOOD[id].kcal / total; audio.pop(); if (FOOD[id].cat === 'drink') audio.click();
      if (handEat.left <= 0) {
        const rest = player.tray.slice(1), k = Math.round(handEat.kcal);
        if (rest.length) { player.tray = rest; handEat.id = null; localAvatar.setTray(rest.slice(), true); foodView.set(rest, true, localAvatar); toast(`Hết ${esc(FOOD[id].name.toLowerCase())} rồi, còn ${esc(FOOD[rest[0]].name.toLowerCase())}.`); }
        else { clearFood(); toast(`😋 Hết ${esc(FOOD[id].name.toLowerCase())} rồi! Bạn đã nạp khoảng <b>${k} kcal</b>.`, 'ok'); }
        return false;
      }
    }
    const l = Math.max(0.03, (handEat.left - Math.max(0, handEat.t) / 0.8) / total); localAvatar.setHeldLevel(l); foodView.level(l);
  }
  return on;
}
function toggleSit() {
  if (!S.inRoom || !player.enabled) return;
  if (player.ride) { toast('Bạn đang ngồi trên xe / thuyền rồi.'); return; }
  if (player.bike) { toast('🚲 Xuống xe (E) rồi mới ngồi được nhé.'); return; }
  if (player.seat >= 0 || player.ground) { player.stand(); return; }
  if (player.airborne) return;
  if (player.holdBall >= 0) dropBall();
  player.sitGround(); audio.click();
}
function startEating() {
  S.eating = { kcal: trayKcal(player.tray) };
  openMeal({
    tray: player.tray, audio,
    onBite: () => { localAvatar.bite?.(); },
    onFinish: () => { localAvatar.setTray(player.tray.slice()); foodView.set(player.tray, false); },
    onAllDone: (k) => { S.eating = null; toast(`🍽️ Ăn xong! Bạn đã nạp khoảng <b>${k} kcal</b>. Nhớ mang khay tới chỗ <b>Trả khay</b> nhé.`, 'ok', 6000); sendEmote('thumbs'); updateControlState(); player.lock(); },
    onEnd: () => { S.eating = null; },
    onOpen: () => updateControlState(),
    onClose: () => { S.eating = null; updateControlState(); player.lock(); },
  });
}
function updateEating() {
  if (S.eating && !player.tray) S.eating = null;
}
function returnTray() {
  if (!player.tray) { toast('Bạn không cầm khay nào.'); return; }
  const left = player.tray.length, hand = player.hand;
  clearFood(); audio.pop();
  toast(hand ? '🧺 Đã cất đồ ăn đi.' : left ? '🧺 Đã trả khay (còn thừa đồ ăn – lần sau lấy vừa đủ nhé!)' : '🧺 Cảm ơn bạn đã trả khay! 👍', 'ok');
}
function actCtx(extra = {}) {
  return { audio, toast, reward, pay, fine, money: () => settings.money, onClose: () => { updateControlState(); player.lock(); }, onOpen: () => updateControlState(), ...extra };
}
// ---------------------------------------------------------------- phố cửa hàng
function shopCtx() {
  const me = S.players.get(S.me) || {};
  return actCtx({
    me: { name: me.name, color: me.color },
    look: () => ({ ...localAvatar.look }),
    setLook: (l, previewOnly = false) => {
      localAvatar.setLook(l);
      if (previewOnly) return;
      settings.look = { ...(settings.look || {}), ...l };   // only what was actually bought is remembered
      saveSettings(settings); net?.send('look', settings.look);
    },
    eat: (items, title) => {
      const tray = sanitizeTray(items);
      const how = giveFood(tray); audio.pop();
      toast(`🛍️ Đã mua: <b>${esc(title)}</b>. ${how}`, 'ok', 6000);
    },
    notes: () => S.notesList || [],
    wall: () => S.wall,
    questions: () => { try { const r = validatePack(S.localPackText); return r.ok ? r.pack.questions : []; } catch { return []; } },
    print: (title, html) => {
      const fr = document.createElement('iframe'); fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
      document.body.appendChild(fr);
      fr.contentDocument.write(`<!doctype html><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:14px/1.5 "Times New Roman",serif;margin:2cm}h1{font-size:20px;text-align:center}.q{margin:0 0 12px;page-break-inside:avoid}</style><h1>TRƯỜNG THPT TÙNG THIỆN<br>${esc(title)}</h1>${html}`);
      fr.contentDocument.close();
      setTimeout(() => { fr.contentWindow.focus(); fr.contentWindow.print(); setTimeout(() => fr.remove(), 1000); }, 200);
    },
    snapshot: () => { try { gfx.renderer.render(gfx.scene, gfx.camera); return gfx.canvas.toDataURL('image/jpeg', 0.9); } catch { return ''; } },
    openBook: () => openBook(),
    openWall: () => openWallBoard(),
    bikeService: () => { S.bikeBoost = 1.15; applyGifts(); },
    goods: () => settings.goods || {},
    addGoods: (names) => { if (!names.length) return; const g = settings.goods = { ...(settings.goods || {}) }; for (const n of names) g[n] = (g[n] || 0) + 1; saveSettings(settings); audio.pop(); },
    phone: () => settings.phone || null,
    buyPhone: (id) => { settings.phone = { id }; saveSettings(settings); },
    openPhone: () => setTimeout(() => openPhoneUI(), 0),
  });
}
// ---------------------------------------------------------------- bảng lưu bút
function refreshWall() {
  const gb = world.guestbookBoard;
  if (gb) { drawWallTexture(gb.canvas, S.wall); gb.tex.needsUpdate = true; }
  renderWall();
}
function openWallBoard() {
  const me = S.players.get(S.me);
  openWall(actCtx({ notes: () => S.wall, me: { id: S.me, name: me?.name }, send: (t, d) => net?.send(t, d) }));
  updateControlState();
}
function openActivity(a) {
  const c = actCtx();
  ({ chem: openChemLab, phys: openPhysLab, bio: openBioLab, robot: openRobot, printer: openPrinter, circuit: openCircuit, paint: openPaint })[a]?.(c);
}
function computerCtx() {
  return {
    packs: [S.localPackText], roomPack: S.pack, grade: settings.grade, audio, toast, onClose: () => { updateControlState(); player.lock(); }, onOpen: () => updateControlState(),
    compact: innerWidth < 760, ...geminiCtx(),
  };
}
function geminiCtx() {
  return {
    ai: () => !!S.ai && !!net, name: () => settings.name || '',
    // Gemini app: resolves { text, sources } | { err } (err: 'off' | 'busy' | 'fail' | 'empty' | 'timeout' | 'offline')
    askGemini: (hist) => new Promise((resolve) => {
      if (!net) return resolve({ err: 'offline' });
      const rid = ++askId; asks.set(rid, (text, m) => resolve(text ? { text, sources: m?.sources || [] } : { err: m?.err || 'empty' }));
      net.send('ask', { rid, mode: 'app', hist });
      setTimeout(() => { if (asks.has(rid)) { asks.delete(rid); resolve({ err: 'timeout' }); } }, 300000);
    }),
  };
}

function dropBall() {
  if (player.tray) { returnTray(); return; }
  if (player.holdBall < 0) return;
  world.drop(player.holdBall, player.forward());
  player.holdBall = -1; localAvatar.holding = null;
}
/** Holding a ball: E shoots (basket near a hoop), serves (volleyball) or passes. */
function throwHeld(power = null) {
  const i = player.holdBall;
  const kind = world.throwBall(i, player.pos, player.forward(), player.pitch, power);
  player.holdBall = -1; localAvatar.holding = null; localAvatar.shoot();
  if (kind === 'shot') toast(power == null ? '🏀 Ném rổ!' : { perfect: '🏀 Lực chuẩn!', short: '🏀 Hơi yếu tay…', long: '🏀 Mạnh quá rồi!' }[world.lastShot] || '🏀 Ném rổ!');
  if (kind === 'serve') toast('🏐 Phát bóng!');
}
// ---- basketball charge bar: hold E or the left mouse button, release to throw
const charge = { on: false, t: 0, power: 0 };
const holdingBasket = () => player.holdBall >= 0 && world.balls[player.holdBall]?.kind === 'basket';
function startCharge() { if (charge.on || !holdingBasket()) return false; charge.on = true; charge.t = 0; charge.power = 0; $('powerBar').classList.remove('hidden'); return true; }
function releaseCharge() {
  if (!charge.on) return;
  charge.on = false; $('powerBar').classList.add('hidden');
  if (holdingBasket()) throwHeld(charge.power);
}
function updateCharge(dt) {
  if (!charge.on) return;
  if (!holdingBasket() || anyPanelOpen()) { charge.on = false; $('powerBar').classList.add('hidden'); return; }
  charge.t += dt;
  const ph = (charge.t / 1.3) % 2; charge.power = ph < 1 ? ph : 2 - ph;   // fills up, then falls back: release at the right moment
  const bar = $('powerBar');
  bar.querySelector('.pw-fill').style.width = (charge.power * 100).toFixed(1) + '%';
  const hoop = world.hoopFor(player.pos, player.forward()), zone = bar.querySelector('.pw-zone');
  if (hoop) {
    const ip = world.idealPower(Math.hypot(hoop.x - player.pos.x, hoop.z - player.pos.z));
    zone.style.left = ((ip - 0.07) * 100).toFixed(1) + '%'; zone.style.width = '14%'; zone.style.display = '';
    const good = Math.abs(charge.power - ip) < 0.07;
    bar.classList.toggle('good', good);
    bar.querySelector('.pw-label').textContent = good ? 'THẢ RA NGAY!' : 'Lực ném rổ – thả khi vào vùng xanh';
  } else { zone.style.display = 'none'; bar.classList.remove('good'); bar.querySelector('.pw-label').textContent = 'Lực chuyền bóng'; }
}
// ---- Noel: snowball fight (F)
let snowAt = 0; const snowScore = { hit: 0, taken: 0 };
function throwSnow() {
  if (!noel || !S.inRoom) return;
  if (player.ride || player.seat >= 0 || player.ground || player.bike || player.tray || player.holdBall >= 0) { toast('❄️ Cần đứng và rảnh tay mới nặn được bóng tuyết.'); return; }
  if (world.indoor(player.pos.x, player.pos.y, player.pos.z) || noel.roofed(player.pos.x, player.pos.z)) { toast('❄️ Trong nhà không có tuyết – ra sân rồi ném nhé!'); return; }
  const now = performance.now(); if (now - snowAt < (giftOn('gloves') ? 300 : 450)) return; snowAt = now;
  const f = player.forward(), c = Math.cos(player.pitch), pw = giftOn('gloves') ? 24 : 17, v = new THREE.Vector3(f.x * c * pw, Math.sin(player.pitch) * pw + 2.4, f.z * c * pw);
  const p = new THREE.Vector3(player.pos.x + f.x * 0.45 - f.z * 0.18, player.pos.y + 1.45, player.pos.z + f.z * 0.45 + f.x * 0.18);
  localAvatar.shoot(true); audio.tone(300, 0.12, { vol: 0.05, type: 'triangle', slide: 0.5 });
  noel.throwBall(p, v, S.me);
  net?.send('snow', { p: p.toArray().map(x => +x.toFixed(3)), v: v.toArray().map(x => +x.toFixed(3)) });
}
let jingleT = 4;
function updateNoel(dt) {
  weather?.update(dt, gfx.camera, gfx.renderer.domElement.height, lighting.isNight);
  if (!noel) return;
  noel.update(dt, { camera: gfx.camera, me: S.inRoom ? player.pos : null, pixelHeight: gfx.renderer.domElement.height, night: lighting.isNight });
  if (!S.inRoom) return;
  const targets = noel.npcTargets();
  targets.push({ id: S.me, me: true, pos: player.pos, h: 1.65, name: 'bạn' });
  for (const p of S.players.values()) if (p.avatar && p.id !== S.me) targets.push({ id: p.id, pos: p.avatar.root.position, h: 1.65, name: p.name });
  noel.updateSnowballs(dt, targets, (ball, t) => {
    if (t.me) {
      snowScore.taken++; const who = S.players.get(ball.by)?.name;
      const o = $('snowHit'); o.classList.remove('on'); void o.offsetWidth; o.classList.add('on');
      toast(`❄️ <b>${esc(who || 'Ai đó')}</b> ném trúng bạn! Nhấn F để ném lại.`);
    } else if (ball.by === S.me) {
      snowScore.hit++; audio.pop(); toast(`🎯 Trúng <b>${esc(t.name)}</b>! (${snowScore.hit} lần trúng)`, 'ok');
    }
    if (t.npc) noel.react(t);
  }, (pos) => { const d = pos.distanceTo(player.pos); if (d < 25) audio.snow(1 - d / 25); });
  // soft music near the big tree
  jingleT -= dt;
  if (jingleT <= 0) { const d = Math.hypot(player.pos.x - noel.big.x, player.pos.z - noel.big.z); if (d < 22) { audio.jingle(1 - d / 26); jingleT = 26; } else jingleT = 2; }
}
/** Hitchhiking: climb into the nearest car / the 89 bus, or get out of it. */
function getInCar(v) {
  if (player.holdBall >= 0) dropBall();
  traffic.riding = v; player.ride = () => traffic.ridePose(); { const q = traffic.ridePose(); if (q) { player.yaw = q.yaw; player.pitch = -0.05; } }
  audio.pop(); toast(v.bus ? '🚌 Đã lên xe buýt 89 Sơn Tây! Nhìn quanh bằng chuột · E để xuống xe.' : '🚗 Đã lên xe đi nhờ! Nhìn quanh bằng chuột · E để xuống xe.');
}
function getOutOfCar(msg) {
  const e = traffic.exitPoint((x, z) => ![0.4, 1, 1.6].some(h => world.coll.pointBlocked(x, h, z, 0.35)) && !town.houseAt(x, z) && !town.waterAt(x, z)); traffic.riding = null; player.ride = null;
  if (e) player.teleport(e.x, 0.1, e.z);
  audio.pop(); toast(msg || '👋 Đã xuống xe. Cảm ơn bác tài!');
}
/** Riding along on a friend's motorbike or car: the seat follows the driver's avatar. */
function driverPose(id) {
  if (id === S.me) return player.bike && player.vehicle ? { x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw, kind: player.vehicle } : null;
  const p = S.players.get(id); if (!p?.avatar || !p.riding || !p.veh) return null;
  const r = p.avatar.root; return { x: r.position.x, y: r.position.y, z: r.position.z, yaw: r.rotation.y, kind: p.veh };
}
function friendPose(id, seat) {
  const d = driverPose(id), s = d && vehicleSeats(d.kind)[seat]; if (!s) return null;
  const c = Math.cos(d.yaw), n = Math.sin(d.yaw);
  return { x: d.x + s.x * c + s.z * n, z: d.z - s.x * n + s.z * c, y: d.y, h: s.h, seatY: d.y + s.h, yaw: d.yaw, code: 1000 + id * 4 + seat, car: !!VEHICLES[d.kind].car };
}
/** A friend's motorbike / car right next to the player with a free seat, or null. */
function nearFriendVehicle() {
  let best = null, bd = 1e9;
  for (const p of S.players.values()) {
    if (p.id === S.me || !p.riding || !p.veh || !p.avatar) continue;
    const r = p.avatar.root.position, d = Math.hypot(r.x - player.pos.x, r.z - player.pos.z);
    if (d > (VEHICLES[p.veh].car ? 3.4 : 2.2) || d >= bd || Math.abs(r.y - player.pos.y) > 1.5) continue;
    const taken = new Set(); for (const q of S.players.values()) if (q.pass?.d === p.id) taken.add(q.pass.s);
    const seat = vehicleSeats(p.veh).findIndex((_, i) => !taken.has(i)); if (seat < 0) continue;
    best = { p, seat }; bd = d;
  }
  return best;
}
function getInFriend(f) {
  if (player.holdBall >= 0) dropBall();
  friendRide = { id: f.p.id, seat: f.seat, name: f.p.name }; player.ride = () => (friendRide ? friendPose(friendRide.id, friendRide.seat) : null);
  const q = player.ride(); if (q) { player.yaw = q.yaw; player.pitch = -0.05; }
  audio.pop(); toast(`🧑‍🤝‍🧑 Đã ngồi lên xe của <b>${esc(f.p.name)}</b>! Nhìn quanh bằng chuột · E để xuống xe.`, 'ok');
}
function getOutOfFriend(msg) {
  const q = friendRide && friendPose(friendRide.id, friendRide.seat); friendRide = null; player.ride = null;
  if (q) {
    let x = q.x, z = q.z; const off = q.car ? 1.3 : 0.9;
    for (const s of [1, -1]) { const ex = q.x + s * Math.cos(q.yaw) * off, ez = q.z - s * Math.sin(q.yaw) * off; if (!world.coll.pointBlocked(ex, q.y + 1, ez, 0.3)) { x = ex; z = ez; break; } }
    player.teleport(x, world.heightAt(x, z, q.y + 0.5), z);
  }
  audio.pop(); toast(msg || '👋 Đã xuống xe.');
}
/** Into one's own vehicle that stands here. */
function driveOwn(id) {
  if (player.holdBall >= 0) dropBall(); if (player.tray) { toast('Ăn xong hoặc cất đồ ăn (Q) rồi mới lái xe được nhé.'); return; } const at = park.take(id); if (!at) return; bikes.removeOwned(S.me); if (player.seat >= 0) player.stand();
  player.teleport(at.x, at.y, at.z, at.yaw, true); player.bike = true; setVehicle(id); applyGifts(); audio.pop(); toast(`${VEHICLES[id].icon} Lên xe! W để chạy, Shift tăng tốc, E xuống xe.`, 'ok', 4000);
}
function openJobs() {
  if (!S.inRoom || !jobs || (anyPanelOpen() && $('infoModal').classList.contains('hidden'))) return;
  jobs.open(); updateControlState();
}
function getInBoat(b) {
  if (player.holdBall >= 0) dropBall();
  player.bike = false; boats.board(b); player.ride = () => boats.pose(); player.yaw = b.yaw; player.pitch = -0.08; audio.pop();
  toast(boats.mine.role ? `⛵ Đã ngồi cạnh <b>${esc(b.drive?.name || 'bạn')}</b>. Nhìn quanh bằng chuột · E để lên bờ.` : `${b.row ? '🚣 Lên thuyền rồi! <b>W/S</b> chèo tới / lùi' : '🦢 Lên thuyền đạp rồi! <b>W/S</b> đạp tới / lùi'} · <b>A/D</b> bẻ lái · Shift nhanh hơn · E gần bến để lên bờ.`, 'ok', 7000);
}
let rescueAt = 0;
function getOutOfBoat() {
  let e = boats.leave();
  if (!e) {
    if (performance.now() - rescueAt > 5000) { rescueAt = performance.now(); toast('🛟 Xa bến quá! Về sát cầu gỗ để lên bờ, hoặc nhấn <b>E</b> lần nữa để xuồng cứu hộ kéo về.', '', 5000); return; }
    e = boats.leave(true);
  }
  rescueAt = 0; player.ride = null; player.teleport(e.x, e.y, e.z); audio.pop(); toast('👋 Đã lên bến.');
}
// ---- presents from Santa: worn, eaten, or giving a small boost
const giftOn = (id) => !!settings.gifts?.on?.[id];
function applyGifts() { player.walkBoost = giftOn('boots') ? 1.2 : 1; player.bikeBoost = (S.bikeBoost || 1) * (giftOn('bell') ? 1.2 : 1); }
function giftCtx(extra = {}) {
  const isOn = (id) => { const g = GIFTS[id], l = settings.look || {}; return g.kind === 'power' ? giftOn(id) : g.kind === 'scarf' ? l.scarf === g.value : g.kind === 'hat' ? l.hat === g.value : false; };
  return actCtx({
    questions: packQuestions, isOn, bagData: () => bagOf(settings), bag: () => setTimeout(openGiftBag, 0),
    use: (id) => {
      const g = GIFTS[id], bag = bagOf(settings); if (!bag.own[id]) return;
      if (g.kind === 'food') {
        if (player.tray || player.ride || player.bike || player.holdBall >= 0) { toast('Cần rảnh tay và đứng trên bờ mới lấy đồ ăn ra được nhé.'); return; }
        bag.own[id]--; const how = giveFood(sanitizeTray([id])); audio.pop();
        toast(`${g.ic} Đã lấy <b>${g.name}</b> ra. ${how}`, 'ok', 6000);
      } else if (g.kind === 'power') { bag.on[id] = !bag.on[id]; applyGifts(); audio.pop(); }
      else { const on = isOn(id); settings.look = { ...(settings.look || {}), [g.kind]: on ? (g.kind === 'hat' && NOEL ? '#c62828' : 'none') : g.value }; localAvatar.setLook(settings.look); net?.send('look', settings.look); audio.pop(); }
      saveSettings(settings);
    }, ...extra,
  });
}
// ---------------------------------------------------------------- cửa hàng trang phục
let shotKit = null;
/** Portrait of the player's own figure, for trying clothes on. */
function avatarShot() {
  try {
    const k = shotKit ||= (() => { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x26304a); scene.add(new THREE.HemisphereLight(0xffffff, 0x556070, 2.2)); const d = new THREE.DirectionalLight(0xffffff, 2.4); d.position.set(-1.5, 3, -3); scene.add(d); return { scene, cam: new THREE.PerspectiveCamera(30, 1, 0.1, 20), cv: Object.assign(document.createElement('canvas'), { width: 300, height: 450 }) }; })();
    const root = localAvatar.root, parent = root.parent, pos = root.position.clone(), rot = root.rotation.clone(), vis = root.visible, W = gfx.canvas.width, H = gfx.canvas.height;
    const cw = Math.min(W, H * 2 / 3), ch = cw * 1.5;   // the upright part of the picture that is kept
    k.scene.environment = gfx.scene.environment; k.scene.add(root); root.position.set(0, 0, 0); root.rotation.set(0, 0.45, 0); root.visible = true;
    k.cam.aspect = W / H; k.cam.fov = 2 * Math.atan((1.95 * H / ch) / 2 / 3.2) * 180 / Math.PI; k.cam.position.set(0, 0.95, -3.2); k.cam.lookAt(0, 0.9, 0); k.cam.updateProjectionMatrix();
    gfx.renderer.render(k.scene, k.cam);
    k.cv.getContext('2d').drawImage(gfx.canvas, (W - cw) / 2, (H - ch) / 2, cw, ch, 0, 0, 300, 450);
    root.position.copy(pos); root.rotation.copy(rot); root.visible = vis; if (parent) parent.add(root); else k.scene.remove(root);
    return k.cv.toDataURL('image/jpeg', 0.88);
  } catch { return ''; }
}
function openClothes() {
  if (!S.inRoom || anyPanelOpen()) return;
  const c = shopCtx();
  openWardrobe({ ...c, look: () => ({ ...localAvatar.look, hat: localAvatar.hat || 'none' }), shot: avatarShot, owned: () => settings.owned || [], addOwned: (ids) => { if (ids.length) { settings.owned = [...new Set([...(settings.owned || []), ...ids])]; saveSettings(settings); } } });
  updateControlState();
}
function openGiftBag() { openBag(giftCtx()); updateControlState(); }
/** Which vehicle the player sits on: '' = bicycle (or none), else a key of VEHICLES. */
function setVehicle(kind) { const V = VEHICLES[kind]; player.vehicle = V ? kind : ''; player.vehSpeed = V ? V.speed : null; player.vehCar = !!V?.car; player.vehCode = V ? V.code : 0; }
const ownVehicles = () => (settings.owned || []).filter(x => x.startsWith('veh:')).map(x => x.slice(4));
/** The player's vehicles: buy a motorbike or a car with the money earned from right answers, and call a vehicle to where you stand. */
function openGarage() {
  if (!S.inRoom || (anyPanelOpen() && $('infoModal').classList.contains('hidden'))) return;
  const own = ownVehicles(), vnd = (n) => n.toLocaleString('vi-VN') + 'đ';
  const row = (icon, name, note, btn) => `<tr><td style="font-size:26px">${icon}</td><td><b>${name}</b><br><small>${note}</small></td><td style="text-align:right">${btn}</td></tr>`;
  openInfo('XE CỦA BẠN', 'Mua xe, gọi xe',
    `<p>Ví của bạn: <b>${vnd(settings.money)}</b>. Xe đã mua là của bạn (trừ khi vi phạm giao thông 5 lần trong một giờ: công an thu xe, phải mua lại); xe <b>đỗ đâu nằm đó</b>, ở đâu cũng bấm <b>Gọi xe</b> là xe hiện ra ngay chỗ bạn đang đứng (phải ở ngoài trời). Mỗi lần chỉ có <b>một xe</b> ngoài đường: gọi xe khác thì xe cũ tự cất đi.</p>
     <table>${row('🚲', 'Xe đạp', 'miễn phí · khoảng 30 km/h', '<button class="btn small" data-veh="bike">📣 Gọi xe</button>')}${Object.entries(VEHICLES).map(([id, V]) => row(V.icon, V.name, `${V.car ? vehicleSeats(id).length + 1 + ' chỗ' : 'chở thêm 1 bạn'} · tối đa khoảng ${Math.round(V.speed[1] * 3.6)} km/h · ${own.includes(id) ? `⛽ ${Math.round(fuel.share(id) * 100)}% · ${park.status(id)}` : `giá ${vnd(V.price)}`}`, own.includes(id) ? park.button(id) : `<button class="btn small" data-buy="${id}"${settings.money < V.price ? ' disabled title="Chưa đủ tiền – trả lời đúng câu hỏi để có thêm tiền"' : ''}>🛒 Mua</button>`)).join('')}</table>
     <p><small>W đi tới · S lùi · A/D rẽ theo hướng nhìn · Shift tăng tốc · E xuống xe. Đâm vào xe khác thì tài xế sẽ xuống xe đuổi theo: bị bắt là phải đền, chạy thoát thì thôi. Ai đâm vào bạn hay xe đang đỗ của bạn thì bạn cũng phải xuống xe, chạy lại bắt được (nhấn <b>E</b>) mới được đền. Bạn bè lại gần xe bạn đang ngồi rồi nhấn <b>E</b> là ngồi cùng được. Nhớ đi bên phải đường, sai luật vẫn bị công an thổi còi. Xe máy, ô tô chạy bằng xăng: hết thì ghé cây xăng ⛽ trên Phố Tùng Thiện, xe đạp thì không cần.</small></p>`);
  updateControlState();
}
function buyVehicle(id) {
  const V = VEHICLES[id]; if (!V || ownVehicles().includes(id)) return;
  if (settings.money - give.sent < V.price) { toast('💸 Chưa đủ tiền mua ' + V.name.toLowerCase() + '.'); return; }
  settings.money -= V.price; fuel.fresh(id); settings.owned = [...new Set([...(settings.owned || []), 'veh:' + id])]; saveSettings(settings); showMoney(true);
  audio.pop(); toast(`${V.icon} Đã mua <b>${V.name}</b>!`, 'ok', 4000); park.all[id] = { s: 'g' }; park.touch(true); if (!summonVehicle(id)) openGarage();
}
function summonVehicle(kind) {
  if (kind !== 'bike' && !ownVehicles().includes(kind)) return;
  if (player.ride) { toast('Xuống xe / lên bờ đã rồi mới gọi xe của mình được nhé.'); return; }
  if (player.tray || player.holdBall >= 0) { toast('Cần rảnh tay mới lái xe được: ăn xong hoặc cất đồ (Q), thả bóng trước nhé.'); return; }
  if (player.pos.y > 0.7 || world.coll.pointBlocked(player.pos.x, player.pos.y + 3.2, player.pos.z, 0.2)) { toast('🚫 Chỉ gọi được xe khi đang đứng ngoài trời, dưới sân hoặc ngoài đường.'); return; }
  if (town.noRide(player.pos.x, player.pos.z)) { toast('🌳 Đây là bồn cây, xe không vào được. Bạn ra ngoài đường rồi gọi xe nhé.'); return; }
  if (player.fitYaw(!!VEHICLES[kind]?.car) === undefined) { toast('🚧 Chỗ này sát bờ bó vỉa hoặc trụ bơm quá, xe không đỗ vừa. Bạn đứng xa ra một chút rồi gọi xe nhé.'); return; }
  if (player.seat >= 0) player.stand(); player.ground = false; player.hull = undefined;
  player.vel.set(0, 0, 0); bikes.removeOwned(S.me); if (kind === 'bike') park.only('');      // one vehicle at a time: the others are put away
  player.bike = true; setVehicle(kind === 'bike' ? '' : kind); applyGifts(); if (player.vehicle) park.take(kind);
  $('infoModal').classList.add('hidden'); updateControlState(); player.lock(); audio.pop();
  const V = VEHICLES[kind];
  toast(V ? `${V.icon} ${V.name} đây rồi! W để chạy, Shift tăng tốc, E xuống xe.` : '🚲 Xe đạp đây rồi! W để đạp, Shift đạp nhanh, E xuống xe.', 'ok', 5000); return true;
}
function getOffBike() {
  const veh = player.vehicle || '', off = VEHICLES[veh]?.car ? 1.5 : 0.6;
  player.bike = false; setVehicle(''); player.wheelieKey = player.wheelie = false; player.wheelieUntil = 0; player.vel.set(0, 0, 0);
  if (veh) park.leave(veh, player.pos, player.yaw); else bikes.park(player.pos, player.yaw, S.players.get(S.me)?.color || '#5b8cff', '', S.me);
  for (const s of [-1, 1]) {   // step off to the side that is free
    const x = player.pos.x + s * Math.cos(player.yaw) * off, z = player.pos.z - s * Math.sin(player.yaw) * off;
    if (player.stepFree(x - player.pos.x, z - player.pos.z)) { player.pos.x = x; player.pos.z = z; break; }
  }
  if (veh) { audio.pop(); toast(`${VEHICLES[veh].icon} Đã xuống xe. Xe đỗ ở đây chờ bạn: lại gần nhấn <b>E</b>. Đỗ sát lề kẻo xe khác quệt phải nhé.`, '', 6000); return; }
  audio.pop(); toast('🚲 Đã xuống xe. Xe dựng ở đây khoảng <b>1 phút</b>, quay lại nhấn <b>E</b> để đi tiếp. Quá giờ xe tự về nhà xe.', '', 6000);
}
function interact() {
  if (badminton.use()) return;
  if (player.ride) { if (friendRide) getOutOfFriend(); else if (boats.mine) getOutOfBoat(); else getOutOfCar(); return; }
  if (player.bike) { if (!fuel.use()) getOffBike(); return; }
  if (crash.claims.use()) return;
  if (player.seat >= 0) {
    const seat = world.seats[player.seat];
    if (player.tray?.length && !player.hand && !S.eating) { startEating(); return; }
    if (seat?.pc) { openComputer(computerCtx()); return; }
    if (seat?.act) { openActivity(seat.act); return; }
    player.stand(); return;
  }
  if (player.holdBall >= 0) { if (!startCharge()) throwHeld(); return; }
  const it = currentInteract;
  if (player.tray?.length && !player.hand && !S.eating && (!it || player.ground)) { startEating(); return; }
  if (player.ground && !it) { player.stand(); return; }
  if (!it && player.seat < 0 && !player.tray && !player.bike) { const f = nearFriendVehicle(); if (f) { getInFriend(f); return; } }
  if (!it) { const car = player.seat < 0 && !player.tray ? traffic?.nearestRide(player.pos) : null; if (car) getInCar(car); else if (player.seat < 0 && !player.tray) { const b = boats.nearest(player.pos); if (b) getInBoat(b); } return; }
  if (it.type === 'car') { driveOwn(it.car); return; }
  if (it.type === 'seat') { player.sit(world.seats[it.index]); audio.click(); }
  if (it.type === 'board') openStudy();
  if (it.type === 'ball') {
    const b = world.balls[it.ball];
    if (b.kind === 'foot') world.kick(it.ball, player.pos, player.forward());
    else if (b.kind === 'volley' && world.ballInAir(b)) {
      const r = world.hitVolley(it.ball, player.pos, player.forward(), player.airborne);
      localAvatar.shoot(); if (r === 'spike') toast('🏐 ĐẬP BÓNG!', 'ok');
    } else if (player.tray) { toast('Bạn đang cầm khay cơm – trả khay trước đã nhé.'); }
    else if (world.pickUp(it.ball)) {
      player.holdBall = it.ball; localAvatar.holding = b.kind; audio.pop();
    }
  }
  if (it.type === 'piano' || it.type === 'inst') { openInstrument(it.inst || 'piano', actCtx({ send: (k, n, v) => net?.send('music', { k, n, v }) })); sendEmote('party'); }
  if (it.type === 'act') openActivity(it.act);
  if (it.type === 'food') openFood();
  if (it.type === 'trayReturn') returnTray();
  if (it.type === 'labkit') { openLabKit(it.lab); updateControlState(); }
  if (it.type === 'book') openBook();
  if (it.type === 'honor') openHonor();
  if (it.type === 'wall') openWallBoard();
  if (it.type === 'bike') { if (player.holdBall >= 0) dropBall(); if (player.tray) { toast('Ăn xong hoặc cất đồ ăn (Q) rồi mới đạp xe được nhé.'); return; }
    if (it.parked) { if (!bikes.take(it.parked)) return; bikes.removeOwned(S.me); player.pos.x = it.parked.x; player.pos.z = it.parked.z; player.yaw = it.parked.yaw; }
    setVehicle(it.parked?.kind || '');
    player.ground = false; player.bike = true; applyGifts(); audio.pop(); if (player.vehicle) { toast(`${VEHICLES[player.vehicle].icon} Lên xe! W để chạy, Shift tăng tốc, E xuống xe.`, 'ok', 4000); return; } toast('🚲 Đã lấy xe đạp! W để đạp, Shift đạp nhanh, giữ <b>R</b> để bốc đầu, E để xuống xe. Nhớ đi đúng phần đường bên phải nhé.', 'ok', 6000); }
  if (it.type === 'shop') { openShop(it.shop, shopCtx()); updateControlState(); }
  if (it.type === 'street') { openStreetShop(it.shop, shopCtx()); updateControlState(); }
  if (it.type === 'teacher') openTeacher(it.tid);
  if (it.type === 'home') { openHome(it.home, homeCtx()); updateControlState(); }
  if (it.type === 'ped') {
    const c = homeCtx(), end = c.onClose; noel.talking = it.walker;
    openPed(it.walker.info, { ...c, onClose: () => { noel.talking = null; end(); } }); updateControlState();
  }
  if (it.type === 'santa') {
    openSanta(giftCtx({
      onRight: () => { const id = giveGift(settings); saveSettings(settings); audio.correct(); noel.santa.showChat(`Giỏi lắm! Tặng em ${GIFTS[id].name.toLowerCase()}! 🎁`); return id; },
      onWrong: () => audio.wrong(),
    })); updateControlState();
  }
  if (it.type === 'map') openMap();
  if (it.type === 'place') { audio.click(); it.use(placeCtx(), it); updateControlState(); }      // counters, lifts, beds … of the hand-made buildings (nt/*.js)
  if (it.type === 'info') { audio.click(); openInfo('DI TÍCH – ĐỊA DANH SƠN TÂY', it.title, placeText(it.text)); }
}

// ---------------------------------------------------------------- nhà dân trên phố
function homeCtx() {
  return actCtx({
    questions: packQuestions,
    eat: (items, host) => {
      if (player.tray) { toast('Bạn đang cầm khay rồi – ăn xong đã nhé (nhấn Q để cất khay).'); return; }
      const how = giveFood(sanitizeTray(items)); audio.pop();
      toast(`🍽️ <b>${esc(host)}</b> mời bạn. ${how}`, 'ok', 6000);
    },
    // sit down at the family's desk (computer, easel, microscope) or pick up the instrument / book
    use: (h) => setTimeout(() => {
      if (h.use.type === 'seat') { player.sit(world.seats[h.use.index]); interact(); } else { currentInteract = h.use; interact(); }
    }, 0),
  });
}
/** What the hand-made buildings (nt/*.js) may do with the game: everything a shop may, the family's snacks, the wallet, the settings, moving the player. */
function placeCtx() {
  return { ...homeCtx(), ...shopCtx(), world, player, settings, people, badminton, vnd, esc, save: () => saveSettings(settings), addMoney, info: openInfo, street: (shop) => openStreetShop(shop, shopCtx()), shop: (id) => openShop(id, shopCtx()),
    go: (x, y, z, yaw) => { player.teleport(x, y, z, yaw); updateControlState(); player.lock(); }, snack: (items, host) => { const how = giveFood(sanitizeTray(items)); audio.pop(); toast(`🍽️ <b>${esc(host)}</b>: mời bạn. ${how}`, 'ok', 6000); } };
}
// ---------------------------------------------------------------- giáo viên: trò chuyện, hỏi bài
function packQuestions() { try { const r = validatePack(S.localPackText); return r.ok ? r.pack.questions : []; } catch { return []; } }
function teacherCtx(extra = {}) {
  return actCtx({
    ai: !!S.ai && !!net, teachers, questions: packQuestions,
    ask: (t, hist) => new Promise((resolve) => {
      if (!net) return resolve(null);
      const rid = ++askId; asks.set(rid, resolve);
      net.send('ask', { rid, tid: t.id, sub: t.subject, title: t.title, hist });
      setTimeout(() => { if (asks.has(rid)) { asks.delete(rid); resolve(null); } }, 120000);
    }),
    ...extra,
  });
}
function openTeacher(tid, phone = false) {
  const e = teachers?.get(tid); if (!e) return;
  if (player.holdBall >= 0) dropBall();
  document.querySelectorAll('.modal:not(.hidden)').forEach(m => m.classList.add('hidden'));
  openTeacherChat(e, teacherCtx({ phone }));
  updateControlState();
}
// ---------------------------------------------------------------- micro + điện thoại
function updateVoiceHud() {
  const b = $('micBtn'); if (!b) return;
  b.textContent = voice?.mic ? '🎙️ Micro BẬT (B)' : '🔇 Micro (B)';
  b.classList.toggle('on', !!voice?.mic); refresh();
  localAvatar?.setMic?.(!!voice?.mic);
}
async function toggleMic() {
  if (!voice) return;
  if (!voice.supported) { toast('Trình duyệt này không hỗ trợ micro (cần Chrome/Edge/Firefox mới, chạy qua https).', 'bad'); return; }
  try {
    await voice.setMic(!voice.mic);
    toast(voice.mic ? '🎙️ Đã bật micro – các bạn trong khoảng 30 m nghe được bạn nói (càng xa càng nhỏ). Nhấn <b>B</b> để tắt.' : '🔇 Đã tắt micro.', voice.mic ? 'ok' : '');
  } catch (e) {
    toast(e?.name === 'NotAllowedError' ? 'Bạn chưa cho phép dùng micro – bấm biểu tượng 🔒 cạnh thanh địa chỉ để cho phép.' : 'Không mở được micro: ' + esc(e?.message || e), 'bad', 6000);
  }
  updateVoiceHud();
}
function openPhoneUI() {
  if (!settings.phone) { toast('📱 Bạn chưa có điện thoại – ra <b>cửa hàng Điện thoại</b> trên phố trước cổng trường để mua nhé.'); return; }
  const phoneCtx = actCtx({
    phone: settings.phone,
    players: () => [...S.players.values()].filter(p => p.id !== S.me).map(p => ({ id: p.id, name: p.name, color: p.color })),
    callPlayer: (id) => { $('phoneModal')?.classList.add('hidden'); updateControlState(); player.lock(); calls?.call(id); },
    callTeacher: (tid) => openTeacher(tid, true),
    snapshot: () => { try { gfx.renderer.render(gfx.scene, gfx.camera); return gfx.canvas.toDataURL('image/jpeg', 0.9); } catch { return ''; } },
    voice: { get mic() { return !!voice?.mic; }, get supported() { return !!voice?.supported; } },
    toggleMic, ...geminiCtx(),
  });
  openPhone(phoneCtx); updateControlState(); void PHONES;
}

function openInfo(eyebrow, title, html) {
  const fresh = $('infoModal').classList.contains('hidden') || $('infoTitle').textContent !== title;
  $('infoEyebrow').textContent = eyebrow; $('infoTitle').textContent = title; $('infoBody').innerHTML = html;
  openModal('infoModal');
  if (fresh) { $('infoBody').scrollTop = 0; const card = $('infoModal').querySelector('.modal-card'); if (card) card.scrollTop = 0; }   // a new window starts at its top; a refresh (buying, taking a job) keeps its place
}
/** Library: a worked example taken from the question pack (questions + solutions), like a reference book. */
function openBook() {
  let qs = [];
  try { const r = validatePack(S.localPackText); if (r.ok) qs = r.pack.questions; } catch { /* ignore */ }
  if (!qs.length) { openInfo('THƯ VIỆN', 'Sách tham khảo', '<p>Chưa có bộ câu hỏi để làm sách tham khảo.</p>'); return; }
  const q = qs[Math.floor(Math.random() * qs.length)];
  const steps = (q.solution?.steps || []).map((st, i) => `<div class="step"><b>Bước ${i + 1}.</b> ${renderRich(st)}</div>`).join('');
  openInfo(`THƯ VIỆN · ${esc(q.subject || '')}`, q.topic || 'Ví dụ có lời giải',
    `<p>${renderRich(q.prompt)}</p>${steps || ''}${q.solution?.final ? `<p><b>Kết quả:</b> ${renderRich(q.solution.final)}</p>` : ''}<p class="muted small">Nhấn E vào kệ sách khác để lấy cuốn khác.</p>`);
}
/** Honour board: live results of everyone in this room. */
function openHonor() {
  const st = S.session?.playerStats || {};
  const rows = [...S.players.values()].map(p => ({ p, s: st[p.id] || { correct: 0, answered: 0, score: 0 } })).sort((a, b) => (b.s.score || b.s.correct) - (a.s.score || a.s.correct));
  const t = S.session?.stats;
  openInfo('BẢNG VÀNG', 'Thành tích phòng ' + (S.code || ''),
    `${t ? `<p>Cả đội: <b>${t.score}</b> điểm · đúng ${t.correct}/${t.answered} · chuỗi tốt nhất ${t.bestStreak}</p>` : '<p>Chưa có phiên học nào – mở bảng học tập (Tab) để bắt đầu.</p>'}
     <table><tr><th>#</th><th>Học sinh</th><th>Đúng</th><th>Đã trả lời</th></tr>${rows.map((r, i) => `<tr><td>${i + 1}</td><td><span style="color:${r.p.color}">●</span> ${esc(r.p.name)}</td><td>${r.s.correct ?? 0}</td><td>${r.s.answered ?? 0}</td></tr>`).join('')}</table>`);
}
function openMap() {
  if (!campusMap) campusMap = new CampusMap($('mapCanvas'), $('mapPlaces'), world, (p) => travel(p), town);
  campusMap.redraw = () => drawMap();
  campusMap.list(player.pos);
  openModal('mapModal');
  drawMap();
}
/** Jump to a place: first the ground there is built (behind a veil), then a free spot is chosen, only then the player moves. */
let trip = 0;
async function travel(p) {
  const my = ++trip, veil = $('travelVeil'), msg = $('travelText'), acts = $('travelActs');
  msg.textContent = `Đang tới ${p.name}…`; acts.classList.add('hidden'); veil.classList.remove('hidden', 'bad');
  await new Promise(r => setTimeout(r, 40));
  try {
    let timer; const late = new Promise((_, no) => { timer = setTimeout(() => no(new Error('Quá 15 giây mà chưa dựng xong khu này. Kiểm tra mạng rồi thử lại nhé.')), 15000); });
    try { if (!p.room) await Promise.race([town.ensureAround(p.x, p.z), late]); } finally { clearTimeout(timer); }
    if (my !== trip) return;
    const at = p.spot?.() || landing(world, town, p); if (!at.ok) throw new Error('Không tìm được chỗ đứng trống quanh địa điểm này.');
    if (player.bike && player.vehicle) { const v = player.vehicle; park.leave(v, player.pos, player.yaw); player.bike = false; setVehicle(''); toast(`${VEHICLES[v].icon} ${VEHICLES[v].name} đỗ lại chỗ cũ. Bấm <b>Xe (X)</b> để gọi xe tới.`, '', 6000); }
    player.teleport(at.x, at.y, at.z, at.yaw); player.pitch = p.tilt ? p.tilt * Math.PI / 180 : p.look ? 0.06 : -0.05; town.trim(at.x, at.z);
    veil.classList.add('hidden'); $('mapModal').classList.add('hidden'); updateControlState(); player.lock();
    toast(`📍 ${esc(p.name)}`);
  } catch (e) {
    if (my !== trip) return;
    msg.textContent = '⚠️ ' + (e.message || 'Không tải được bản đồ Sơn Tây.'); veil.classList.add('bad'); acts.classList.remove('hidden');
    $('travelRetry').onclick = () => travel(p); $('travelStop').onclick = () => { trip++; veil.classList.add('hidden'); };
  }
}
function drawMap() {
  if (!campusMap || $('mapModal').classList.contains('hidden')) return;
  const list = [...S.players.values()].map(p => {
    const pos = p.id === S.me ? player.pos : p.avatar?.root.position;
    return pos ? { id: p.id, name: p.name, color: p.color, x: pos.x, z: pos.z, yaw: p.id === S.me ? player.yaw : 0, floor: Math.round((pos.y - 0.3) / 3.6) } : null;
  }).filter(Boolean);
  campusMap.draw(list, S.me);
}

function anyPanelOpen() { return S.studyOpen || S.drawerOpen || !!document.querySelector('.modal:not(.hidden)'); }
function updateControlState() {
  const open = anyPanelOpen();
  player.enabled = S.inRoom && !open;
  if (open) player.unlock();
  $('crosshair').classList.toggle('hidden', open);
  $('clickHint').classList.toggle('hidden', !S.inRoom || open || player.locked || player.touch);
  $('study').classList.toggle('with-drawer', S.drawerOpen);
}
function openStudy() { S.studyOpen = true; $('study').classList.remove('hidden'); study.key = null; renderStudy(); updateControlState(); audio.click(); }
function closeStudy(relock) { S.studyOpen = false; $('study').classList.add('hidden'); updateControlState(); if (relock && !anyPanelOpen()) player.lock(); }
function openDrawer() { S.drawerOpen = true; $('drawer').classList.remove('hidden'); scratch?.redraw(); updateControlState(); if (!isTouch) setTimeout(() => $('noteInput').focus(), 30); }
function closeDrawer(relock) { S.drawerOpen = false; $('drawer').classList.add('hidden'); updateControlState(); if (relock && !anyPanelOpen()) player.lock(); }

function renderStudy() {
  if (!S.studyOpen) return;
  study.render({ me: S.me, isHost: S.hostId === S.me, players: S.players, pack: S.pack, session: S.session });
}

let lastScore = 0;
function refresh() {
  if (!S.inRoom) return;
  const s = S.session;
  $('playerList').innerHTML = [...S.players.values()].map(p => {
    const voted = s?.status === 'question' && s.votes?.[p.id] !== undefined;
    return `<div class="player-chip"><i style="background:${p.color}"></i>${esc(p.name)}${(p.id === S.me ? voice?.mic : p.mic) ? ' 🎙️' : ''}${p.id === S.me ? ' <span class="muted">(bạn)</span>' : ''}${p.id === S.hostId ? ' <span class="tag">CHỦ PHÒNG</span>' : ''}${voted ? '<span class="vote">✔ đã chọn</span>' : ''}</div>`;
  }).join('');
  const mode = $('modeChip');
  if (s && s.status !== 'finished') { mode.textContent = s.mode === 'sprint' ? '⚡ Co-op Sprint' : '📖 Team Study'; mode.className = 'chip live'; }
  else { mode.textContent = s?.status === 'finished' ? 'Đã kết thúc' : 'Tự do'; mode.className = 'chip muted'; }
  const t = s?.stats;
  $('score').textContent = t ? t.score : 0;
  $('streak').textContent = t ? `${t.streak}🔥` : 0;
  $('accuracy').textContent = t && t.answered ? Math.round((t.correct / t.answered) * 100) + '%' : '–';
  $('progress').textContent = s ? `${Math.min(s.index + 1, s.total)}/${s.total}` : '–';
  if (t && t.score !== lastScore) { const el = $('score'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); lastScore = t.score; }
  const mini = $('miniQuestion');
  if (s && s.status === 'question' && !S.studyOpen) { mini.innerHTML = touchText(`<b>Câu ${s.index + 1}/${s.total}</b> đang mở – nhấn <kbd>Tab</kbd> để trả lời cùng đội`); mini.classList.remove('hidden'); }
  else mini.classList.add('hidden');
  renderStudy();
  world.drawAllScreens({ packTitle: S.pack?.title, session: s, players: S.players.size });
  requestAnimationFrame(() => { if (S.inRoom) showMoney(); });
}

function updateTimer() {
  const s = S.session, box = $('timerBox');
  let label = 'TỰ DO', txt = '--:--', urgent = false;
  if (s && net) {
    const now = net.serverNow();
    const fmt = (ms) => { const sec = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; };
    if (s.status === 'finished') { label = 'HOÀN THÀNH'; txt = fmt(s.serverNow - s.startedAt); }
    else if (s.mode === 'sprint' && s.endsAt) {
      const left = s.endsAt - now; label = 'CÒN LẠI'; txt = fmt(left); urgent = left < 15000;
      const sec = Math.ceil(left / 1000);
      if (left < 10000 && left > 0 && sec !== updateTimer.lastTick) { updateTimer.lastTick = sec; audio.tick(); }
    } else if (s.questionEndsAt) { const left = s.questionEndsAt - now; label = 'CÂU NÀY'; txt = fmt(left); urgent = left < 10000; }
    else { label = 'ĐÃ HỌC'; txt = fmt(now - s.startedAt); }
  }
  $('timerLabel').textContent = label; $('timer').textContent = txt;
  box.classList.toggle('urgent', urgent);
}

const toast = (html, kind = '', ms = 3800) => {
  const d = document.createElement('div');
  d.className = 'toast ' + kind; d.innerHTML = touchText(html);
  $('toasts').appendChild(d);
  setTimeout(() => { d.style.transition = 'opacity .4s'; d.style.opacity = '0'; setTimeout(() => d.remove(), 400); }, ms);
  while ($('toasts').children.length > 5) $('toasts').firstChild.remove();
};

// ------------------------------------------------------------------ modals (pack editor, settings)
function openModal(id) {
  $(id).classList.remove('hidden');
  if (id === 'packModal') preparePackModal();
  if (id === 'settingsModal') {
    $('setQuality').value = settings.quality;
    $('setSens').value = settings.sensitivity; $('setVolume').value = settings.volume;
    $('setFps').checked = settings.showFps; $('setThird').checked = player.thirdPerson; $('setNoel').checked = settings.noel; $('setWeather').value = settings.weather;
  }
  updateControlState();
}

function setupModals() {
  document.querySelectorAll('.modal [data-close]').forEach(b => b.onclick = () => { b.closest('.modal').classList.add('hidden'); updateControlState(); });
  $('setQuality').onchange = (e) => applyQuality(e.target.value);
  $('setWeather').innerHTML = Object.entries(WEATHER).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');
  $('setWeather').onchange = (e) => { settings.weather = e.target.value; saveSettings(settings); applyWeather(); };
  $('setNoel').onchange = (e) => { settings.noel = e.target.checked; saveSettings(settings); $('noelNote').classList.toggle('hidden', settings.noel === NOEL); };
  $('setSens').oninput = (e) => { settings.sensitivity = player.sensitivity = Number(e.target.value); saveSettings(settings); };
  $('setVolume').oninput = (e) => { settings.volume = Number(e.target.value); audio.setVolume(settings.volume); saveSettings(settings); };
  $('setFps').onchange = (e) => { settings.showFps = e.target.checked; saveSettings(settings); $('fps').classList.toggle('hidden', !settings.showFps); };
  $('setThird').onchange = (e) => { settings.thirdPerson = player.thirdPerson = e.target.checked; saveSettings(settings); };
  $('fps').classList.toggle('hidden', !settings.showFps);

  const editor = $('packEditor');
  $('packUseSample').onclick = async () => {
    const r = await fetch('questions/sample-pack.json'); editor.value = await r.text(); checkPack();
  };
  $('packFile').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    editor.value = await f.text(); e.target.value = ''; checkPack();
  };
  $('packDownload').onclick = () => {
    const blob = new Blob([editor.value], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    let name = 'bo-cau-hoi'; try { name = JSON.parse(editor.value).pack?.id || name; } catch { /* keep */ }
    a.download = name + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('packValidate').onclick = () => checkPack();
  $('packApply').onclick = () => {
    const r = checkPack();
    if (!r.ok) return;
    if (S.hostId !== S.me) { toast('Chỉ chủ phòng được áp dụng bộ câu hỏi.', 'bad'); return; }
    if (S.session && S.session.status !== 'finished') { toast('Kết thúc phiên học hiện tại trước đã.', 'bad'); return; }
    S.localPackText = editor.value;
    net?.send('pack', { pack: JSON.parse(editor.value) });
    $('packModal').classList.add('hidden'); updateControlState();
  };
}

function preparePackModal() {
  const p = S.pack;
  $('packCurrent').innerHTML = p
    ? `Đang dùng trong phòng:<br><b>${esc(p.title)}</b><br>${p.count} câu · ${p.subjects.map(s => esc(s.name)).join(', ')}`
    : 'Phòng chưa có bộ câu hỏi.';
  if (!$('packEditor').value) $('packEditor').value = S.localPackText;
  const host = S.hostId === S.me;
  $('packApply').disabled = !host;
  $('packApply').title = host ? '' : 'Chỉ chủ phòng được áp dụng';
  checkPack();
}

function checkPack() {
  const r = validatePack($('packEditor').value);
  const out = [];
  if (r.ok) out.push(`<div class="ok">✔ Hợp lệ: ${r.pack.questions.length} câu, ${r.pack.subjects.length} môn – “${esc(r.pack.pack.title)}”.</div>`);
  r.errors.slice(0, 12).forEach(e => out.push(`<div class="e">✘ ${esc(e)}</div>`));
  if (r.errors.length > 12) out.push(`<div class="e">… và ${r.errors.length - 12} lỗi khác</div>`);
  r.warnings.slice(0, 8).forEach(w => out.push(`<div class="w">⚠ ${esc(w)}</div>`));
  $('packReport').innerHTML = out.join('');
  return r;
}

// ------------------------------------------------------------------ main loop
const clock = new THREE.Clock();
let netAccum = 0, lastSent = '', fpsFrames = 0, fpsTime = 0, elapsed = 0, natureT = 0, nature = {};
const _tmpV = new THREE.Vector3(); let policeCtx = null, warmT = 0;

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  world.update(dt, elapsed, S.inRoom ? player : null);
  if (S.inRoom) park.update(dt); const obs = S.inRoom ? crash.obstacles() : []; traffic?.update(dt, Date.now() / 1000, S.inRoom && !player.airborne ? player : null, audio, obs); jtraffic?.update(dt, Date.now() / 1000, player, audio, S.inRoom && !player.airborne, obs);
  boats.update(dt, Date.now() / 1000 % 1e5, player, S.inRoom ? S.players.values() : [], S.me);
  if (traffic.riding && player.ride && traffic.ridePose()?.atEnd) getOutOfCar('🚏 Xe đã đến cuối đường – mời bạn xuống xe.');
  if (Math.floor(elapsed) !== Math.floor(elapsed - dt)) { applyWeather(); if (S.inRoom && (warmT += 1) > 3) lighting.warm(() => gfx.compile(), settings.quality); } lighting.update(dt, gfx.camera.position); viewer.copy(gfx.camera.position); pumpParts();
  updateNoel(dt); bikes.update(dt); if (S.inRoom) watchLanes(player, world, toast); town.update(player.pos, gfx.camera);

  if (S.inRoom) {
    if (friendRide && (!player.ride || !driverPose(friendRide.id))) getOutOfFriend('🚏 Bạn ấy đã xuống xe nên bạn cũng xuống.');
    crash.before(); fuel.update(dt); runLifts(dt, player, audio); player.update(dt); crash.after(dt); badminton.update(dt); jobs?.update(dt);
    if (player.jolt > 0) { const k = player.jolt * 0.09; gfx.camera.position.x += (Math.random() - 0.5) * k; gfx.camera.position.y += (Math.random() - 0.5) * k; gfx.camera.position.z += (Math.random() - 0.5) * k; player.jolt = Math.max(0, player.jolt - dt * 3); }
    (miniMap ||= new MiniMap({ world, player, clock: () => `${clockIcon(lighting.hour)} ${clockText(lighting.hour)}`, lowFuel: () => !!fuel.id && fuel.share(fuel.id) < 0.2, region: () => town, police: () => police, jobs: () => jobs, bikes: () => (bikes?.list || []).map(b => ({ x: b.x, z: b.z, mine: false })), cars: () => park.dots(), claims: () => crash.claims.dots(), others: () => [...S.players.values()].filter(q => q.id !== S.me && q.avatar).map(q => ({ x: q.avatar.root.position.x, z: q.avatar.root.position.z, color: q.color })) })).update(dt);
    if ((player.seat >= 0 || player.ground) && player.holdBall >= 0) dropBall();
    updateCharge(dt);
    police.region = town; police.update(dt, player, policeCtx ||= actCtx());
    teachers?.update(dt, player.pos); homes?.update(dt, player.pos); people?.update(dt, player.pos);
    if (voice) {
      const pos = new Map(); for (const p of S.players.values()) if (p.avatar) pos.set(p.id, p.avatar.root.position);
      voice.update(performance.now(), player.pos, pos);
    }
    // interaction prompt
    currentInteract = player.enabled && player.holdBall < 0 ? world.findInteractable(player.pos, player.forward(), player.seat) || (player.seat < 0 && !player.bike && !player.ride ? park.near(player.pos, player.forward()) || bikes.near(player.pos, player.forward(), S.me) || noel?.nearWalker(player.pos, player.forward()) : null) : null;
    if (noel?.talking && !anyPanelOpen()) noel.talking = null;
    const prompt = $('prompt');
    updateEating(dt); localAvatar.eating = player.eatingNow = updateHandEat(dt) || !!S.eating;
    foodView.update(dt, gfx.camera, player, localAvatar.eating, !player.thirdPerson && !S.eating && !player.bike);
    $('wheelieBtn').classList.toggle('hidden', !player.bike || !!player.vehCar); $('sitBtn').textContent = player.seat >= 0 || player.ground ? '🧍 Đứng dậy (C)' : '🧘 Ngồi (C)';
    const handTip = player.hand && !!player.tray?.length; prompt.querySelector('kbd').textContent = handTip && !player.bike ? 'Chuột trái' : 'E';
    const claim = badminton.prompt() || (player.enabled ? crash.claims.prompt() : '');
    prompt.classList.toggle('low', !!badminton.on); if (badminton.on && !claim) prompt.classList.add('hidden');
    else if (claim) { prompt.querySelector('span').textContent = claim; prompt.querySelector('kbd').textContent = 'E'; prompt.classList.remove('hidden'); }
    else if (player.enabled && handTip && !player.ride && !player.bike) {
      const f = FOOD[player.tray[0]], dr = f.cat === 'drink';
      prompt.querySelector('span').textContent = (localAvatar.eating ? (dr ? 'Ực… ực… 😋 ' : 'Nhai… nhai… 😋 ') : `Giữ để ${dr ? 'uống' : 'ăn'} `) + f.name.toLowerCase() + (currentInteract || player.seat >= 0 ? '  ·  E ' + (currentInteract?.label || 'đứng dậy') : '') + '  ·  Q cất';
      prompt.classList.remove('hidden');
    }
    else if (player.enabled && player.seat >= 0) {
      const seat = world.seats[player.seat];
      prompt.querySelector('span').textContent = S.eating ? 'Đang ăn… 😋' : player.tray?.length ? 'Ăn bằng đũa  ·  di chuyển để đứng dậy' : seat?.pc ? 'Dùng máy tính – hỏi Gemini AI, tra cứu bài tập  ·  di chuyển để đứng dậy' : seat?.act ? ({ chem: 'Làm thí nghiệm Hóa học', phys: 'Làm thí nghiệm Vật lý', bio: 'Soi kính hiển vi', paint: 'Vẽ tranh', robot: 'Lập trình robot' }[seat.act] || 'Sử dụng') + '  ·  di chuyển để đứng dậy' : 'Đứng dậy (hoặc di chuyển)';
      prompt.classList.remove('hidden');
    }
    else if (player.enabled && player.tray) { prompt.querySelector('span').textContent = (currentInteract ? currentInteract.label + '  ·  ' : '') + (player.tray.length ? (currentInteract && !player.ground ? 'Chuột trái: ăn tại chỗ' : 'Ăn tại chỗ') + (player.ground ? '' : '  ·  C ngồi xuống') : 'Khay trống: mang tới chỗ Trả khay') + '  ·  Q trả khay'; prompt.classList.remove('hidden'); }
    else if (player.enabled && player.ground) { prompt.querySelector('span').textContent = currentInteract ? currentInteract.label + '  ·  C đứng dậy' : 'Đứng dậy (hoặc di chuyển)'; prompt.classList.remove('hidden'); }
    else if (player.enabled && player.holdBall >= 0) {
      const b = world.balls[player.holdBall];
      const what = b.kind === 'volley' ? 'Phát bóng' : world.hoopFor(player.pos, player.forward()) ? 'Ném rổ' : 'Chuyền bóng';
      prompt.querySelector('span').textContent = b.kind === 'basket'
        ? (charge.on ? 'Thả E / chuột để ném' : `Giữ E hoặc chuột trái để lấy lực ${what === 'Ném rổ' ? 'ném rổ' : 'chuyền'}  ·  Q thả bóng  ·  đi để dẫn bóng`)
        : `${what}  ·  Q thả bóng`;
      prompt.classList.remove('hidden');
    }
    else if (player.enabled && player.ride) { prompt.querySelector('span').textContent = friendRide ? `Đang ngồi xe của ${friendRide.name}  ·  E xuống xe` : boats.mine ? (boats.mine.role ? 'Đang ngồi thuyền cùng bạn' : boats.mine.b.row ? 'Đang chèo thuyền 🚣  ·  W/S chèo  ·  A/D lái' : 'Đang đạp vịt 🦢  ·  W/S đạp  ·  A/D lái') + '  ·  E lên bến' : (traffic.riding?.bus ? 'Đang đi xe buýt 🚌' : 'Đang đi nhờ ô tô 🚗') + '  ·  E xuống xe'; prompt.classList.remove('hidden'); }
    else if (player.enabled && !currentInteract && player.seat < 0 && !player.tray && !player.bike && (nearFriend = nearFriendVehicle())) { prompt.querySelector('span').textContent = `Ngồi lên xe của ${nearFriend.p.name}`; prompt.classList.remove('hidden'); }
    else if (player.enabled && !currentInteract && player.seat < 0 && !player.tray && traffic?.nearestRide(player.pos)) { prompt.querySelector('span').textContent = traffic.nearestRide(player.pos).bus ? 'Lên xe buýt 89 Sơn Tây' : 'Lên xe đi nhờ'; prompt.classList.remove('hidden'); }
    else if (player.enabled && !currentInteract && player.seat < 0 && !player.tray && !player.bike && boats.nearest(player.pos)) { const b = boats.nearest(player.pos); prompt.querySelector('span').textContent = b.drive ? `Ngồi thuyền cùng ${b.drive.name}` : b.row ? `Chèo ${b.name}` : `Đạp ${b.name}`; prompt.classList.remove('hidden'); }
    else if (player.enabled && player.bike) { prompt.querySelector('span').textContent = fuel.prompt() || crash.claims.hint() || (player.wheelie ? 'Đang bốc đầu!  ·  thả R để hạ xuống' : player.vehCar ? 'Xuống xe  ·  Shift tăng tốc 🚗' : player.vehicle ? 'Xuống xe  ·  Shift tăng tốc  ·  giữ R bốc đầu 🛵' : 'Xuống xe  ·  Shift đạp nhanh  ·  giữ R bốc đầu 🚲'); prompt.classList.remove('hidden'); }
    else if (currentInteract) { prompt.querySelector('span').textContent = currentInteract.label; prompt.classList.remove('hidden'); }
    else prompt.classList.add('hidden');
    if (touch) updateTouch(prompt);
    // local avatar: drawn in third-person view, always animated (it also places the held ball)
    localAvatar.root.visible = player.thirdPerson;
    const wasDown = localAvatar.dribbling && Math.cos(localAvatar.dribble) > 0;
    localAvatar.setBike(player.bike, player.vehicle || ''); localAvatar.wheelieOn = player.wheelie;
    const rp = player.ride ? player.ride() : null; localAvatar.boat = boats.mine && !boats.mine.role ? (boats.mine.b.row ? 'row' : 'pedal') : null;
    localAvatar.updateLocal(dt, player.pos, rp ? rp.yaw : player.yaw, player.moving || !!boats.mine, player.ground ? { seatY: player.pos.y + 0.08, ground: true } : player.seat >= 0 ? world.seats[player.seat] : rp, player.airborne);
    if (player.holdBall >= 0) {
      world.holdAt(player.holdBall, 'me', localAvatar.holdPoint(_tmpV));
      // dribble sound each time the ball touches the floor
      if (localAvatar.dribbling && wasDown !== (Math.cos(localAvatar.dribble) > 0)) audio.bounce(1);
    }
    for (const p of S.players.values()) {
      if (!p.avatar) continue;
      p.avatar.updateRemote(dt);
      if (p.pass) { const q = friendPose(p.pass.d, p.pass.s); if (q) { p.avatar.root.position.set(q.x, q.y, q.z); p.avatar.root.rotation.y = q.yaw; } }   // glued to the seat, not to its own slower updates
      const b = p.hb >= 0 ? world.balls[p.hb] : null;
      if (b && b.holder === p.id) world.holdAt(p.hb, p.id, p.avatar.holdPoint(_tmpV));
    }
    // network transform at 15 Hz
    netAccum += dt;
    if (netAccum > 1 / 15 && net) {
      netAccum = 0;
      const st = player.netState();
      const key = st.p.map(v => v.toFixed(2)).join() + st.ry.toFixed(2) + st.sit + st.mv + st.air + st.hb + '|' + st.bk + '|' + st.tr;
      if (key !== lastSent) { lastSent = key; net.send('st', st); }
    }
    updateTimer();
    // ambience: indoors (a slab overhead) vs. outdoors
    audio.update(dt, world.indoor(player.pos.x, player.pos.y, player.pos.z) ? 0.15 : 1, true);
    if ((natureT -= dt) <= 0) {      // what can be heard from here: rain, water close by, frogs in the rice fields, insects at night
      natureT = 0.5; const p = player.pos, i = town?.index ? [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14], [30, 0], [-30, 0], [0, 30], [0, -30]].findIndex(([x, z]) => town.waterAt(p.x + x, p.z + z)) : -1;
      nature = { rain: lighting.weather === 'drizzle' && !NOEL ? 1 : 0, water: i < 0 ? 0 : i < 5 ? 1 : 0.45, field: !!world.carpet && [...world.carpet.pool.values()].some(q => q.n > 0), night: lighting.isNight };
    }
    audio.nature(dt, nature);
    if (Math.floor(elapsed * 4) !== Math.floor((elapsed - dt) * 4)) drawMap();
    $('clickHint').classList.toggle('hidden', anyPanelOpen() || player.locked || player.touch || !$('prompt').classList.contains('hidden'));
  } else {
    // cinematic idle camera behind the menu
    const t = elapsed * 0.05;
    gfx.camera.position.set(66 + Math.sin(t) * 6, 7 + Math.sin(t * 1.3) * 0.6, 33 + Math.cos(t) * 5);
    gfx.camera.lookAt(14, 7.5, 19);
    audio.update(dt, 0.1, true);
  }

  if (S.inRoom) refCam?.update();
  horizon?.update(gfx.camera.position);
  lighting.beams.update(dt, gfx.camera, { own: S.inRoom && player.bike && !player.ride ? localAvatar : null, others: S.inRoom ? [...S.players.values()].map(p => p.avatar) : [], traffic, jtraffic, police });
  gfx.reach(roomy(gfx.camera.position));
  gfx.render();
  fpsFrames++; fpsTime += dt;
  if (fpsTime > 0.5) { if (settings.showFps || stats) $('fps').textContent = `${Math.round(fpsFrames / fpsTime)} FPS · ${QUALITY[settings.quality].label}` + (stats ? statsText() : ''); fpsFrames = 0; fpsTime = 0; }
}

/** F3: what the picture costs, and where on the real map you are. */
function statsText() {
  const p = player.pos, [lon, lat] = worldToLonLat(p.x, p.z), h = horizon?.height(p.x, p.z);
  return ` · ${gfx.stat.calls} lệnh vẽ · ${(gfx.stat.tris / 1e6).toFixed(2)} tr. tam giác · ${gfx.renderer.info.memory.geometries} khối, ${gfx.renderer.info.memory.textures} ảnh · ${town.cells.size} + ${town.far.cells.size} ô · ${lat.toFixed(6)}, ${lon.toFixed(6)} · hướng ${Math.round(yawToHeading(player.yaw))}°${h === null || h === undefined ? '' : ` · cao ${h} m`}`;
}
/** Nothing within half a metre of the eye: then the picture may begin 15 cm in front of it, and far layers of road and roof no longer flicker. In a room, close to a wall or in a boat seen through the rower's eyes it begins at 5 cm as before, so that no wall is cut open. */
function roomy(c) { return !(player && ((!player.thirdPerson && player.ride) || !world?.coll || world.coll.pointBlocked(c.x, c.y, c.z, 0.5) || world.indoor(c.x, c.y - 1.5, c.z))); }
// Debug handle (handy in devtools): window.TTS
window.TTS = { S, get fuel() { return fuel; }, get settings() { return settings; }, get town() { return town; },get noel() { return noel; }, get weather() { return weather; }, travel: (p) => travel(p), get bikes() { return bikes; }, get park() { return park; }, get crash() { return crash; }, get traffic() { return traffic; }, get jtraffic() { return jtraffic; }, drive: (id) => driveOwn(id), get police() { return police; }, get jobs() { return jobs; }, get badminton() { return badminton; }, fine: () => fine(), get money() { return settings.money; }, giveFood: (i) => giveFood(sanitizeTray(i)), act(it) { currentInteract = it; interact(); }, dropBall: () => dropBall(), get localAvatar() { return localAvatar; }, get world() { return world; }, get player() { return player; }, get gfx() { return gfx; }, get lighting() { return lighting; } };

boot().catch((e) => { console.error(e); $('loadText').textContent = 'Lỗi khởi động: ' + e.message; });
