/* Neon Survivors — Reverse Bullet Hell / Vampire Survivors-like Horde Roguelite */
(() => {
  'use strict';

  const KEY_BEST_KILLS = 'neon_survivors_best_kills_v1';

  // ---- Weapon & Passive Upgrade Catalog ----
  const WEAPON_DEFS = {
    prism: {
      id: 'prism', icon: '💎', name: '折射稜鏡', evoName: '極光稜鏡雨',
      desc: '發射在螢幕邊緣高速折射的穿刺霓虹光束',
      evoDesc: '超進化：6 道極速彩虹光束滿場交錯折射！',
      lvDesc: [
        '發射 2 道全屏反彈穿刺光束',
        '光束數 +1、傷害與持續時間提升',
        '光束數 +1、彈速與寬度增強',
        '光束數 +1、大幅縮短冷卻',
        '光束數 +1、極高穿刺傷害',
        '超進化：滿屏彩虹極光折射風暴！'
      ]
    },
    orbit: {
      id: 'orbit', icon: '🔴', name: '環繞光輪', evoName: '猩紅行星環',
      desc: '巨大發光能量球繞身高速旋轉絞殺怪海',
      evoDesc: '超進化：10 顆巨型猩紅行星高速公轉！',
      lvDesc: [
        '召喚 2 顆發光能量球繞身公轉',
        '光球 +1、傷害與半徑提升',
        '光球 +1、旋轉速度加快',
        '光球 +1、球體放大與擊退增強',
        '光球 +1、傷害大幅提升',
        '超進化：10 顆猩紅巨星無死角絞殺！'
      ]
    },
    aura: {
      id: 'aura', icon: '🟢', name: '脈衝力場', evoName: '永恆重力結界',
      desc: '腳下擴散發光結界，震退並持續融化貼身怪物',
      evoDesc: '超進化：超大結界範圍、緩速並持續高傷灼燒！',
      lvDesc: [
        '展開護體脈衝結界，持續傷害與擊退',
        '結界半徑擴大、傷害提升',
        '脈衝頻率加快、擊退增強',
        '結界半徑大幅擴大、傷害提升',
        '高頻強震結界，小怪難以近身',
        '超進化：巨型重力場緩速＋持續融化敵群！'
      ]
    },
    lightning: {
      id: 'lightning', icon: '⚡', name: '連環天雷', evoName: '雷神審判',
      desc: '劈落電弧並連鎖電擊周圍一整群怪物',
      evoDesc: '超進化：高頻雙道天雷＋ 8 連跳超高暴擊電弧！',
      lvDesc: [
        '隨機劈落天雷，連鎖電擊 3 隻怪物',
        '連鎖數 +1、天雷傷害提升',
        '連鎖數 +1、冷卻縮短',
        '每次同時劈落 2 道連鎖天雷',
        '連鎖數 +2、雷擊爆發傷害大增',
        '超進化：密集天雷風暴連鎖清場！'
      ]
    },
    cannon: {
      id: 'cannon', icon: '🔥', name: '爆裂火砲', evoName: '烈焰連星砲',
      desc: '自動鎖定最近怪群，轟出穿透爆裂火球',
      evoDesc: '超進化：連射 4 發巨型烈焰爆彈，毀天滅地！',
      lvDesc: [
        '自動鎖定最近目標發射爆裂火球',
        '火球 +1、爆炸範圍擴大',
        '傷害大增、冷卻縮短',
        '火球 +1、超高濺射爆發',
        '連射加快、爆炸半徑大幅擴大',
        '超進化：4 連發巨型烈焰爆星轟炸！'
      ]
    },
    turret: {
      id: 'turret', icon: '🤖', name: '自動機槍塔', evoName: '加特林堡壘',
      desc: '於戰場架設自動砲塔，對周圍喪屍瘋狂掃射',
      evoDesc: '超進化：3 座雙管電漿加特林砲台全自動掃蕩！',
      lvDesc: [
        '架設 1 座自動掃射機槍塔',
        '射速加快、子彈傷害提升',
        '可同時存在 2 座自動機槍塔',
        '子彈具備穿透力、射速再升級',
        '砲塔存在時間延長、火力翻倍',
        '超進化：3 座雙管穿刺雷射堡壘！'
      ]
    }
  };

  const PASSIVE_DEFS = {
    magnet: { id: 'magnet', icon: '🧲', name: '磁力核心', desc: '經驗寶石吸取範圍 +38%' },
    haste:  { id: 'haste',  icon: '⏱️', name: '迅捷冷卻', desc: '全部武器攻速加快 12%' },
    might:  { id: 'might',  icon: '💥', name: '致命暴擊', desc: '全域傷害 +22%・暴擊率 +10%' },
    boots:  { id: 'boots',  icon: '🥾', name: '疾風步伐', desc: '移速 +12% 並回復 25% 血量' }
  };

  const WEAPON_KEYS = Object.keys(WEAPON_DEFS);
  const PASSIVE_KEYS = Object.keys(PASSIVE_DEFS);

  // ---- DOM ----
  const canvas = document.getElementById('arenaCanvas');
  const ctx = canvas.getContext('2d');
  const xpFill = document.getElementById('xpFill');
  const lvlBadge = document.getElementById('lvlBadge');
  const loadoutBar = document.getElementById('loadoutBar');
  const timeVal = document.getElementById('timeVal');
  const killVal = document.getElementById('killVal');
  const bestKillVal = document.getElementById('bestKillVal');
  const btnPause = document.getElementById('btnPause');
  const btnMusic = document.getElementById('btnMusic');
  const btnSfx = document.getElementById('btnSfx');

  const bossBarWrap = document.getElementById('bossBarWrap');
  const bossNameEl = document.getElementById('bossName');
  const bossHpTxt = document.getElementById('bossHpTxt');
  const bossHpFill = document.getElementById('bossHpFill');
  const toastEl = document.getElementById('toastEl');

  const menuOverlay = document.getElementById('menuOverlay');
  const weaponPicker = document.getElementById('weaponPicker');
  const modePicker = document.getElementById('modePicker');
  const btnStart = document.getElementById('btnStart');

  const levelOverlay = document.getElementById('levelOverlay');
  const upgTag = document.getElementById('upgTag');
  const upgTitle = document.getElementById('upgTitle');
  const upgChoicesEl = document.getElementById('upgChoices');

  const endOverlay = document.getElementById('endOverlay');
  const endTag = document.getElementById('endTag');
  const endTitle = document.getElementById('endTitle');
  const endTime = document.getElementById('endTime');
  const endKills = document.getElementById('endKills');
  const endLevel = document.getElementById('endLevel');
  const endBest = document.getElementById('endBest');
  const btnAgain = document.getElementById('btnAgain');
  const btnHome = document.getElementById('btnHome');

  // ---- State ----
  let VW = window.innerWidth;
  let VH = window.innerHeight;
  let startWeapon = 'prism';
  let gameMode = 'rush'; // 'rush' (5:00 fast survival) | 'endless'

  let state = 'menu'; // 'menu' | 'play' | 'levelup' | 'pause' | 'over'
  let elapsed = 0;
  let kills = 0;
  let bestKills = Math.max(0, Number(localStorage.getItem(KEY_BEST_KILLS) || 0));
  let toastTimer = 0;
  let shakeTime = 0;

  let player = null;
  let weapons = {};   // weaponId -> level (1..6)
  let passives = {};  // passiveId -> level (1..5)
  let wTimers = {};   // weaponId -> cooldown timer
  let orbitAngle = 0;

  let enemies = [];
  let projectiles = []; // Prism beams, cannon fireballs, turret bullets
  let turrets = [];
  let gems = [];        // XP gems
  let drops = [];       // 'magnet' | 'heal' | 'chest'
  let bolts = [];       // Lightning visual jagged arcs
  let rings = [];       // Expanding explosion / aura / boss smash rings
  let floats = [];      // Floating damage numbers
  let particles = [];
  let bossRef = null;

  let spawnAcc = 0;
  let nextEliteTime = 42;
  let nextBossTime = 115;
  let nextMagnetTime = 55;
  let pendingChoices = [];
  let upgFocusIdx = 0;
  let queuedLevelUps = 0;

  // Input state
  const keys = new Set();
  const touchStick = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  let mouseSteer = false;
  let mouseX = 0, mouseY = 0;
  let prevPadNav = 0;
  let prevPadConfirm = false;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function getActiveGamepad() {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) return pads[i];
    }
    return null;
  }

  function rumblePad(ms, weak, strong) {
    const p = getActiveGamepad();
    if (p && p.vibrationActuator && typeof p.vibrationActuator.playEffect === 'function') {
      try {
        p.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: ms, weakMagnitude: weak, strongMagnitude: strong });
      } catch (_) {}
    }
  }

  function showToast(txt, dur = 2.0, col = '#fde047') {
    toastEl.textContent = txt;
    toastEl.style.color = col;
    toastEl.classList.remove('hidden');
    toastTimer = dur;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  // ---- Derived Player Stats ----
  function dmgMult() { return 1 + (passives.might || 0) * 0.22; }
  function critChance() { return 0.08 + (passives.might || 0) * 0.10; }
  function cdMult() { return Math.pow(0.88, passives.haste || 0); }
  function pickupRadius() { return 78 * Math.pow(1.38, passives.magnet || 0); }
  function moveSpeed() { return 215 * (1 + (passives.boots || 0) * 0.12); }

  function syncHud() {
    if (!player) return;
    const xpPct = clamp((player.xp / player.xpNext) * 100, 0, 100);
    xpFill.style.width = `${xpPct.toFixed(1)}%`;
    lvlBadge.textContent = `LV ${player.level}`;
    timeVal.textContent = formatTime(elapsed);
    killVal.textContent = kills.toLocaleString();
    bestKillVal.textContent = Math.max(bestKills, kills).toLocaleString();

    if (bossRef && bossRef.alive) {
      bossBarWrap.classList.remove('hidden');
      bossNameEl.textContent = bossRef.name;
      bossHpTxt.textContent = `${Math.max(0, Math.ceil(bossRef.hp))} / ${Math.ceil(bossRef.maxHp)}`;
      bossHpFill.style.width = `${clamp((bossRef.hp / bossRef.maxHp) * 100, 0, 100).toFixed(1)}%`;
    } else {
      bossBarWrap.classList.add('hidden');
    }
  }

  function syncLoadoutBar() {
    loadoutBar.innerHTML = '';
    for (const wid of Object.keys(weapons)) {
      const lv = weapons[wid];
      const def = WEAPON_DEFS[wid];
      const chip = document.createElement('div');
      chip.className = `slot-chip${lv >= 6 ? ' evo' : ''}`;
      chip.innerHTML = `${def.icon}<small>${lv >= 6 ? '★' : lv}</small>`;
      loadoutBar.appendChild(chip);
    }
    for (const pid of Object.keys(passives)) {
      const lv = passives[pid];
      const def = PASSIVE_DEFS[pid];
      const chip = document.createElement('div');
      chip.className = 'slot-chip';
      chip.innerHTML = `${def.icon}<small>${lv}</small>`;
      loadoutBar.appendChild(chip);
    }
  }

  // ---- Start Game ----
  function startNewRun() {
    if (window.SurvAudio) {
      window.SurvAudio.unlock();
      window.SurvAudio.setPlaying(true);
    }
    elapsed = 0;
    kills = 0;
    shakeTime = 0;
    toastTimer = 0;
    spawnAcc = 0;
    nextEliteTime = gameMode === 'rush' ? 35 : 48;
    nextBossTime = gameMode === 'rush' ? 110 : 150;
    nextMagnetTime = 45;
    queuedLevelUps = 0;

    player = {
      x: 0, y: 0,
      vx: 0, vy: 0,
      hp: 100, maxHp: 100,
      xp: 0, xpNext: 10,
      level: 1,
      hitCd: 0,
      facing: 0
    };

    weapons = { [startWeapon]: 1 };
    passives = {};
    wTimers = { prism: 0.2, aura: 0.2, lightning: 0.4, cannon: 0.2, turret: 0.4 };
    orbitAngle = 0;

    enemies = [];
    projectiles = [];
    turrets = [];
    gems = [];
    drops = [];
    bolts = [];
    rings = [];
    floats = [];
    particles = [];
    bossRef = null;

    state = 'play';
    menuOverlay.classList.add('hidden');
    levelOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    btnPause.textContent = '⏸️';
    syncLoadoutBar();
    syncHud();
    showToast(gameMode === 'rush' ? '⚡ 5 分鐘割草爽局開始！' : '♾️ 無盡割草開始！', 2.0, '#67e8f9');
  }

  function finishRun(victory) {
    state = 'over';
    if (window.SurvAudio) window.SurvAudio.setPlaying(false);
    if (kills > bestKills) {
      bestKills = kills;
      try { localStorage.setItem(KEY_BEST_KILLS, String(bestKills)); } catch (_) {}
    }
    endTag.textContent = victory ? 'DAWN VICTORY!' : 'SURVIVAL ENDED';
    endTitle.textContent = victory ? '🏆 黎明降臨・全滅魔王！' : '💀 被怪海淹沒！';
    endTime.textContent = formatTime(elapsed);
    endKills.textContent = kills.toLocaleString();
    endLevel.textContent = `LV ${player.level}`;
    endBest.textContent = bestKills.toLocaleString();
    endOverlay.classList.remove('hidden');
  }

  // ---- Level-Up & Upgrade Deck ----
  function buildUpgradeOptions() {
    const pool = [];
    for (const wid of WEAPON_KEYS) {
      const cur = weapons[wid] || 0;
      if (cur < 6) {
        const def = WEAPON_DEFS[wid];
        const nextLv = cur + 1;
        pool.push({
          type: 'weapon',
          id: wid,
          icon: def.icon,
          name: nextLv === 6 ? `★ ${def.evoName}` : def.name,
          lvLabel: cur === 0 ? 'NEW!' : nextLv === 6 ? '超進化!' : `LV ${cur} → ${nextLv}`,
          desc: def.lvDesc[nextLv - 1],
          isEvo: nextLv === 6,
          weight: cur > 0 ? (nextLv === 6 ? 2.8 : 1.7) : 1.1
        });
      }
    }
    for (const pid of PASSIVE_KEYS) {
      const cur = passives[pid] || 0;
      if (cur < 5) {
        const def = PASSIVE_DEFS[pid];
        pool.push({
          type: 'passive',
          id: pid,
          icon: def.icon,
          name: def.name,
          lvLabel: cur === 0 ? 'NEW!' : `LV ${cur} → ${cur + 1}`,
          desc: def.desc,
          isEvo: false,
          weight: 0.9
        });
      }
    }

    // Weighted sample 3 unique choices
    const picks = [];
    while (picks.length < 3 && pool.length > 0) {
      const totalW = pool.reduce((s, x) => s + x.weight, 0);
      let r = Math.random() * totalW;
      let idx = 0;
      for (let i = 0; i < pool.length; i++) {
        r -= pool[i].weight;
        if (r <= 0) { idx = i; break; }
      }
      picks.push(pool.splice(idx, 1)[0]);
    }

    // Fallback when everything is maxed!
    if (picks.length === 0) {
      picks.push({
        type: 'bonus', id: 'heal', icon: '🍗', name: '全滿回血＋狂暴',
        lvLabel: 'MAX', desc: '回復 100% 血量並額外獲得 500 擊殺獎勵', isEvo: true
      });
    }
    return picks;
  }

  function applyUpgrade(opt) {
    if (opt.type === 'weapon') {
      weapons[opt.id] = (weapons[opt.id] || 0) + 1;
      if (wTimers[opt.id] === undefined) wTimers[opt.id] = 0.1;
      if (opt.isEvo) {
        showToast(`🌟 超進化覺醒：${WEAPON_DEFS[opt.id].evoName}！`, 2.3, '#fde047');
        rings.push({ x: player.x, y: player.y, r: 16, maxR: 260, col: '#fde047', life: 0.55, maxLife: 0.55 });
      }
    } else if (opt.type === 'passive') {
      passives[opt.id] = (passives[opt.id] || 0) + 1;
      if (opt.id === 'boots') {
        player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.25);
      }
    } else if (opt.type === 'bonus') {
      player.hp = player.maxHp;
      kills += 50;
    }
    syncLoadoutBar();
  }

  function openLevelUpModal() {
    state = 'levelup';
    pendingChoices = buildUpgradeOptions();
    upgFocusIdx = 0;
    upgTag.textContent = `LEVEL ${player.level}!`;
    upgTitle.textContent = '選擇一項強化';
    upgChoicesEl.innerHTML = '';

    pendingChoices.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `upg-choice${opt.isEvo ? ' evo' : ''}${i === 0 ? ' focus' : ''}`;
      btn.innerHTML = `
        <div class="upg-ico">${opt.icon}</div>
        <div class="upg-body">
          <div class="upg-head">
            <span class="upg-name">${opt.name}</span>
            <span class="upg-lv">${opt.lvLabel}</span>
          </div>
          <div class="upg-desc">${opt.desc}</div>
        </div>
      `;
      btn.addEventListener('click', () => chooseUpgrade(i));
      upgChoicesEl.appendChild(btn);
    });

    levelOverlay.classList.remove('hidden');
    if (window.SurvAudio) window.SurvAudio.playLevelUp();
  }

  function chooseUpgrade(idx) {
    if (state !== 'levelup' || !pendingChoices[idx]) return;
    applyUpgrade(pendingChoices[idx]);
    levelOverlay.classList.add('hidden');

    if (queuedLevelUps > 0) {
      queuedLevelUps--;
      openLevelUpModal();
    } else {
      state = 'play';
      syncHud();
    }
  }

  function openChestJackpot() {
    if (window.SurvAudio) window.SurvAudio.playChest();
    rumblePad(240, 0.5, 0.8);
    player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.35);
    const grants = [];
    for (let k = 0; k < 2; k++) {
      const opts = buildUpgradeOptions();
      if (opts.length > 0) {
        applyUpgrade(opts[0]);
        grants.push(`${opts[0].icon}${opts[0].name}`);
      }
    }
    rings.push({ x: player.x, y: player.y, r: 16, maxR: 220, col: '#fde047', life: 0.5, maxLife: 0.5 });
    showToast(`📦 黃金寶箱！獲得 ${grants.join(' ＋ ')}`, 2.6, '#fde047');
    syncHud();
  }

  function gainXp(amt) {
    const rushBonus = gameMode === 'rush' ? 1.35 : 1.0;
    player.xp += amt * rushBonus;
    while (player.xp >= player.xpNext) {
      player.xp -= player.xpNext;
      player.level++;
      player.xpNext = Math.round(10 + player.level * 7 + Math.pow(player.level, 1.32) * 1.4);
      if (state === 'play') {
        openLevelUpModal();
      } else {
        queuedLevelUps++;
      }
    }
  }

  // ---- Damage, Drops & Particles ----
  function spawnParticles(x, y, col, count, spdMax = 150) {
    if (particles.length > 260) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 30 + Math.random() * spdMax;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        col,
        sz: 2.2 + Math.random() * 2.8,
        life: 0.22 + Math.random() * 0.25,
        maxLife: 0.48
      });
    }
  }

  function addDamageText(x, y, val, isCrit) {
    if (floats.length > 90) floats.shift();
    floats.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y - 10,
      txt: isCrit ? `${Math.round(val)}!` : String(Math.round(val)),
      col: isCrit ? '#fde047' : '#ffffff',
      big: isCrit,
      life: 0.55,
      maxLife: 0.55
    });
  }

  function hitEnemy(e, rawDmg, knockX = 0, knockY = 0) {
    if (!e.alive) return;
    const isCrit = Math.random() < critChance();
    const dmg = rawDmg * dmgMult() * (isCrit ? 1.85 : 1.0);
    e.hp -= dmg;
    e.flash = 0.1;
    if (!e.isBoss) {
      e.x += knockX;
      e.y += knockY;
    }
    addDamageText(e.x, e.y, dmg, isCrit);
    if (window.SurvAudio) window.SurvAudio.playHit();

    if (e.hp <= 0) {
      e.alive = false;
      kills++;
      spawnParticles(e.x, e.y, e.col, e.isBoss ? 36 : e.isElite ? 20 : 6, e.isBoss ? 240 : 140);

      if (e.isBoss) {
        shakeTime = 0.35;
        rings.push({ x: e.x, y: e.y, r: 20, maxR: 320, col: '#fde047', life: 0.6, maxLife: 0.6 });
        drops.push({ x: e.x, y: e.y, kind: 'chest' });
        bossRef = null;
        if (gameMode === 'rush' && elapsed >= 270) {
          finishRun(true);
          return;
        }
        showToast('👑 擊敗巨型魔王！掉落黃金寶箱！', 2.4, '#4ade80');
      } else if (e.isElite) {
        drops.push({ x: e.x, y: e.y, kind: 'chest' });
        showToast('📦 菁英怪擊破！撿取黃金寶箱', 1.8, '#fde047');
      } else {
        // Drop XP gem (merge into nearest gem if too many on ground to stay 60fps!)
        const xpVal = e.xp;
        if (gems.length >= 250) {
          gems[Math.floor(Math.random() * gems.length)].val += xpVal;
        } else {
          gems.push({ x: e.x, y: e.y, val: xpVal, vacuum: false });
        }
        // Rare heal crystal drop
        if (Math.random() < 0.009) {
          drops.push({ x: e.x, y: e.y, kind: 'heal' });
        }
      }
    }
  }

  // ---- Horde Spawner ----
  function spawnEnemy(kind) {
    if (enemies.length >= 210 && kind !== 'boss' && kind !== 'elite') return;
    const ang = Math.random() * Math.PI * 2;
    const dist = Math.hypot(VW * 0.5, VH * 0.5) + 55;
    const sx = player.x + Math.cos(ang) * dist;
    const sy = player.y + Math.sin(ang) * dist;
    const min = elapsed / 60;
    const hpScale = 1 + min * 0.95 + Math.pow(min, 1.55) * 0.45;

    if (kind === 'boss') {
      const hp = Math.round(1150 * hpScale);
      const b = {
        kind: 'boss',
        name: elapsed >= 260 ? '💀 DAWN TITAN (終極魔王)' : '👑 ABYSS OVERLORD',
        x: sx, y: sy, r: 38,
        hp, maxHp: hp,
        spd: 86 + min * 4,
        dmg: 24, xp: 80,
        col: '#f43f5e',
        alive: true, flash: 0,
        isBoss: true, isElite: false,
        smashCd: 4.5, smashCharge: 0, smashX: 0, smashY: 0
      };
      enemies.push(b);
      bossRef = b;
      showToast(`⚠️ ${b.name} 降臨！`, 2.4, '#fda4af');
      return;
    }

    if (kind === 'elite') {
      const hp = Math.round(240 * hpScale);
      enemies.push({
        kind: 'elite', x: sx, y: sy, r: 24,
        hp, maxHp: hp, spd: 96, dmg: 16, xp: 25,
        col: '#fde047', alive: true, flash: 0,
        isBoss: false, isElite: true
      });
      return;
    }

    if (kind === 'bat') {
      enemies.push({
        kind: 'bat', x: sx, y: sy, r: 11,
        hp: Math.round(14 * hpScale), maxHp: Math.round(14 * hpScale),
        spd: 126 + min * 4, dmg: 8, xp: 2,
        col: '#f472b6', alive: true, flash: 0, isBoss: false, isElite: false
      });
    } else if (kind === 'bloom') {
      enemies.push({
        kind: 'bloom', x: sx, y: sy, r: 16,
        hp: Math.round(42 * hpScale), maxHp: Math.round(42 * hpScale),
        spd: 76 + min * 3, dmg: 13, xp: 5,
        col: '#a855f7', alive: true, flash: 0, isBoss: false, isElite: false
      });
    } else {
      enemies.push({
        kind: 'slime', x: sx, y: sy, r: 13,
        hp: Math.round(22 * hpScale), maxHp: Math.round(22 * hpScale),
        spd: 88 + min * 3.5, dmg: 10, xp: 3,
        col: '#4ade80', alive: true, flash: 0, isBoss: false, isElite: false
      });
    }
  }

  function findNearestEnemy(ox, oy, maxRange = 900) {
    let best = null, bestD = maxRange;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      const d = Math.hypot(e.x - ox, e.y - oy);
      if (d < bestD) { bestD = d; best = e; }
    }
    return best;
  }

  // ---- Auto-Cast All Owned Weapons ----
  function updateWeapons(dt) {
    const cd = cdMult();

    // 1. 💎 Prism Runetracer (screen-edge bouncing rainbow laser diamonds!)
    if (weapons.prism) {
      const lv = weapons.prism;
      wTimers.prism -= dt;
      if (wTimers.prism <= 0) {
        wTimers.prism = (lv >= 6 ? 1.05 : Math.max(1.15, 2.1 - lv * 0.18)) * cd;
        const count = lv >= 6 ? 6 : Math.min(5, lv + 1);
        const dmg = lv >= 6 ? 42 : 16 + lv * 6;
        const spd = lv >= 6 ? 640 : 480 + lv * 26;
        const baseA = Math.random() * Math.PI * 2;
        for (let k = 0; k < count; k++) {
          const a = baseA + (k / count) * Math.PI * 2;
          const hue = (k * 62 + elapsed * 45) % 360;
          projectiles.push({
            kind: 'prism',
            x: player.x, y: player.y,
            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
            r: lv >= 6 ? 11 : 8,
            dmg,
            life: lv >= 6 ? 3.8 : 2.3 + lv * 0.25,
            col: `hsl(${hue.toFixed(0)}, 96%, 68%)`,
            trail: [{ x: player.x, y: player.y }],
            hitMap: new Map()
          });
        }
      }
    }

    // 2. 🔴 Orbital Orbs (continuous spinning ring around hero!)
    if (weapons.orbit) {
      const lv = weapons.orbit;
      const count = lv >= 6 ? 10 : lv + 1;
      const orbR = lv >= 6 ? 20 : 12 + lv * 1.4;
      const dist = lv >= 6 ? 115 : 74 + lv * 7;
      const rotSpd = lv >= 6 ? 4.4 : 2.4 + lv * 0.3;
      const dmg = lv >= 6 ? 36 : 12 + lv * 5;
      orbitAngle += rotSpd * dt;

      for (let k = 0; k < count; k++) {
        const a = orbitAngle + (k / count) * Math.PI * 2;
        const ox = player.x + Math.cos(a) * dist;
        const oy = player.y + Math.sin(a) * dist;
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e.alive || (e.orbHitCd && e.orbHitCd > 0)) continue;
          if (Math.hypot(e.x - ox, e.y - oy) < e.r + orbR) {
            const dx = e.x - player.x, dy = e.y - player.y;
            const d = Math.hypot(dx, dy) || 1;
            hitEnemy(e, dmg, (dx / d) * 14, (dy / d) * 14);
            e.orbHitCd = 0.24;
          }
        }
      }
    }

    // 3. 🟢 Pulse Aura (garlic shockwave ring!)
    if (weapons.aura) {
      const lv = weapons.aura;
      wTimers.aura -= dt;
      if (wTimers.aura <= 0) {
        wTimers.aura = (lv >= 6 ? 0.34 : Math.max(0.42, 0.78 - lv * 0.07)) * cd;
        const rad = lv >= 6 ? 168 : 78 + lv * 16;
        const dmg = lv >= 6 ? 26 : 8 + lv * 3.8;
        rings.push({ x: player.x, y: player.y, r: 24, maxR: rad, col: lv >= 6 ? '#38bdf8' : '#4ade80', life: 0.28, maxLife: 0.28 });
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e.alive) continue;
          const dx = e.x - player.x, dy = e.y - player.y;
          const d = Math.hypot(dx, dy);
          if (d < rad + e.r) {
            const push = lv >= 6 ? 20 : 12;
            hitEnemy(e, dmg, (dx / (d || 1)) * push, (dy / (d || 1)) * push);
            if (lv >= 6) e.slowTimer = 0.6;
          }
        }
      }
    }

    // 4. ⚡ Chain Lightning
    if (weapons.lightning) {
      const lv = weapons.lightning;
      wTimers.lightning -= dt;
      if (wTimers.lightning <= 0) {
        wTimers.lightning = (lv >= 6 ? 0.62 : Math.max(0.75, 1.55 - lv * 0.16)) * cd;
        const strikes = lv >= 6 ? 3 : lv >= 4 ? 2 : 1;
        const chains = lv >= 6 ? 8 : 2 + lv;
        const dmg = lv >= 6 ? 52 : 20 + lv * 8;

        for (let s = 0; s < strikes; s++) {
          // Pick random visible enemy
          const visible = enemies.filter((e) => e.alive && Math.abs(e.x - player.x) < VW * 0.55 && Math.abs(e.y - player.y) < VH * 0.55);
          if (visible.length === 0) break;
          let cur = visible[Math.floor(Math.random() * visible.length)];
          const hitSet = new Set([cur]);
          const pts = [{ x: cur.x, y: cur.y - 180 }, { x: cur.x, y: cur.y }];
          hitEnemy(cur, dmg);
          rings.push({ x: cur.x, y: cur.y, r: 6, maxR: 34, col: '#38bdf8', life: 0.22, maxLife: 0.22 });

          for (let c = 1; c < chains; c++) {
            let nxt = null, bestD = 185;
            for (const cand of enemies) {
              if (!cand.alive || hitSet.has(cand)) continue;
              const d = Math.hypot(cand.x - cur.x, cand.y - cur.y);
              if (d < bestD) { bestD = d; nxt = cand; }
            }
            if (!nxt) break;
            hitSet.add(nxt);
            pts.push({ x: nxt.x, y: nxt.y });
            hitEnemy(nxt, dmg * 0.85);
            cur = nxt;
          }
          bolts.push({ pts, life: 0.22, maxLife: 0.22, col: lv >= 6 ? '#fde047' : '#67e8f9' });
          if (window.SurvAudio) window.SurvAudio.playLightning();
        }
      }
    }

    // 5. 🔥 Blast Cannon
    if (weapons.cannon) {
      const lv = weapons.cannon;
      wTimers.cannon -= dt;
      if (wTimers.cannon <= 0) {
        const target = findNearestEnemy(player.x, player.y, 520);
        if (target) {
          wTimers.cannon = (lv >= 6 ? 0.52 : Math.max(0.68, 1.35 - lv * 0.13)) * cd;
          const shots = lv >= 6 ? 4 : lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
          const baseA = Math.atan2(target.y - player.y, target.x - player.x);
          const dmg = lv >= 6 ? 56 : 22 + lv * 9;
          const splash = lv >= 6 ? 95 : 52 + lv * 9;
          for (let s = 0; s < shots; s++) {
            const a = baseA + (s - (shots - 1) * 0.5) * 0.18;
            projectiles.push({
              kind: 'cannon',
              x: player.x, y: player.y,
              vx: Math.cos(a) * 520, vy: Math.sin(a) * 520,
              r: lv >= 6 ? 10 : 7.5,
              dmg, splash,
              pierce: lv >= 6 ? 3 : 1,
              life: 1.5,
              col: lv >= 6 ? '#fde047' : '#fb923c',
              hitSet: new Set()
            });
          }
        } else {
          wTimers.cannon = 0.2;
        }
      }
    }

    // 6. 🤖 Auto Sentry Turret
    if (weapons.turret) {
      const lv = weapons.turret;
      const maxTurrets = lv >= 6 ? 3 : lv >= 3 ? 2 : 1;
      wTimers.turret -= dt;
      if (wTimers.turret <= 0 && turrets.length < maxTurrets) {
        wTimers.turret = 4.5 * cd;
        turrets.push({
          x: player.x + (Math.random() - 0.5) * 44,
          y: player.y + (Math.random() - 0.5) * 44,
          life: lv >= 6 ? 24 : 14 + lv * 2,
          maxLife: lv >= 6 ? 24 : 14 + lv * 2,
          fireCd: 0.15,
          ang: 0,
          evo: lv >= 6,
          lv
        });
      }
    }

    // Update active turrets
    for (let i = turrets.length - 1; i >= 0; i--) {
      const tu = turrets[i];
      tu.life -= dt;
      if (tu.life <= 0) { turrets.splice(i, 1); continue; }
      tu.fireCd -= dt;
      const target = findNearestEnemy(tu.x, tu.y, 420);
      if (target) {
        tu.ang = Math.atan2(target.y - tu.y, target.x - tu.x);
        if (tu.fireCd <= 0) {
          tu.fireCd = (tu.evo ? 0.11 : Math.max(0.16, 0.34 - tu.lv * 0.035)) * cd;
          const offsets = tu.evo ? [-5, 5] : [0];
          for (const off of offsets) {
            const px = tu.x - Math.sin(tu.ang) * off;
            const py = tu.y + Math.cos(tu.ang) * off;
            projectiles.push({
              kind: 'bullet',
              x: px, y: py,
              vx: Math.cos(tu.ang) * 680, vy: Math.sin(tu.ang) * 680,
              r: 4.2,
              dmg: tu.evo ? 24 : 12 + tu.lv * 4,
              pierce: tu.evo ? 3 : (tu.lv >= 4 ? 2 : 1),
              life: 0.9,
              col: tu.evo ? '#38bdf8' : '#fde047',
              hitSet: new Set()
            });
          }
        }
      }
    }
  }

  // ---- Main Simulation Step ----
  function update(dt) {
    // Handle Gamepad navigation on Level-Up / Menu overlays
    const pad = getActiveGamepad();
    if (pad && state === 'levelup') {
      const nav = (pad.axes[1] > 0.5 || pad.buttons[13]?.pressed) ? 1 : (pad.axes[1] < -0.5 || pad.buttons[12]?.pressed) ? -1 : 0;
      if (nav !== 0 && prevPadNav === 0) {
        upgFocusIdx = (upgFocusIdx + nav + pendingChoices.length) % pendingChoices.length;
        upgChoicesEl.querySelectorAll('.upg-choice').forEach((el, i) => el.classList.toggle('focus', i === upgFocusIdx));
      }
      prevPadNav = nav;
      const confirm = Boolean(pad.buttons[0]?.pressed);
      if (confirm && !prevPadConfirm) chooseUpgrade(upgFocusIdx);
      prevPadConfirm = confirm;
      return;
    }
    prevPadNav = 0;
    prevPadConfirm = Boolean(pad?.buttons[0]?.pressed);

    if (state !== 'play' || !player) return;

    elapsed += dt;
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.add('hidden');
    }
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (player.hitCd > 0) player.hitCd = Math.max(0, player.hitCd - dt);

    // 1. Player Movement (WASD / Touch Joystick / Mouse Drag / Xbox Gamepad)
    let mx = 0, my = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
    if (touchStick.id !== null) { mx += touchStick.dx; my += touchStick.dy; }
    if (mouseSteer) {
      const dx = mouseX - VW * 0.5, dy = mouseY - VH * 0.5;
      const d = Math.hypot(dx, dy);
      if (d > 14) { mx += dx / d; my += dy / d; }
    }
    if (pad) {
      if (Math.abs(pad.axes[0]) > 0.16) mx += pad.axes[0];
      if (Math.abs(pad.axes[1]) > 0.16) my += pad.axes[1];
      if (pad.buttons[12]?.pressed) my -= 1;
      if (pad.buttons[13]?.pressed) my += 1;
      if (pad.buttons[14]?.pressed) mx -= 1;
      if (pad.buttons[15]?.pressed) mx += 1;
    }

    const len = Math.hypot(mx, my);
    if (len > 0.05) {
      const spd = moveSpeed() * Math.min(1, len);
      player.vx = (mx / len) * spd;
      player.vy = (my / len) * spd;
      player.facing = Math.atan2(player.vy, player.vx);
    } else {
      player.vx *= 0.72;
      player.vy *= 0.72;
    }
    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // 2. Horde Spawning Schedule
    const min = elapsed / 60;
    const rate = (gameMode === 'rush' ? 3.2 : 2.1) + min * 2.8;
    spawnAcc += rate * dt;
    while (spawnAcc >= 1) {
      spawnAcc -= 1;
      const roll = Math.random();
      if (min > 1.2 && roll < 0.25) spawnEnemy('bloom');
      else if (min > 0.4 && roll < 0.58) spawnEnemy('bat');
      else spawnEnemy('slime');
    }

    if (elapsed >= nextEliteTime) {
      nextEliteTime += gameMode === 'rush' ? 40 : 52;
      spawnEnemy('elite');
    }
    if (elapsed >= nextBossTime && !bossRef) {
      nextBossTime += gameMode === 'rush' ? 140 : 165;
      spawnEnemy('boss');
    }
    if (elapsed >= nextMagnetTime) {
      nextMagnetTime += 65;
      const a = Math.random() * Math.PI * 2;
      drops.push({ x: player.x + Math.cos(a) * 280, y: player.y + Math.sin(a) * 240, kind: 'magnet' });
    }
    // In 5-Min Rush mode, spawn the Final Titan Boss at 4:40 if not present!
    if (gameMode === 'rush' && elapsed >= 280 && !bossRef) {
      spawnEnemy('boss');
    }

    // 3. Weapons & Projectiles
    updateWeapons(dt);

    const minX = player.x - VW * 0.5 + 10;
    const maxX = player.x + VW * 0.5 - 10;
    const minY = player.y - VH * 0.5 + 18;
    const maxY = player.y + VH * 0.5 - 10;

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.life -= dt;
      if (p.life <= 0) { projectiles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.kind === 'prism') {
        // Bounce off current camera screen borders (classic Runetracer!)
        if (p.x < minX) { p.x = minX; p.vx = Math.abs(p.vx); }
        else if (p.x > maxX) { p.x = maxX; p.vx = -Math.abs(p.vx); }
        if (p.y < minY) { p.y = minY; p.vy = Math.abs(p.vy); }
        else if (p.y > maxY) { p.y = maxY; p.vy = -Math.abs(p.vy); }
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 20) p.trail.shift();

        for (let k = 0; k < enemies.length; k++) {
          const e = enemies[k];
          if (!e.alive) continue;
          const lastT = p.hitMap.get(e) || -1;
          if (elapsed - lastT < 0.22) continue;
          if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r) {
            p.hitMap.set(e, elapsed);
            hitEnemy(e, p.dmg, p.vx * 0.012, p.vy * 0.012);
          }
        }
      } else {
        let consumed = false;
        for (let k = 0; k < enemies.length; k++) {
          const e = enemies[k];
          if (!e.alive || p.hitSet.has(e)) continue;
          if (Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r) {
            p.hitSet.add(e);
            if (p.kind === 'cannon') {
              // Explosive splash!
              rings.push({ x: p.x, y: p.y, r: 8, maxR: p.splash, col: p.col, life: 0.26, maxLife: 0.26 });
              spawnParticles(p.x, p.y, p.col, 10, 170);
              if (window.SurvAudio) window.SurvAudio.playBoom();
              for (let m = 0; m < enemies.length; m++) {
                const em = enemies[m];
                if (!em.alive) continue;
                const d = Math.hypot(em.x - p.x, em.y - p.y);
                if (d < p.splash + em.r) {
                  hitEnemy(em, p.dmg, ((em.x - p.x) / (d || 1)) * 12, ((em.y - p.y) / (d || 1)) * 12);
                }
              }
            } else {
              hitEnemy(e, p.dmg, p.vx * 0.008, p.vy * 0.008);
            }
            p.pierce--;
            if (p.pierce <= 0) { consumed = true; break; }
          }
        }
        if (consumed) projectiles.splice(i, 1);
      }
    }

    // 4. Enemies Pursuit, Soft Separation & Boss Slam
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (!e.alive) { enemies.splice(i, 1); continue; }
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
      if (e.orbHitCd > 0) e.orbHitCd = Math.max(0, e.orbHitCd - dt);
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);

      const dx = player.x - e.x, dy = player.y - e.y;
      const d = Math.hypot(dx, dy) || 1;

      // Recycle far-away regular mobs ahead of player so swarms never thin out
      if (!e.isBoss && !e.isElite && d > Math.max(VW, VH) * 1.15) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.hypot(VW * 0.5, VH * 0.5) + 40;
        e.x = player.x + Math.cos(a) * r;
        e.y = player.y + Math.sin(a) * r;
        continue;
      }

      const spd = e.spd * (e.slowTimer > 0 ? 0.45 : 1.0);
      e.x += (dx / d) * spd * dt;
      e.y += (dy / d) * spd * dt;

      // Boss telegraphed shockwave smash!
      if (e.isBoss) {
        if (e.smashCharge > 0) {
          e.smashCharge -= dt;
          if (e.smashCharge <= 0) {
            rings.push({ x: e.smashX, y: e.smashY, r: 10, maxR: 120, col: '#f43f5e', life: 0.35, maxLife: 0.35 });
            shakeTime = 0.22;
            if (Math.hypot(player.x - e.smashX, player.y - e.smashY) < 115 && player.hitCd <= 0) {
              player.hp -= 26;
              player.hitCd = 0.6;
              if (window.SurvAudio) window.SurvAudio.playHurt();
            }
          }
        } else {
          e.smashCd -= dt;
          if (e.smashCd <= 0 && d < 260) {
            e.smashCd = 5.2;
            e.smashCharge = 1.05;
            e.smashX = player.x;
            e.smashY = player.y;
          }
        }
      }

      // Soft neighbor separation (fast sample check)
      for (let j = i - 1; j >= Math.max(0, i - 12); j--) {
        const o = enemies[j];
        if (!o.alive) continue;
        const sx = e.x - o.x, sy = e.y - o.y;
        const minD = e.r + o.r;
        const d2 = sx * sx + sy * sy;
        if (d2 > 0.01 && d2 < minD * minD) {
          const sd = Math.sqrt(d2);
          const push = (minD - sd) * 0.35;
          e.x += (sx / sd) * push; e.y += (sy / sd) * push;
          o.x -= (sx / sd) * push; o.y -= (sy / sd) * push;
        }
      }

      // Player contact damage
      if (d < e.r + 14 && player.hitCd <= 0) {
        player.hp -= e.dmg;
        player.hitCd = 0.38;
        shakeTime = 0.16;
        if (window.SurvAudio) window.SurvAudio.playHurt();
        rumblePad(90, 0.4, 0.5);
        if (player.hp <= 0) {
          player.hp = 0;
          finishRun(false);
          return;
        }
      }
    }

    // 5. XP Gems Vacuum & World Drops
    const pRad = pickupRadius();
    for (let i = gems.length - 1; i >= 0; i--) {
      const g = gems[i];
      const dx = player.x - g.x, dy = player.y - g.y;
      const d = Math.hypot(dx, dy);
      if (d < pRad) g.vacuum = true;
      if (g.vacuum) {
        const pull = 540 * dt;
        if (d <= pull + 14) {
          gems.splice(i, 1);
          if (window.SurvAudio) window.SurvAudio.playGem();
          gainXp(g.val);
          if (state !== 'play') break;
          continue;
        }
        g.x += (dx / d) * pull;
        g.y += (dy / d) * pull;
      }
    }

    for (let i = drops.length - 1; i >= 0; i--) {
      const dr = drops[i];
      const d = Math.hypot(player.x - dr.x, player.y - dr.y);
      if (d < 34) {
        drops.splice(i, 1);
        if (dr.kind === 'magnet') {
          for (const g of gems) g.vacuum = true;
          rings.push({ x: player.x, y: player.y, r: 14, maxR: 380, col: '#38bdf8', life: 0.55, maxLife: 0.55 });
          if (window.SurvAudio) window.SurvAudio.playMagnet();
          showToast('🧲 全圖超級磁鐵！經驗星河吸取！', 1.8, '#67e8f9');
        } else if (dr.kind === 'heal') {
          player.hp = Math.min(player.maxHp, player.hp + player.maxHp * 0.35);
          showToast('🍗 回復 35% 生命值！', 1.3, '#4ade80');
        } else if (dr.kind === 'chest') {
          openChestJackpot();
        }
      }
    }

    // 6. Visual FX updates
    for (let i = bolts.length - 1; i >= 0; i--) { bolts[i].life -= dt; if (bolts[i].life <= 0) bolts.splice(i, 1); }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]; r.life -= dt;
      if (r.life <= 0) { rings.splice(i, 1); continue; }
      r.r = 12 + (r.maxR - 12) * (1 - r.life / r.maxLife);
    }
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i]; f.life -= dt; f.y -= 36 * dt;
      if (f.life <= 0) floats.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i]; pt.life -= dt;
      if (pt.life <= 0) { particles.splice(i, 1); continue; }
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.92; pt.vy *= 0.92;
    }

    syncHud();
  }

  // ---- Crisp Horde & Neon Weapons Renderer ----
  function render() {
    ctx.save();
    if (shakeTime > 0) {
      const m = (shakeTime / 0.35) * 6;
      ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2);
    }

    // 1. Dark Emerald-Slate Infinite Tile Arena (clean contrast like Vampire Survivors!)
    ctx.fillStyle = '#0b141a';
    ctx.fillRect(0, 0, VW, VH);

    const camX = player ? player.x : 0;
    const camY = player ? player.y : 0;
    const ox = VW * 0.5 - camX;
    const oy = VH * 0.5 - camY;

    const tile = 64;
    const startX = Math.floor((camX - VW * 0.5) / tile) * tile;
    const startY = Math.floor((camY - VH * 0.5) / tile) * tile;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = startX; x < camX + VW * 0.5 + tile; x += tile) {
      ctx.moveTo(x + ox, 0); ctx.lineTo(x + ox, VH);
    }
    for (let y = startY; y < camY + VH * 0.5 + tile; y += tile) {
      ctx.moveTo(0, y + oy); ctx.lineTo(VW, y + oy);
    }
    ctx.stroke();

    ctx.save();
    ctx.translate(ox, oy);

    // 2. Permanent Aura Ring under player
    if (player && weapons.aura) {
      const lv = weapons.aura;
      const rad = lv >= 6 ? 168 : 78 + lv * 16;
      ctx.save();
      ctx.strokeStyle = lv >= 6 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(74, 222, 128, 0.28)';
      ctx.fillStyle = lv >= 6 ? 'rgba(56, 189, 248, 0.07)' : 'rgba(74, 222, 128, 0.06)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(player.x, player.y, rad, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // 3. Boss Telegraphed Smash Danger Zones
    if (bossRef && bossRef.alive && bossRef.smashCharge > 0) {
      const frac = 1 - bossRef.smashCharge / 1.05;
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
      ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bossRef.smashX, bossRef.smashY, 115, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.28)';
      ctx.beginPath();
      ctx.arc(bossRef.smashX, bossRef.smashY, 115 * frac, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. XP Gems
    for (let i = 0; i < gems.length; i++) {
      const g = gems[i];
      if (Math.abs(g.x - camX) > VW * 0.56 || Math.abs(g.y - camY) > VH * 0.56) continue;
      ctx.fillStyle = g.val >= 10 ? '#e879f9' : g.val >= 5 ? '#4ade80' : '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(g.x, g.y - 5.5);
      ctx.lineTo(g.x + 4.5, g.y);
      ctx.lineTo(g.x, g.y + 5.5);
      ctx.lineTo(g.x - 4.5, g.y);
      ctx.closePath();
      ctx.fill();
    }

    // 5. Special Drops (Chests, Magnets, Heal)
    const bob = Math.sin(performance.now() * 0.006) * 4;
    for (const dr of drops) {
      ctx.save();
      ctx.translate(dr.x, dr.y + bob);
      const glow = dr.kind === 'chest' ? '#fde047' : dr.kind === 'magnet' ? '#38bdf8' : '#4ade80';
      ctx.strokeStyle = glow;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dr.kind === 'chest' ? '📦' : dr.kind === 'magnet' ? '🧲' : '🍗', 0, 1);
      ctx.restore();
    }

    // 6. Auto Sentry Turrets
    for (const tu of turrets) {
      ctx.save();
      ctx.translate(tu.x, tu.y);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = tu.evo ? '#38bdf8' : '#fde047';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.rotate(tu.ang);
      ctx.fillStyle = tu.evo ? '#67e8f9' : '#fde047';
      if (tu.evo) {
        ctx.fillRect(4, -5.5, 16, 3.5);
        ctx.fillRect(4, 2, 16, 3.5);
      } else {
        ctx.fillRect(4, -2.5, 15, 5);
      }
      ctx.restore();
    }

    // 7. Enemies Swarm
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive || Math.abs(e.x - camX) > VW * 0.6 || Math.abs(e.y - camY) > VH * 0.6) continue;
      ctx.save();
      ctx.translate(e.x, e.y);
      const col = e.flash > 0 ? '#ffffff' : e.col;

      if (e.isBoss || e.isElite) {
        ctx.shadowColor = col;
        ctx.shadowBlur = 16;
      }
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = col;
      ctx.lineWidth = e.isBoss ? 4 : e.isElite ? 3 : 2.2;

      if (e.kind === 'bat') {
        ctx.beginPath();
        ctx.moveTo(0, -8); ctx.lineTo(13, 0); ctx.lineTo(4, 9); ctx.lineTo(0, 4); ctx.lineTo(-4, 9); ctx.lineTo(-13, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (e.kind === 'bloom' || e.isBoss) {
        const pts = e.isBoss ? 8 : 6;
        ctx.beginPath();
        for (let k = 0; k < pts * 2; k++) {
          const a = (k / (pts * 2)) * Math.PI * 2 + elapsed * (e.isBoss ? 0.8 : 1.4);
          const rr = k % 2 === 0 ? e.r : e.r * 0.62;
          if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, e.r, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }

      // Glowing eyes
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(-e.r * 0.28, -e.r * 0.15, Math.max(2, e.r * 0.15), 0, Math.PI * 2);
      ctx.arc(e.r * 0.28, -e.r * 0.15, Math.max(2, e.r * 0.15), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Player Hero + Inline HP Bar (classic Vampire Survivors bar right under feet!)
    if (player) {
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = player.hitCd > 0.2 ? '#fb7185' : '#38bdf8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Core hero diamond
      ctx.rotate(player.facing);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(11, 0); ctx.lineTo(-5, 7); ctx.lineTo(-2, 0); ctx.lineTo(-5, -7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Crisp HP bar right under hero
      const bw = 36, bh = 5;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(player.x - bw * 0.5, player.y + 21, bw, bh);
      const hpFrac = clamp(player.hp / player.maxHp, 0, 1);
      ctx.fillStyle = hpFrac > 0.4 ? '#ef4444' : '#fde047';
      ctx.fillRect(player.x - bw * 0.5, player.y + 21, bw * hpFrac, bh);
    }

    // 9. Orbital Orbs (20 Minutes Till Dawn giant vivid crimson spheres!)
    if (player && weapons.orbit) {
      const lv = weapons.orbit;
      const count = lv >= 6 ? 10 : lv + 1;
      const orbR = lv >= 6 ? 20 : 12 + lv * 1.4;
      const dist = lv >= 6 ? 115 : 74 + lv * 7;
      for (let k = 0; k < count; k++) {
        const a = orbitAngle + (k / count) * Math.PI * 2;
        const ox2 = player.x + Math.cos(a) * dist;
        const oy2 = player.y + Math.sin(a) * dist;
        ctx.save();
        ctx.shadowColor = lv >= 6 ? '#f43f5e' : '#fb7185';
        ctx.shadowBlur = 16;
        ctx.fillStyle = lv >= 6 ? '#f43f5e' : '#fb7185';
        ctx.beginPath();
        ctx.arc(ox2, oy2, orbR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe4e6';
        ctx.beginPath();
        ctx.arc(ox2 - orbR * 0.25, oy2 - orbR * 0.25, orbR * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 10. Projectiles (Prism Runetracer Beams, Fireballs, Turret Tracers)
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i];
      if (p.kind === 'prism') {
        if (p.trail.length >= 2) {
          ctx.save();
          ctx.strokeStyle = p.col;
          ctx.lineWidth = p.r * 0.65;
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) ctx.lineTo(p.trail[t].x, p.trail[t].y);
          ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.shadowColor = p.col;
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(p.r * 1.4, 0); ctx.lineTo(0, p.r * 0.85); ctx.lineTo(-p.r * 1.2, 0); ctx.lineTo(0, -p.r * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = p.col;
        ctx.shadowColor = p.col;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 11. Jagged Chain Lightning Bolts
    for (const bt of bolts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, bt.life / bt.maxLife);
      ctx.strokeStyle = bt.col;
      ctx.shadowColor = bt.col;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(bt.pts[0].x, bt.pts[0].y);
      for (let k = 1; k < bt.pts.length; k++) {
        const mx = (bt.pts[k - 1].x + bt.pts[k].x) * 0.5 + (Math.random() - 0.5) * 22;
        const my = (bt.pts[k - 1].y + bt.pts[k].y) * 0.5 + (Math.random() - 0.5) * 22;
        ctx.lineTo(mx, my);
        ctx.lineTo(bt.pts[k].x, bt.pts[k].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 12. Shockwave Rings & Particles
    for (const r of rings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, (r.life / r.maxLife) * 0.72);
      ctx.strokeStyle = r.col;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.col;
      ctx.fillRect(pt.x - pt.sz * 0.5, pt.y - pt.sz * 0.5, pt.sz, pt.sz);
      ctx.restore();
    }

    // 13. Floating Damage Numbers!
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of floats) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = f.big ? '900 17px -apple-system, sans-serif' : '800 13px -apple-system, sans-serif';
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillText(f.txt, f.x + 1, f.y + 1);
      ctx.fillStyle = f.col;
      ctx.fillText(f.txt, f.x, f.y);
      ctx.restore();
    }

    ctx.restore(); // End camera transform

    // 14. Off-Screen Indicators for Dropped Chests & Magnets!
    if (player && state === 'play') {
      for (const dr of drops) {
        if (dr.kind === 'heal') continue;
        const sx = dr.x + ox, sy = dr.y + oy;
        if (sx >= 20 && sx <= VW - 20 && sy >= 20 && sy <= VH - 20) continue;
        const a = Math.atan2(sy - VH * 0.5, sx - VW * 0.5);
        const ix = clamp(VW * 0.5 + Math.cos(a) * (VW * 0.44), 24, VW - 24);
        const iy = clamp(VH * 0.5 + Math.sin(a) * (VH * 0.42), 78, VH - 28);
        ctx.save();
        ctx.fillStyle = 'rgba(10, 16, 28, 0.85)';
        ctx.strokeStyle = dr.kind === 'chest' ? '#fde047' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ix, iy, 15, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(dr.kind === 'chest' ? '📦' : '🧲', ix, iy + 1);
        ctx.restore();
      }
    }

    // 15. Floating Single-Finger Virtual Joystick (Touch)
    if (state === 'play' && touchStick.id !== null) {
      ctx.save();
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.42)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(touchStick.ox, touchStick.oy, 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(103, 232, 249, 0.55)';
      ctx.beginPath();
      ctx.arc(touchStick.ox + touchStick.dx * 40, touchStick.oy + touchStick.dy * 40, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // ---- Input Listeners ----
  canvas.addEventListener('touchstart', (e) => {
    if (state !== 'play') return;
    e.preventDefault();
    if (window.SurvAudio) window.SurvAudio.unlock();
    if (touchStick.id === null && e.changedTouches.length > 0) {
      const t = e.changedTouches[0];
      touchStick.id = t.identifier;
      touchStick.ox = t.clientX;
      touchStick.oy = t.clientY;
      touchStick.dx = 0;
      touchStick.dy = 0;
    }
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    if (state !== 'play') return;
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === touchStick.id) {
        const dx = t.clientX - touchStick.ox;
        const dy = t.clientY - touchStick.oy;
        const d = Math.hypot(dx, dy) || 1;
        const cl = Math.min(d, 48) / 48;
        touchStick.dx = (dx / d) * cl;
        touchStick.dy = (dy / d) * cl;
      }
    }
  }, { passive: false });

  function endTouch(e) {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchStick.id) {
        touchStick.id = null; touchStick.dx = 0; touchStick.dy = 0;
      }
    }
  }
  canvas.addEventListener('touchend', endTouch);
  canvas.addEventListener('touchcancel', endTouch);

  canvas.addEventListener('mousedown', (e) => {
    if (state !== 'play' || e.button !== 0) return;
    if (window.SurvAudio) window.SurvAudio.unlock();
    mouseSteer = true;
    mouseX = e.clientX;
    mouseY = e.clientY;
  });
  window.addEventListener('mousemove', (e) => {
    if (!mouseSteer) return;
    mouseX = e.clientX;
    mouseY = e.clientY;
  });
  window.addEventListener('mouseup', () => { mouseSteer = false; });

  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (state === 'levelup') {
      if (e.code === 'Digit1') chooseUpgrade(0);
      else if (e.code === 'Digit2') chooseUpgrade(1);
      else if (e.code === 'Digit3') chooseUpgrade(2);
    } else if (e.code === 'Escape' || e.code === 'KeyP') {
      togglePause();
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  // ---- Menu & HUD Controls ----
  weaponPicker.querySelectorAll('.pick-btn').forEach((b) => {
    b.addEventListener('click', () => {
      startWeapon = b.dataset.weapon;
      weaponPicker.querySelectorAll('.pick-btn').forEach((x) => x.classList.toggle('active', x === b));
    });
  });

  modePicker.querySelectorAll('.pick-btn').forEach((b) => {
    b.addEventListener('click', () => {
      gameMode = b.dataset.mode;
      modePicker.querySelectorAll('.pick-btn').forEach((x) => x.classList.toggle('active', x === b));
    });
  });

  btnStart.addEventListener('click', startNewRun);
  btnAgain.addEventListener('click', startNewRun);
  btnHome.addEventListener('click', () => {
    endOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
    state = 'menu';
  });

  function togglePause() {
    if (state === 'play') {
      state = 'pause';
      btnPause.textContent = '▶️';
      showToast('⏸️ 已暫停', 999, '#94a3b8');
    } else if (state === 'pause') {
      state = 'play';
      btnPause.textContent = '⏸️';
      toastEl.classList.add('hidden');
      toastTimer = 0;
    }
  }
  btnPause.addEventListener('click', togglePause);

  function syncAudioUi() {
    if (!window.SurvAudio) return;
    btnMusic.classList.toggle('muted', !window.SurvAudio.isMusicOn());
    btnSfx.classList.toggle('muted', !window.SurvAudio.isSfxOn());
  }
  btnMusic.addEventListener('click', () => {
    if (!window.SurvAudio) return;
    window.SurvAudio.toggleMusic();
    syncAudioUi();
  });
  btnSfx.addEventListener('click', () => {
    if (!window.SurvAudio) return;
    window.SurvAudio.toggleSfx();
    syncAudioUi();
  });

  // Responsive HiDPI viewport
  function resize() {
    VW = window.innerWidth;
    VH = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(VW * dpr);
    canvas.height = Math.round(VH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  // Main loop (safe frame-1 dt init)
  let lastTime = null;
  function loop(now) {
    requestAnimationFrame(loop);
    if (lastTime === null) { lastTime = now; return; }
    const dt = Math.max(0, Math.min(0.033, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    render();
  }

  bestKillVal.textContent = bestKills.toLocaleString();
  syncAudioUi();
  requestAnimationFrame(loop);
})();
