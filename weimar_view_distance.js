/**
 * Weimar 3D — View Distance, Atmospheric Fog, Low-RAM Spatial Streaming & Esc Pause/Settings Menu
 *
 * Self-contained browser module exposing `window.WeimarViewDistance`.
 * - Launches in Full View (Infinity) by default.
 * - Non-linear View Distance slider (5 m .. 500 m .. Full View) + quick presets.
 * - Atmospheric THREE.Fog synced to day/morning/night sky weights so fog blends seamlessly.
 * - Load radius ALWAYS extends 5 m to 10 m beyond fog edge (+4 m unload hysteresis):
 *     viewDist = 5 m  -> fogFar = 5 m, loadRadius = 10 m (+5 m), unloadRadius = 14 m
 *     viewDist = 130+ -> loadRadius = viewDist + 10 m, unloadRadius = loadRadius + 4 m
 * - Streams & genuinely disposes Generic Buildings (25 m cells), Landmarks, AND Trees (40 m cells)
 *   to dramatically reduce RAM & VRAM on low-memory PCs (<= 8 GB).
 * - Unified Esc Pause / Main Menu with Menü & Einstellungen tabs; Developer Console stays ^ only.
 */
(function (global) {
  'use strict';

  const BUILDING_CELL_SIZE = 25;
  const TREE_CELL_SIZE = 40;
  const BUILDING_HALF_DIAG = BUILDING_CELL_SIZE * Math.SQRT1_2;
  const TREE_HALF_DIAG = TREE_CELL_SIZE * Math.SQRT1_2;
  const MIN_VIEW_DIST = 5;
  const MAX_LIMITED_DIST = 500;
  const SLIDER_LIMITED_MAX = 95;
  const UNLOAD_HYSTERESIS = 4.0;

  const PRESETS = [
    { label: '5 m', value: 5 },
    { label: '20 m', value: 20 },
    { label: '60 m', value: 60 },
    { label: '150 m', value: 150 },
    { label: '500 m', value: 500 },
    { label: 'Voll', value: Infinity }
  ];

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  /**
   * Computes the exact fog + streaming buffer radii for any viewDist.
   * For viewDist = 5 m -> buffer = 5 m -> loadRadius = 10 m, unloadRadius = 14 m.
   * Scales smoothly from +5 m to +10 m so loaded geometry always extends 5-10 m past fog.
   */
  function computeRadii(viewDist) {
    if (!Number.isFinite(viewDist) || viewDist <= 0) {
      return {
        isFull: true,
        viewDist: Infinity,
        fogNear: Infinity,
        fogFar: Infinity,
        buffer: 0,
        loadRadius: Infinity,
        unloadRadius: Infinity
      };
    }
    const v = clamp(viewDist, MIN_VIEW_DIST, MAX_LIMITED_DIST);
    const buffer = clamp(5 + (v - MIN_VIEW_DIST) * 0.04, 5, 10);
    const loadRadius = v + buffer;
    const unloadRadius = loadRadius + UNLOAD_HYSTERESIS;
    const fogNear = Math.max(1.0, Math.min(v * 0.35, v - 2.0));
    return {
      isFull: false,
      viewDist: v,
      fogNear: fogNear,
      fogFar: v,
      buffer: buffer,
      loadRadius: loadRadius,
      unloadRadius: unloadRadius
    };
  }

  /**
   * Non-linear slider mapping:
   *  0..95  -> exponential 5 m .. 500 m (high precision in 5..60 m)
   *  96..100 -> Infinity (Full View)
   */
  function sliderToDist(sliderVal) {
    const s = Number(sliderVal);
    if (!Number.isFinite(s) || s > SLIDER_LIMITED_MAX) return Infinity;
    const t = clamp(s, 0, SLIDER_LIMITED_MAX) / SLIDER_LIMITED_MAX;
    const raw = MIN_VIEW_DIST * Math.pow(MAX_LIMITED_DIST / MIN_VIEW_DIST, t);
    if (raw < 25) return Math.round(raw);
    if (raw < 100) return Math.round(raw / 2) * 2;
    return Math.round(raw / 5) * 5;
  }

  function distToSlider(viewDist) {
    if (!Number.isFinite(viewDist)) return 100;
    const v = clamp(viewDist, MIN_VIEW_DIST, MAX_LIMITED_DIST);
    const t = Math.log(v / MIN_VIEW_DIST) / Math.log(MAX_LIMITED_DIST / MIN_VIEW_DIST);
    return Math.round(clamp(t, 0, 1) * SLIDER_LIMITED_MAX);
  }

  function formatMeters(val) {
    if (!Number.isFinite(val)) return 'Voll (Standard)';
    const rounded = Math.abs(val - Math.round(val)) < 0.05 ? Math.round(val) : Number(val.toFixed(1));
    return rounded + ' m';
  }

  function injectStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('wvd-styles')) return;
    const style = document.createElement('style');
    style.id = 'wvd-styles';
    style.textContent = [
      '#wvdPauseOverlay{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;padding:24px;background:rgba(10,14,20,.76);backdrop-filter:blur(6px);color:#f4f1ea;font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}',
      '#wvdPauseOverlay.open{display:flex}',
      '.wvd-panel{width:min(540px,94vw);background:linear-gradient(180deg,rgba(22,29,39,.98) 0%,rgba(14,19,27,.99) 100%);border:1px solid rgba(255,255,255,.15);border-radius:12px;box-shadow:0 28px 80px rgba(0,0,0,.68);overflow:hidden}',
      '.wvd-head{display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:20px 24px 0 24px}',
      '.wvd-title{margin:0;font:600 22px/1.15 Georgia,"Times New Roman",serif;letter-spacing:.04em;color:#f7f4ec}',
      '.wvd-sub{font-size:12px;color:rgba(244,241,234,.58);white-space:nowrap}',
      '.wvd-tabs{display:flex;gap:4px;padding:14px 24px 0 24px;border-bottom:1px solid rgba(255,255,255,.12)}',
      '.wvd-tab{appearance:none;background:none;border:none;border-bottom:2px solid transparent;padding:9px 14px 10px 14px;margin-bottom:-1px;color:rgba(244,241,234,.64);font:600 13px/1 system-ui,sans-serif;letter-spacing:.03em;cursor:pointer;white-space:nowrap;transition:color .14s ease,border-color .14s ease}',
      '.wvd-tab:hover{color:#f4f1ea}',
      '.wvd-tab.active{color:#e5ba4f;border-bottom-color:#e5ba4f}',
      '.wvd-body{padding:20px 24px 22px 24px}',
      '.wvd-pane{display:none}',
      '.wvd-pane.active{display:block}',
      '.wvd-btn-stack{display:flex;flex-direction:column;gap:10px}',
      '.wvd-btn{width:100%;min-height:42px;padding:10px 18px;border-radius:8px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#f4f1ea;font:600 14px/1.2 system-ui,sans-serif;text-align:left;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;white-space:nowrap;transition:background .14s ease,border-color .14s ease}',
      '.wvd-btn:hover{background:rgba(255,255,255,.12);border-color:rgba(229,186,79,.6)}',
      '.wvd-btn-primary{background:#e5ba4f;border-color:#e5ba4f;color:#11161d;font-weight:700;justify-content:center;text-align:center}',
      '.wvd-btn-primary:hover{background:#f2cb68;border-color:#f2cb68}',
      '.wvd-btn-key{font:500 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:rgba(244,241,234,.56);letter-spacing:.02em}',
      '.wvd-foot-hint{margin-top:16px;padding-top:12px;border-top:1px solid rgba(255,255,255,.1);display:flex;justify-content:space-between;gap:12px;font-size:12px;color:rgba(244,241,234,.52);flex-wrap:wrap}',
      '.wvd-sec-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:6px}',
      '.wvd-sec-label{font:600 14px/1.2 system-ui,sans-serif;color:#f7f4ec}',
      '.wvd-sec-value{font:700 14px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;color:#e5ba4f;white-space:nowrap}',
      '.wvd-sec-desc{margin:0 0 14px 0;font-size:12.5px;line-height:1.45;color:rgba(244,241,234,.66)}',
      '.wvd-slider-wrap{margin:4px 0 12px 0}',
      '.wvd-slider{width:100%;height:6px;-webkit-appearance:none;appearance:none;border-radius:3px;background:rgba(255,255,255,.16);outline:none;cursor:pointer}',
      '.wvd-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:18px;height:18px;border-radius:50%;background:#e5ba4f;border:2px solid #131820;box-shadow:0 1px 4px rgba(0,0,0,.5);cursor:pointer}',
      '.wvd-slider::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:#e5ba4f;border:2px solid #131820;box-shadow:0 1px 4px rgba(0,0,0,.5);cursor:pointer}',
      '.wvd-scale-marks{display:flex;justify-content:space-between;margin-top:6px;font:11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;color:rgba(244,241,234,.45)}',
      '.wvd-presets{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:12px}',
      '.wvd-preset{appearance:none;min-height:34px;padding:6px 4px;border-radius:6px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#e9e5dc;font:600 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;white-space:nowrap;cursor:pointer;transition:background .14s ease,border-color .14s ease,color .14s ease}',
      '.wvd-preset:hover{background:rgba(255,255,255,.12);border-color:rgba(229,186,79,.65)}',
      '.wvd-preset.active{background:#e5ba4f;border-color:#e5ba4f;color:#11161d;font-weight:700}',
      '.wvd-metrics{margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.12);display:grid;grid-template-columns:1fr 1fr;gap:10px 18px}',
      '.wvd-metric-row{display:flex;flex-direction:column;gap:2px}',
      '.wvd-metric-k{font-size:11px;letter-spacing:.03em;text-transform:uppercase;color:rgba(244,241,234,.5)}',
      '.wvd-metric-v{font:600 13px/1.25 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;color:#f4f1ea}',
      '.wvd-metric-wide{grid-column:1 / -1}',
      '.wvd-settings-foot{margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.1);display:flex;justify-content:flex-end;gap:10px}',
      '.wvd-btn-compact{width:auto;min-height:38px;padding:8px 18px;justify-content:center}',
      '.wvd-launch-settings-btn{width:100%;min-height:40px;padding:9px 20px;border-radius:9px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);color:rgba(244,241,234,.86);font:600 13px/1.2 system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;white-space:nowrap;transition:background .15s ease,border-color .15s ease}',
      '.wvd-launch-settings-btn:hover{background:rgba(255,255,255,.11);border-color:#e5ba4f;color:#fff}',
      '.wvd-launch-settings-val{font:600 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;color:#e5ba4f}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function createController(opts) {
    const THREE = opts.THREE;
    const scene = opts.scene;
    const camera = opts.camera;
    const sky = opts.sky || null;
    const sun = opts.sun || null;
    const moon = opts.moon || null;
    const sunDisc = opts.sunDisc || null;
    const moonDisc = opts.moonDisc || null;
    const getGenericMats = opts.getGenericMats || (() => null);
    const shapeFromBuilding = opts.shapeFromBuilding || null;
    const disposeObject = opts.disposeObject || null;
    const getSharedKeepMaterials = opts.getSharedKeepMaterials || (() => null);
    const getTheatreLights = opts.getTheatreLights || (() => null);

    // Horizon fog colors aligned with Weimar 3D's TIMES.*.low sky palette
    const cFogDay = new THREE.Color(0xcfe4f5);
    const cFogMorning = new THREE.Color(0xf2be94);
    const cFogNight = new THREE.Color(0x131e36);
    const currentFogColor = new THREE.Color(0xcfe4f5);

    // State — ALWAYS defaults to Full View on launch
    let viewDist = Infinity;
    let radii = computeRadii(Infinity);
    let lastAtmosphere = { wDay: 1, wMorning: 0, wNight: 0 };
    let lastCamFar = camera ? camera.far : 30000;
    let lastShadowSpan = 220;
    let lastAnchorX = NaN;
    let lastAnchorZ = NaN;
    let streamingDirty = true;
    let uiSyncScheduled = false;

    // Spatial streaming registries
    const buildingCells = new Map(); // key -> { cx, cz, maxR, items: [], meshes: Mesh[] | null }
    const landmarks = [];            // { id, cx, cz, radius, b, spec, buildFn, group, lights }
    const treeCells = new Map();     // key -> { cx, cz, maxR, variants: { oak:[], beech:[], park:[], needle:[] }, meshes: InstancedMesh[] | null }
    let treeShared = null;           // { quadGeo, mats: { variant: { mat, depthMat, tex } } }
    let loadedBuildingCells = 0;
    let loadedLandmarks = 0;
    let loadedTreeCells = 0;
    let totalBuildings = 0;
    let totalTrees = 0;
    const matDummy = new THREE.Object3D();

    // Pause / Settings Menu state
    let pauseOpen = false;
    let activeTab = 'menu';
    let menuLaunchContext = false;
    let pauseOpenedAt = 0;
    let intentionalUnlockUntil = 0;
    let uiRefs = null;
    let menuCallbacks = {};

    function markIntentionalPointerUnlock(ms) {
      intentionalUnlockUntil = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + (ms || 450);
    }

    function isIntentionalUnlockActive() {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      return now <= intentionalUnlockUntil;
    }

    // -------------------------------------------------------------------------
    // 1. Fog, Sky, Camera Far & Shadow Frustum Sync
    // -------------------------------------------------------------------------
    function applyAtmosphereAndCamera() {
      const wD = lastAtmosphere.wDay;
      const wM = lastAtmosphere.wMorning;
      const wN = lastAtmosphere.wNight;

      currentFogColor.setRGB(
        cFogDay.r * wD + cFogMorning.r * wM + cFogNight.r * wN,
        cFogDay.g * wD + cFogMorning.g * wM + cFogNight.g * wN,
        cFogDay.b * wD + cFogMorning.b * wM + cFogNight.b * wN
      );

      if (radii.isFull) {
        if (scene.fog) scene.fog = null;
        if (scene.background) scene.background = null;
        if (camera && Math.abs(lastCamFar - 30000) > 0.5) {
          camera.far = 30000;
          camera.updateProjectionMatrix();
          lastCamFar = 30000;
        }
        if (sky) {
          sky.visible = true;
          sky.scale.set(1, 1, 1);
        }
        updateShadowSpan(220);
        return;
      }

      if (!scene.fog || !(scene.fog instanceof THREE.Fog)) {
        scene.fog = new THREE.Fog(currentFogColor.getHex(), radii.fogNear, radii.fogFar);
      } else {
        scene.fog.color.copy(currentFogColor);
        scene.fog.near = radii.fogNear;
        scene.fog.far = radii.fogFar;
      }

      // Match background to exact fog color so the horizon is 100% seamless
      if (!scene.background || !(scene.background instanceof THREE.Color)) {
        scene.background = currentFogColor.clone();
      } else {
        scene.background.copy(currentFogColor);
      }

      const targetFar = Math.max(radii.loadRadius + 45, 70);
      if (camera && Math.abs(lastCamFar - targetFar) > 0.5) {
        camera.far = targetFar;
        camera.updateProjectionMatrix();
        lastCamFar = targetFar;
      }

      // Hide clear sky & sun/moon discs in dense fog (< 250 m) so clouds never poke above the fog wall
      const showSkyDome = radii.viewDist >= 250;
      if (sky) {
        sky.visible = showSkyDome;
        if (showSkyDome) {
          const s = clamp((targetFar * 0.72) / 3000, 0.02, 1);
          sky.scale.set(s, s, s);
        }
      }
      if (!showSkyDome) {
        if (sunDisc) sunDisc.visible = false;
        if (moonDisc) moonDisc.visible = false;
      }

      const shadowSpan = clamp(radii.loadRadius + 14, 24, 220);
      updateShadowSpan(shadowSpan);
    }

    function updateShadowSpan(span) {
      if (Math.abs(lastShadowSpan - span) < 2) return;
      lastShadowSpan = span;
      const far = Math.max(240, Math.min(1000, span * 4.5));
      for (const light of [sun, moon]) {
        if (!light || !light.shadow || !light.shadow.camera) continue;
        const sc = light.shadow.camera;
        sc.left = -span;
        sc.right = span;
        sc.top = span;
        sc.bottom = -span;
        sc.far = far;
        sc.updateProjectionMatrix();
      }
    }

    function syncDayNight(wDay, wMorning, wNight) {
      lastAtmosphere.wDay = Number.isFinite(wDay) ? wDay : 1;
      lastAtmosphere.wMorning = Number.isFinite(wMorning) ? wMorning : 0;
      lastAtmosphere.wNight = Number.isFinite(wNight) ? wNight : 0;
      applyAtmosphereAndCamera();
    }

    // -------------------------------------------------------------------------
    // 2. Spatial Registration (Lightweight RAM Footprints)
    // -------------------------------------------------------------------------
    function computeOuterCenterAndRadius(outer) {
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (let i = 0; i < outer.length; i++) {
        const px = outer[i].x;
        const pz = -outer[i].y;
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
      }
      const cx = (minX + maxX) * 0.5;
      const cz = (minZ + maxZ) * 0.5;
      const radius = Math.hypot(maxX - minX, maxZ - minZ) * 0.5;
      return { cx: cx, cz: cz, radius: radius };
    }

    function registerGenericBuilding(b, fh) {
      if (!b || !b.outer || b.outer.length < 3) return;
      const c = computeOuterCenterAndRadius(b.outer);
      const gx = Math.floor(c.cx / BUILDING_CELL_SIZE);
      const gz = Math.floor(c.cz / BUILDING_CELL_SIZE);
      const key = gx + ',' + gz;
      let cell = buildingCells.get(key);
      if (!cell) {
        cell = {
          key: key,
          cx: (gx + 0.5) * BUILDING_CELL_SIZE,
          cz: (gz + 0.5) * BUILDING_CELL_SIZE,
          maxR: 0,
          items: [],
          meshes: null
        };
        buildingCells.set(key, cell);
      }
      if (c.radius > cell.maxR) cell.maxR = c.radius;
      cell.items.push({
        b: b,
        minY: fh.minY,
        avgY: fh.avgY
      });
      totalBuildings++;
      streamingDirty = true;
    }

    function registerLandmark(b, spec, buildFn) {
      if (!b || !b.outer || b.outer.length < 3 || typeof buildFn !== 'function') return;
      const c = computeOuterCenterAndRadius(b.outer);
      landmarks.push({
        id: b.id,
        cx: c.cx,
        cz: c.cz,
        radius: Math.max(8, c.radius + 6),
        b: b,
        spec: spec,
        buildFn: buildFn,
        group: null,
        lights: null
      });
      streamingDirty = true;
    }

    function disposeSharedTreeAssets() {
      if (!treeShared) return;
      if (treeShared.quadGeo && typeof treeShared.quadGeo.dispose === 'function') {
        treeShared.quadGeo.dispose();
      }
      if (treeShared.mats) {
        for (const k of Object.keys(treeShared.mats)) {
          const entry = treeShared.mats[k];
          if (!entry) continue;
          if (entry.mat && typeof entry.mat.dispose === 'function') entry.mat.dispose();
          if (entry.depthMat && typeof entry.depthMat.dispose === 'function') entry.depthMat.dispose();
          if (entry.tex && typeof entry.tex.dispose === 'function') entry.tex.dispose();
        }
      }
      treeShared = null;
    }

    function registerTrees(buckets, quadGeo, variantMats) {
      // Clear any previous tree cells cleanly
      for (const cell of treeCells.values()) {
        unloadTreeCell(cell);
      }
      treeCells.clear();
      disposeSharedTreeAssets();
      totalTrees = 0;
      loadedTreeCells = 0;

      treeShared = { quadGeo: quadGeo, mats: variantMats };
      const variants = ['oak', 'beech', 'park', 'needle'];
      for (let vi = 0; vi < variants.length; vi++) {
        const vName = variants[vi];
        const list = buckets[vName];
        if (!list || !list.length) continue;
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          const gx = Math.floor(t.x / TREE_CELL_SIZE);
          const gz = Math.floor(t.z / TREE_CELL_SIZE);
          const key = gx + ',' + gz;
          let cell = treeCells.get(key);
          if (!cell) {
            cell = {
              key: key,
              cx: (gx + 0.5) * TREE_CELL_SIZE,
              cz: (gz + 0.5) * TREE_CELL_SIZE,
              maxR: 8,
              variants: { oak: [], beech: [], park: [], needle: [] },
              meshes: null
            };
            treeCells.set(key, cell);
          }
          cell.variants[vName].push(t);
          totalTrees++;
        }
      }
      streamingDirty = true;
    }

    // -------------------------------------------------------------------------
    // 3. Lazy Cell / Landmark Build & Disposal (True RAM/VRAM Reclamation)
    // -------------------------------------------------------------------------
    function loadBuildingCell(cell) {
      if (cell.meshes || !cell.items.length || !shapeFromBuilding) return;
      const mats = getGenericMats();
      if (!mats) return;

      const walls = { pos: [], nor: [], uv: [] };
      const roofs = { pos: [], nor: [], uv: [] };
      const append = (target, geo, yOff) => {
        const flat = geo.index ? geo.toNonIndexed() : geo;
        const P = flat.attributes.position;
        const N = flat.attributes.normal;
        const U = flat.attributes.uv;
        for (let i = 0; i < P.count; i++) {
          target.pos.push(P.getX(i), P.getY(i) + yOff, P.getZ(i));
          target.nor.push(N.getX(i), N.getY(i), N.getZ(i));
          target.uv.push(U.getX(i), U.getY(i));
        }
        if (flat !== geo) flat.dispose();
        geo.dispose();
      };

      for (let i = 0; i < cell.items.length; i++) {
        const rec = cell.items[i];
        const b = rec.b;
        try {
          const shape = shapeFromBuilding(b);
          if (b.holes && b.holes.length) {
            shape.holes = b.holes.map(h => new THREE.Path(h));
          }
          const baseY = rec.minY - 2.0;
          const wallH = Math.max(b.height, (rec.avgY + b.height) - baseY);
          const wall = new THREE.ExtrudeGeometry(shape, { depth: wallH, bevelEnabled: false });
          wall.rotateX(-Math.PI / 2);
          append(walls, wall, baseY);

          const cap = new THREE.ShapeGeometry(shape);
          cap.rotateX(-Math.PI / 2);
          append(roofs, cap, rec.avgY + b.height + 0.05);
        } catch (e) {
          // Skip malformed footprint safely
        }
      }

      const meshes = [];
      const parts = [walls, roofs];
      for (let p = 0; p < 2; p++) {
        const d = parts[p];
        if (!d.pos.length) continue;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(d.nor, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2));
        const mesh = new THREE.Mesh(geo, mats[p]);
        mesh.castShadow = p === 0;
        mesh.receiveShadow = true;
        scene.add(mesh);
        meshes.push(mesh);
      }

      cell.meshes = meshes;
      loadedBuildingCells++;
    }

    function unloadBuildingCell(cell) {
      if (!cell.meshes) return;
      for (let i = 0; i < cell.meshes.length; i++) {
        const m = cell.meshes[i];
        scene.remove(m);
        if (m.geometry && typeof m.geometry.dispose === 'function') m.geometry.dispose();
      }
      cell.meshes = null;
      loadedBuildingCells = Math.max(0, loadedBuildingCells - 1);
    }

    function safeDisposeLandmarkGroup(root) {
      const keepMats = getSharedKeepMaterials();
      if (!keepMats || keepMats.size === 0) {
        if (disposeObject) {
          disposeObject(root);
          return;
        }
      }
      const keepTex = new Set();
      if (keepMats) {
        keepMats.forEach(m => { if (m && m.map) keepTex.add(m.map); });
      }
      const geometries = new Set();
      const materials = new Set();
      const textures = new Set();
      root.traverse(o => {
        if (o.geometry) geometries.add(o.geometry);
        if (o.material) {
          const arr = Array.isArray(o.material) ? o.material : [o.material];
          for (let i = 0; i < arr.length; i++) {
            const m = arr[i];
            if (keepMats && keepMats.has(m)) continue;
            materials.add(m);
            if (m.map && !keepTex.has(m.map)) textures.add(m.map);
          }
        }
      });
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      textures.forEach(t => t.dispose());
    }

    function loadLandmark(entry) {
      if (entry.group) return;
      const tLights = getTheatreLights();
      const beforeLen = tLights ? tLights.length : 0;
      try {
        const grp = entry.buildFn();
        if (grp) {
          entry.group = grp;
          if (tLights && tLights.length > beforeLen) {
            entry.lights = tLights.slice(beforeLen);
          } else {
            entry.lights = null;
          }
          loadedLandmarks++;
        }
      } catch (err) {
        console.warn('Landmark stream load failed', entry.id, err);
      }
    }

    function unloadLandmark(entry) {
      if (!entry.group) return;
      if (entry.lights && entry.lights.length) {
        const tLights = getTheatreLights();
        if (tLights) {
          for (let i = 0; i < entry.lights.length; i++) {
            const idx = tLights.indexOf(entry.lights[i]);
            if (idx !== -1) tLights.splice(idx, 1);
          }
        }
        entry.lights = null;
      }
      scene.remove(entry.group);
      safeDisposeLandmarkGroup(entry.group);
      entry.group = null;
      loadedLandmarks = Math.max(0, loadedLandmarks - 1);
    }

    function loadTreeCell(cell) {
      if (cell.meshes || !treeShared) return;
      const meshes = [];
      const variants = ['oak', 'beech', 'park', 'needle'];
      for (let vi = 0; vi < variants.length; vi++) {
        const vName = variants[vi];
        const list = cell.variants[vName];
        if (!list || !list.length) continue;
        const vm = treeShared.mats[vName];
        if (!vm) continue;
        const inst = new THREE.InstancedMesh(treeShared.quadGeo, vm.mat, list.length);
        inst.customDepthMaterial = vm.depthMat;
        inst.castShadow = true;
        inst.receiveShadow = true;
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          matDummy.position.set(t.x, t.y, t.z);
          matDummy.rotation.set(0, t.rot, 0);
          matDummy.scale.set(t.w, t.h, t.w);
          matDummy.updateMatrix();
          inst.setMatrixAt(i, matDummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
        scene.add(inst);
        meshes.push(inst);
      }
      cell.meshes = meshes;
      loadedTreeCells++;
    }

    function unloadTreeCell(cell) {
      if (!cell.meshes) return;
      for (let i = 0; i < cell.meshes.length; i++) {
        const inst = cell.meshes[i];
        scene.remove(inst);
        if (typeof inst.dispose === 'function') inst.dispose();
      }
      cell.meshes = null;
      loadedTreeCells = Math.max(0, loadedTreeCells - 1);
    }

    // -------------------------------------------------------------------------
    // 4. Streaming Reconciliation (Budgeted Load + Immediate Unload/Dispose)
    // -------------------------------------------------------------------------
    function updateStreaming(anchorX, anchorZ, options) {
      const o = options || {};
      const force = !!o.force;
      const unlimitedBudget = !!o.unlimitedBudget;

      if (!Number.isFinite(anchorX) || !Number.isFinite(anchorZ)) return;
      const moved = Number.isFinite(lastAnchorX)
        ? Math.hypot(anchorX - lastAnchorX, anchorZ - lastAnchorZ)
        : Infinity;

      if (!force && !streamingDirty && moved < 1.25) return;
      lastAnchorX = anchorX;
      lastAnchorZ = anchorZ;

      const isFull = radii.isFull;
      const loadR = radii.loadRadius;
      const unloadR = radii.unloadRadius;

      const maxBldLoad = unlimitedBudget ? Infinity : (isFull ? 32 : 8);
      const maxLmLoad = unlimitedBudget ? Infinity : (isFull ? 8 : 3);
      const maxTreeLoad = unlimitedBudget ? Infinity : (isFull ? 32 : 8);

      const pendingBld = [];
      const pendingLm = [];
      const pendingTrees = [];
      let changed = false;

      // 1) Generic Building Cells (25 m)
      for (const cell of buildingCells.values()) {
        const d = Math.hypot(cell.cx - anchorX, cell.cz - anchorZ) - BUILDING_HALF_DIAG - cell.maxR;
        if (isFull || d <= loadR) {
          if (!cell.meshes) pendingBld.push({ cell: cell, d: d });
        } else if (d > unloadR && cell.meshes) {
          unloadBuildingCell(cell);
          changed = true;
        }
      }

      // 2) Landmarks
      for (let i = 0; i < landmarks.length; i++) {
        const lm = landmarks[i];
        const d = Math.hypot(lm.cx - anchorX, lm.cz - anchorZ) - lm.radius;
        if (isFull || d <= loadR) {
          if (!lm.group) pendingLm.push({ lm: lm, d: d });
        } else if (d > unloadR && lm.group) {
          unloadLandmark(lm);
          changed = true;
        }
      }

      // 3) Tree Cells (40 m)
      for (const cell of treeCells.values()) {
        const d = Math.hypot(cell.cx - anchorX, cell.cz - anchorZ) - TREE_HALF_DIAG - cell.maxR;
        if (isFull || d <= loadR) {
          if (!cell.meshes) pendingTrees.push({ cell: cell, d: d });
        } else if (d > unloadR && cell.meshes) {
          unloadTreeCell(cell);
          changed = true;
        }
      }

      // Load closest cells first up to per-frame budget
      if (pendingBld.length) {
        if (pendingBld.length > maxBldLoad) pendingBld.sort((a, b) => a.d - b.d);
        const n = Math.min(pendingBld.length, maxBldLoad);
        for (let i = 0; i < n; i++) loadBuildingCell(pendingBld[i].cell);
        changed = true;
      }

      if (pendingLm.length) {
        if (pendingLm.length > maxLmLoad) pendingLm.sort((a, b) => a.d - b.d);
        const n = Math.min(pendingLm.length, maxLmLoad);
        for (let i = 0; i < n; i++) loadLandmark(pendingLm[i].lm);
        changed = true;
      }

      if (pendingTrees.length) {
        if (pendingTrees.length > maxTreeLoad) pendingTrees.sort((a, b) => a.d - b.d);
        const n = Math.min(pendingTrees.length, maxTreeLoad);
        for (let i = 0; i < n; i++) loadTreeCell(pendingTrees[i].cell);
        changed = true;
      }

      // Keep streamingDirty true if more cells remain within loadRadius for next frame
      streamingDirty =
        pendingBld.length > maxBldLoad ||
        pendingLm.length > maxLmLoad ||
        pendingTrees.length > maxTreeLoad;

      if (changed) scheduleUiSync();
    }

    function clearWorld() {
      for (const cell of buildingCells.values()) unloadBuildingCell(cell);
      buildingCells.clear();
      for (let i = 0; i < landmarks.length; i++) unloadLandmark(landmarks[i]);
      landmarks.length = 0;
      for (const cell of treeCells.values()) unloadTreeCell(cell);
      treeCells.clear();
      disposeSharedTreeAssets();
      loadedBuildingCells = 0;
      loadedLandmarks = 0;
      loadedTreeCells = 0;
      totalBuildings = 0;
      totalTrees = 0;
      lastAnchorX = NaN;
      lastAnchorZ = NaN;
      streamingDirty = false;
      scheduleUiSync();
    }

    function setViewDistance(nextDist, anchorX, anchorZ) {
      const normalized = (!Number.isFinite(nextDist) || nextDist <= 0)
        ? Infinity
        : clamp(nextDist, MIN_VIEW_DIST, MAX_LIMITED_DIST);
      viewDist = normalized;
      radii = computeRadii(viewDist);
      streamingDirty = true;
      applyAtmosphereAndCamera();

      if (Number.isFinite(anchorX) && Number.isFinite(anchorZ)) {
        // Unload distant objects immediately; load closest batch right away
        updateStreaming(anchorX, anchorZ, { force: true, unlimitedBudget: false });
      } else if (Number.isFinite(lastAnchorX) && Number.isFinite(lastAnchorZ)) {
        updateStreaming(lastAnchorX, lastAnchorZ, { force: true, unlimitedBudget: false });
      }
      syncUi();
      return radii;
    }

    function getStats() {
      return {
        viewDist: viewDist,
        radii: radii,
        loadedBuildingCells: loadedBuildingCells,
        totalBuildingCells: buildingCells.size,
        totalBuildings: totalBuildings,
        loadedLandmarks: loadedLandmarks,
        totalLandmarks: landmarks.length,
        loadedTreeCells: loadedTreeCells,
        totalTreeCells: treeCells.size,
        totalTrees: totalTrees
      };
    }

    // -------------------------------------------------------------------------
    // 5. Esc Pause / Main Menu + Settings Tab UI
    // -------------------------------------------------------------------------
    function scheduleUiSync() {
      if (!uiRefs || uiSyncScheduled) return;
      uiSyncScheduled = true;
      const runSync = () => {
        uiSyncScheduled = false;
        syncUi();
      };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(runSync);
      else setTimeout(runSync, 16);
    }

    function syncUi() {
      if (!uiRefs) return;
      const r = radii;
      const sliderPos = distToSlider(viewDist);
      uiRefs.slider.value = String(sliderPos);
      uiRefs.slider.style.background =
        'linear-gradient(90deg,#e5ba4f 0%,#e5ba4f ' + sliderPos + '%,rgba(255,255,255,.16) ' + sliderPos + '%,rgba(255,255,255,.16) 100%)';

      uiRefs.valHead.textContent = formatMeters(viewDist);
      uiRefs.mFog.textContent = r.isFull ? 'Aus (Volle Sicht)' : (formatMeters(r.fogFar) + ' (Start ' + r.fogNear.toFixed(1) + ' m)');
      uiRefs.mLoad.textContent = r.isFull
        ? 'Unbegrenzt'
        : (r.loadRadius.toFixed(1).replace(/\.0$/, '') + ' m (+' + r.buffer.toFixed(1).replace(/\.0$/, '') + ' m Puffer)');

      const hasWorld = buildingCells.size > 0 || landmarks.length > 0 || treeCells.size > 0;
      if (!hasWorld) {
        uiRefs.mActive.textContent = 'Noch keine Stadtdaten geladen · Einstellung greift sofort beim Laden';
      } else {
        uiRefs.mActive.textContent =
          loadedBuildingCells + '/' + buildingCells.size + ' Gebäude-Zellen · ' +
          loadedLandmarks + '/' + landmarks.length + ' Landmarken · ' +
          loadedTreeCells + '/' + treeCells.size + ' Baum-Zellen';
      }

      for (let i = 0; i < uiRefs.presetBtns.length; i++) {
        const b = uiRefs.presetBtns[i];
        const pv = PRESETS[i].value;
        const active = (!Number.isFinite(pv) && r.isFull) || (Number.isFinite(pv) && !r.isFull && Math.abs(pv - r.viewDist) < 0.5);
        b.classList.toggle('active', active);
      }

      if (uiRefs.launchBtnVal) {
        uiRefs.launchBtnVal.textContent = r.isFull ? 'Voll' : formatMeters(viewDist);
      }
    }

    function setTab(tabName) {
      if (!uiRefs) return;
      const effectiveTab = menuLaunchContext ? 'settings' : (tabName === 'settings' ? 'settings' : 'menu');
      activeTab = effectiveTab;
      uiRefs.tabMenu.classList.toggle('active', effectiveTab === 'menu');
      uiRefs.tabSettings.classList.toggle('active', effectiveTab === 'settings');
      uiRefs.paneMenu.classList.toggle('active', effectiveTab === 'menu');
      uiRefs.paneSettings.classList.toggle('active', effectiveTab === 'settings');
      uiRefs.tabMenu.style.display = menuLaunchContext ? 'none' : '';
      uiRefs.btnSettingsClose.textContent = menuLaunchContext ? 'Zurück zum Startmenü' : 'Weiterspielen';
      uiRefs.subEl.textContent = menuLaunchContext ? 'Start-Voreinstellung · RAM-sparend' : 'Spiel pausiert';
      syncUi();
    }

    function mountPauseMenu(callbacks) {
      if (typeof document === 'undefined') return;
      menuCallbacks = callbacks || {};
      injectStyles();

      if (document.getElementById('wvdPauseOverlay')) return;

      const overlay = document.createElement('div');
      overlay.id = 'wvdPauseOverlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'wvdPauseTitle');

      const presetHtml = PRESETS.map((p, idx) =>
        '<button type="button" class="wvd-preset" data-preset-idx="' + idx + '">' + p.label + '</button>'
      ).join('');

      overlay.innerHTML = [
        '<div class="wvd-panel">',
        '  <div class="wvd-head">',
        '    <h2 id="wvdPauseTitle" class="wvd-title">WEIMAR 3D</h2>',
        '    <span class="wvd-sub" id="wvdSub">Spiel pausiert</span>',
        '  </div>',
        '  <div class="wvd-tabs" role="tablist">',
        '    <button type="button" class="wvd-tab active" id="wvdTabMenu" role="tab">Menü</button>',
        '    <button type="button" class="wvd-tab" id="wvdTabSettings" role="tab">Einstellungen</button>',
        '  </div>',
        '  <div class="wvd-body">',
        '    <div class="wvd-pane active" id="wvdPaneMenu">',
        '      <div class="wvd-btn-stack">',
        '        <button type="button" class="wvd-btn wvd-btn-primary" id="wvdResumeBtn">Weiterspielen</button>',
        '        <button type="button" class="wvd-btn" id="wvdOpenSettingsBtn"><span>Einstellungen · Sichtweite &amp; Nebel</span><span class="wvd-btn-key">RAM-Sparmodus</span></button>',
        '        <button type="button" class="wvd-btn" id="wvdCharBtn"><span>Charakter wechseln</span><span class="wvd-btn-key">Figur</span></button>',
        '        <button type="button" class="wvd-btn" id="wvdMapBtn"><span>Schnellreise-Karte öffnen</span><span class="wvd-btn-key">Tab</span></button>',
        '        <button type="button" class="wvd-btn" id="wvdStartMenuBtn"><span>Zum Startmenü (Overpass-JSON)</span><span class="wvd-btn-key">Laden</span></button>',
        '      </div>',
        '      <div class="wvd-foot-hint">',
        '        <span>Esc: Menü &amp; Einstellungen</span>',
        '        <span>^ : Entwickler-Konsole</span>',
        '      </div>',
        '    </div>',
        '    <div class="wvd-pane" id="wvdPaneSettings">',
        '      <div class="wvd-sec-head">',
        '        <span class="wvd-sec-label">Sichtweite &amp; Nebel</span>',
        '        <span class="wvd-sec-value" id="wvdValHead">Voll (Standard)</span>',
        '      </div>',
        '      <p class="wvd-sec-desc">Verringert die Sichtweite mit atmosphärischem Nebel und entlädt entfernte Gebäude, Landmarken und Bäume aus dem Arbeitsspeicher. Der Laderadius reicht stets 5–10 m hinter den Nebel, sodass kein Aufploppen sichtbar ist.</p>',
        '      <div class="wvd-slider-wrap">',
        '        <input type="range" id="wvdSlider" class="wvd-slider" min="0" max="100" step="1" value="100" aria-label="Sichtweite und Nebel">',
        '        <div class="wvd-scale-marks"><span>5 m</span><span>20 m</span><span>60 m</span><span>150 m</span><span>500 m</span><span>Voll</span></div>',
        '      </div>',
        '      <div class="wvd-presets" id="wvdPresets">' + presetHtml + '</div>',
        '      <div class="wvd-metrics">',
        '        <div class="wvd-metric-row"><span class="wvd-metric-k">Nebel-Grenze</span><span class="wvd-metric-v" id="wvdMFog">Aus (Volle Sicht)</span></div>',
        '        <div class="wvd-metric-row"><span class="wvd-metric-k">Laderadius</span><span class="wvd-metric-v" id="wvdMLoad">Unbegrenzt</span></div>',
        '        <div class="wvd-metric-row wvd-metric-wide"><span class="wvd-metric-k">Aktiv im Speicher</span><span class="wvd-metric-v" id="wvdMActive">—</span></div>',
        '      </div>',
        '      <div class="wvd-settings-foot">',
        '        <button type="button" class="wvd-btn wvd-btn-primary wvd-btn-compact" id="wvdSettingsCloseBtn">Weiterspielen</button>',
        '      </div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');

      document.body.appendChild(overlay);

      const presetBtns = Array.from(overlay.querySelectorAll('.wvd-preset'));
      uiRefs = {
        overlay: overlay,
        subEl: overlay.querySelector('#wvdSub'),
        tabMenu: overlay.querySelector('#wvdTabMenu'),
        tabSettings: overlay.querySelector('#wvdTabSettings'),
        paneMenu: overlay.querySelector('#wvdPaneMenu'),
        paneSettings: overlay.querySelector('#wvdPaneSettings'),
        slider: overlay.querySelector('#wvdSlider'),
        valHead: overlay.querySelector('#wvdValHead'),
        mFog: overlay.querySelector('#wvdMFog'),
        mLoad: overlay.querySelector('#wvdMLoad'),
        mActive: overlay.querySelector('#wvdMActive'),
        presetBtns: presetBtns,
        btnSettingsClose: overlay.querySelector('#wvdSettingsCloseBtn'),
        launchBtnVal: null
      };

      uiRefs.tabMenu.addEventListener('click', () => setTab('menu'));
      uiRefs.tabSettings.addEventListener('click', () => setTab('settings'));

      overlay.querySelector('#wvdResumeBtn').addEventListener('click', () => closePauseMenu(true));
      uiRefs.btnSettingsClose.addEventListener('click', () => closePauseMenu(!menuLaunchContext));
      overlay.querySelector('#wvdOpenSettingsBtn').addEventListener('click', () => setTab('settings'));
      overlay.querySelector('#wvdCharBtn').addEventListener('click', () => {
        closePauseMenu(false);
        if (menuCallbacks.onOpenCharacter) menuCallbacks.onOpenCharacter();
      });
      overlay.querySelector('#wvdMapBtn').addEventListener('click', () => {
        closePauseMenu(false);
        if (menuCallbacks.onOpenMap) menuCallbacks.onOpenMap();
      });
      overlay.querySelector('#wvdStartMenuBtn').addEventListener('click', () => {
        closePauseMenu(false);
        if (menuCallbacks.onReturnToStartMenu) menuCallbacks.onReturnToStartMenu();
      });

      const applyFromUi = (nextDist) => {
        const anchor = menuCallbacks.getAnchor ? menuCallbacks.getAnchor() : null;
        setViewDistance(nextDist, anchor ? anchor.x : NaN, anchor ? anchor.z : NaN);
        if (menuCallbacks.onViewDistanceChanged) menuCallbacks.onViewDistanceChanged(radii);
      };

      uiRefs.slider.addEventListener('input', () => {
        applyFromUi(sliderToDist(uiRefs.slider.value));
      });

      presetBtns.forEach((btn, idx) => {
        btn.addEventListener('click', () => applyFromUi(PRESETS[idx].value));
      });

      // Click scrim outside panel closes settings/pause
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closePauseMenu(!menuLaunchContext);
      });

      // Add subtle Settings button inside #mainMenu so low-RAM PCs can adjust before loading JSON
      const mainMenuActions = document.querySelector('#mainMenu .menu-actions');
      if (mainMenuActions && !document.getElementById('wvdLaunchSettingsBtn')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'wvdLaunchSettingsBtn';
        btn.className = 'wvd-launch-settings-btn';
        btn.innerHTML = '<span>Einstellungen · Sichtweite &amp; Nebel</span><span class="wvd-launch-settings-val" id="wvdLaunchSettingsVal">Voll</span>';
        btn.addEventListener('click', () => openPauseMenu('settings', true));
        mainMenuActions.appendChild(btn);
        uiRefs.launchBtnVal = btn.querySelector('#wvdLaunchSettingsVal');
      }

      syncUi();
    }

    function openPauseMenu(tab, isLaunchContext) {
      if (!uiRefs) return;
      menuLaunchContext = !!isLaunchContext;
      pauseOpen = true;
      pauseOpenedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
      markIntentionalPointerUnlock(500);
      if (typeof document !== 'undefined' && document.pointerLockElement) {
        try { document.exitPointerLock(); } catch (e) {}
      }
      setTab(tab || 'menu');
      uiRefs.overlay.classList.add('open');
      if (menuCallbacks.onPauseChange) menuCallbacks.onPauseChange(true);
    }

    function closePauseMenu(requestLock) {
      if (!uiRefs || !pauseOpen) return;
      pauseOpen = false;
      menuLaunchContext = false;
      uiRefs.overlay.classList.remove('open');
      if (menuCallbacks.onPauseChange) menuCallbacks.onPauseChange(false, !!requestLock);
    }

    function isPauseMenuOpen() {
      return pauseOpen;
    }

    function wasJustOpened() {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      return (now - pauseOpenedAt) < 160;
    }

    return {
      // Streaming API
      registerGenericBuilding: registerGenericBuilding,
      registerLandmark: registerLandmark,
      registerTrees: registerTrees,
      updateStreaming: updateStreaming,
      clearWorld: clearWorld,
      // Fog & View Distance API
      setViewDistance: setViewDistance,
      getViewDistance: () => viewDist,
      getRadii: () => radii,
      syncDayNight: syncDayNight,
      getStats: getStats,
      // Esc Pause & Settings Menu API
      mountPauseMenu: mountPauseMenu,
      openPauseMenu: openPauseMenu,
      closePauseMenu: closePauseMenu,
      isPauseMenuOpen: isPauseMenuOpen,
      wasJustOpened: wasJustOpened,
      markIntentionalPointerUnlock: markIntentionalPointerUnlock,
      isIntentionalUnlockActive: isIntentionalUnlockActive
    };
  }

  const api = {
    PRESETS: PRESETS,
    computeRadii: computeRadii,
    sliderToDist: sliderToDist,
    distToSlider: distToSlider,
    formatMeters: formatMeters,
    createController: createController
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.WeimarViewDistance = api;
})(typeof window !== 'undefined' ? window : globalThis);
