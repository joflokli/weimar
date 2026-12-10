/* ============================================================================
 * Weimar 3D — Player-Only Figurenkammer Menu (weimar_player_figurenkammer.js)
 * Opens inside #charModal right after Overpass JSON has been loaded.
 * Strictly customizes ONLY the player character (body type, mobility rig,
 * outfits, mix-and-match garments, hair & colors) with a live 3D turntable.
 * ============================================================================ */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'weimar3d_player_figure_v1';

  const MOBILITY_META = {
    standing: {
      label: 'Aufrechtstehender',
      short: 'Aufrecht',
      desc: 'Volle Sicht · 4.2 m/s · Sprung & Treppen'
    },
    wheelchair: {
      label: 'Rollstuhlfahrer',
      short: 'Rollstuhl',
      desc: 'Sitzend · 1.25 m · Keine Treppen / Rampen & Aufzug'
    },
    cane: {
      label: 'Blinder (Stock)',
      short: 'Blindenstock',
      desc: '20 % Sicht-Vignette · 3.0 m/s · Blindenstock'
    }
  };

  function injectStyles() {
    if (document.getElementById('fkPlayerModalStyles')) return;
    const style = document.createElement('style');
    style.id = 'fkPlayerModalStyles';
    style.textContent = `
      #charModal.fk-player-modal {
        width: min(1040px, 95vw) !important;
        height: min(740px, 90vh);
        max-height: 92vh !important;
        padding: 0 !important;
        overflow: hidden !important;
        display: none;
        flex-direction: column;
        background: #131820f7 !important;
        border: 1px solid rgba(229, 186, 79, 0.38) !important;
        border-radius: 14px !important;
        box-shadow: 0 28px 80px rgba(0, 0, 0, 0.72) !important;
        color: #f4f1ea;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      #charModal.fk-player-modal.fk-open {
        display: flex !important;
      }
      .fkp-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 13px 18px;
        background: #0e131a;
        border-bottom: 1px solid rgba(255, 255, 255, 0.11);
        flex-shrink: 0;
      }
      .fkp-title-wrap {
        display: flex;
        align-items: baseline;
        gap: 10px;
        min-width: 0;
      }
      .fkp-title {
        font-family: Georgia, 'Times New Roman', serif;
        font-size: 19px;
        font-weight: 700;
        letter-spacing: 0.03em;
        color: #faf7f0;
      }
      .fkp-eyebrow {
        font-size: 11px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #e5ba4f;
        font-weight: 600;
      }
      .fkp-sub {
        font-size: 12px;
        color: rgba(244, 241, 234, 0.72);
        white-space: nowrap;
      }
      .fkp-body {
        display: grid;
        grid-template-columns: minmax(290px, 1fr) minmax(360px, 430px);
        flex: 1;
        min-height: 0;
        overflow: hidden;
      }
      @media (max-width: 820px) {
        .fkp-body {
          grid-template-columns: 1fr;
          grid-template-rows: 270px 1fr;
        }
      }
      .fkp-stage-col {
        position: relative;
        display: flex;
        flex-direction: column;
        background: radial-gradient(circle at 50% 42%, #f4ede1 0%, #ded5c4 100%);
        border-right: 1px solid rgba(255, 255, 255, 0.10);
        min-height: 0;
        overflow: hidden;
      }
      .fkp-stage-top {
        position: absolute;
        top: 10px;
        left: 12px;
        right: 12px;
        z-index: 2;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        pointer-events: none;
      }
      .fkp-stats {
        background: rgba(18, 22, 29, 0.80);
        color: #f4f1ea;
        border: 1px solid rgba(229, 186, 79, 0.35);
        border-radius: 8px;
        padding: 6px 10px;
        font-size: 11.5px;
        line-height: 1.4;
      }
      .fkp-stats b {
        color: #e5ba4f;
      }
      .fkp-canvas-wrap {
        flex: 1;
        min-height: 0;
        position: relative;
        cursor: grab;
      }
      .fkp-canvas-wrap:active {
        cursor: grabbing;
      }
      .fkp-canvas-wrap canvas {
        width: 100% !important;
        height: 100% !important;
        display: block;
      }
      .fkp-stage-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        background: rgba(18, 22, 29, 0.90);
        border-top: 1px solid rgba(255, 255, 255, 0.10);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .fkp-cam-btns {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .fkp-btn-sm {
        background: rgba(255, 255, 255, 0.08);
        color: #f4f1ea;
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 6px;
        padding: 4px 9px;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s, border-color 0.15s;
      }
      .fkp-btn-sm:hover {
        background: rgba(229, 186, 79, 0.18);
        border-color: #e5ba4f;
      }
      .fkp-btn-sm.active {
        background: #e5ba4f;
        color: #11161d;
        border-color: #e5ba4f;
      }
      .fkp-hint {
        font-size: 11px;
        color: rgba(244, 241, 234, 0.62);
      }
      .fkp-insp {
        display: flex;
        flex-direction: column;
        min-height: 0;
        background: #151b24;
      }
      .fkp-tabs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        border-bottom: 1px solid rgba(255, 255, 255, 0.11);
        background: #10151d;
        flex-shrink: 0;
      }
      .fkp-tab {
        border: none;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: rgba(244, 241, 234, 0.68);
        padding: 11px 8px;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: color 0.15s, border-color 0.15s, background 0.15s;
      }
      .fkp-tab:hover {
        color: #fff;
        background: rgba(255, 255, 255, 0.04);
      }
      .fkp-tab.active {
        color: #e5ba4f;
        border-bottom-color: #e5ba4f;
        background: rgba(229, 186, 79, 0.07);
      }
      .fkp-scroll {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .fkp-sec-title {
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #e5ba4f;
        margin: 0 0 7px;
      }
      .fkp-mob-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 7px;
      }
      .fkp-mob-card {
        background: rgba(255, 255, 255, 0.05);
        border: 1.5px solid rgba(255, 255, 255, 0.14);
        border-radius: 8px;
        padding: 8px 7px;
        text-align: left;
        cursor: pointer;
        color: #f4f1ea;
        transition: border-color 0.15s, background 0.15s;
      }
      .fkp-mob-card:hover {
        border-color: rgba(229, 186, 79, 0.65);
        background: rgba(255, 255, 255, 0.09);
      }
      .fkp-mob-card.active {
        border-color: #e5ba4f;
        background: rgba(229, 186, 79, 0.15);
      }
      .fkp-mob-card .m-name {
        font-size: 12.5px;
        font-weight: 700;
        color: #fff;
        margin-bottom: 3px;
      }
      .fkp-mob-card .m-desc {
        font-size: 10.5px;
        line-height: 1.3;
        color: rgba(244, 241, 234, 0.72);
      }
      .fkp-seg {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 7px;
      }
      .fkp-seg-btn {
        background: rgba(255, 255, 255, 0.05);
        border: 1.5px solid rgba(255, 255, 255, 0.15);
        border-radius: 8px;
        padding: 8px 10px;
        color: #f4f1ea;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .fkp-seg-btn.active {
        border-color: #e5ba4f;
        background: rgba(229, 186, 79, 0.17);
        color: #ffe394;
      }
      .fkp-racks {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 5px;
        margin-bottom: 10px;
      }
      .fkp-rack-btn {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 7px;
        padding: 6px 6px;
        color: rgba(244, 241, 234, 0.85);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .fkp-rack-btn.active {
        background: #e5ba4f;
        color: #11161d;
        border-color: #e5ba4f;
      }
      .fkp-stamps {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 7px;
      }
      .fkp-stamp {
        min-width: 0;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 8px;
        padding: 8px 9px;
        text-align: left;
        cursor: pointer;
        color: #f4f1ea;
        transition: border-color 0.15s, background 0.15s;
      }
      .fkp-stamp:hover {
        border-color: #e5ba4f;
        background: rgba(229, 186, 79, 0.12);
      }
      .fkp-stamp-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 3px;
      }
      .fkp-stamp-name {
        font-size: 12px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .fkp-dots {
        display: flex;
        gap: 3px;
        flex-shrink: 0;
      }
      .fkp-dot {
        width: 8px;
        height: 8px;
        border-radius: 2px;
        border: 1px solid rgba(255, 255, 255, 0.35);
      }
      .fkp-stamp-sub {
        font-size: 10.5px;
        line-height: 1.3;
        color: rgba(244, 241, 234, 0.66);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .fkp-slot-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
      }
      .fkp-field {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .fkp-field label {
        font-size: 11px;
        color: rgba(244, 241, 234, 0.72);
        font-weight: 600;
      }
      .fkp-field select {
        width: 100%;
        background: #0e131b;
        color: #f4f1ea;
        border: 1px solid rgba(255, 255, 255, 0.20);
        border-radius: 6px;
        padding: 6px 8px;
        font-size: 12px;
      }
      .fkp-swatches {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .fkp-sw {
        width: 22px;
        height: 22px;
        border-radius: 5px;
        border: 2px solid rgba(255, 255, 255, 0.18);
        cursor: pointer;
        padding: 0;
        transition: transform 0.12s, border-color 0.12s;
      }
      .fkp-sw:hover {
        transform: scale(1.1);
      }
      .fkp-sw.active {
        border-color: #ffd54a;
        box-shadow: 0 0 0 1px #11161d inset;
      }
      .fkp-check {
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 12px;
        color: rgba(244, 241, 234, 0.82);
        cursor: pointer;
      }
      .fkp-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 18px;
        background: #0e131a;
        border-top: 1px solid rgba(255, 255, 255, 0.11);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .fkp-foot-left {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .fkp-cta {
        background: #e5ba4f;
        color: #11161d;
        border: none;
        border-radius: 8px;
        padding: 10px 22px;
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 0.02em;
        cursor: pointer;
        transition: background 0.15s, transform 0.12s;
      }
      .fkp-cta:hover {
        background: #f3cb67;
        transform: translateY(-1px);
      }
    `;
    document.head.appendChild(style);
  }

  function createDefaultPlayer(ENG) {
    return ENG.createNpc({
      id: 'player_weimar',
      name: 'Spieler',
      epithet: 'Weimar-Besucher',
      body: 'standing',
      frame: 'masculine',
      ghost: false,
      era: 'casual',
      skin: '#e8c4a2',
      hair: '#3b2a1a',
      hairStyle: 'side',
      coat: '#3c4957',
      shirtColor: '#f3eee4',
      trousers: '#232b36',
      hatColor: '#28221e',
      headwear: 'none',
      neckwear: 'scarf',
      coatKind: 'overcoat',
      under: 'shirt',
      legs: 'trousers',
      shoes: 'boots',
      wrap: 'none',
      face: 'none',
      prop: 'none',
      role: 'pedestrian',
      behavior: 'idle'
    });
  }

  function loadSavedPlayer(ENG) {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return ENG.createNpc(Object.assign({}, createDefaultPlayer(ENG), parsed, { id: 'player_weimar' }));
        }
      }
    } catch (_) {}
    return createDefaultPlayer(ENG);
  }

  function savePlayer(npc) {
    try {
      if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, JSON.stringify(npc));
    } catch (_) {}
  }

  function toPlayerCharDef(ENG, npc) {
    const body = npc.body || 'standing';
    const bDef = ENG.BODY_DEFAULTS[body] || ENG.BODY_DEFAULTS.standing;
    const mob = MOBILITY_META[body] || MOBILITY_META.standing;
    const gameNpc = ENG.toGameNpc(Object.assign({}, npc, {
      eye: bDef.eye,
      speed: bDef.speed,
      vision: bDef.vision,
      canJump: bDef.canJump
    }));
    return {
      id: body === 'cane' ? 'blind' : body,
      title: `${mob.label} (${npc.frame === 'feminine' ? 'Feminin' : 'Maskulin'})`,
      desc: mob.desc,
      vision: bDef.vision,
      eye: bDef.eye,
      speed: bDef.speed,
      canJump: bDef.canJump,
      wheelchair: body === 'wheelchair',
      cane: body === 'cane',
      ghost: !!npc.ghost,
      gameNpc,
      rawNpc: Object.assign({}, npc)
    };
  }

  function mountPlayerFigurenkammer(opts) {
    const THREE = opts.THREE;
    const modalEl = opts.modalEl;
    const onConfirm = opts.onConfirm;
    const ENG = global.WeimarFigurenkammerEngine;
    if (!ENG || !THREE || !modalEl) return null;

    injectStyles();
    modalEl.classList.add('fk-player-modal');

    let npc = loadSavedPlayer(ENG);
    let activeTab = 'body';
    let activeRack = 'casual';
    let applyHairWithStamp = true;
    let walkingPreview = false;
    let isOpen = false;
    let rafId = 0;

    modalEl.innerHTML = `
      <div class="fkp-head">
        <div class="fkp-title-wrap">
          <span class="fkp-title">Figurenkammer</span>
          <span class="fkp-eyebrow">Spieler-Charakter</span>
        </div>
        <span class="fkp-sub" id="charModalSub">Zeit pausiert bis zur Auswahl</span>
      </div>
      <div class="fkp-body">
        <div class="fkp-stage-col">
          <div class="fkp-stage-top">
            <div class="fkp-stats" id="fkpStats"></div>
          </div>
          <div class="fkp-canvas-wrap" id="fkpCanvasWrap"></div>
          <div class="fkp-stage-bar">
            <div class="fkp-cam-btns">
              <button type="button" class="fkp-btn-sm" id="fkpWalkBtn">Gehen</button>
              <button type="button" class="fkp-btn-sm" data-cam="front">Vorne</button>
              <button type="button" class="fkp-btn-sm" data-cam="back">Hinten</button>
              <button type="button" class="fkp-btn-sm" data-cam="detail">Detail</button>
            </div>
            <span class="fkp-hint">Ziehen zum Drehen · Scrollen zum Zoomen</span>
          </div>
        </div>
        <div class="fkp-insp">
          <div class="fkp-tabs">
            <button type="button" class="fkp-tab active" data-tab="body">Körper &amp; Mobilität</button>
            <button type="button" class="fkp-tab" data-tab="outfits">Outfits (47)</button>
            <button type="button" class="fkp-tab" data-tab="slots">Mix &amp; Match</button>
          </div>
          <div class="fkp-scroll" id="fkpScroll"></div>
        </div>
      </div>
      <div class="fkp-foot">
        <div class="fkp-foot-left">
          <button type="button" class="fkp-btn-sm" id="fkpRandBtn">Zufälliges Outfit</button>
          <button type="button" class="fkp-btn-sm" id="fkpResetBtn">Standard</button>
        </div>
        <button type="button" class="fkp-cta" id="fkpConfirmBtn">Weimar betreten (Spiel starten)</button>
      </div>
    `;

    const canvasWrap = modalEl.querySelector('#fkpCanvasWrap');
    const statsEl = modalEl.querySelector('#fkpStats');
    const scrollEl = modalEl.querySelector('#fkpScroll');
    const walkBtn = modalEl.querySelector('#fkpWalkBtn');
    const confirmBtn = modalEl.querySelector('#fkpConfirmBtn');

    // Dedicated lightweight Three.js preview renderer (only ticks while modal is open!)
    const pScene = new THREE.Scene();
    const pCam = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    const pRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    pRenderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    pRenderer.outputColorSpace = THREE.SRGBColorSpace;
    canvasWrap.appendChild(pRenderer.domElement);

    const hemi = new THREE.HemisphereLight(0xfff7e6, 0x5c5347, 1.05);
    pScene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff2dc, 1.35);
    key.position.set(2.4, 4.2, 3.2);
    pScene.add(key);
    const rim = new THREE.DirectionalLight(0xcfdff5, 0.55);
    rim.position.set(-2.5, 2.2, -2.8);
    pScene.add(rim);

    // Subtle brass-rimmed atelier plinth
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.72, 0.05, 36),
      new THREE.MeshStandardMaterial({ color: 0xe6decb, roughness: 0.85, metalness: 0.05 })
    );
    plinth.position.y = -0.025;
    pScene.add(plinth);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.70, 0.012, 8, 48),
      new THREE.MeshStandardMaterial({ color: 0xb08b43, roughness: 0.35, metalness: 0.72 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.002;
    pScene.add(ring);

    let previewFig = null;
    let orbitYaw = 0.28;
    let orbitPitch = 0.14;
    let orbitDist = 2.65;
    let orbitTargetY = 0.96;
    let dragging = false;
    let lastX = 0, lastY = 0;
    let animPhase = 0;
    let prevT = 0;

    function updateCamera() {
      const cp = Math.cos(orbitPitch);
      pCam.position.set(
        Math.sin(orbitYaw) * cp * orbitDist,
        orbitTargetY + Math.sin(orbitPitch) * orbitDist,
        Math.cos(orbitYaw) * cp * orbitDist
      );
      pCam.lookAt(0, orbitTargetY, 0);
    }

    function resizePreview() {
      const w = Math.max(160, canvasWrap.clientWidth || 400);
      const h = Math.max(160, canvasWrap.clientHeight || 420);
      pCam.aspect = w / h;
      pCam.updateProjectionMatrix();
      pRenderer.setSize(w, h, false);
    }

    function rebuildPreview() {
      if (previewFig) {
        pScene.remove(previewFig);
        if (previewFig.userData && previewFig.userData.rig && previewFig.userData.rig.dispose) {
          previewFig.userData.rig.dispose();
        }
        previewFig = null;
      }
      const def = toPlayerCharDef(ENG, npc);
      previewFig = ENG.buildFigurenkammerFigure(THREE, def.gameNpc);
      pScene.add(previewFig);
      statsEl.innerHTML =
        `<b>${MOBILITY_META[npc.body || 'standing'].short}</b> · ${npc.frame === 'feminine' ? 'Feminine (Hourglass)' : 'Masculine (Blocky)'}<br>` +
        `Augenhöhe ${def.eye.toFixed(2)} m · Tempo ${def.speed.toFixed(1)} m/s · Sicht ${Math.round(def.vision * 100)} %` +
        (def.wheelchair ? ' · <b>Treppen gesperrt</b>' : '');
      savePlayer(npc);
    }

    function renderLoop(now) {
      if (!isOpen) return;
      rafId = global.requestAnimationFrame(renderLoop);
      const dt = prevT ? Math.min(0.05, (now - prevT) * 0.001) : 0.016;
      prevT = now;
      if (walkingPreview) animPhase += dt * 5.8;
      if (previewFig) ENG.animateFigure(previewFig, animPhase, walkingPreview, now * 0.001);
      updateCamera();
      pRenderer.render(pScene, pCam);
    }

    canvasWrap.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvasWrap.setPointerCapture(e.pointerId);
    });
    canvasWrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      orbitYaw -= (e.clientX - lastX) * 0.011;
      orbitPitch = Math.max(-0.25, Math.min(0.75, orbitPitch + (e.clientY - lastY) * 0.008));
      lastX = e.clientX;
      lastY = e.clientY;
    });
    canvasWrap.addEventListener('pointerup', () => { dragging = false; });
    canvasWrap.addEventListener('wheel', (e) => {
      e.preventDefault();
      orbitDist = Math.max(1.15, Math.min(3.8, orbitDist + e.deltaY * 0.0022));
    }, { passive: false });

    walkBtn.addEventListener('click', () => {
      walkingPreview = !walkingPreview;
      walkBtn.classList.toggle('active', walkingPreview);
    });
    modalEl.querySelectorAll('[data-cam]').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.cam;
        if (c === 'front') { orbitYaw = 0.18; orbitPitch = 0.12; orbitDist = 2.65; orbitTargetY = 0.96; }
        else if (c === 'back') { orbitYaw = Math.PI - 0.18; orbitPitch = 0.14; orbitDist = 2.65; orbitTargetY = 0.96; }
        else if (c === 'detail') { orbitYaw = 0.22; orbitPitch = 0.08; orbitDist = 1.45; orbitTargetY = npc.body === 'wheelchair' ? 0.95 : 1.38; }
      });
    });

    modalEl.querySelectorAll('.fkp-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        activeTab = tab.dataset.tab;
        modalEl.querySelectorAll('.fkp-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === activeTab));
        renderInspector();
      });
    });

    function patchNpc(patch) {
      npc = Object.assign({}, npc, patch);
      if (patch.body && ENG.BODY_DEFAULTS[patch.body]) {
        const bd = ENG.BODY_DEFAULTS[patch.body];
        npc.eye = bd.eye;
        npc.speed = bd.speed;
        npc.vision = bd.vision;
        npc.canJump = bd.canJump;
      }
      rebuildPreview();
      renderInspector();
    }

    function swatchRow(list, current, onPick) {
      const wrap = document.createElement('div');
      wrap.className = 'fkp-swatches';
      list.forEach(hex => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'fkp-sw' + (String(current).toLowerCase() === String(hex).toLowerCase() ? ' active' : '');
        b.style.background = hex;
        b.title = hex;
        b.onclick = () => onPick(hex);
        wrap.appendChild(b);
      });
      return wrap;
    }

    function selectField(label, options, value, onChange) {
      const f = document.createElement('div');
      f.className = 'fkp-field';
      const l = document.createElement('label');
      l.textContent = label;
      const s = document.createElement('select');
      options.forEach(opt => {
        const o = document.createElement('option');
        o.value = opt.id;
        o.textContent = opt.label;
        if (opt.id === value) o.selected = true;
        s.appendChild(o);
      });
      s.onchange = () => onChange(s.value);
      f.append(l, s);
      return f;
    }

    function renderInspector() {
      scrollEl.innerHTML = '';
      const cat = ENG.OPTION_CATALOG;

      if (activeTab === 'body') {
        // Mobility Rig
        const s1 = document.createElement('div');
        s1.innerHTML = '<div class="fkp-sec-title">Mobilität &amp; Spielweise</div>';
        const mg = document.createElement('div');
        mg.className = 'fkp-mob-grid';
        ['standing', 'wheelchair', 'cane'].forEach(bk => {
          const info = MOBILITY_META[bk];
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'fkp-mob-card' + (npc.body === bk ? ' active' : '');
          card.innerHTML = `<div class="m-name">${info.short}</div><div class="m-desc">${info.desc}</div>`;
          card.onclick = () => patchNpc({ body: bk });
          mg.appendChild(card);
        });
        s1.appendChild(mg);
        scrollEl.appendChild(s1);

        // Body Type (Masculine vs Feminine)
        const s2 = document.createElement('div');
        s2.innerHTML = '<div class="fkp-sec-title">Körpertyp (Body Type)</div>';
        const seg = document.createElement('div');
        seg.className = 'fkp-seg';
        cat.frame.forEach(fr => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'fkp-seg-btn' + ((npc.frame || 'masculine') === fr.id ? ' active' : '');
          b.textContent = fr.label;
          b.onclick = () => patchNpc({ frame: fr.id });
          seg.appendChild(b);
        });
        s2.appendChild(seg);
        scrollEl.appendChild(s2);

        // Skin tone
        const s3 = document.createElement('div');
        s3.innerHTML = '<div class="fkp-sec-title">Hautton</div>';
        s3.appendChild(swatchRow(ENG.SKIN_SWATCHES, npc.skin, hex => patchNpc({ skin: hex })));
        scrollEl.appendChild(s3);

        // Hair style & face mark
        const s4 = document.createElement('div');
        s4.innerHTML = '<div class="fkp-sec-title">Frisur &amp; Gesicht</div>';
        const row = document.createElement('div');
        row.className = 'fkp-slot-grid';
        row.appendChild(selectField('Frisur', cat.hairStyle, npc.hairStyle, v => patchNpc({ hairStyle: v })));
        row.appendChild(selectField('Gesichtsmerkmal', cat.face, npc.face, v => patchNpc({ face: v })));
        s4.appendChild(row);
        scrollEl.appendChild(s4);

        // Hair color
        const s5 = document.createElement('div');
        s5.innerHTML = '<div class="fkp-sec-title">Haarfarbe</div>';
        s5.appendChild(swatchRow(ENG.HAIR_SWATCHES, npc.hair, hex => patchNpc({ hair: hex })));
        scrollEl.appendChild(s5);

        // Ghost option
        const s6 = document.createElement('label');
        s6.className = 'fkp-check';
        s6.innerHTML = `<input type="checkbox" ${npc.ghost ? 'checked' : ''}> Geist-Erscheinung (schwebend &amp; durchscheinend)`;
        s6.querySelector('input').onchange = (e) => patchNpc({ ghost: e.target.checked });
        scrollEl.appendChild(s6);
      } else if (activeTab === 'outfits') {
        const s1 = document.createElement('div');
        s1.innerHTML = '<div class="fkp-sec-title">Garderoben-Kategorien</div>';
        const racks = document.createElement('div');
        racks.className = 'fkp-racks';
        const rackDefs = [
          { id: 'casual', label: 'Casual' },
          { id: 'work', label: 'Work' },
          { id: 'summer', label: 'Summer' },
          { id: 'baroque', label: 'Baroque' },
          { id: 'punk', label: 'Punk' },
          { id: 'bum', label: 'Bum' }
        ];
        rackDefs.forEach(rk => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'fkp-rack-btn' + (activeRack === rk.id ? ' active' : '');
          b.textContent = rk.label;
          b.onclick = () => { activeRack = rk.id; renderInspector(); };
          racks.appendChild(b);
        });
        s1.appendChild(racks);

        const grid = document.createElement('div');
        grid.className = 'fkp-stamps';
        ENG.OUTFIT_STAMPS.filter(st => st.era === activeRack).forEach(st => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'fkp-stamp';
          const p = st.patch || {};
          const dots = [p.coat, p.shirtColor, p.trousers].filter(Boolean).map(c => `<span class="fkp-dot" style="background:${c}"></span>`).join('');
          btn.innerHTML = `<div class="fkp-stamp-top"><span class="fkp-stamp-name">${st.name}</span><span class="fkp-dots">${dots}</span></div><div class="fkp-stamp-sub">${st.summary || ''}</div>`;
          btn.onclick = () => {
            const copy = Object.assign({}, p);
            if (!applyHairWithStamp) {
              delete copy.hairStyle;
              delete copy.hair;
              delete copy.face;
            }
            patchNpc(copy);
          };
          grid.appendChild(btn);
        });
        s1.appendChild(grid);
        scrollEl.appendChild(s1);

        const chk = document.createElement('label');
        chk.className = 'fkp-check';
        chk.innerHTML = `<input type="checkbox" ${applyHairWithStamp ? 'checked' : ''}> Vorgeschlagene Frisur &amp; Gesicht mit übernehmen`;
        chk.querySelector('input').onchange = (e) => { applyHairWithStamp = e.target.checked; };
        scrollEl.appendChild(chk);
      } else {
        // Mix & Match 8 garment layers + 4 garment colors
        const s1 = document.createElement('div');
        s1.innerHTML = '<div class="fkp-sec-title">8 modulare Kleidungs-Ebenen</div>';
        const g = document.createElement('div');
        g.className = 'fkp-slot-grid';
        g.appendChild(selectField('Oberteil / Mantel', cat.coatKind, npc.coatKind, v => patchNpc({ coatKind: v })));
        g.appendChild(selectField('Unterlage / Hemd', cat.under, npc.under, v => patchNpc({ under: v })));
        g.appendChild(selectField('Hose / Rock / Strümpfe', cat.legs, npc.legs, v => patchNpc({ legs: v })));
        g.appendChild(selectField('Schuhe', cat.shoes, npc.shoes, v => patchNpc({ shoes: v })));
        g.appendChild(selectField('Kopfbedeckung / Brille', cat.headwear, npc.headwear, v => patchNpc({ headwear: v })));
        g.appendChild(selectField('Halsschmuck / Schal', cat.neckwear, npc.neckwear, v => patchNpc({ neckwear: v })));
        g.appendChild(selectField('Umhang / Tuch', cat.wrap, npc.wrap, v => patchNpc({ wrap: v })));
        g.appendChild(selectField('Hand-Accessoire', cat.prop, npc.prop, v => patchNpc({ prop: v })));
        s1.appendChild(g);
        scrollEl.appendChild(s1);

        const colors = [
          { title: 'Mantel / Oberteil-Farbe', key: 'coat' },
          { title: 'Hemd / Unterlage-Farbe', key: 'shirtColor' },
          { title: 'Hose / Rock-Farbe', key: 'trousers' },
          { title: 'Hut / Akzent-Farbe', key: 'hatColor' }
        ];
        colors.forEach(c => {
          const sec = document.createElement('div');
          sec.innerHTML = `<div class="fkp-sec-title">${c.title}</div>`;
          sec.appendChild(swatchRow(ENG.GARMENT_SWATCHES, npc[c.key], hex => patchNpc({ [c.key]: hex })));
          scrollEl.appendChild(sec);
        });
      }
    }

    modalEl.querySelector('#fkpRandBtn').onclick = () => {
      const st = ENG.OUTFIT_STAMPS[Math.floor(Math.random() * ENG.OUTFIT_STAMPS.length)];
      const patch = Object.assign({}, st.patch);
      patch.skin = ENG.SKIN_SWATCHES[Math.floor(Math.random() * ENG.SKIN_SWATCHES.length)];
      patchNpc(patch);
    };
    modalEl.querySelector('#fkpResetBtn').onclick = () => {
      npc = createDefaultPlayer(ENG);
      rebuildPreview();
      renderInspector();
    };
    confirmBtn.onclick = () => {
      const def = toPlayerCharDef(ENG, npc);
      close();
      if (typeof onConfirm === 'function') onConfirm(def);
    };

    function open(isInitialStart) {
      isOpen = true;
      confirmBtn.textContent = isInitialStart ? 'Weimar betreten (Spiel starten)' : 'Charakter übernehmen';
      modalEl.classList.add('fk-open');
      modalEl.style.display = 'flex';
      rebuildPreview();
      renderInspector();
      global.requestAnimationFrame(() => {
        resizePreview();
        prevT = 0;
        if (!rafId) rafId = global.requestAnimationFrame(renderLoop);
      });
    }

    function close() {
      isOpen = false;
      if (rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      modalEl.classList.remove('fk-open');
      modalEl.style.display = 'none';
    }

    global.addEventListener('resize', () => {
      if (isOpen) resizePreview();
    });

    return {
      open,
      close,
      isOpen: () => isOpen,
      getCurrentPlayerDef: () => toPlayerCharDef(ENG, npc)
    };
  }

  global.WeimarPlayerFigurenkammer = {
    mount: mountPlayerFigurenkammer,
    createDefaultPlayer,
    toPlayerCharDef
  };
})(window);
