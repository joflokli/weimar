/**
 * Weimar 3D — St. Jakobskirche & Historischer Jakobskirchhof (1712/13 · Goethes Traukirche)
 * High-Fidelity Standalone Drop-In Module for weimar3d_herder_chars_dgm.html
 *
 * Architectural, Historical & Acoustic Features:
 *  1. St. Jakobskirche (way/148460213) — Exact 16-vertex OSM footprint & +3.62° alignment:
 *     - Baroque Exterior (1712/13, Johann Adolph Richter / Johann Mützel): warm golden-ochre
 *       stucco nave, cream sandstone pilasters & two-tier moulded window surrounds, Baroque
 *       South & West portals (interactive double doors [E]), steep Thüringer dark-slate gable
 *       roof with dormers, L-shaped East Choir & NE Wex-Kapelle/Sakristei with Corinthian
 *       pilasters & barred arched window, and 8 monumental sandstone wall epitaphs.
 *     - Classicist Walkable Interior (1817 Coudray renovation): three walkable wrap-around
 *       galleries (umlaufende Emporen) in alabaster white & golden-ochre panels, 24 honey-oak
 *       pews, raised chancel, monumental Kanzelaltar with crimson velvet pulpit, golden glory
 *       niche & sculpted Risen Christ (after J. P. Kauffmann), 1977 Gerhard Böhm choir organ,
 *       1823/34 Johann Friedrich Schulze West Organ facade (45 tin pipes), and walkable
 *       Sakristei (Goethes Trauzimmer, 19 Oct 1806) with wedding table & commemorative plaque.
 *     - Ascendable West Tower (47.4 m to finial): continuous walkable timber perimeter staircase
 *       connecting Ground Vestibule -> 1st/2nd/3rd Emporen -> Clockwork Chamber -> Glockenstube
 *       (oak Glockenstuhl + 3 animated bronze bells + interactive bell-rope [E]) -> Octagonal
 *       Türmerstube under the slate hood (small glazed windows, watchman's desk,
 *       lantern, brass spyglass & compass rose plaques).
 *  2. Working Historic Bells & Timescale-Aware Hourly Acoustics (Web Audio API):
 *     - Authentic 3-bell historic peal: 1964 Franz Schilling fis¹ (369.99 Hz), 1631 Melchior
 *       Möhring Erfurt g¹ (392.00 Hz, Gerode Abbey war-booty bell), 1964 Schilling h¹ (493.88 Hz).
 *     - Multi-partial physically-modeled bronze bell synthesis with 3D distance rolloff and
 *       air absorption; rings automatically every full in-game hour (1–12 strikes + festive
 *       3-bell Vollgeläut at 07:00, 12:00 & 18:00), adapting strike tempo cleanly to timeScale.
 *  3. Kassengewölbe (way/230222750 — Friedrich Schillers Begräbnisstätte, 1805):
 *     - Photo-accurate Baroque square mausoleum with rusticated pilasters, arched sandstone
 *       portal, red clay-tile hipped roof, interactive arched oak doors [E], and walkable
 *       vaulted interior chamber with Schiller memorial ledger & lantern.
 *  4. Historischer Jakobskirchhof (way/28382492):
 *     - Exact 14-vertex sloped limestone perimeter wall, West covered timber Torhaus/Lychgate,
 *       South & North sandstone steps, exact OSM cobblestone & fine-gravel paths, hero graves
 *       (Lucas Cranach d.Ä. with ivy bed & Renaissance figural epitaph, Christiane von Goethe,
 *       Georg Neumark, J. K. A. Musäus, Bach's twin children, classical fluted column monument,
 *       south cobblestone obelisk), path-safe historic graves, 8 wooden benches, 4 bins, and
 *       all 18 exact OSM broadleaved linden/maple trees with containsXZ exclusion hook.
 */
(function (global) {
  'use strict';

  const BUILDING_IDS = {
    JAKOBSKIRCHE: 148460213,
    KASSENGEWOELBE: 230222750
  };

  // Exact georeferenced OpenStreetMap geometry for St. Jakobskirche & Jakobskirchhof
  const JAKOB_DATA = {
    church: {
      osmId: BUILDING_IDS.JAKOBSKIRCHE,
      name: 'St. Jakobskirche (1712/13 · Goethes Traukirche)',
      lat: 50.9834191,
      lon: 11.3274549,
      rotY: 3.62 * Math.PI / 180, // +3.62 deg ENE axis
      height: 47.4,
      skipOuterCollider: true
    },
    kassengewoelbe: {
      osmId: BUILDING_IDS.KASSENGEWOELBE,
      name: 'Kassengewölbe (Friedrich Schillers Begräbnisstätte)',
      lat: 50.9832483,
      lon: 11.3281872,
      rotY: 3.70 * Math.PI / 180,
      height: 6.4,
      skipOuterCollider: true
    },
    // Exact 13-vertex boundary polygon from OSM way/28382492 (Jakobskirchhof)
    boundary: [
      [50.983101, 11.326988], [50.983323, 11.326995], [50.983549, 11.326988],
      [50.983578, 11.327749], [50.983584, 11.327925], [50.983584, 11.328051],
      [50.983518, 11.328049], [50.983529, 11.328195], [50.983524, 11.328196],
      [50.983287, 11.328230], [50.983238, 11.328233], [50.983208, 11.328261],
      [50.983166, 11.327770]
    ],
    // Exact gate openings along the perimeter wall
    gates: [
      { id: 'west_torhaus', lat: 50.983323, lon: 11.326995, width: 3.4, type: 'torhaus' },
      { id: 'south_gate', lat: 50.983166, lon: 11.327770, width: 3.2, type: 'steps' },
      { id: 'north_gate', lat: 50.983578, lon: 11.327749, width: 2.8, type: 'steps' }
    ],
    // Exact OSM footpaths inside Jakobskirchhof [lat0, lon0, lat1, lon1, kind, width]
    paths: [
      // West gate to church west & south portals (sett)
      [50.983323, 11.326995, 50.983325, 11.327032, 'sett', 2.4],
      [50.983325, 11.327032, 50.983331, 11.327124, 'sett', 2.4],
      [50.983331, 11.327124, 50.983406, 11.327118, 'sett', 2.4],
      [50.983406, 11.327118, 50.983408, 11.327180, 'sett', 2.5],
      [50.983331, 11.327124, 50.983292, 11.327128, 'sett', 2.3],
      [50.983292, 11.327128, 50.983311, 11.327496, 'sett', 2.3],
      [50.983311, 11.327496, 50.983367, 11.327495, 'sett', 2.5],
      [50.983311, 11.327496, 50.983327, 11.327765, 'sett', 2.4],
      // South gate to north gate spine (sett & gravel)
      [50.983166, 11.327770, 50.983212, 11.327768, 'sett', 2.6],
      [50.983212, 11.327768, 50.983327, 11.327765, 'sett', 2.4],
      [50.983327, 11.327765, 50.983497, 11.327754, 'sett', 2.2],
      [50.983497, 11.327754, 50.983513, 11.327752, 'sett', 2.2],
      [50.983513, 11.327752, 50.983578, 11.327749, 'gravel', 2.2],
      // East loop around Kassengewölbe & Choir (sett)
      [50.983212, 11.327768, 50.983240, 11.328102, 'sett', 2.2],
      [50.983240, 11.328102, 50.983372, 11.328082, 'sett', 2.0],
      [50.983372, 11.328082, 50.983446, 11.328069, 'sett', 2.0],
      [50.983446, 11.328069, 50.983476, 11.328017, 'sett', 2.0],
      [50.983476, 11.328017, 50.983494, 11.327870, 'sett', 2.0],
      [50.983494, 11.327870, 50.983497, 11.327754, 'sett', 2.0],
      // North church gravel walk
      [50.983406, 11.327118, 50.983459, 11.327114, 'sett', 2.0],
      [50.983459, 11.327114, 50.983490, 11.327161, 'sett', 2.0],
      [50.983490, 11.327161, 50.983513, 11.327752, 'gravel', 1.9],
      // SW corner gravel loop
      [50.983325, 11.327032, 50.983230, 11.327032, 'gravel', 1.8],
      [50.983230, 11.327032, 50.983169, 11.327082, 'gravel', 1.8]
    ],
    // Exact 8 OSM wooden park benches inside Jakobskirchhof
    benches: [
      { lat: 50.983199, lon: 11.327021, yaw: 1.45 },
      { lat: 50.983162, lon: 11.327054, yaw: 0.85 },
      { lat: 50.983500, lon: 11.327129, yaw: -0.25 },
      { lat: 50.983462, lon: 11.327089, yaw: 1.55 },
      { lat: 50.983409, lon: 11.327090, yaw: 1.55 },
      { lat: 50.983333, lon: 11.327715, yaw: 3.10 },
      { lat: 50.983327, lon: 11.327609, yaw: 3.10 },
      { lat: 50.983211, lon: 11.327385, yaw: 0.05 }
    ],
    // Exact 4 OSM white wooden waste baskets
    bins: [
      [50.983181, 11.327037], [50.983146, 11.327054],
      [50.983329, 11.327633], [50.983486, 11.327097]
    ],
    // Exact 18 OSM broadleaved mature trees inside Jakobskirchhof [lat, lon, canopyRadius]
    trees: [
      [50.983327, 11.327267, 4.4], [50.983232, 11.327322, 5.1],
      [50.983277, 11.327556, 4.8], [50.983362, 11.327697, 4.3],
      [50.983460, 11.327882, 5.2], [50.983136, 11.327233, 5.0],
      [50.983155, 11.327110, 4.7], [50.983346, 11.327023, 5.4],
      [50.983292, 11.327075, 4.9], [50.983238, 11.327078, 4.4],
      [50.983173, 11.327587, 5.0], [50.983176, 11.327690, 4.6],
      [50.983191, 11.327871, 4.9], [50.983194, 11.328007, 4.8],
      [50.983448, 11.328168, 4.5], [50.983339, 11.328191, 4.3],
      [50.983533, 11.327222, 4.6], [50.983537, 11.327455, 4.7]
    ],
    // Exact georeferenced hero graves & memorials
    namedGraves: [
      { id: 'cranach', lat: 50.983347, lon: 11.327314, kind: 'cranach', title: 'LUCAS CRANACH D. Ä.', sub: '1472 – 1553 · HOFMALER' },
      { id: 'christiane', lat: 50.983249, lon: 11.327310, kind: 'christiane', title: 'CHRISTIANE VON GOETHE', sub: 'GEB. VULPIUS · 1765 – 1816' },
      { id: 'neumark', lat: 50.983260, lon: 11.327001, kind: 'neumark', title: 'GEORG NEUMARK', sub: '1621 – 1681 · LIEDDICHTER' },
      { id: 'musaeus', lat: 50.983268, lon: 11.327465, kind: 'column', title: 'J. K. A. MUSÄUS', sub: '1735 – 1787 · VOLKSMÄRCHEN' },
      { id: 'obelisk_south', lat: 50.983245, lon: 11.327665, kind: 'obelisk', title: 'JAKOBSKIRCHHOF', sub: 'RUHESTÄTTE SEIT 1530' },
      { id: 'bach_twins', lat: 50.983392, lon: 11.327945, kind: 'stele', title: 'J. S. BACHS ZWILLINGE', sub: 'BEIGESETZT 1713' },
      { id: 'mieding', lat: 50.983192, lon: 11.327440, kind: 'urn', title: 'J. M. MIEDING', sub: '1725 – 1782 · GOETHES GEDICHT' }
    ]
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------------------------------------------------------------------------
  // StaticMeshBatcher — Low-Draw-Call Geometry Batching by PBR Material
  // ---------------------------------------------------------------------------
  function createStaticBatcher(THREE) {
    const buckets = new Map();
    const mat4 = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const scl = new THREE.Vector3();
    const v3 = new THREE.Vector3();
    const n3 = new THREE.Vector3();
    const nMat = new THREE.Matrix3();
    const unitBox = new THREE.BoxGeometry(1, 1, 1);

    function getBucket(mat) {
      let b = buckets.get(mat);
      if (!b) {
        b = { mat, pos: [], nor: [], uv: [], idx: [], vCount: 0 };
        buckets.set(mat, b);
      }
      return b;
    }

    function appendTransformed(mat, geo, matrix) {
      const b = getBucket(mat);
      const pAttr = geo.attributes.position;
      const nAttr = geo.attributes.normal;
      const uAttr = geo.attributes.uv;
      const idxAttr = geo.index;
      nMat.getNormalMatrix(matrix);
      const base = b.vCount;
      for (let i = 0; i < pAttr.count; i++) {
        v3.fromBufferAttribute(pAttr, i).applyMatrix4(matrix);
        b.pos.push(v3.x, v3.y, v3.z);
        n3.fromBufferAttribute(nAttr, i).applyMatrix3(nMat).normalize();
        b.nor.push(n3.x, n3.y, n3.z);
        if (uAttr) b.uv.push(uAttr.getX(i), uAttr.getY(i));
        else b.uv.push(0, 0);
      }
      if (idxAttr) {
        for (let i = 0; i < idxAttr.count; i++) b.idx.push(base + idxAttr.getX(i));
      } else {
        for (let i = 0; i < pAttr.count; i++) b.idx.push(base + i);
      }
      b.vCount += pAttr.count;
    }

    function addBox(mat, x0, x1, y0, y1, z0, z1, uvScale = 0.25) {
      const sx = Math.abs(x1 - x0), sy = Math.abs(y1 - y0), sz = Math.abs(z1 - z0);
      if (sx < 1e-4 || sy < 1e-4 || sz < 1e-4) return;
      pos.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
      quat.identity();
      scl.set(sx, sy, sz);
      mat4.compose(pos, quat, scl);
      const b = getBucket(mat);
      const pAttr = unitBox.attributes.position;
      const nAttr = unitBox.attributes.normal;
      const idxAttr = unitBox.index;
      const base = b.vCount;
      for (let i = 0; i < pAttr.count; i++) {
        v3.fromBufferAttribute(pAttr, i).applyMatrix4(mat4);
        b.pos.push(v3.x, v3.y, v3.z);
        const nx = nAttr.getX(i), ny = nAttr.getY(i), nz = nAttr.getZ(i);
        b.nor.push(nx, ny, nz);
        if (Math.abs(ny) > 0.5) b.uv.push(v3.x * uvScale, v3.z * uvScale);
        else if (Math.abs(nx) > 0.5) b.uv.push(v3.z * uvScale, v3.y * uvScale);
        else b.uv.push(v3.x * uvScale, v3.y * uvScale);
      }
      for (let i = 0; i < idxAttr.count; i++) b.idx.push(base + idxAttr.getX(i));
      b.vCount += pAttr.count;
    }

    function addCenteredBox(mat, cx, cy, cz, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
      if (sx < 1e-4 || sy < 1e-4 || sz < 1e-4) return;
      pos.set(cx, cy, cz);
      euler.set(rx, ry, rz, 'YXZ');
      quat.setFromEuler(euler);
      scl.set(sx, sy, sz);
      mat4.compose(pos, quat, scl);
      appendTransformed(mat, unitBox, mat4);
    }

    function addCyl(mat, cx, cy, cz, rTop, rBot, h, segs = 12, rx = 0, ry = 0, rz = 0) {
      const g = new THREE.CylinderGeometry(rTop, rBot, h, segs);
      pos.set(cx, cy, cz);
      euler.set(rx, ry, rz, 'YXZ');
      quat.setFromEuler(euler);
      scl.set(1, 1, 1);
      mat4.compose(pos, quat, scl);
      appendTransformed(mat, g, mat4);
      g.dispose();
    }

    function addTriQuad(mat, p0, p1, p2, p3, uvScale = 0.25, uvOffset = 0) {
      const b = getBucket(mat);
      const base = b.vCount;
      const e1x = p1[0] - p0[0], e1y = p1[1] - p0[1], e1z = p1[2] - p0[2];
      const e2x = p2[0] - p0[0], e2y = p2[1] - p0[1], e2z = p2[2] - p0[2];
      let nx = e1y * e2z - e1z * e2y;
      let ny = e1z * e2x - e1x * e2z;
      let nz = e1x * e2y - e1y * e2x;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      const pts = [p0, p1, p2, p3];
      const wLen = Math.hypot(e1x, e1y, e1z) * uvScale;
      const hLen = Math.hypot(p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]) * uvScale;
      const uvs = [[uvOffset, 0], [uvOffset + wLen, 0], [uvOffset + wLen, hLen], [uvOffset, hLen]];
      for (let i = 0; i < 4; i++) {
        b.pos.push(pts[i][0], pts[i][1], pts[i][2]);
        b.nor.push(nx, ny, nz);
        b.uv.push(uvs[i][0], uvs[i][1]);
      }
      b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      b.vCount += 4;
    }

    function addTri(mat, p0, p1, p2, uvScale = 0.25) {
      const b = getBucket(mat);
      const base = b.vCount;
      const e1x = p1[0] - p0[0], e1y = p1[1] - p0[1], e1z = p1[2] - p0[2];
      const e2x = p2[0] - p0[0], e2y = p2[1] - p0[1], e2z = p2[2] - p0[2];
      let nx = e1y * e2z - e1z * e2y;
      let ny = e1z * e2x - e1x * e2z;
      let nz = e1x * e2y - e1y * e2x;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      const pts = [p0, p1, p2];
      for (let i = 0; i < 3; i++) {
        b.pos.push(pts[i][0], pts[i][1], pts[i][2]);
        b.nor.push(nx, ny, nz);
        b.uv.push((pts[i][0] + pts[i][2]) * uvScale, pts[i][1] * uvScale);
      }
      b.idx.push(base, base + 1, base + 2);
      b.vCount += 3;
    }

    function flush(targetGroup, disposables) {
      for (const b of buckets.values()) {
        if (!b.vCount) continue;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
        g.setIndex(b.idx);
        g.computeBoundingSphere();
        const m = new THREE.Mesh(g, b.mat);
        const isGlass = !!b.mat.transparent;
        m.castShadow = !isGlass;
        m.receiveShadow = true;
        if (isGlass) m.renderOrder = 2;
        targetGroup.add(m);
        disposables.push(g);
      }
      buckets.clear();
      unitBox.dispose();
    }

    return { addBox, addCenteredBox, addCyl, addTriQuad, addTri, appendTransformed, flush };
  }

  // ---------------------------------------------------------------------------
  // High-Resolution Procedural PBR Material & CanvasTexture Pool (Zero 404s!)
  // ---------------------------------------------------------------------------
  function createMaterialPool(THREE, maxAnisotropy) {
    const textures = [];
    const materials = [];
    const aniso = Math.min(8, Math.max(1, maxAnisotropy || 4));

    function makeCanvasTex(w, h, drawFn, wrap = true) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      drawFn(ctx, w, h);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = aniso;
      if (wrap) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
      } else {
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
      }
      textures.push(tex);
      return tex;
    }

    function stdMat(opts) {
      const m = new THREE.MeshStandardMaterial(opts);
      materials.push(m);
      return m;
    }

    // 1. Warm Golden-Ochre Baroque Stucco (St. Jakobskirche exterior — calibrated to photos!)
    const ochreTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#d7ad5c';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1713);
      for (let i = 0; i < 4200; i++) {
        const d = (r() - 0.5) * 28;
        ctx.fillStyle = `rgba(${Math.round(212 + d)},${Math.round(166 + d * 0.85)},${Math.round(84 + d * 0.65)},0.18)`;
        ctx.fillRect(r() * w, r() * h, 2 + r() * 8, 2 + r() * 6);
      }
      // Subtle warm trowel sweeps & plaster patina
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = r() > 0.5 ? 'rgba(242,216,154,0.09)' : 'rgba(154,112,48,0.08)';
        ctx.beginPath();
        ctx.ellipse(r() * w, r() * h, 14 + r() * 34, 6 + r() * 16, r() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 2. Cream-Yellow Kassengewölbe Stucco (Photo 0:53)
    const kassenStuccoTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#e4cf8c';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1805);
      for (let i = 0; i < 1800; i++) {
        const d = (r() - 0.5) * 24;
        ctx.fillStyle = `rgba(${Math.round(224 + d)},${Math.round(202 + d)},${Math.round(134 + d * 0.8)},0.18)`;
        ctx.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 5);
      }
    });

    // 3. Pale Carved Thüringer Sandstone (pilasters, portals, window frames, epitaphs)
    const sandstoneTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#dfd2b5';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1553);
      for (let y = 0; y < h; y += 32) {
        const ox = ((y / 32) % 2) * 32;
        for (let x = -32; x < w; x += 64) {
          const sh = (r() - 0.5) * 18;
          ctx.fillStyle = `rgb(${Math.round(222 + sh)},${Math.round(209 + sh)},${Math.round(179 + sh)})`;
          ctx.fillRect(x + ox + 1, y + 1, 62, 30);
        }
      }
      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = r() > 0.5 ? 'rgba(130,115,92,0.12)' : 'rgba(248,242,226,0.14)';
        ctx.fillRect(r() * w, r() * h, 2 + r() * 4, 1 + r() * 3);
      }
    });

    // 4. Weathered Rubble Limestone Perimeter Wall (Jakobskirchhof — Photos 0:13, 0:15, 0:18)
    const wallStoneTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#9b917d';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1530);
      let y = 0;
      while (y < h) {
        const rh = 18 + Math.floor(r() * 18);
        let x = -Math.floor(r() * 30);
        while (x < w) {
          const rw = 28 + Math.floor(r() * 44);
          const v = 148 + Math.floor((r() - 0.5) * 42);
          const warm = Math.floor(r() * 16);
          ctx.fillStyle = `rgb(${v + warm},${v + Math.floor(warm * 0.6)},${v - 10})`;
          ctx.fillRect(x + 2, y + 2, rw - 3, rh - 3);
          if (r() < 0.14) {
            ctx.fillStyle = 'rgba(72,94,54,0.22)';
            ctx.fillRect(x + 3, y + rh - 6, rw - 6, 4);
          }
          x += rw;
        }
        y += rh;
      }
    });

    // 5. Authentic Thüringer Dark-Slate Shingles (Nave Roof, Octagonal Belfry & Spire)
    const slateTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#363c46';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1712);
      const rows = 24, cols = 12;
      const rh = h / rows, cw = w / cols;
      for (let row = 0; row < rows; row++) {
        const ox = (row % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const sh = 50 + Math.floor(r() * 26);
          ctx.fillStyle = `rgb(${sh},${sh + 5},${sh + 14})`;
          ctx.beginPath();
          ctx.roundRect(col * cw + ox + 1.5, row * rh + 1, cw - 3, rh - 1.5, [0, 0, 5, 5]);
          ctx.fill();
          ctx.strokeStyle = 'rgba(20,24,30,0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    });

    // 6. Red-Brown Clay Beaver-Tail Roof Tiles (Kassengewölbe — Photo 0:53)
    const clayTileTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#8b442d';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1715);
      const rows = 16, cols = 10;
      const rh = h / rows, cw = w / cols;
      for (let row = 0; row < rows; row++) {
        const ox = (row % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const d = Math.floor((r() - 0.5) * 26);
          ctx.fillStyle = `rgb(${144 + d},${70 + Math.floor(d * 0.5)},${45 + Math.floor(d * 0.35)})`;
          ctx.fillRect(col * cw + ox + 1, row * rh + 1, cw - 2, rh - 2);
        }
      }
    });

    // 7. Classicist Alabaster-White Interior Plaster (1817 Coudray — Photos 1:08, 1:19, 1:22)
    const interiorWhiteTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f2ede3';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1817);
      for (let i = 0; i < 1200; i++) {
        const d = (r() - 0.5) * 12;
        ctx.fillStyle = `rgba(${Math.round(240 + d)},${Math.round(234 + d)},${Math.round(222 + d)},0.25)`;
        ctx.fillRect(r() * w, r() * h, 3 + r() * 5, 3 + r() * 5);
      }
    });

    // 8. Classicist Empore Gallery Parapet Texture (White Frame + Warm Golden-Ochre Recessed Panels!)
    const emporePanelTex = makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f1ebe0';
      ctx.fillRect(0, 0, w, h);
      // Top & bottom moulded cornice bands
      ctx.fillStyle = '#dfd2b3';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 24, w, 24);
      ctx.fillStyle = '#c4a664';
      ctx.fillRect(0, 24, w, 6);
      ctx.fillRect(0, h - 30, w, 6);
      // Two classicist recessed golden-ochre panels per repeat
      for (let i = 0; i < 2; i++) {
        const px = 22 + i * 256, pw = 212, py = 46, ph = h - 92;
        ctx.fillStyle = '#c9ae72';
        ctx.fillRect(px - 4, py - 4, pw + 8, ph + 8);
        ctx.fillStyle = '#e2c98d';
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#f7f2e8';
        ctx.lineWidth = 4;
        ctx.strokeRect(px + 8, py + 8, pw - 16, ph - 16);
      }
    });

    // 9. Honey-Oak Pew & Floor Timber + Aged Structural Oak
    const honeyWoodTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#9c7344';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1823);
      for (let y = 0; y < h; y += 16) {
        const sh = (r() - 0.5) * 20;
        ctx.fillStyle = `rgb(${Math.round(154 + sh)},${Math.round(112 + sh * 0.7)},${Math.round(66 + sh * 0.5)})`;
        ctx.fillRect(0, y, w, 15);
        for (let i = 0; i < 18; i++) {
          ctx.fillStyle = 'rgba(72,44,18,0.16)';
          ctx.fillRect(0, y + r() * 15, w, 1.2);
        }
      }
    });

    const darkOakTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4e3724';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1631);
      for (let y = 0; y < h; y += 20) {
        const sh = (r() - 0.5) * 16;
        ctx.fillStyle = `rgb(${Math.round(78 + sh)},${Math.round(54 + sh * 0.7)},${Math.round(35 + sh * 0.5)})`;
        ctx.fillRect(0, y, w, 19);
        for (let i = 0; i < 12; i++) {
          ctx.fillStyle = 'rgba(28,16,8,0.22)';
          ctx.fillRect(0, y + r() * 19, w, 1.4);
        }
      }
    });

    // 10. Worn Nave Sandstone Flagstone Floor
    const flagstoneTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#b9b09c';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1168);
      for (let y = 0; y < h; y += 64) {
        for (let x = 0; x < w; x += 64) {
          const d = (r() - 0.5) * 18;
          ctx.fillStyle = `rgb(${Math.round(196 + d)},${Math.round(187 + d)},${Math.round(166 + d)})`;
          ctx.fillRect(x + 2, y + 2, 60, 60);
        }
      }
    });

    // 11. Cobblestone Sett & Fine Gravel & Ivy Groundcover
    const cobbleTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#676865';
      ctx.fillRect(0, 0, w, h);
      const rng = mulberry32(99423);
      for (let row = -1; row < 38; row++) {
        const y = row * 14;
        for (let col = -1; col < 35; col++) {
          const x = col * 15 + (row % 2) * 7.5;
          const v = Math.round(115 + rng() * 24);
          ctx.fillStyle = `rgb(${v + 3},${v + 2},${v})`;
          ctx.beginPath();
          ctx.roundRect(x + 0.8, y + 0.8, 13.4, 12.4, 2.4);
          ctx.fill();
        }
      }
      const paths = [];
      // Offset the centers on alternating rows to reproduce segmental paving fans.
      for (let row = -1; row <= 2; row++) {
        for (let col = -1; col <= 2; col++) {
          paths.push([col * w / 2 + (row % 2) * w / 4, (row + 1) * h / 2 + 72]);
        }
      }
      for (const [cx, cy] of paths) {
        for (let r = 18; r < 314; r += 16) {
          const count = Math.ceil(1.38 * r / 18);
          for (let i = 0; i < count; i++) {
            const a = -2.26 + 1.38 * i / count, b = -2.26 + 1.38 * (i + 1) / count;
            const margin = 1.1 / r;
            const v = 132 + Math.round(rng() * 34);
            ctx.fillStyle = `rgb(${v + 2},${v + 2},${v - 3})`;
            ctx.beginPath();
            ctx.arc(cx, cy, r + 13.8, a + margin, b - margin);
            ctx.arc(cx, cy, r, b - margin, a + margin, true);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    });

    const gravelTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#c8bd9e';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(7711);
      for (let i = 0; i < 3200; i++) {
        const v = 178 + Math.floor((r() - 0.5) * 52);
        ctx.fillStyle = `rgb(${v + 8},${v + 2},${v - 14})`;
        ctx.fillRect(r() * w, r() * h, 2, 2);
      }
    });

    const ivyTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#25431e';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(5522);
      for (let i = 0; i < 900; i++) {
        const g = 70 + Math.floor(r() * 58);
        ctx.fillStyle = `rgb(${Math.floor(g * 0.45)},${g},${Math.floor(g * 0.35)})`;
        ctx.beginPath();
        ctx.ellipse(r() * w, r() * h, 5 + r() * 6, 3 + r() * 4, r() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 12. Multi-Pane Baroque Church Window Glass Texture
    const windowGlassTex = makeCanvasTex(256, 512, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#46586e');
      grad.addColorStop(0.5, '#2b3847');
      grad.addColorStop(1, '#1e2733');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Warm interior light sheen in lower panes
      ctx.fillStyle = 'rgba(248,220,160,0.14)';
      ctx.fillRect(14, 14, w - 28, h - 28);
      // White leaded mullions
      ctx.strokeStyle = '#ebe4d5';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.lineWidth = 4;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(i * w / 4, 0); ctx.lineTo(i * w / 4, h); ctx.stroke();
      }
      for (let j = 1; j < 7; j++) {
        ctx.beginPath(); ctx.moveTo(0, j * h / 7); ctx.lineTo(w, j * h / 7); ctx.stroke();
      }
    }, false);

    // 13. Lucas Cranach d.Ä. Carved Renaissance Sandstone Portrait Epitaph (Photo 1:02!)
    const cranachReliefTex = makeCanvasTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#c5b899';
      ctx.fillRect(0, 0, w, h);
      // Arched niche recess
      ctx.fillStyle = '#9f9174';
      ctx.beginPath();
      ctx.moveTo(26, h - 115);
      ctx.lineTo(26, 128);
      ctx.arc(w * 0.5, 128, w * 0.5 - 26, Math.PI, 0);
      ctx.lineTo(w - 26, h - 115);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#dfd3b6';
      ctx.lineWidth = 10;
      ctx.stroke();
      // Carved portrait figure of bearded elder Cranach in Renaissance robe
      ctx.fillStyle = '#d3c6a7';
      ctx.beginPath(); ctx.arc(w * 0.5, 160, 28, 0, Math.PI * 2); ctx.fill();
      // Long beard
      ctx.fillStyle = '#b9ab8b';
      ctx.beginPath(); ctx.moveTo(w * 0.5 - 22, 174); ctx.lineTo(w * 0.5 + 22, 174); ctx.lineTo(w * 0.5, 224); ctx.closePath(); ctx.fill();
      // Fur-trimmed cloak & palette/coat-of-arms
      ctx.fillStyle = '#cbc0a1';
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - 48, 200); ctx.lineTo(w * 0.5 + 48, 200);
      ctx.lineTo(w * 0.5 + 58, 376); ctx.lineTo(w * 0.5 - 58, 376);
      ctx.closePath(); ctx.fill();
      // Inscription tablet at base
      ctx.fillStyle = '#8b7e65';
      ctx.fillRect(24, h - 102, w - 48, 78);
      ctx.fillStyle = '#f2ead4';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('LUCAS CRANACH', w * 0.5, h - 72);
      ctx.font = '14px Georgia, serif';
      ctx.fillText('PICTOR CELERRIMUS', w * 0.5, h - 50);
      ctx.fillText('1472 – 1553', w * 0.5, h - 32);
    }, false);

    // 14. Generic Carved Baroque Sandstone Epitaph Texture (Photos 0:23, 0:40)
    const epitaphTex = makeCanvasTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#cbbd9f';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#8d7f66';
      ctx.lineWidth = 8;
      ctx.strokeRect(18, 24, w - 36, h - 48);
      // Top oval cartouche / Baroque crest
      ctx.fillStyle = '#b4a688';
      ctx.beginPath(); ctx.ellipse(w * 0.5, 92, 54, 42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e3d8be'; ctx.lineWidth = 4; ctx.stroke();
      // Inscribed Latin/German epitaph lines
      ctx.fillStyle = '#736752';
      for (let y = 175; y < h - 75; y += 22) {
        const lw = (y % 44 === 0) ? w - 92 : w - 120;
        ctx.fillRect((w - lw) * 0.5, y, lw, 5);
      }
    }, false);

    // Helper for crisp readable bronze/stone commemorative plaques (unmirrored!)
    function makePlaqueMat(lines, bgHex = '#2a241d', fgHex = '#e6ca86', borderHex = '#b38c40') {
      const tex = makeCanvasTex(512, 256, (ctx, w, h) => {
        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = borderHex;
        ctx.lineWidth = 10;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.lineWidth = 2;
        ctx.strokeRect(20, 20, w - 40, h - 40);
        ctx.fillStyle = fgHex;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const n = lines.length;
        for (let i = 0; i < n; i++) {
          ctx.font = i === 0 ? 'bold 30px Georgia, serif' : (i === 1 ? '22px Georgia, serif' : '18px Georgia, serif');
          const y = (h / (n + 1)) * (i + 1);
          ctx.fillText(lines[i], w * 0.5, y, w - 56);
        }
      }, false);
      return stdMat({ map: tex, roughness: 0.45, metalness: 0.35 });
    }

    const plasterTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d8d5c9';
      ctx.fillRect(0, 0, w, h);
      const rng = mulberry32(1712);
      for (let i = 0; i < 3400; i++) {
        ctx.fillStyle = rng() < 0.53 ? '#5147390b' : '#fffaf017';
        ctx.fillRect(rng() * w, rng() * h, 1 + rng() * 4, 1 + rng() * 3);
      }
    });
    const paneTex = makeCanvasTex(128, 256, (ctx, w, h) => {
      const rng = mulberry32(1834);
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 4; col++) {
          const x = col * w / 4, y = row * h / 9;
          const v = Math.round(115 - row * 4 + rng() * 22);
          ctx.fillStyle = `rgb(${v},${v + 14},${v + 24})`;
          ctx.fillRect(x, y, w / 4, h / 9 + 1);
          ctx.fillStyle = '#d8d8ca';
          ctx.fillRect(x, y, 2, h / 9 + 1);
          ctx.fillRect(x, y, w / 4, 2);
          ctx.fillStyle = '#c9daeb31';
          ctx.fillRect(x + 2, y + 2, w / 4 - 3, 5);
        }
      }
    }, false);
    const foliageTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      const rng = mulberry32(601);
      for (let i = 0; i < 295; i++) {
        const angle = rng() * Math.PI * 2, radius = Math.sqrt(rng()) * 108;
        const x = w / 2 + Math.cos(angle) * radius;
        const y = h / 2 + Math.sin(angle) * radius * 0.9;
        const length = 9 + 15 * rng();
        const v = 65 + Math.round(68 * rng());
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle + (rng() - 0.5) * 2.8);
        ctx.fillStyle = `rgb(${Math.round(v * 0.68)},${v},${Math.round(v * 0.44)})`;
        ctx.beginPath();
        ctx.moveTo(-length * 0.66, 0);
        ctx.quadraticCurveTo(-length * 0.03, -length * 0.64, length, 0);
        ctx.quadraticCurveTo(length * 0.14, length * 0.46, -length * 0.66, 0);
        ctx.fill();
        ctx.restore();
      }
    }, false);

    const barkTex = makeCanvasTex(128, 256, (ctx, w, h) => {
      const rng = mulberry32(713);
      ctx.fillStyle = '#584b3e';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 165; i++) {
        let x = rng() * w;
        ctx.beginPath();
        ctx.moveTo(x, -6);
        for (let y = 0; y <= h + 8; y += 14) {
          x += (rng() - 0.5) * 6.1;
          ctx.lineTo(x, y);
        }
        ctx.lineWidth = 0.35 + rng() * 2.2;
        ctx.strokeStyle = rng() < 0.57 ? '#31291f67' : '#9d8b7352';
        ctx.stroke();
      }
    });
    const lawnTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      const rng = mulberry32(1530);
      ctx.fillStyle = '#67734c';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) {
        const x = rng() * w, y = rng() * h, radius = 8 + rng() * 37;
        const shade = ctx.createRadialGradient(x, y, 0, x, y, radius);
        shade.addColorStop(0, rng() < 0.52 ? '#88956151' : '#454d2b58');
        shade.addColorStop(1, '#66674d00');
        ctx.fillStyle = shade;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      for (let i = 0; i < 9700; i++) {
        ctx.fillStyle = rng() < 0.57 ? '#38452a4d' : '#a9a16c6e';
        ctx.fillRect(rng() * w, rng() * h, 1 + rng() * 3, 1 + rng() * 3);
      }
    });

    const pool = {
      navePlaster: stdMat({ map: plasterTex, roughness: 0.95 }),
      lesene: stdMat({ map: plasterTex, color: 0xe7c69a, roughness: 0.94 }),
      glazing: stdMat({ map: paneTex, roughness: 0.36, emissive: 0x9eb7cc, emissiveMap: paneTex, emissiveIntensity: 0.20 }),
      lawn: stdMat({ map: lawnTex, roughness: 1 }),
      foliage: stdMat({ map: foliageTex, side: THREE.DoubleSide, alphaTest: 0.29, roughness: 1 }),
      galleryTrim: stdMat({ color: 0xc3ac7f, roughness: 0.78 }),
      ochreStucco: stdMat({ map: ochreTex, roughness: 0.88, metalness: 0.0 }),
      kassenStucco: stdMat({ map: kassenStuccoTex, roughness: 0.86, metalness: 0.0 }),
      sandstone: stdMat({ map: sandstoneTex, roughness: 0.84, metalness: 0.02 }),
      sandstoneDark: stdMat({ map: sandstoneTex, color: 0xbba98c, roughness: 0.90, metalness: 0.02 }),
      wallStone: stdMat({ map: wallStoneTex, roughness: 0.92, metalness: 0.0 }),
      slate: stdMat({ map: slateTex, side: THREE.DoubleSide, roughness: 0.68, metalness: 0.14 }),
      clayTile: stdMat({ map: clayTileTex, roughness: 0.78, metalness: 0.04 }),
      interiorWhite: stdMat({ map: interiorWhiteTex, roughness: 0.84, metalness: 0.0 }),
      emporePanel: stdMat({ map: emporePanelTex, roughness: 0.78, metalness: 0.02 }),
      ochreAccent: stdMat({ color: 0xd9ba72, roughness: 0.72, metalness: 0.08 }),
      honeyWood: stdMat({ map: honeyWoodTex, roughness: 0.68, metalness: 0.02 }),
      darkOak: stdMat({ map: darkOakTex, roughness: 0.76, metalness: 0.04 }),
      portalDoorBlueGrey: stdMat({ color: 0x62707a, roughness: 0.62, metalness: 0.08 }),
      flagstone: stdMat({ map: flagstoneTex, roughness: 0.86, metalness: 0.02 }),
      cobble: stdMat({ map: cobbleTex, roughness: 0.90, metalness: 0.02, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
      gravel: stdMat({ map: gravelTex, roughness: 0.94, metalness: 0.0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
      ivy: stdMat({ map: ivyTex, roughness: 0.88, metalness: 0.0 }),
      windowGlass: stdMat({ map: windowGlassTex, roughness: 0.18, metalness: 0.28, transparent: true, opacity: 0.88 }),
      towerGlass: stdMat({ color: 0xb5c6cf, roughness: 0.26, metalness: 0.01,
        transparent: true, opacity: 0.21, depthWrite: false, side: THREE.DoubleSide }),
      towerLouver: stdMat({ color: 0x7d817c, roughness: 0.88 }),
      candleWax: stdMat({ color: 0xf2dfa8, roughness: 0.81 }),
      clearGlass: stdMat({ color: 0x9ab4c8, roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.34, depthWrite: false }),
      crimsonVelvet: stdMat({ color: 0x7c181f, roughness: 0.92, metalness: 0.02 }),
      altarLinen: stdMat({ color: 0xf7f4ed, roughness: 0.88, metalness: 0.0 }),
      alabasterSculpture: stdMat({ color: 0xf6f1e4, roughness: 0.42, metalness: 0.08 }),
      gildedGold: stdMat({ color: 0xe2b84c, roughness: 0.24, metalness: 0.5 }),
      organTin: stdMat({ color: 0xd0d5da, roughness: 0.22, metalness: 0.86 }),
      wroughtIron: stdMat({ color: 0x26292e, roughness: 0.46, metalness: 0.78 }),
      bellBronze1964: stdMat({ color: 0x9b7a48, roughness: 0.32, metalness: 0.84 }),
      bellBronze1631: stdMat({ color: 0x6d745a, roughness: 0.38, metalness: 0.74 }),
      candleGlow: stdMat({ color: 0xffe49c, emissive: 0xffaa38, emissiveIntensity: 1.6, roughness: 0.3 }),
      cranachRelief: stdMat({ map: cranachReliefTex, roughness: 0.84, metalness: 0.02 }),
      epitaph: stdMat({ map: epitaphTex, roughness: 0.86, metalness: 0.02 }),
      darkGranite: stdMat({ color: 0x3b3e42, roughness: 0.56, metalness: 0.12 }),
      bark: stdMat({ map: barkTex, roughness: 0.95 }),
      roseWhite: stdMat({ color: 0xf2ece2, roughness: 0.75, metalness: 0.0 }),
      makePlaqueMat,
      dispose() {
        for (const t of textures) t.dispose();
        for (const m of materials) m.dispose();
        textures.length = 0;
        materials.length = 0;
      }
    };
    return pool;
  }

  // ---------------------------------------------------------------------------
  // Local-Space Walkable Building Kit (Floors, Slopes, Colliders, Doors, Ropes)
  // ---------------------------------------------------------------------------
  function createSiteKit(THREE, { id, cx, baseY, cz, rotY, mats, registerWalkableQuad, registerInteriorCollider }) {
    const group = new THREE.Group();
    group.name = `Jakob_${id}`;
    group.position.set(cx, baseY, cz);
    group.rotation.y = rotY;

    const batch = createStaticBatcher(THREE);
    const disposables = [];
    const doors = [];
    const interactables = [];

    const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
    const ux = cosR, uz = -sinR; // local +X in world XZ
    const vx = sinR, vz = cosR;  // local +Z in world XZ

    function toWorld(lx, lz) {
      return { wx: cx + lx * ux + lz * vx, wz: cz + lx * uz + lz * vz };
    }

    function toLocal(wx, wz) {
      const dx = wx - cx, dz = wz - cz;
      return { lx: dx * ux + dz * uz, lz: dx * vx + dz * vz };
    }

    function regFloor(x0, x1, z0, z1, yLocal0, yLocal1 = yLocal0, slopeAxis = 'flat', wheelchairAllowed = true, allowBelowTerrain = false) {
      const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
      const minZ = Math.min(z0, z1), maxZ = Math.max(z0, z1);
      const { wx, wz } = toWorld((minX + maxX) * 0.5, (minZ + maxZ) * 0.5);
      const q = {
        cx: wx, cz: wz, ux, uz, vx, vz,
        halfU: (maxX - minX) * 0.5,
        halfV: (maxZ - minZ) * 0.5,
        y0: baseY + yLocal0,
        y1: baseY + yLocal1,
        slopeAxis,
        wheelchairAllowed,
        kind: 'jakob_floor',
        multiStory: true,
        allowBelowTerrain
      };
      if (typeof registerWalkableQuad === 'function') registerWalkableQuad(q);
      return q;
    }

    function regWallCollider(x0, x1, y0, y1, z0, z1, extra) {
      const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
      const minZ = Math.min(z0, z1), maxZ = Math.max(z0, z1);
      const { wx, wz } = toWorld((minX + maxX) * 0.5, (minZ + maxZ) * 0.5);
      const col = Object.assign({
        cx: wx, cz: wz, ux, uz, vx, vz,
        halfU: Math.max(0.06, (maxX - minX) * 0.5),
        halfV: Math.max(0.06, (maxZ - minZ) * 0.5),
        yMin: baseY + Math.min(y0, y1),
        yMax: baseY + Math.max(y0, y1),
        jakobId: id
      }, extra || {});
      if (typeof registerInteriorCollider === 'function') registerInteriorCollider(col);
      return col;
    }

    function addWall(mat, x0, x1, y0, y1, z0, z1, collide = true, uvScale = 0.25) {
      batch.addBox(mat, x0, x1, y0, y1, z0, z1, uvScale);
      if (collide) regWallCollider(x0, x1, y0, y1, z0, z1);
    }

    function addSlab(mat, x0, x1, z0, z1, yTop, thick = 0.22, walkable = true, wheelchair = true, allowBelow = false) {
      batch.addBox(mat, x0, x1, yTop - thick, yTop, z0, z1);
      if (walkable) regFloor(x0, x1, z0, z1, yTop, yTop, 'flat', wheelchair, allowBelow);
    }

    // Physical steps + continuous walkable sloped quad.
    // Convention: for axis === 'u', yAtMin is at minX and yAtMax is at maxX.
    //             for axis === 'v', yAtMin is at minZ and yAtMax is at maxZ.
    function addStairFlight(x0, x1, z0, z1, yAtMin, yAtMax, axis = 'u', mat = mats.honeyWood, nSteps = 0, stringerThick = 0.14) {
      const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
      const minZ = Math.min(z0, z1), maxZ = Math.max(z0, z1);
      const rise = Math.abs(yAtMax - yAtMin);
      const steps = nSteps || Math.max(3, Math.min(18, Math.round(rise / 0.175)));
      const dy = (yAtMax - yAtMin) / steps;
      for (let i = 0; i < steps; i++) {
        const yStepTop = yAtMin + (i + (dy >= 0 ? 1 : 0)) * dy;
        const yStepBot = yStepTop - Math.max(0.16, Math.abs(dy) + stringerThick);
        if (axis === 'u') {
          const sx0 = minX + (maxX - minX) * (i / steps);
          const sx1 = minX + (maxX - minX) * ((i + 1) / steps);
          batch.addBox(mat, sx0, sx1, yStepBot, yStepTop, minZ, maxZ);
        } else {
          const sz0 = minZ + (maxZ - minZ) * (i / steps);
          const sz1 = minZ + (maxZ - minZ) * ((i + 1) / steps);
          batch.addBox(mat, minX, maxX, yStepBot, yStepTop, sz0, sz1);
        }
      }
      regFloor(minX, maxX, minZ, maxZ, yAtMin, yAtMax, axis, false, false);
    }

    // Double door oriented along X (axis='x', faces ±Z) or along Z (axis='z', faces ±X)
    function addDoubleDoor({ doorId, x, y, z, width, height, axis = 'x', swingDir = 1, mat, label }) {
      const leafW = width * 0.5 - 0.03;
      const thick = 0.09;
      const gL = new THREE.Group();
      const gR = new THREE.Group();
      const geo = (axis === 'x')
        ? new THREE.BoxGeometry(leafW, height, thick)
        : new THREE.BoxGeometry(thick, height, leafW);
      const handleGeo = (axis === 'x')
        ? new THREE.BoxGeometry(0.05, 0.24, 0.16)
        : new THREE.BoxGeometry(0.16, 0.24, 0.05);
      disposables.push(geo, handleGeo);

      const mL = new THREE.Mesh(geo, mat);
      const mR = new THREE.Mesh(geo, mat);
      const hL = new THREE.Mesh(handleGeo, mats.gildedGold);
      const hR = new THREE.Mesh(handleGeo, mats.gildedGold);
      mL.castShadow = mR.castShadow = true;
      mL.receiveShadow = mR.receiveShadow = true;

      if (axis === 'x') {
        gL.position.set(x - width * 0.5, y, z);
        gR.position.set(x + width * 0.5, y, z);
        mL.position.set(leafW * 0.5, height * 0.5, 0);
        mR.position.set(-leafW * 0.5, height * 0.5, 0);
        hL.position.set(leafW - 0.14, 1.12, 0);
        hR.position.set(-leafW + 0.14, 1.12, 0);
      } else {
        gL.position.set(x, y, z - width * 0.5);
        gR.position.set(x, y, z + width * 0.5);
        mL.position.set(0, height * 0.5, leafW * 0.5);
        mR.position.set(0, height * 0.5, -leafW * 0.5);
        hL.position.set(0, 1.12, leafW - 0.14);
        hR.position.set(0, 1.12, -leafW + 0.14);
      }
      if (mat === mats.portalDoorBlueGrey) {
        const panel = new THREE.BoxGeometry(leafW * 0.73, height / 3 - 0.12, 0.032);
        disposables.push(panel);
        for (const [hinge, sign] of [[gL, 1], [gR, -1]]) {
          for (const face of [-1, 1]) {
            for (let row = 0; row < 3; row++) {
              const insert = new THREE.Mesh(panel, mats.portalDoorBlueGrey);
              insert.position.set(sign * leafW * 0.5, (row + 0.5) * height / 3, face * 0.052);
              if (axis === 'z') {
                insert.rotation.y = Math.PI / 2;
                [insert.position.x, insert.position.z] = [insert.position.z, insert.position.x];
              }
              insert.receiveShadow = true;
              hinge.add(insert);
            }
          }
        }
      }
      gL.add(mL, hL);
      gR.add(mR, hR);
      group.add(gL, gR);

      const { wx, wz } = toWorld(x, z);
      const collider = (axis === 'x')
        ? regWallCollider(x - width * 0.5, x + width * 0.5, y, y + height, z - 0.16, z + 0.16, { doorId })
        : regWallCollider(x - 0.16, x + 0.16, y, y + height, z - width * 0.5, z + width * 0.5, { doorId });
      const d = { id: doorId, label, wx, wz, yWorld: baseY + y, open: false, angle: 0, swingDir, gL, gR, collider };
      doors.push(d);
      return d;
    }

    function addInteractable({ id: intId, lx, ly, lz, radius = 2.6, promptFn, onInteract }) {
      const { wx, wz } = toWorld(lx, lz);
      interactables.push({ id: intId, wx, wz, yWorld: baseY + ly, radius, promptFn, onInteract });
    }

    return {
      group, batch, disposables, doors, interactables, toWorld, toLocal,
      regFloor, regWallCollider, addWall, addSlab, addStairFlight, addDoubleDoor, addInteractable
    };
  }

  // ---------------------------------------------------------------------------
  // 1. ST. JAKOBSKIRCHE (way/148460213) — Baroque Exterior + Classicist Interior
  //    + Walkable Sakristei + 3 Emporen + Ascendable Tower & 3 Working Bells
  // ---------------------------------------------------------------------------
  function buildJakobskirche(THREE, ctx, spec, bellCtrl) {
    const [cx, cz] = ctx.llToXZ(spec.lat, spec.lon);
    const baseY = ctx.groundY(cx, cz);
    const m = ctx.mats;
    const kit = createSiteKit(THREE, {
      id: 'Jakobskirche',
      cx, baseY, cz, rotY: spec.rotY,
      mats: m,
      registerWalkableQuad: ctx.registerWalkableQuad,
      registerInteriorCollider: ctx.registerInteriorCollider
    });
    const { group, batch, disposables, addWall, addSlab, addStairFlight, addDoubleDoor, regFloor, regWallCollider, addInteractable } = kit;

    // Exact OSM-aligned local bounds (matching way/148460213 within 0.01 m)
    const TX0 = -19.31, TX1 = -12.90, TZ0 = -3.65, TZ1 = 4.01;
    const TXC = (TX0 + TX1) * 0.5; // -16.105
    const TZC = (TZ0 + TZ1) * 0.5; // +0.18
    const NX0 = -12.90, NX1 = 8.78, NZ0 = -5.52, NZ1 = 6.00;
    const NZC = (NZ0 + NZ1) * 0.5; // +0.24
    const WALL_T = 0.48;
    const NAVE_H = 12.60;
    const RIDGE_H = 20.40;
    const FLOOR_Y = 0.28;
    const CHANCEL_Y = 0.58;
    const EMP_Y = [3.30, 6.30, 9.30];

    const naveWinX = [-10.1, -6.1, -2.1, 2.4, 6.1];
    const naveWindows = [
      { y0: 2.90, y1: 3.78, width: 1.42 },
      { y0: 5.85, y1: 10.83, width: 1.60 }
    ];
    const paneGeo = new THREE.PlaneGeometry(1, 1);
    disposables.push(paneGeo);

    function addNaveWindowBay(x, zOut, side, { y0, y1, width }) {
      const half = width / 2, height = y1 - y0;
      const zTrim = zOut + side * 0.08;
      const outward = Math.min(zOut - side * 0.17, zTrim);
      const inward = Math.max(zOut - side * 0.17, zTrim);
      batch.addBox(m.lesene, x - half - 0.12, x - half + 0.03, y0, y1, outward, inward);
      batch.addBox(m.lesene, x + half - 0.03, x + half + 0.12, y0, y1, outward, inward);
      batch.addBox(m.lesene, x - half - 0.12, x + half + 0.12, y1 - 0.025, y1 + 0.13, outward, inward);
      batch.addBox(m.lesene, x - half - 0.15, x + half + 0.15, y0 - 0.12, y0 + 0.035, outward - 0.03, inward + 0.03);
      for (const face of [-1, 1]) {
        const pane = new THREE.Mesh(paneGeo, m.glazing);
        pane.position.set(x, (y0 + y1) / 2, zOut - side * 0.19 + face * 0.003);
        pane.rotation.y = face > 0 ? 0 : Math.PI;
        pane.scale.set(width + 0.028, height + 0.028, 1);
        pane.receiveShadow = true;
        group.add(pane);
      }
      batch.addBox(m.interiorWhite, x - half, x + half, y0 - 0.025, y0 + 0.045,
        Math.min(zOut - side * WALL_T, zOut - side * 0.18), Math.max(zOut - side * WALL_T, zOut - side * 0.18));
      const zFrame = zOut - side * 0.16;
      batch.addBox(m.altarLinen, x - 0.028, x + 0.028, y0, y1, zFrame - 0.028, zFrame + 0.028);
      if (height > 2) {
        for (const y of [y0 + height / 3, y0 + height * 2 / 3]) {
          batch.addBox(m.altarLinen, x - half, x + half, y - 0.03, y + 0.03, zFrame - 0.028, zFrame + 0.028);
        }
      }
    }

    // =========================================================================
    // A. GROUNDED STONE PLINTH & FOUNDATION (prevents floating on Jakobshügel)
    // =========================================================================
    batch.addBox(m.sandstoneDark, TX0 - 0.14, TX1 + 0.10, -2.0, 0.20, TZ0 - 0.14, TZ1 + 0.14, 0.3);
    batch.addBox(m.sandstoneDark, NX0 - 0.05, NX1 + 0.12, -2.0, 0.20, NZ0 - 0.12, NZ1 + 0.12, 0.3);
    batch.addBox(m.sandstoneDark, NX1 - 0.10, 18.62, -2.0, 0.78, -6.76, -6.40, 0.3);
    batch.addBox(m.sandstoneDark, 18.30, 18.62, -2.0, 0.78, -6.40, -0.50, 0.3);
    batch.addBox(m.sandstoneDark, NX1 - 0.10, 17.56, -2.0, 0.78, -0.58, 3.51, 0.3);
    for (const [x0, x1, z0, z1] of [
      [TX0 - 0.14, TX0 + 0.20, TZ0 - 0.14, -1.05],
      [TX0 - 0.14, TX0 + 0.20, 1.07, TZ1 + 0.14],
      [TX0, TX1, TZ0 - 0.14, TZ0 + 0.20],
      [TX0, TX1, TZ1 - 0.20, TZ1 + 0.14],
      [NX0 - 0.05, NX1 + 0.12, NZ0 - 0.12, NZ0 + 0.20],
      [NX0, 1.30, NZ1 - 0.20, NZ1 + 0.12],
      [3.50, NX1, NZ1 - 0.20, NZ1 + 0.12]
    ]) {
      batch.addBox(m.sandstoneDark, x0, x1, 0.20, 0.85, z0, z1, 0.3);
    }

    // =========================================================================
    // B. MAIN NAVE EXTERIOR & INTERIOR SHELL (Golden-Ochre Baroque / Classicist White)
    // =========================================================================
    // Ground floor nave slab (walkable everywhere!)
    addSlab(m.flagstone, NX0 + 0.05, NX1 - 0.15, NZ0 + WALL_T, NZ1 - WALL_T, FLOOR_Y, 0.36, true, true, true);
    for (let i = 0; i < 27; i++) {
      const x = NX0 + 0.18 + i * 0.57;
      const seam = i % 2 === 0 ? 0.53 : 0.73;
      batch.addBox(m.sandstoneDark, x, x + 0.559, FLOOR_Y, FLOOR_Y + 0.012, -0.83, -0.83 + seam, 0.62);
      batch.addBox(m.sandstoneDark, x, x + 0.559, FLOOR_Y, FLOOR_Y + 0.012, -0.82 + seam, 1.28, 0.62);
    }
    // Raised Chancel platform (x = +3.55..+8.30, y = 0.58m) + 2 walkable sandstone steps
    addSlab(m.flagstone, 3.55, NX1 - WALL_T, NZ0 + WALL_T, NZ1 - WALL_T, CHANCEL_Y, 0.34, true, true, false);
    addStairFlight(2.85, 3.55, NZ0 + 1.2, NZ1 - 1.2, FLOOR_Y, CHANCEL_Y, 'u', m.sandstone, 2);

    // South Nave Wall (z = +6.00) with South Main Portal opening at x = +1.30..+3.50
    // Exterior ochre skin + interior alabaster plaster skin
    function addSplitWallZ(x0, x1, y0, y1, zOut, sideSign, collide = true) {
      const zIn = zOut - sideSign * WALL_T;
      const zMid = (zOut + zIn) * 0.5;
      batch.addBox(m.navePlaster, x0, x1, y0, y1, Math.min(zOut, zMid), Math.max(zOut, zMid), 0.22);
      batch.addBox(m.interiorWhite, x0, x1, y0, y1, Math.min(zIn, zMid), Math.max(zIn, zMid), 0.22);
      if (collide) regWallCollider(x0, x1, y0, y1, Math.min(zOut, zIn), Math.max(zOut, zIn));
    }

    // Cut the glazing bays out of the side walls without opening player collision.
    function buildNaveSide(zOut, sideSign) {
      const south = sideSign > 0;
      const [low, high] = naveWindows;
      const middleGaps = naveWinX.filter(x => !south || x !== 2.4)
        .map(x => [x - low.width / 2, x + low.width / 2]);
      const doorGap = south ? [[1.30, 3.50]] : [];
      const bands = [
        [0.20, low.y0, doorGap],
        [low.y0, 3.05, [...middleGaps, ...doorGap].sort((a, b) => a[0] - b[0])],
        [3.05, low.y1, middleGaps],
        [low.y1, high.y0, []],
        [high.y0, high.y1, naveWinX.map(x => [x - high.width / 2, x + high.width / 2])],
        [high.y1, NAVE_H, []]
      ];
      for (const [y0, y1, gaps] of bands) {
        let start = NX0;
        for (const [left, right] of gaps) {
          addSplitWallZ(start, left, y0, y1, zOut, sideSign, false);
          start = right;
        }
        addSplitWallZ(start, NX1, y0, y1, zOut, sideSign, false);
      }
      const zIn=zOut-sideSign*WALL_T;
      const z0=Math.min(zOut,zIn),z1=Math.max(zOut,zIn);
      if (south) {
        regWallCollider(NX0,1.30,0.20,NAVE_H,z0,z1);
        regWallCollider(1.30,3.50,3.05,NAVE_H,z0,z1);
        regWallCollider(3.50,NX1,0.20,NAVE_H,z0,z1);
      } else {
        regWallCollider(NX0,NX1,0.20,NAVE_H,z0,z1);
      }
    }
    buildNaveSide(NZ1,+1);
    buildNaveSide(NZ0,-1);

    // East Nave Wall (x = +8.78) with Sakristei doorway opening at z = [-4.45, -2.85], y = [0.58, 2.85]
    function addSplitWallX(y0, y1, z0, z1, xOut, sideSign, collide = true) {
      const xIn = xOut - sideSign * WALL_T;
      const xMid = (xOut + xIn) * 0.5;
      batch.addBox(m.ochreStucco, Math.min(xOut, xMid), Math.max(xOut, xMid), y0, y1, z0, z1, 0.22);
      batch.addBox(m.interiorWhite, Math.min(xIn, xMid), Math.max(xIn, xMid), y0, y1, z0, z1, 0.22);
      if (collide) regWallCollider(Math.min(xOut, xIn), Math.max(xOut, xIn), y0, y1, z0, z1);
    }
    addSplitWallX(0.20, NAVE_H, NZ0, -4.45, NX1, +1, true);
    addSplitWallX(2.88, NAVE_H, -4.45, -2.85, NX1, +1, true);
    addSplitWallX(0.20, NAVE_H, -2.85, NZ1, NX1, +1, true);

    // West Nave-to-Tower Wall (x = -12.90) — flanking wings beyond tower width + openings for Nave Arch & 3 Emporen!
    // North wing outside tower: z ∈ [-5.52, -3.65]
    addSplitWallX(0.20, NAVE_H, NZ0, TZ0, NX0, -1, true);
    // South wing outside tower: z ∈ [+4.01, +6.00]
    addSplitWallX(0.20, NAVE_H, TZ1, NZ1, NX0, -1, true);

    // Continuous flat lesenes and a stepped eave separate the white plaster bays.
    for (const [z, side] of [[NZ0, -1], [NZ1, 1]]) {
      for (const x of [NX0 + 0.30, -8.13, -4.10, 0.15, 4.42, NX1 - 0.29]) {
        const width = x === NX0 + 0.30 || x === NX1 - 0.29 ? 0.58 : 0.52;
        const trim = z + side * 0.12;
        batch.addBox(m.lesene, x - width / 2, x + width / 2, 0.85, NAVE_H, Math.min(z, trim), Math.max(z, trim));
      }
      for (const [y, height, depth] of [[12.12, 0.13, 0.17], [12.26, 0.13, 0.24], [12.40, 0.20, 0.38]]) {
        const trim = z + side * depth;
        batch.addBox(m.lesene, NX0 - 0.18, NX1 + 0.18, y, y + height, Math.min(z, trim), Math.max(z, trim));
      }
      for (const x of naveWinX) {
        for (const [i, window] of naveWindows.entries()) {
          if (side > 0 && x === 2.4 && i === 0) continue;
          addNaveWindowBay(x, z, side, window);
        }
      }
    }

    // Moulded segmental south portal with a recessed blue-grey door.
    const portalZ = NZ1 + 0.11;
    for (const x of [1.18, 3.62]) {
      batch.addBox(m.lesene, x - 0.16, x + 0.16, 0.22, 3.05, NZ1 - 0.01, portalZ + 0.12);
      batch.addBox(m.sandstone, x - 0.19, x + 0.19, 0.20, 0.53, NZ1 - 0.01, portalZ + 0.15);
    }
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 16, b = (i + 1) * Math.PI / 16;
      const point = (angle, radius, rise, z) => [2.4 + Math.cos(angle) * radius, 3.04 + Math.sin(angle) * rise, z];
      batch.addTriQuad(m.lesene, point(b, 1.06, 0.29, portalZ), point(a, 1.06, 0.29, portalZ),
        point(a, 1.38, 0.59, portalZ), point(b, 1.38, 0.59, portalZ));
      batch.addTriQuad(m.sandstone, point(b, 1.06, 0.29, NZ1 - 0.22), point(a, 1.06, 0.29, NZ1 - 0.22),
        point(a, 1.06, 0.29, portalZ), point(b, 1.06, 0.29, portalZ));
    }
    // Walkable sandstone entry steps at South Portal
    addStairFlight(1.10, 3.70, NZ1 + 0.02, NZ1 + 1.15, FLOOR_Y, -0.05, 'v', m.sandstone, 3);
    addSlab(m.flagstone, 1.30, 3.50, NZ1 - WALL_T - 0.02, NZ1 + 0.03, FLOOR_Y, 0.20, true, true, true);
    addDoubleDoor({
      doorId: 'jakob_south_portal', x: 2.40, y: FLOOR_Y, z: NZ1 - 0.18,
      width: 2.16, height: 2.74, axis: 'x', swingDir: -1,
      mat: m.portalDoorBlueGrey, label: 'Südportal Jakobskirche'
    });

    // High Pitched Baroque Dark-Slate Gable Roof (y = 12.60 -> 20.40, matching Photos 0:05, 1:00, 1:11!)
    const overX = 0.36, overZ = 0.56;
    // South & North roof slopes (double-sided outer slate + inner timber underside)
    batch.addTriQuad(m.slate, [NX0 - overX, NAVE_H, NZ1 + overZ], [NX1 + overX, NAVE_H, NZ1 + overZ], [NX1 + overX, RIDGE_H, NZC], [NX0 - overX, RIDGE_H, NZC], 0.28);
    batch.addTriQuad(m.slate, [NX1 + overX, NAVE_H, NZ0 - overZ], [NX0 - overX, NAVE_H, NZ0 - overZ], [NX0 - overX, RIDGE_H, NZC], [NX1 + overX, RIDGE_H, NZC], 0.28);
    // Ridge lead/slate cap
    batch.addBox(m.slate, NX0 - overX, NX1 + overX, RIDGE_H - 0.12, RIDGE_H + 0.18, NZC - 0.18, NZC + 0.18);
    // East & West ochre-plastered gable triangles (Photo 1:00 shows prominent tall ochre East Gable!)
    batch.addTri(m.ochreStucco, [NX1, NAVE_H, NZ1 + overZ], [NX1, NAVE_H, NZ0 - overZ], [NX1, RIDGE_H, NZC], 0.22);
    batch.addTri(m.ochreStucco, [NX0, NAVE_H, NZ0 - overZ], [NX0, NAVE_H, NZ1 + overZ], [NX0, RIDGE_H, NZC], 0.22);
    // East gable oval attic window + sandstone coping
    batch.addCyl(m.sandstone, NX1 + 0.06, 15.8, NZC, 0.72, 0.72, 0.16, 14, 0, 0, Math.PI * 0.5);
    batch.addCyl(m.windowGlass, NX1 + 0.11, 15.8, NZC, 0.54, 0.54, 0.12, 14, 0, 0, Math.PI * 0.5);
    // Slate-clad shed dormers, with low glazed faces and sloped caps.
    for (const x of [-8.2, -2.2, 3.8]) {
      for (const side of [-1, 1]) {
        const back = NZC + side * 2.38, front = NZC + side * 4.12;
        const cap = [[x - 0.72, 16.37, front], [x + 0.72, 16.37, front],
          [x + 0.72, 17.47, back], [x - 0.72, 17.47, back]];
        batch.addTriQuad(m.slate, ...(side > 0 ? cap : cap.reverse()), 0.42);
        for (const off of [-0.62, 0.62]) {
          const cheek = [[x + off, 15.18, front], [x + off, 17.47, back], [x + off, 16.37, front]];
          batch.addTri(m.slate, ...(side * off < 0 ? cheek.reverse() : cheek), 0.47);
        }
        batch.addBox(m.slate, x - 0.64, x + 0.64, 15.17, 16.38, Math.min(front, front - side * 0.10), Math.max(front, front - side * 0.10));
        const pane = new THREE.Mesh(paneGeo, m.glazing);
        pane.position.set(x, 15.98, front + side * 0.022);
        pane.rotation.y = side > 0 ? 0 : Math.PI;
        pane.scale.set(0.82, 0.54, 1);
        pane.receiveShadow = true;
        group.add(pane);
      }
    }
    // Flat Coffered Classicist Nave Ceiling (y = 12.35m, matching Photos 1:08, 1:19, 1:22!)
    batch.addBox(m.interiorWhite, NX0 + 0.35, NX1 - 0.35, 12.22, 12.55, NZ0 + 0.35, NZ1 - 0.35);
    // Decorative Classicist ceiling beams & coving cornice
    for (let bx = -10.5; bx <= 7.0; bx += 3.5) {
      batch.addBox(m.ochreAccent, bx - 0.18, bx + 0.18, 12.04, 12.24, NZ0 + 0.42, NZ1 - 0.42);
    }

    // =========================================================================
    // C. EAST CHOIR ANNEX & NE WEX-KAPELLE / SAKRISTEI (Goethes Trauzimmer!)
    //    Exact OSM L-footprint: NE [8.78..18.54, -6.68..-0.58] & SE [8.78..17.48, -0.58..+3.43]
    //    Matches Photos 0:26, 0:29, 1:00!
    // =========================================================================
    const SAK_H = 5.45;
    const SAK_RIDGE = 8.95;
    // Walkable floor inside Sakristei (Goethes Trauzimmer, y = CHANCEL_Y = 0.58m)
    addSlab(m.honeyWood, NX1 - 0.15, 18.08, -6.22, -0.95, CHANCEL_Y, 0.34, true, true, false);
    // Sakristei interactive oak door from NE Chancel
    addDoubleDoor({
      doorId: 'jakob_sakristei', x: NX1 - 0.22, y: CHANCEL_Y, z: -3.65,
      width: 1.54, height: 2.26, axis: 'z', swingDir: 1,
      mat: m.darkOak, label: 'Sakristei (Goethes Trauzimmer, 1806)'
    });
    // Sakristei outer walls (North z=-6.68, East x=+18.54, South internal partition z=-0.58, West join x=+8.78)
    addSplitWallZ(NX1, 18.54, 0.20, SAK_H, -6.68, -1, true);
    addSplitWallX(0.20, SAK_H, -6.68, -0.58, 18.54, +1, true);
    addSplitWallZ(NX1 - 0.05, 18.54, 0.20, SAK_H, -0.58, +1, true);
    // Close the return between the recessed nave and the north wall.
    addWall(m.navePlaster,NX1,NX1+WALL_T,0.20,SAK_H,-6.20,NZ0,true);
    // Interior vaulted plaster ceiling inside Sakristei
    batch.addBox(m.interiorWhite, NX1 + 0.10, 18.12, 4.75, 5.10, -6.25, -0.92);

    // SE East Choir Annex (x = 8.78..17.48, z = -0.58..+3.43 — Photo 1:00)
    addWall(m.ochreStucco, NX1 - 0.05, 17.48, 0.20, SAK_H, 2.95, 3.43, true, 0.22);
    addWall(m.ochreStucco, 17.00, 17.48, 0.20, SAK_H, -0.58, 3.43, true, 0.22);

    // Paired Yellow-Sandstone Corinthian Pilasters & Barred Arched Window on NE Wex-Kapelle (Photo 0:26!)
    for (const [px, pz] of [[18.54, -6.30], [18.54, -5.65], [18.54, -1.50], [18.54, -0.88], [17.95, -6.68], [9.20, -6.68]]) {
      batch.addBox(m.sandstone, px - 0.24, px + 0.24, 0.55, SAK_H - 0.35, pz - 0.24, pz + 0.24);
      batch.addBox(m.sandstone, px - 0.32, px + 0.32, SAK_H - 0.42, SAK_H - 0.05, pz - 0.32, pz + 0.32); // capital
    }
    // Moulded Baroque cornice wrapping entire East Annex
    batch.addBox(m.sandstone, NX1 - 0.10, 18.78, SAK_H - 0.26, SAK_H - 0.01, -6.92, -0.45);
    batch.addBox(m.sandstone, NX1 - 0.10, 18.78, SAK_H - 0.26, SAK_H - 0.01, -0.45, 3.66);

    // Arched Wrought-Iron-Barred Window on East Wall of Sakristei (directly from Photo 0:26!)
    batch.addBox(m.sandstone, 18.42, 18.68, 1.55, 4.15, -4.55, -2.75);
    batch.addBox(m.windowGlass, 18.12, 18.58, 1.72, 3.98, -4.35, -2.95, 0.4);
    for (let bz = -4.20; bz <= -3.10; bz += 0.22) {
      batch.addBox(m.wroughtIron, 18.56, 18.64, 1.72, 3.98, bz - 0.02, bz + 0.02);
    }
    for (let by = 2.05; by <= 3.70; by += 0.38) {
      batch.addBox(m.wroughtIron, 18.56, 18.64, by - 0.02, by + 0.02, -4.35, -2.95);
    }
    // North Sakristei Window & East Choir Window
    batch.addBox(m.sandstone, 12.80, 14.50, 1.65, 3.95, -6.78, -6.58);
    batch.addBox(m.windowGlass, 13.00, 14.30, 1.80, 3.80, -6.74, -6.30, 0.4);
    batch.addBox(m.sandstone, 17.38, 17.62, 1.75, 3.85, 0.70, 2.15);
    batch.addBox(m.windowGlass, 17.42, 17.56, 1.90, 3.70, 0.85, 2.00, 0.4);

    // Steep Dark-Slate Hipped Roof over East Annex (Photos 0:26, 0:29, 1:00)
    const arX0 = NX1 - 0.1, arX1 = 18.94, arZ0 = -7.06, arZ1 = 3.81;
    const arRX0 = NX1 - 0.1, arRX1 = 15.20, arRZ = -1.60;
    batch.addTriQuad(m.slate, [arX0, SAK_H, arZ1], [arX1, SAK_H, arZ1], [arRX1, SAK_RIDGE, arRZ], [arRX0, SAK_RIDGE, arRZ], 0.28);
    batch.addTriQuad(m.slate, [arX1, SAK_H, arZ0], [arX0, SAK_H, arZ0], [arRX0, SAK_RIDGE, arRZ], [arRX1, SAK_RIDGE, arRZ], 0.28);
    batch.addTri(m.slate, [arX1, SAK_H, arZ1], [arX1, SAK_H, arZ0], [arRX1, SAK_RIDGE, arRZ], 0.28);
    // Historic brick/slate chimney on Sakristei roof (Photo 0:26)
    batch.addBox(m.sandstoneDark, 12.1, 12.85, SAK_H + 1.5, SAK_RIDGE + 1.4, -5.2, -4.45);

    // Sakristei Interior Furnishings — Goethes Trauzimmer (19. Oktober 1806!)
    // Wainscoting + Wedding Table + Bible + Candlesticks + 2 Wedding Chairs + Brass Plaque
    batch.addBox(m.darkOak, NX1 + 0.05, 18.08, CHANCEL_Y, CHANCEL_Y + 1.15, -6.22, -6.12);
    batch.addBox(m.darkOak, NX1 + 0.05, 18.08, CHANCEL_Y, CHANCEL_Y + 1.15, -1.06, -0.96);
    // Historic Wedding Table centered at x=14.6, z=-3.6
    batch.addBox(m.darkOak, 13.75, 15.45, CHANCEL_Y + 0.78, CHANCEL_Y + 0.86, -4.15, -3.05);
    batch.addBox(m.altarLinen, 13.82, 15.38, CHANCEL_Y + 0.86, CHANCEL_Y + 0.89, -4.08, -3.12);
    for (const [lx, lz] of [[13.85, -4.05], [15.35, -4.05], [13.85, -3.15], [15.35, -3.15]]) {
      batch.addBox(m.darkOak, lx - 0.05, lx + 0.05, CHANCEL_Y, CHANCEL_Y + 0.78, lz - 0.05, lz + 0.05);
    }
    // Open Wedding Register Bible + 2 Brass Candlesticks on table
    batch.addBox(m.darkOak, 14.35, 14.85, CHANCEL_Y + 0.89, CHANCEL_Y + 0.96, -3.82, -3.38);
    batch.addBox(m.altarLinen, 14.39, 14.81, CHANCEL_Y + 0.95, CHANCEL_Y + 0.99, -3.78, -3.42);
    for (const cz2 of [-3.92, -3.28]) {
      batch.addCyl(m.gildedGold, 15.05, CHANCEL_Y + 1.06, cz2, 0.03, 0.08, 0.34, 10);
      batch.addCyl(m.altarLinen, 15.05, CHANCEL_Y + 1.32, cz2, 0.025, 0.025, 0.22, 8);
      batch.addCyl(m.candleGlow, 15.05, CHANCEL_Y + 1.46, cz2, 0.015, 0.03, 0.08, 8);
    }
    // Two period wedding chairs for Johann Wolfgang von Goethe & Christiane Vulpius
    for (const cz2 of [-4.55, -2.65]) {
      batch.addBox(m.darkOak, 14.30, 14.85, CHANCEL_Y + 0.44, CHANCEL_Y + 0.50, cz2 - 0.26, cz2 + 0.26);
      batch.addBox(m.crimsonVelvet, 14.34, 14.81, CHANCEL_Y + 0.50, CHANCEL_Y + 0.54, cz2 - 0.22, cz2 + 0.22);
      const backZ = cz2 < -3.6 ? cz2 - 0.24 : cz2 + 0.24;
      batch.addBox(m.darkOak, 14.30, 14.85, CHANCEL_Y + 0.48, CHANCEL_Y + 1.08, backZ - 0.04, backZ + 0.04);
      for (const [cx2, cz3] of [[14.34, cz2 - 0.22], [14.81, cz2 - 0.22], [14.34, cz2 + 0.22], [14.81, cz2 + 0.22]]) {
        batch.addBox(m.darkOak, cx2 - 0.03, cx2 + 0.03, CHANCEL_Y, CHANCEL_Y + 0.44, cz3 - 0.03, cz3 + 0.03);
      }
    }
    // Commemorative Brass Plaque on Sakristei North Wall (facing South into room)
    const sakPlaqueMat = m.makePlaqueMat([
      'SAKRISTEI · GOETHES TRAUZIMMER',
      'Am 19. Oktober 1806 wurden hier',
      'Johann Wolfgang von Goethe & Christiane Vulpius',
      'durch Oberkonsistorialrat Günther getraut'
    ]);
    const sakPlaqueGeo = new THREE.PlaneGeometry(1.65, 0.82);
    disposables.push(sakPlaqueGeo);
    const sakPlaqueMesh = new THREE.Mesh(sakPlaqueGeo, sakPlaqueMat);
    sakPlaqueMesh.position.set(14.6, CHANCEL_Y + 1.85, -6.08);
    group.add(sakPlaqueMesh);

    // =========================================================================
    // D. 8 MONUMENTAL BAROQUE & RENAISSANCE SANDSTONE WALL EPITAPHS (Photos 0:23, 0:40, 1:02!)
    // =========================================================================
    const southEpitaphX = [-11.5, -8.3, -4.1, -0.1, 4.4, 7.6];
    for (let i = 0; i < southEpitaphX.length; i++) {
      const ex = southEpitaphX[i];
      const isCranach = (i === 1); // Directly behind Lucas Cranach d.Ä. grave (50.983347, 11.327314)!
      const ew = isCranach ? 1.24 : 1.02;
      const eh = isCranach ? 2.55 : 2.15 + (i % 2) * 0.28;
      // Stepped sandstone corbel shelf & framed relief slab
      batch.addBox(m.sandstoneDark, ex - ew * 0.56, ex + ew * 0.56, 0.20, 0.72, NZ1, NZ1 + 0.36);
      batch.addBox(m.sandstone, ex - ew * 0.54, ex + ew * 0.54, 0.72, 0.72 + eh + 0.14, NZ1, NZ1 + 0.26);
      // Curved/triangular Baroque pediment top
      batch.addBox(m.sandstone, ex - ew * 0.42, ex + ew * 0.42, 0.72 + eh + 0.14, 0.72 + eh + 0.44, NZ1, NZ1 + 0.30);
      // Unmirrored relief face plane
      const epGeo = new THREE.PlaneGeometry(ew - 0.08, eh);
      disposables.push(epGeo);
      const epMesh = new THREE.Mesh(epGeo, isCranach ? m.cranachRelief : m.epitaph);
      epMesh.position.set(ex, 0.72 + eh * 0.5, NZ1 + 0.27);
      group.add(epMesh);
    }
    for (const x of [-6.15, -2.05, 6.10]) {
      const z = NZ1 + 0.012;
      batch.addBox(m.wallStone, x - 0.48, x + 0.48, 0.35, 1.95, z, z + 0.043, 0.7);
      batch.addBox(m.lesene, x - 0.55, x - 0.48, 0.35, 1.99, z, z + 0.065);
      batch.addBox(m.lesene, x + 0.48, x + 0.55, 0.35, 1.99, z, z + 0.065);
      batch.addBox(m.lesene, x - 0.55, x + 0.55, 1.95, 2.04, z, z + 0.065);
    }
    // 2 North wall epitaphs
    for (const ex of [-8.2, -0.2]) {
      batch.addBox(m.sandstoneDark, ex - 0.55, ex + 0.55, 0.20, 0.70, NZ0 - 0.34, NZ0);
      batch.addBox(m.sandstone, ex - 0.52, ex + 0.52, 0.70, 2.88, NZ0 - 0.24, NZ0);
      const epGeo = new THREE.PlaneGeometry(0.92, 2.05);
      disposables.push(epGeo);
      const epMesh = new THREE.Mesh(epGeo, m.epitaph);
      epMesh.rotation.y = Math.PI;
      epMesh.position.set(ex, 1.78, NZ0 - 0.25);
      group.add(epMesh);
    }

    // =========================================================================
    // E. CLASSICIST INTERIOR (1817 Coudray — Photos 1:08, 1:16, 1:19, 1:22, 1:26)
    //    3 Walkable Umlaufende Emporen, 24 Pews, Kanzelaltar + Risen Christ,
    //    Schulze West Organ (1823/34) & Gerhard Böhm Choir Organ (1977)
    // =========================================================================
    // 1. Classicist Fluted Square Pillars & Slender Gallery Columns supporting all 3 Emporen
    const colXs = [-9.25, -5.65, -2.05, 1.55, 5.15];
    const colZs = [-2.45, 2.95];
    for (const px of colXs) {
      for (const pz of colZs) {
        // Ground-floor sturdy square Classicist pillar (y = 0.28..3.30) with ochre capital moulding
        addWall(m.interiorWhite, px - 0.24, px + 0.24, FLOOR_Y, EMP_Y[0], pz - 0.24, pz + 0.24, true);
        batch.addBox(m.galleryTrim, px - 0.30, px + 0.30, FLOOR_Y, FLOOR_Y + 0.24, pz - 0.30, pz + 0.30);
        batch.addBox(m.galleryTrim, px - 0.30, px + 0.30, EMP_Y[0] - 0.22, EMP_Y[0] + 0.04, pz - 0.30, pz + 0.30);
        // Slender upper gallery columns rising from Empore 1 -> Ceiling (12.22m)
        batch.addBox(m.interiorWhite, px - 0.16, px + 0.16, EMP_Y[0], 12.22, pz - 0.16, pz + 0.16);
        const trimZ = pz + (pz < 0 ? 0.246 : -0.246);
        for (const dx of [-0.17, 0.17]) {
          batch.addBox(m.galleryTrim, px + dx - 0.018, px + dx + 0.018, FLOOR_Y + 0.24, EMP_Y[0] - 0.19, trimZ - 0.012, trimZ + 0.012);
        }
        for (const ey of EMP_Y) {
          batch.addBox(m.ochreAccent, px - 0.23, px + 0.23, ey - 0.12, ey + 0.06, pz - 0.23, pz + 0.23);
        }
        // Warm wall-mounted brass sconce lantern on ground-floor pillars (Photo 1:19!)
        const sconceZ = pz < 0 ? pz + 0.30 : pz - 0.30;
        batch.addBox(m.gildedGold, px - 0.04, px + 0.04, 2.05, 2.28, Math.min(pz, sconceZ), Math.max(pz, sconceZ));
        batch.addCyl(m.candleGlow, px, 2.38, sconceZ, 0.09, 0.07, 0.22, 8);
      }
    }

    // 2. THREE WALKABLE STACKED UMLAUFENDE EMPOREN (Galleries 1, 2, 3!)
    const empWallNorth = NZ0 + WALL_T; // -5.04
    const empWallSouth = NZ1 - WALL_T; // +5.52
    const empWestX0 = NX0 + WALL_T;    // -12.42
    const empWestX1 = -9.08;
    const empEastEnd = 5.30;
    function addGalleryFront(y, z, side) {
      const panelBreaks = [empWestX1, -5.65, -2.05, 1.55, empEastEnd];
      const inner = z + side * 0.055;
      for (const [offset, height, projection] of [[-0.18, 0.13, 0.09], [-0.015, 0.07, 0.06], [0.91, 0.05, 0.045], [1.01, 0.09, 0.10]]) {
        const face = z + side * projection;
        batch.addBox(m.galleryTrim, empWestX1, empEastEnd, y + offset, y + offset + height,
          Math.min(z, face), Math.max(z, face));
      }
      for (let i = 1; i < panelBreaks.length; i++) {
        const left = panelBreaks[i - 1] + 0.16, right = panelBreaks[i] - 0.16;
        batch.addBox(m.galleryTrim, left, right, y + 0.17, y + 0.81, Math.min(z, inner), Math.max(z, inner));
        const panel = inner + side * 0.014;
        batch.addBox(m.interiorWhite, left + 0.048, right - 0.048, y + 0.22, y + 0.76,
          Math.min(inner, panel), Math.max(inner, panel));
      }
    }
    for (let li = 0; li < EMP_Y.length; li++) {
      const ey = EMP_Y[li];
      // West Empore floor (full width across west end of nave)
      addSlab(m.honeyWood, empWestX0, empWestX1, empWallNorth, empWallSouth, ey, 0.22, true, false, false);
      // North Empore floor
      addSlab(m.honeyWood, empWestX1, empEastEnd, empWallNorth, -2.35, ey, 0.22, true, false, false);
      // South Empore floor
      addSlab(m.honeyWood, empWestX1, empEastEnd, 2.85, empWallSouth, ey, 0.22, true, false, false);

      const soffit = ey - 0.23;
      batch.addBox(m.interiorWhite, empWestX0, empWestX1, soffit - 0.027, soffit, empWallNorth, empWallSouth);
      batch.addBox(m.interiorWhite, empWestX1, empEastEnd, soffit - 0.027, soffit, empWallNorth, -2.35);
      batch.addBox(m.interiorWhite, empWestX1, empEastEnd, soffit - 0.027, soffit, 2.85, empWallSouth);
      for (const z of [-2.35, 2.85]) {
        batch.addBox(m.galleryTrim, empWestX1, empEastEnd, soffit - 0.072, soffit, z - 0.078, z + 0.078);
      }
      if (li === 0) {
        for (const x of [-7.45, -3.85, -0.25, 3.35]) {
          for (const z of [-4.18, 4.67]) {
            batch.addCyl(m.galleryTrim, x, soffit - 0.055, z, 0.145, 0.17, 0.105, 12);
            batch.addCyl(m.candleGlow, x, soffit - 0.119, z, 0.127, 0.11, 0.04, 12);
          }
        }
      }

      // Classicist White + Golden-Ochre Panelled Balustrades (height 1.04 m) + Waist-High Colliders
      // North balustrade facing South into nave
      batch.addBox(m.interiorWhite, empWestX1, empEastEnd, ey - 0.18, ey + 1.02, -2.42, -2.26);
      addGalleryFront(ey, -2.26, 1);
      batch.addBox(m.interiorWhite, empWestX1, empEastEnd, ey + 1.02, ey + 1.09, -2.48, -2.20);
      regWallCollider(empWestX1, empEastEnd, ey, ey + 1.08, -2.44, -2.24);
      // South balustrade facing North into nave
      batch.addBox(m.interiorWhite, empWestX1, empEastEnd, ey - 0.18, ey + 1.02, 2.76, 2.92);
      addGalleryFront(ey, 2.76, -1);
      batch.addBox(m.interiorWhite, empWestX1, empEastEnd, ey + 1.02, ey + 1.09, 2.70, 2.98);
      regWallCollider(empWestX1, empEastEnd, ey, ey + 1.08, 2.74, 2.94);
      // West balustrade facing East toward Kanzelaltar
      batch.addBox(m.emporePanel, empWestX1 - 0.16, empWestX1, ey - 0.18, ey + 1.02, -2.35, 2.85, 0.45);
      batch.addBox(m.darkOak, empWestX1 - 0.22, empWestX1 + 0.06, ey + 1.02, ey + 1.09, -2.35, 2.85);
      regWallCollider(empWestX1 - 0.18, empWestX1 + 0.02, ey, ey + 1.08, -2.35, 2.85);
      // East end return railings on North & South galleries
      batch.addBox(m.emporePanel, empEastEnd - 0.16, empEastEnd, ey - 0.18, ey + 1.02, empWallNorth, -2.26, 0.45);
      regWallCollider(empEastEnd - 0.18, empEastEnd + 0.02, ey, ey + 1.08, empWallNorth, -2.26);
      batch.addBox(m.emporePanel, empEastEnd - 0.16, empEastEnd, ey - 0.18, ey + 1.02, 2.76, empWallSouth, 0.45);
      regWallCollider(empEastEnd - 0.18, empEastEnd + 0.02, ey, ey + 1.08, 2.76, empWallSouth);

      // Gallery Pews along North & South Emporen
      for (let gx = -7.8; gx <= 4.0; gx += 1.45) {
        // North gallery bench
        batch.addBox(m.honeyWood, gx - 0.56, gx + 0.56, ey + 0.42, ey + 0.48, -3.55, -3.12);
        batch.addBox(m.honeyWood, gx - 0.56, gx + 0.56, ey + 0.48, ey + 0.90, -3.60, -3.52);
        // South gallery bench
        batch.addBox(m.honeyWood, gx - 0.56, gx + 0.56, ey + 0.42, ey + 0.48, 3.62, 4.05);
        batch.addBox(m.honeyWood, gx - 0.56, gx + 0.56, ey + 0.48, ey + 0.90, 4.02, 4.10);
      }
    }

    // 3rd Empore Bach Commemorative Plaque (6. November 1713!)
    const bachPlaqueMat = m.makePlaqueMat([
      'OBERSTE EMPORE · J. S. BACH (1713)',
      'Kirchweihe am 6. November 1713',
      '„die Capelle benebst der Cantorey',
      'nahm die oberste Empor-Kirche ein“'
    ]);
    const bachPlaqueGeo = new THREE.PlaneGeometry(1.45, 0.72);
    disposables.push(bachPlaqueGeo);
    const bachPlaqueMesh = new THREE.Mesh(bachPlaqueGeo, bachPlaqueMat);
    bachPlaqueMesh.position.set(-4.0, EMP_Y[2] + 1.55, empWallNorth + 0.04);
    group.add(bachPlaqueMesh);

    // 3. 24 Honey-Oak Nave Church Pews (2 symmetric banks flanking central aisle — Photo 1:22!)
    for (let px = -9.6; px <= 1.4; px += 1.0) {
      // North pew bank (z = -4.25..-1.25)
      batch.addBox(m.honeyWood, px - 0.24, px + 0.20, FLOOR_Y + 0.44, FLOOR_Y + 0.50, -4.25, -1.25);
      batch.addBox(m.honeyWood, px - 0.26, px - 0.18, FLOOR_Y + 0.46, FLOOR_Y + 0.96, -4.25, -1.25);
      batch.addBox(m.darkOak, px - 0.28, px + 0.24, FLOOR_Y, FLOOR_Y + 1.00, -1.29, -1.21); // aisle cheek
      batch.addBox(m.darkOak, px - 0.28, px + 0.24, FLOOR_Y, FLOOR_Y + 1.00, -4.29, -4.21);
      // South pew bank (z = +1.70..+4.70) — leave gap at South Portal (x = +0.8..+2.0)
      if (px < 0.7) {
        batch.addBox(m.honeyWood, px - 0.24, px + 0.20, FLOOR_Y + 0.44, FLOOR_Y + 0.50, 1.70, 4.70);
        batch.addBox(m.honeyWood, px - 0.26, px - 0.18, FLOOR_Y + 0.46, FLOOR_Y + 0.96, 1.70, 4.70);
        batch.addBox(m.darkOak, px - 0.28, px + 0.24, FLOOR_Y, FLOOR_Y + 1.00, 1.66, 1.74);
        batch.addBox(m.darkOak, px - 0.28, px + 0.24, FLOOR_Y, FLOOR_Y + 1.00, 4.66, 4.74);
      }
    }
    // Gentle pew-block colliders leaving wide central aisle + side aisles + portal passage clear!
    regWallCollider(-9.8, 1.6, FLOOR_Y, FLOOR_Y + 1.0, -4.28, -1.24);
    regWallCollider(-9.8, 0.65, FLOOR_Y, FLOOR_Y + 1.0, 1.68, 4.72);

    // 4. MONUMENTAL 1817 KANZELALTAR & ASCENDING RISEN CHRIST (Photos 1:08, 1:19, 1:26!)
    const AX = 7.35, AZ = NZC; // Centered on East Chancel axis
    // Altar Table (stepped stone mensa + crisp white altar linen + altar crucifix + 4 brass candlesticks)
    addWall(m.sandstone, AX - 1.55, AX - 0.35, CHANCEL_Y, CHANCEL_Y + 1.02, AZ - 1.35, AZ + 1.35, true);
    batch.addBox(m.altarLinen, AX - 1.60, AX - 0.30, CHANCEL_Y + 1.02, CHANCEL_Y + 1.08, AZ - 1.40, AZ + 1.40);
    batch.addBox(m.crimsonVelvet, AX - 1.61, AX - 1.55, CHANCEL_Y + 0.22, CHANCEL_Y + 1.02, AZ - 0.72, AZ + 0.72); // antependium
    batch.addBox(m.gildedGold, AX - 1.62, AX - 1.59, CHANCEL_Y + 0.36, CHANCEL_Y + 0.86, AZ - 0.05, AZ + 0.05);
    batch.addBox(m.gildedGold, AX - 1.62, AX - 1.59, CHANCEL_Y + 0.64, CHANCEL_Y + 0.72, AZ - 0.22, AZ + 0.22);
    // Altar Crucifix & 4 Brass Candlesticks with warm glowing flames
    batch.addBox(m.gildedGold, AX - 0.96, AX - 0.88, CHANCEL_Y + 1.08, CHANCEL_Y + 1.92, AZ - 0.04, AZ + 0.04);
    batch.addBox(m.gildedGold, AX - 0.96, AX - 0.88, CHANCEL_Y + 1.62, CHANCEL_Y + 1.70, AZ - 0.26, AZ + 0.26);
    for (const czOff of [-1.05, -0.62, 0.62, 1.05]) {
      batch.addCyl(m.gildedGold, AX - 0.92, CHANCEL_Y + 1.28, AZ + czOff, 0.035, 0.09, 0.40, 10);
      batch.addCyl(m.altarLinen, AX - 0.92, CHANCEL_Y + 1.62, AZ + czOff, 0.028, 0.028, 0.30, 8);
      batch.addCyl(m.candleGlow, AX - 0.92, CHANCEL_Y + 1.80, AZ + czOff, 0.015, 0.035, 0.10, 8);
    }

    // Classicist Architectural Reredos Backdrop (y = 0.58..10.4m)
    addWall(m.interiorWhite, AX - 0.10, AX + 0.85, CHANCEL_Y, 9.65, AZ - 2.35, AZ + 2.35, true);
    batch.addBox(m.ochreAccent, AX - 0.16, AX + 0.88, 9.45, 9.88, AZ - 2.65, AZ + 2.65); // grand entablature
    // Paired Fluted Classicist Columns framing the Kanzelaltar
    for (const czOff of [-2.05, -1.48, 1.48, 2.05]) {
      batch.addBox(m.sandstone, AX - 0.42, AX + 0.06, CHANCEL_Y, CHANCEL_Y + 1.85, AZ + czOff - 0.24, AZ + czOff + 0.24);
      batch.addCyl(m.interiorWhite, AX - 0.18, 5.95, AZ + czOff, 0.17, 0.20, 7.10, 14);
      batch.addBox(m.gildedGold, AX - 0.40, AX + 0.04, 9.25, 9.52, AZ + czOff - 0.23, AZ + czOff + 0.23); // gilded capital
    }
    // Projecting Semi-Octagonal Pulpit (Kanzel) draped in Deep Crimson Velvet (Photo 1:19 & 1:26!)
    batch.addCyl(m.interiorWhite, AX - 0.62, 3.65, AZ, 0.96, 0.72, 1.45, 8);
    for (let i = 0; i < 26; i++) {
      const z = AZ - 0.77 + i * 0.061;
      batch.addBox(m.crimsonVelvet, AX - 0.27 - (i % 3) * 0.022, AX - 0.22, 4.16, 5.45, z, z + 0.062);
    }
    for (const z of [AZ - 0.55, AZ, AZ + 0.55]) {
      batch.addBox(m.galleryTrim, AX - 1.52, AX - 1.45, 3.31, 4.19, z - 0.025, z + 0.025);
    }
    batch.addCyl(m.gildedGold, AX - 0.65, 3.12, AZ, 0.94, 0.94, 0.08, 8); // gold fringe trim
    batch.addCyl(m.gildedGold, AX - 0.65, 4.34, AZ, 1.04, 1.00, 0.10, 8); // pulpit parapet rim
    // Moulded Pulpit Canopy / Sounding Board (Schalldeckel)
    batch.addCyl(m.interiorWhite, AX - 0.58, 5.58, AZ, 1.12, 1.02, 0.24, 8);
    batch.addCyl(m.gildedGold, AX - 0.58, 5.44, AZ, 1.04, 1.04, 0.06, 8);

    // Recessed Golden Sunburst Glory Niche + Ascending Risen Christ (J. P. Kauffmann, 1817!)
    batch.addCyl(m.gildedGold, AX - 0.14, 7.55, AZ, 1.18, 1.18, 0.14, 24, 0, 0, Math.PI * 0.5);
    batch.addBox(m.ochreAccent, AX - 0.16, AX - 0.04, 5.75, 7.65, AZ - 1.12, AZ + 1.12);
    // Sunburst golden rays radiating around the Risen Christ
    for (let ri = 0; ri < 12; ri++) {
      const ra = (ri / 12) * Math.PI * 2;
      batch.addCenteredBox(m.gildedGold, AX - 0.20, 7.55 + Math.sin(ra) * 0.95, AZ + Math.cos(ra) * 0.95, 0.04, 0.06, 0.72, ra, 0, 0);
    }
    // Multi-part Sculpted Ascending Risen Christ (Auferstandener Christus) in alabaster & gold
    batch.addCyl(m.alabasterSculpture, AX - 0.36, 7.12, AZ, 0.19, 0.28, 1.05, 10); // flowing tunic
    batch.addCyl(m.alabasterSculpture, AX - 0.36, 7.82, AZ, 0.14, 0.14, 0.28, 10); // head
    batch.addCyl(m.gildedGold, AX - 0.32, 7.90, AZ, 0.24, 0.24, 0.03, 16, 0, 0, Math.PI * 0.5); // golden halo
    // Outstretched blessing arms
    batch.addCenteredBox(m.alabasterSculpture, AX - 0.38, 7.62, AZ - 0.42, 0.10, 0.11, 0.62, 0.38, 0, 0);
    batch.addCenteredBox(m.alabasterSculpture, AX - 0.38, 7.62, AZ + 0.42, 0.10, 0.11, 0.62, -0.38, 0, 0);
    // Billowing golden victory cloak
    batch.addCenteredBox(m.gildedGold, AX - 0.28, 7.20, AZ + 0.22, 0.08, 0.85, 0.32, -0.25, 0.15, 0);

    // Pediment & Tall Crowning Gilded Cross above Kanzelaltar (Photo 1:19! Outward normal facing -X toward nave!)
    batch.addTri(m.interiorWhite, [AX - 0.22, 9.88, AZ - 2.45], [AX - 0.22, 9.88, AZ + 2.45], [AX - 0.22, 10.95, AZ], 0.3);
    batch.addBox(m.gildedGold, AX - 0.26, AX - 0.14, 10.75, 12.02, AZ - 0.06, AZ + 0.06);
    batch.addBox(m.gildedGold, AX - 0.26, AX - 0.14, 11.46, 11.58, AZ - 0.42, AZ + 0.42);

    // 5. 1977 GERHARD BÖHM CHOIR ORGAN (SE Chancel — visible in Photo 1:22 foreground left!)
    batch.addBox(m.honeyWood, 5.20, 6.45, CHANCEL_Y, CHANCEL_Y + 3.85, 3.85, 5.38);
    batch.addBox(m.darkOak, 5.26, 6.38, CHANCEL_Y + 0.90, CHANCEL_Y + 1.35, 3.65, 3.88); // manual console
    for (let pi = 0; pi < 11; pi++) {
      const px = 5.34 + pi * 0.10;
      const ph = 1.45 + Math.sin((pi / 10) * Math.PI) * 0.72;
      batch.addCyl(m.organTin, px, CHANCEL_Y + 1.55 + ph * 0.5, 3.82, 0.032, 0.032, ph, 8);
    }

    // 6. HISTORIC 1823/1834 JOHANN FRIEDRICH SCHULZE WEST ORGAN CASE (2nd & 3rd Empore — Photos 1:16, 1:22!)
    const ORG_X = -11.65, ORG_Y = EMP_Y[1]; // Sits on 2nd Empore (y=6.30) rising into 3rd Empore (y=11.65)!
    // Organ case base & Classicist tripartite facade facing East (+X), leaving generous clear passage on South side (z > +2.10)!
    addWall(m.interiorWhite, ORG_X - 0.65, ORG_X + 0.55, ORG_Y, ORG_Y + 5.15, -2.05, 2.10, true);
    // Ochre Classicist pilasters dividing 3 arched pipe flats + triangular pediment (outward normal facing +X toward nave!)
    for (const oz of [-2.05, -0.82, 0.92, 2.10]) {
      batch.addBox(m.ochreAccent, ORG_X + 0.46, ORG_X + 0.66, ORG_Y + 0.20, ORG_Y + 4.95, oz - 0.16, oz + 0.16);
    }
    batch.addBox(m.ochreAccent, ORG_X + 0.42, ORG_X + 0.72, ORG_Y + 4.88, ORG_Y + 5.22, -2.20, 2.25);
    batch.addTri(m.interiorWhite, [ORG_X + 0.64, ORG_Y + 5.22, 1.85], [ORG_X + 0.64, ORG_Y + 5.22, -1.80], [ORG_X + 0.64, ORG_Y + 5.88, 0.02], 0.3);
    // Decorative gilt finials crowning the Schulze organ
    for (const oz of [-2.05, 0.02, 2.10]) {
      batch.addCyl(m.gildedGold, ORG_X + 0.58, ORG_Y + (oz === 0.02 ? 6.08 : 5.42), oz, 0.05, 0.12, 0.38, 8);
    }
    // Dark recessed pipe chambers + 45 gleaming metallic tin display pipes across all 3 flats!
    batch.addBox(m.wroughtIron, ORG_X + 0.40, ORG_X + 0.54, ORG_Y + 1.35, ORG_Y + 4.72, -1.85, 1.92);
    const pipeFlats = [
      { z0: -1.80, z1: -0.96, count: 11, minH: 2.05, maxH: 2.75 },
      { z0: -0.64, z1: 0.74, count: 19, minH: 2.55, maxH: 3.35 },
      { z0: 1.08, z1: 1.90, count: 11, minH: 2.05, maxH: 2.75 }
    ];
    for (const fl of pipeFlats) {
      for (let i = 0; i < fl.count; i++) {
        const t = fl.count > 1 ? i / (fl.count - 1) : 0.5;
        const pz = fl.z0 + (fl.z1 - fl.z0) * t;
        const arch = Math.sin(t * Math.PI);
        const ph = fl.minH + (fl.maxH - fl.minH) * arch;
        const pr = 0.026 + arch * 0.016;
        batch.addCyl(m.organTin, ORG_X + 0.58, ORG_Y + 1.38 + ph * 0.5, pz, pr, pr * 0.85, ph, 8);
      }
    }
    // Organist console & bench on 2nd West Empore
    batch.addBox(m.darkOak, ORG_X + 0.55, ORG_X + 0.98, ORG_Y + 0.72, ORG_Y + 1.24, -0.70, 1.20);
    batch.addBox(m.honeyWood, ORG_X + 1.15, ORG_X + 1.52, ORG_Y + 0.48, ORG_Y + 0.54, -0.55, 1.05);

    // =========================================================================
    // F. ASCENDABLE WEST TOWER (Square Masonry -> Octagonal Glockenstube ->
    //    Enclosed octagonal Türmerstube -> Tapered Slate Spire + Finial!)
    //    Matches Photos 0:05, 0:08, 0:10, 0:45, 0:48, 0:56, 1:06, 1:11!
    // =========================================================================
    const SQ_TOP = 18.20;      // Top of square masonry tower shaft
    const OCT_BASE = 20.10;    // Glockenstube floor (bottom of octagonal belfry)
    const OCT_MID = 23.90;     // Stair landing above the bells
    const OCT_TOP = 28.65;     // Eaves at the foot of the slate hood
    const ROOM_FLOOR = OCT_TOP - 0.12;
    const ROOM_CEILING = OCT_TOP + 2.50;
    const SPIRE_TIP = spec.height;
    const OCT_R = 3.26;        // Outer radius of octagonal upper tower (authentic full-width Jakobskirche belfry!)
    const OCT_RI = 2.94;       // Inner walkable radius (generous 5.44 m apothem diameter inside!)

    // 1. Ground Vestibule Slab & West Portal Entry Steps (Photo 0:48!)
    addSlab(m.flagstone, TX0 + WALL_T, TX1, TZ0 + WALL_T, TZ1 - WALL_T, FLOOR_Y, 0.36, true, true, true);
    addStairFlight(TX0 - 1.25, TX0 - 0.02, -1.45, 1.45, -0.05, FLOOR_Y, 'u', m.sandstone, 3);
    addSlab(m.flagstone, TX0 - 0.03, TX0 + WALL_T + 0.02, -1.05, 1.07, FLOOR_Y, 0.20, true, true, true);
    // West Portal Moulded Round-Arched Sandstone Surround (Photo 0:45 & 0:48!)
    batch.addBox(m.sandstone, TX0 - 0.36, TX0 + 0.04, 0.0, 2.90, -1.48, -1.06);
    batch.addBox(m.sandstone, TX0 - 0.36, TX0 + 0.04, 0.0, 2.90, 1.08, 1.50);
    batch.addBox(m.sandstone, TX0 - 0.42, TX0 + 0.04, 3.52, 3.57, -1.49, 1.51);
    const westPortalX = TX0 - 0.36;
    for (let i = 0; i < 18; i++) {
      const a = i * Math.PI / 18, b = (i + 1) * Math.PI / 18;
      const arch = (angle, radius, rise) => [westPortalX, 2.89 + Math.sin(angle) * rise, 0.01 + Math.cos(angle) * radius];
      batch.addTriQuad(m.lesene, arch(b, 1.05, 0.25), arch(a, 1.05, 0.25),
        arch(a, 1.46, 0.63), arch(b, 1.46, 0.63));
    }
    // Interactive West Portal Double Doors (soft grey-blue/slate panelled oak — Photo 0:48!)
    addDoubleDoor({
      doorId: 'jakob_west_portal', x: TX0 + 0.18, y: FLOOR_Y, z: 0.01,
      width: 2.08, height: 2.72, axis: 'z', swingDir: 1,
      mat: m.portalDoorBlueGrey, label: 'Westportal Jakobskirche (Turmeingang)'
    });

    // 2. Square Massive Masonry Tower Shaft (y = 0.20..18.20)
    // West Tower Wall (with West Portal opening z ∈ [-1.05, +1.07], y ∈ [0.28, 3.04])
    addWall(m.navePlaster, TX0, TX0 + WALL_T, 0.20, SQ_TOP, TZ0, -1.05, true, 0.22);
    addWall(m.navePlaster, TX0, TX0 + WALL_T, 3.05, SQ_TOP, -1.05, 1.07, true, 0.22);
    addWall(m.navePlaster, TX0, TX0 + WALL_T, 0.20, SQ_TOP, 1.07, TZ1, true, 0.22);
    // North & South Tower Walls
    addWall(m.navePlaster, TX0, TX1, 0.20, SQ_TOP, TZ0, TZ0 + WALL_T, true, 0.22);
    addWall(m.navePlaster, TX0, TX1, 0.20, SQ_TOP, TZ1 - WALL_T, TZ1, true, 0.22);
    // East Tower Wall (separating Tower from Nave — OPEN at Ground Archway & all 3 SE Empore Doorways!)
    // Ground Archway: z ∈ [-1.45, +1.85], y ∈ [0.28, 3.18]
    addWall(m.ochreStucco, TX1 - WALL_T, TX1, 0.20, 3.22, TZ0, -1.45, true, 0.22);
    addWall(m.ochreStucco, TX1 - WALL_T, TX1, 0.20, 3.22, 1.85, TZ1, true, 0.22);
    // Above Ground (y = 3.22..12.60): solid on z ∈ [TZ0, +2.05], with 3 wide SE Empore doorways on z ∈ [+2.05, +3.58]!
    addWall(m.ochreStucco, TX1 - WALL_T, TX1, 3.22, SQ_TOP, TZ0, 2.05, true, 0.22);
    // Spandrel beams above each Empore doorway (z ∈ [+2.05, +3.58]) + solid strip z ∈ [+3.58, TZ1]
    addWall(m.ochreStucco, TX1 - WALL_T, TX1, 3.22, SQ_TOP, 3.58, TZ1, true, 0.22);
    addWall(m.interiorWhite, TX1 - WALL_T, TX1, EMP_Y[0] + 2.25, EMP_Y[1] - 0.18, 2.05, 3.58, true, 0.22);
    addWall(m.interiorWhite, TX1 - WALL_T, TX1, EMP_Y[1] + 2.25, EMP_Y[2] - 0.18, 2.05, 3.58, true, 0.22);
    addWall(m.ochreStucco, TX1 - WALL_T, TX1, EMP_Y[2] + 2.25, SQ_TOP, 2.05, 3.58, true, 0.22);

    // Crisp Pale-Sandstone Corner Lesenes, Stringcourses & Vertically Aligned Tower Windows (Photos 0:05, 0:08, 0:45!)
    for (const px of [TX0, TX1]) {
      for (const pz of [TZ0, TZ1]) {
        batch.addBox(m.lesene, px - 0.30, px + 0.30, 0.20, SQ_TOP + 0.12, pz - 0.30, pz + 0.30);
      }
    }
    for (const cy of [SQ_TOP]) {
      // Keep the cornice around the outside of the shaft, clear of the stairway.
      for (const z of [TZ0, TZ1]) batch.addBox(m.sandstone, TX0 - 0.24, TX1 + 0.24, cy - 0.24, cy + 0.16, z - 0.24, z + 0.24);
      for (const x of [TX0, TX1]) batch.addBox(m.sandstone, x - 0.24, x + 0.24, cy - 0.24, cy + 0.16, TZ0 + 0.24, TZ1 - 0.24);
    }
    // Vertically aligned sandstone-framed windows on West, South & North tower faces
    for (const wy of [7.8, 13.8]) {
      // West face
      batch.addBox(m.sandstone, TX0 - 0.12, TX0 + 0.04, wy - 1.05, wy + 1.05, TZC - 0.72, TZC + 0.72);
      batch.addBox(m.windowGlass, TX0 - 0.14, TX0 + 0.06, wy - 0.88, wy + 0.88, TZC - 0.56, TZC + 0.56, 0.4);
      // South & North faces
      for (const [sz, sgn] of [[TZ1, 1], [TZ0, -1]]) {
        batch.addBox(m.sandstone, TXC - 0.68, TXC + 0.68, wy - 1.05, wy + 1.05, Math.min(sz, sz + sgn * 0.12), Math.max(sz, sz + sgn * 0.12));
        batch.addBox(m.windowGlass, TXC - 0.52, TXC + 0.52, wy - 0.88, wy + 0.88, Math.min(sz, sz + sgn * 0.14), Math.max(sz, sz + sgn * 0.14), 0.4);
      }
    }

    // 3. Chamfered Dark-Slate Roof Transition Skirt (Square y=18.20 -> Octagon y=20.10)
    //    Explicit 8-panel watertight transition (4 cardinal trapezoids + 4 triangular corner hips, verified outward normals!)
    const octPtsOuter = [];
    const octPtsInner = [];
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * (Math.PI / 4); // vertex angles: 22.5°, 67.5°, 112.5°, 157.5°, 202.5°, 247.5°, 292.5°, 337.5°
      octPtsOuter.push([TXC + Math.cos(a) * OCT_R, TZC + Math.sin(a) * OCT_R]);
      octPtsInner.push([TXC + Math.cos(a) * OCT_RI, TZC + Math.sin(a) * OCT_RI]);
    }
    const cSE = [TX1 + 0.24, SQ_TOP + 0.06, TZ1 + 0.24];
    const cSW = [TX0 - 0.24, SQ_TOP + 0.06, TZ1 + 0.24];
    const cNW = [TX0 - 0.24, SQ_TOP + 0.06, TZ0 - 0.24];
    const cNE = [TX1 + 0.24, SQ_TOP + 0.06, TZ0 - 0.24];
    const oP = i => [octPtsOuter[i][0], OCT_BASE, octPtsOuter[i][1]];
    // 4 Cardinal Sloped Trapezoids (South, West, North, East — outward normals!)
    batch.addTriQuad(m.slate, cSW, cSE, oP(1), oP(2), 0.32); // South
    batch.addTriQuad(m.slate, cNW, cSW, oP(3), oP(4), 0.32); // West
    batch.addTriQuad(m.slate, cNE, cNW, oP(5), oP(6), 0.32); // North
    batch.addTriQuad(m.slate, cSE, cNE, oP(7), oP(0), 0.32); // East
    // 4 Diagonal Corner Hip Triangles (SE, SW, NW, NE — outward normals!)
    batch.addTri(m.slate, cSE, oP(0), oP(1), 0.32);
    batch.addTri(m.slate, cSW, oP(2), oP(3), 0.32);
    batch.addTri(m.slate, cNW, oP(4), oP(5), 0.32);
    batch.addTri(m.slate, cNE, oP(6), oP(7), 0.32);
    // Guard the sloped transition up to the octagonal wall.
    for (let i=0; i<8; i++) {
      const [x,z]=octPtsOuter[i], [u,v]=octPtsOuter[(i+1)%8];
      const a=kit.toWorld(x,z), b=kit.toWorld(u,v);
      const len=Math.hypot(u-x,v-z), ux=(b.wx-a.wx)/len, uz=(b.wz-a.wz)/len;
      ctx.registerInteriorCollider?.({cx:(a.wx+b.wx)/2, cz:(a.wz+b.wz)/2,
        ux,uz,vx:-uz,vz:ux,halfU:len/2+0.04,halfV:0.065,
        yMin:baseY+SQ_TOP,yMax:baseY+OCT_BASE,jakobId:'Jakobskirche_Skirt'});
    }
    // Clean square overhang soffit eaves around SQ_TOP
    batch.addBox(m.slate, TX0 - 0.24, TX1 + 0.24, SQ_TOP - 0.08, SQ_TOP + 0.08, TZ0 - 0.24, TZ0 + 0.35);
    batch.addBox(m.slate, TX0 - 0.24, TX1 + 0.24, SQ_TOP - 0.08, SQ_TOP + 0.08, TZ1 - 0.35, TZ1 + 0.24);
    batch.addBox(m.slate, TX0 - 0.24, TX0 + 0.35, SQ_TOP - 0.08, SQ_TOP + 0.08, TZ0, TZ1);
    batch.addBox(m.slate, TX1 - 0.35, TX1 + 0.24, SQ_TOP - 0.08, SQ_TOP + 0.08, TZ0, TZ1);

    // The four cardinal faces carry the openings. The diagonal faces are solid slate.
    const towerWindowGeo = new THREE.PlaneGeometry(1, 1);
    disposables.push(towerWindowGeo);
    for (let i = 0; i < 8; i++) {
      const o0 = octPtsOuter[i], o1 = octPtsOuter[(i + 1) % 8];
      const in0 = octPtsInner[i], in1 = octPtsInner[(i + 1) % 8];
      const mx = (o0[0] + o1[0] + in0[0] + in1[0]) * 0.25;
      const mz = (o0[1] + o1[1] + in0[1] + in1[1]) * 0.25;
      const length = Math.hypot(o1[0] - o0[0], o1[1] - o0[1]);
      const ux = (o1[0] - o0[0]) / length, uz = (o1[1] - o0[1]) / length;
      const nx = uz, nz = -ux;
      const yaw = Math.atan2(-uz, ux);

      function block(mat, left, right, low, high, depth = 0, thickness = 0.32, tilt = 0) {
        const offset = (left + right) * 0.5;
        batch.addCenteredBox(mat, mx + ux * offset + nx * depth, (low + high) * 0.5,
          mz + uz * offset + nz * depth, right - left, high - low, thickness, tilt, yaw);
      }
      function wall(low, high, left = -length * 0.51, right = length * 0.51) {
        block(m.slate, left, right, low, high);
        if (high > OCT_MID) {
          block(m.honeyWood, left, right, Math.max(low, OCT_MID), high, -0.167, 0.041);
        }
      }
      function opening(low, high, y0, y1, half) {
        wall(low, y0);
        wall(y1, high);
        wall(y0, y1, -length * 0.51, -half);
        wall(y0, y1, half, length * 0.51);
      }
      if (i % 2 === 0) {
        wall(OCT_BASE, OCT_TOP);
      } else {
        const bellY = OCT_BASE + 0.38, bellTop = OCT_BASE + 2.26, bellHalf = 0.34;
        opening(OCT_BASE, OCT_MID, bellY, bellTop, bellHalf);
        for (const x of [-bellHalf, bellHalf]) {
          block(m.towerLouver, x - 0.045, x + 0.045, bellY - 0.045, bellTop + 0.045, 0.14, 0.12);
        }
        for (let y = bellY + 0.07; y < bellTop; y += 0.135) {
          block(m.towerLouver, -bellHalf, bellHalf, y, y + 0.056, 0.10, 0.14, -0.38);
        }

        const y0 = OCT_MID + 1.12, y1 = OCT_MID + 2.51, half = 0.43;
        opening(OCT_MID, OCT_TOP, y0, y1, half);
        for (const x of [-half, half]) {
          block(m.altarLinen, x - 0.035, x + 0.035, y0, y1, 0, 0.38);
        }
        for (const y of [y0, y1]) {
          block(m.altarLinen, -half - 0.045, half + 0.045, y - 0.037, y + 0.037, 0, 0.42);
        }
        block(m.altarLinen, -0.025, 0.025, y0, y1, 0.085, 0.075);
        for (let row = 1; row < 4; row++) {
          const y = y0 + (y1 - y0) * row / 4;
          block(m.altarLinen, -half, half, y - 0.018, y + 0.018, 0.085, 0.065);
        }
        const glass = new THREE.Mesh(towerWindowGeo, m.towerGlass);
        glass.name = 'Turmtreppe · Verglasung';
        glass.position.set(mx + nx * 0.06, (y0 + y1) / 2, mz + nz * 0.06);
        glass.rotation.y = yaw;
        glass.scale.set(half * 2, y1 - y0, 1);
        glass.renderOrder = 2;
        group.add(glass);
      }

      // Continuous collision across the glazed openings and the slatted bell vents.
      const { wx, wz } = kit.toWorld(mx + nx * 0.10, mz + nz * 0.10);
      const axis = kit.toWorld(mx + ux + nx * 0.10, mz + uz + nz * 0.10);
      const uxW = axis.wx - wx, uzW = axis.wz - wz;
      ctx.registerInteriorCollider?.({
        cx: wx, cz: wz, ux: uxW, uz: uzW, vx: -uzW, vz: uxW,
        halfU: length * 0.53, halfV: 0.17,
        yMin: baseY + OCT_BASE, yMax: baseY + OCT_TOP,
        jakobId: 'Jakobskirche_Octagon'
      });
    }
    for (let i = 0; i < octPtsOuter.length; i++) {
      const j = (i + 1) % octPtsOuter.length;
      const rim = (idx, y, extra) => {
        const [x, z] = octPtsOuter[idx];
        return [x + (x - TXC) * extra / OCT_R, y, z + (z - TZC) * extra / OCT_R];
      };
      const a = rim(i, OCT_TOP + 0.01, 0.22), b = rim(j, OCT_TOP + 0.01, 0.22);
      batch.addTriQuad(m.slate, rim(i, OCT_TOP - 0.19, 0.17), a, b, rim(j, OCT_TOP - 0.19, 0.17));
      batch.addTriQuad(m.slate, a, rim(i, OCT_TOP + 0.01, 0), rim(j, OCT_TOP + 0.01, 0), b);
    }


    // Bell-shaped slate hood, followed by a much longer and nearly straight needle.
    const profile = [
      [0, OCT_R + 0.23], [0.20, 3.28], [0.47, 3.11], [0.85, 2.99], [1.32, 2.91],
      [1.88, 2.88], [2.41, 2.82], [2.98, 2.69], [3.48, 2.47], [3.94, 2.18],
      [4.36, 1.88], [4.82, 1.63], [5.20, 1.54], [5.29, 1.58], [5.42, 1.51],
      [11.65, 0.78], [15.15, 0.33], [16.74, 0.13], [17.28, 0.072]
    ];
    const sill = 1.20, head = 1.45, paneHalf = 0.102;
    const liningDepth = 0.18;
    function hoodRadius(rise) {
      const i = profile.findIndex(([y]) => y >= rise);
      if (i <= 0) return profile[0][1];
      const [y0, r0] = profile[i - 1], [y1, r1] = profile[i];
      return r0 + (r1 - r0) * (rise - y0) / (y1 - y0);
    }
    const roofRows = [...profile.map(([rise]) => rise), sill, head, ROOM_CEILING - OCT_TOP].sort((a, b) => a - b);
    const roomRows = [ROOM_FLOOR - OCT_TOP, ...roofRows.filter(rise => rise <= ROOM_CEILING - OCT_TOP)];
    const apothemFactor = Math.cos(Math.PI / 8);
    const panelFactor = Math.sin(Math.PI / 8);

    for (let i = 0; i < 8; i++) {
      const angle = (i + 1) * Math.PI / 4;
      const nx = Math.cos(angle), nz = Math.sin(angle), ux = -nz, uz = nx;
      const yaw = Math.atan2(-uz, ux);
      const hasWindow = i % 2 === 1;
      const halfAt = (rise, inset) => (hoodRadius(rise) - inset) * panelFactor;
      const at = (rise, u, inset = 0) => {
        const d = (hoodRadius(rise) - inset) * apothemFactor;
        return [TXC + nx * d + ux * u, OCT_TOP + rise, TZC + nz * d + uz * u];
      };

      for (const [rows, inset, material] of [[roofRows, 0, m.slate], [roomRows, liningDepth, m.honeyWood]]) {
        const position = [], uv = [], index = [];
        // The bottom of the lining meets the timber floor inside the projecting cornice.
        const panelInset = rise => inset && rise <= 0 ? 0.49 : inset;
        function panel(lo, hi, leftLo, rightLo, leftHi, rightHi) {
          const start = position.length / 3;
          for (const [rise, u] of [[lo, leftLo], [lo, rightLo], [hi, leftHi], [hi, rightHi]]) {
            position.push(...at(rise, u, panelInset(rise)));
            uv.push(0.5 + u * 0.37, rise * 0.35);
          }
          if (inset) index.push(start, start + 1, start + 2, start + 1, start + 3, start + 2);
          else index.push(start, start + 2, start + 1, start + 1, start + 2, start + 3);
        }
        for (let j = 1; j < rows.length; j++) {
          const lo = rows[j - 1], hi = rows[j];
          const w0 = halfAt(lo, panelInset(lo)), w1 = halfAt(hi, panelInset(hi));
          if (hasWindow && lo >= sill && hi <= head) {
            panel(lo, hi, -w0, -paneHalf, -w1, -paneHalf);
            panel(lo, hi, paneHalf, w0, paneHalf, w1);
          } else {
            panel(lo, hi, -w0, w0, -w1, w1);
          }
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        geometry.setIndex(index);
        geometry.computeVertexNormals();
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = mesh.receiveShadow = true;
        disposables.push(geometry);
        group.add(mesh);
      }

      if (hasWindow) {
        for (const y of [sill, head]) {
          const points = [at(y, -paneHalf), at(y, paneHalf), at(y, paneHalf, liningDepth), at(y, -paneHalf, liningDepth)];
          batch.addTriQuad(m.towerLouver, ...(y === sill ? points.reverse() : points));
        }
        for (const x of [-paneHalf, paneHalf]) {
          const points = [at(sill, x), at(sill, x, liningDepth), at(head, x, liningDepth), at(head, x)];
          batch.addTriQuad(m.towerLouver, ...(x < 0 ? points.reverse() : points));
        }
        const center = (sill + head) / 2;
        const glass = new THREE.Mesh(towerWindowGeo, m.towerGlass);
        glass.name = 'Türmerstube · Haubenfenster';
        glass.position.set(...at(center, 0, 0.052));
        glass.rotation.y = yaw;
        glass.scale.set(paneHalf * 2, head - sill, 1);
        glass.renderOrder = 2;
        group.add(glass);
        const [barX, barY, barZ] = at(center, 0, 0.049);
        batch.addCenteredBox(m.towerLouver, barX, barY, barZ, paneHalf * 2, 0.022, 0.032, 0, yaw);
      }

      const edge = (hoodRadius(1.40) - liningDepth * 0.60) * apothemFactor;
      const { wx, wz } = kit.toWorld(TXC + nx * edge, TZC + nz * edge);
      const axis = kit.toWorld(TXC + nx * edge + ux, TZC + nz * edge + uz);
      const uxW = axis.wx - wx, uzW = axis.wz - wz;
      ctx.registerInteriorCollider?.({
        cx: wx, cz: wz, ux: uxW, uz: uzW, vx: -uzW, vz: uxW,
        halfU: edge * Math.tan(Math.PI / 8) + 0.09, halfV: 0.09,
        yMin: baseY + ROOM_FLOOR + 0.35, yMax: baseY + ROOM_CEILING,
        jakobId: 'Jakobskirche_Haube'
      });
    }
    batch.addCyl(m.honeyWood, TXC, ROOM_CEILING - 0.06, TZC, hoodRadius(ROOM_CEILING - OCT_TOP) - 0.12,
      hoodRadius(ROOM_CEILING - OCT_TOP) - 0.12, 0.12, 8, 0, Math.PI / 8, 0);

    const orbGeo = new THREE.SphereGeometry(0.23, 16, 12);
    disposables.push(orbGeo);
    const orbMesh = new THREE.Mesh(orbGeo, m.gildedGold);
    orbMesh.position.set(TXC, SPIRE_TIP - 0.93, TZC);
    group.add(orbMesh);
    batch.addCyl(m.wroughtIron, TXC, SPIRE_TIP - 0.78, TZC, 0.022, 0.058, 1.57, 8);
    batch.addBox(m.gildedGold, TXC - 0.24, TXC + 0.24, SPIRE_TIP - 0.29, SPIRE_TIP - 0.24, TZC - 0.026, TZC + 0.026);

    // =========================================================================
    // G. CONTINUOUS WALKABLE TOWER STAIRCASE (Ground -> 3 Emporen -> Clockwork
    //    -> Glockenstube -> Türmerstube)
    // =========================================================================
    const OIN = 1.04, OOUT = 1.94;
    const SX0 = TX0 + WALL_T + 0.02; // -18.81
    const SX1 = TX1 - WALL_T - 0.02; // -13.40
    const SZ0 = TZ0 + WALL_T + 0.02; // -3.15
    const SZ1 = TZ1 - WALL_T - 0.02; // +3.51
    const CX0 = -17.42, CX1 = -14.78; // Central stair well shaft X (2.64 m)
    const CZ0 = -1.72, CZ1 = 2.08;   // Central stair well shaft Z (3.80 m)

    // Posts terminate before the narrower upper flights turn across them.
    for (const px of [CX0, CX1]) {
      for (const pz of [CZ0, CZ1]) {
        batch.addBox(m.darkOak, px - 0.11, px + 0.11, FLOOR_Y, 16.34, pz - 0.11, pz + 0.11);
      }
    }

    // Helper: adds one full clockwise perimeter turn starting at SE landing (yStart) -> SE landing (yEnd)
    function addTowerTurn(yStart, yEnd) {
      const dy = (yEnd - yStart) * 0.25;
      const y1 = yStart + dy;
      const y2 = yStart + dy * 2;
      const y3 = yStart + dy * 3;
      // 1. South Flight (SE -> SW, x decreases: yAtMin(CX0)=y1, yAtMax(CX1)=yStart)
      addStairFlight(CX0, CX1, CZ1, SZ1, y1, yStart, 'u', m.honeyWood, 5);
      // SW Corner Landing
      addSlab(m.honeyWood, SX0, CX0, CZ1, SZ1, y1, 0.18, true, false, false);
      // 2. West Flight (SW -> NW, z decreases: yAtMin(CZ0)=y2, yAtMax(CZ1)=y1)
      addStairFlight(SX0, CX0, CZ0, CZ1, y2, y1, 'v', m.honeyWood, 6);
      // NW Corner Landing
      addSlab(m.honeyWood, SX0, CX0, SZ0, CZ0, y2, 0.18, true, false, false);
      // 3. North Flight (NW -> NE, x increases: yAtMin(CX0)=y2, yAtMax(CX1)=y3)
      addStairFlight(CX0, CX1, SZ0, CZ0, y2, y3, 'u', m.honeyWood, 5);
      // NE Corner Landing
      addSlab(m.honeyWood, CX1, SX1, SZ0, CZ0, y3, 0.18, true, false, false);
      // 4. East Flight (NE -> SE, z increases: yAtMin(CZ0)=y3, yAtMax(CZ1)=yEnd)
      const arrivalZ = yEnd === 16.50 ? TZC + OIN : CZ1;
      addStairFlight(CX1, SX1, CZ0, arrivalZ, y3, yEnd, 'v', m.honeyWood, 6);
      // SE Corner Landing (aligns directly with Empore doorways!)
      addSlab(m.honeyWood, CX1, SX1, arrivalZ, SZ1, yEnd, 0.18, true, false, false);
      // Subtle oak inner handrails along the stair well void (visual + gentle fall-guard!)
      batch.addBox(m.darkOak, CX0, CX1, y1 + 0.85, y1 + 0.94, CZ1 - 0.04, CZ1 + 0.04);
      batch.addBox(m.darkOak, CX0 - 0.04, CX0 + 0.04, y2 + 0.85, y2 + 0.94, CZ0, CZ1);
      batch.addBox(m.darkOak, CX0, CX1, y3 + 0.85, y3 + 0.94, CZ0 - 0.04, CZ0 + 0.04);
      // End the last rail before the crossover to the narrower upper stairs.
      batch.addBox(m.darkOak, CX1 - 0.04, CX1 + 0.04, yEnd + 0.85, yEnd + 0.94, CZ0, yEnd === 16.50 ? TZC + 0.65 : CZ1);
    }

    // 1. Ground Vestibule -> 1st Empore (0.28 -> 3.30m):
    //    Starts along North tower wall so the West Portal & Nave Archway enjoy full 2.4–3.8m unobstructed headroom!
    addStairFlight(SX0 + 0.15, CX1, SZ0, CZ0, FLOOR_Y, 2.15, 'u', m.honeyWood, 9);
    addSlab(m.honeyWood, CX1, SX1, SZ0, CZ0, 2.15, 0.18, true, false, false);
    addStairFlight(CX1, SX1, CZ0, CZ1, 2.15, EMP_Y[0], 'v', m.honeyWood, 6);
    addSlab(m.honeyWood, CX1, SX1, CZ1, SZ1, EMP_Y[0], 0.18, true, false, false);

    // 2. Square Tower Shaft Full Revolutions (1st Empore 3.30m -> Upper Masonry Loft 16.50m):
    addTowerTurn(EMP_Y[0], EMP_Y[1]);  // Turn 2 -> 6.30m (2nd Empore / Schulze Organ!)
    addTowerTurn(EMP_Y[1], EMP_Y[2]);  // Turn 3 -> 9.30m (3rd Empore / Bach Cantorey!)
    addTowerTurn(EMP_Y[2], 12.90);     // Turn 4 -> 12.90m (Historic Clockwork Chamber!)
    addTowerTurn(12.90, 16.50);        // Turn 5 -> 16.50m (Upper Masonry Loft!)

    // 3. Compact Octagonal-Core Ascent Helper (16.50m -> Glockenstube 20.10m -> Türmerwohnung 23.90m):
    //    Hugs a 1.04..1.94m ring around (TXC, TZC) so every landing stays well inside the octagonal wall colliders!
    function addOctagonTurn(yStart, yEnd, connectFromOuterSE) {
      const span = yEnd - yStart;
      // Put 30% of rise on final East flight (>1.08m > 0.95m snap threshold) so NE landing NEVER prematurely snaps up!
      const y3 = yEnd - Math.max(span * 0.30, 1.08);
      const y1 = yStart + (y3 - yStart) * (0.22 / 0.70);
      const y2 = yStart + Math.min(span * 0.46, span - 2.12); // Keep 1.94 m free below the next landing.
      if (connectFromOuterSE) {
        addSlab(m.honeyWood, TXC + OIN, CX1, TZC + OIN, SZ1, yStart, 0.18, true, false, false);

      }
      // South flight (SE -> SW)
      addStairFlight(TXC - OIN, TXC + OIN, TZC + OIN, TZC + OOUT, y1, yStart, 'u', m.honeyWood, 5);
      addSlab(m.honeyWood, TXC - OOUT, TXC - OIN, TZC + OIN, TZC + OOUT, y1, 0.16, true, false, false);
      // West flight (SW -> NW)
      addStairFlight(TXC - OOUT, TXC - OIN, TZC - OIN, TZC + OIN, y2, y1, 'v', m.honeyWood, 6);
      addSlab(m.honeyWood, TXC - OOUT, TXC - OIN, TZC - OOUT, TZC - OIN, y2, 0.16, true, false, false);
      // North flight (NW -> NE)
      addStairFlight(TXC - OIN, TXC + OIN, TZC - OOUT, TZC - OIN, y2, y3, 'u', m.honeyWood, 6);
      addSlab(m.honeyWood, TXC + OIN, TXC + OOUT, TZC - OOUT, TZC - OIN, y3, 0.16, true, false, false);
      // East flight (NE -> SE, emerging cleanly through floor hatch onto SE landing!)
      addStairFlight(TXC + OIN, TXC + OOUT, TZC - OIN, TZC + OIN, y3, yEnd, 'v', m.honeyWood, 6);
    }
    addOctagonTurn(16.50, OCT_BASE, true);  // Turn 6 -> 20.10m (Glockenstube / Bell Chamber!)

    // Threshold connector bridges from SE Tower Landings through the East Tower Wall onto Emporen 1, 2, 3!
    for (const ey of EMP_Y) {
      addSlab(m.honeyWood, SX1, empWestX0, 2.05, 3.53, ey, 0.18, true, false, false);
    }

    // Historic Tower Clockwork Mechanism on Central Timber Deck at y = 12.90m
    addSlab(m.darkOak, CX0 + 0.08, CX1 - 0.08, CZ0 + 0.08, CZ1 - 0.08, 12.90, 0.16, true, false, false);
    addWall(m.darkOak, TXC - 0.78, TXC + 0.78, 12.90, 14.35, TZC - 0.40, TZC + 0.40, true);
    for (const sign of [-1,1]) {
      for (const [dx,y,r,n] of [[-0.29,13.76,0.405,24],[0.37,13.52,0.26,16]]) {
        const x=TXC+dx, z=TZC+sign*0.46;
        batch.addCyl(m.gildedGold,x,y,z,r,r,0.084,32,Math.PI/2);
        batch.addCyl(m.darkOak,x,y,z+sign*0.04,r-0.05,r-0.05,0.018,32,Math.PI/2);
        for (let i=0;i<4;i++) batch.addCenteredBox(m.gildedGold,x,y,z+sign*0.055,r*1.94,0.034,0.022,0,0,i*Math.PI/4);
        for (let i=0;i<n;i++) {
          const a=i*2*Math.PI/n;
          batch.addCenteredBox(m.gildedGold,x+Math.cos(a)*r,y+Math.sin(a)*r,z,0.065,0.046,0.068,0,0,a);
        }
        batch.addCyl(m.sandstone,x,y,z,0.075,0.075,0.22,12,Math.PI/2);
      }
    }

    // =========================================================================
    // H. GLOCKENSTUBE (y = 20.10m) — Heavy Oak Glockenstuhl + 3 HISTORIC BELLS!
    // =========================================================================
    // Slice the octagonal floor on both sides of the stair opening. The walkable
    // rectangles end at the wall colliders, and the visible boards end at the cladding.
    function addTowerFloor(y) {
      const westEdge = TXC - OOUT - 0.08, eastEdge = TXC + OOUT + 0.08;
      const northEdge = TZC - OOUT - 0.08, northInside = TZC - OIN + 0.12;
      const eastInside = TXC + OIN - 0.08;
      const floorSections = [
        [TXC - 2.78, TXC + 2.78, TZC - 2.78, northEdge],
        [TXC - 2.78, westEdge, northEdge, northInside],
        [eastEdge, TXC + 2.78, northEdge, TZC + OIN],
        [TXC - 2.78, eastInside, northInside, TZC + OIN],
        [TXC - 2.78, TXC + 2.78, TZC + OIN, TZC + 2.78]
      ];
      for (const [x0, x1, z0, z1] of floorSections) {
        const walls = [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]];
        let polygon = octPtsInner.map(([x, z]) => [TXC + (x - TXC) * 1.04, TZC + (z - TZC) * 1.04]);
        for (const [axis, limit, sign] of walls) {
          polygon = polygon.flatMap((p, i, vertices) => {
            const q = vertices[(i + 1) % vertices.length];
            const dp = (p[axis] - limit) * sign, dq = (q[axis] - limit) * sign;
            const result = dp >= 0 ? [p] : [];
            if ((dp >= 0) !== (dq >= 0)) {
              const t = dp / (dp - dq);
              result.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
            }
            return result;
          });
        }
        if (polygon.length < 3) continue;
        const shape = new THREE.Shape(polygon.map(([x, z]) => new THREE.Vector2(x, -z)));
        const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false });
        geometry.rotateX(-Math.PI / 2);
        geometry.translate(0, y - 0.18, 0);
        const uv = geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.28, uv.getY(i) * 0.28);
        disposables.push(geometry);
        const mesh = new THREE.Mesh(geometry, m.honeyWood);
        mesh.castShadow = mesh.receiveShadow = true;
        group.add(mesh);
        regFloor(x0, x1, z0, z1, y, y, 'flat', false);
      }
    }
    addTowerFloor(OCT_BASE);

    // Heavy Oak Glockenstuhl (Timber Bell Frame) centered cleanly inside the stair ring (x∈[-1.02,+1.02], z∈[-0.95,+0.95])
    for (const bx of [TXC - 1.00, TXC - 0.34, TXC + 0.34, TXC + 1.00]) {
      batch.addBox(m.darkOak, bx - 0.09, bx + 0.09, OCT_BASE, 23.35, TZC - 0.96, TZC - 0.78);
      batch.addBox(m.darkOak, bx - 0.09, bx + 0.09, OCT_BASE, 23.35, TZC + 0.78, TZC + 0.96);
      batch.addBox(m.darkOak, bx - 0.10, bx + 0.10, 22.85, 23.14, TZC - 1.02, TZC + 1.02);
    }
    batch.addBox(m.darkOak, TXC - 1.08, TXC + 1.08, 22.85, 23.14, TZC - 0.96, TZC - 0.78);
    batch.addBox(m.darkOak, TXC - 1.08, TXC + 1.08, 22.85, 23.14, TZC + 0.78, TZC + 0.96);

    // Construct the 3 Historically Accurate Swinging 3D Bronze Bells (LatheGeometry + Pivoting Yoke + Lagging Clapper!)
    const bellDefs = [
      { id: 'fis1', label: 'Glocke 1 (1964 Schilling, fis¹)', freq: 369.99, x: TXC - 0.67, r: 0.34, h: 0.76, mat: m.bellBronze1964 },
      { id: 'g1',   label: 'Glocke 2 (1631 Möhring, g¹)',     freq: 392.00, x: TXC,        r: 0.32, h: 0.72, mat: m.bellBronze1631 },
      { id: 'h1',   label: 'Glocke 3 (1964 Schilling, h¹)',   freq: 493.88, x: TXC + 0.67, r: 0.27, h: 0.60, mat: m.bellBronze1964 }
    ];
    const bellMeshes = [];
    for (const bd of bellDefs) {
      const yokeGroup = new THREE.Group();
      yokeGroup.position.set(bd.x, 22.92, TZC);

      const yokeGeo = new THREE.BoxGeometry(bd.r * 1.65, 0.22, 0.24);
      const wheelGeo = new THREE.TorusGeometry(bd.r * 1.15, 0.032, 8, 20);
      disposables.push(yokeGeo, wheelGeo);
      const yokeM = new THREE.Mesh(yokeGeo, m.darkOak);
      const wheelM = new THREE.Mesh(wheelGeo, m.darkOak);
      wheelM.rotation.y = Math.PI * 0.5;
      wheelM.position.set(bd.r * 0.86, 0, 0);
      yokeGroup.add(yokeM, wheelM);

      const pts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(bd.r * 0.36, -0.02),
        new THREE.Vector2(bd.r * 0.44, -bd.h * 0.16),
        new THREE.Vector2(bd.r * 0.56, -bd.h * 0.52),
        new THREE.Vector2(bd.r * 0.78, -bd.h * 0.78),
        new THREE.Vector2(bd.r * 1.00, -bd.h * 0.94),
        new THREE.Vector2(bd.r * 1.02, -bd.h),
        new THREE.Vector2(bd.r * 0.90, -bd.h),
        new THREE.Vector2(bd.r * 0.68, -bd.h * 0.76),
        new THREE.Vector2(bd.r * 0.40, -bd.h * 0.22),
        new THREE.Vector2(0.01, -0.06)
      ];
      const bellGeo = new THREE.LatheGeometry(pts, 24);
      disposables.push(bellGeo);
      const bellMesh = new THREE.Mesh(bellGeo, bd.mat);
      bellMesh.position.set(0, -0.10, 0);
      bellMesh.castShadow = true;
      yokeGroup.add(bellMesh);

      const clapperPivot = new THREE.Group();
      clapperPivot.position.set(0, -0.16, 0);
      const rodGeo = new THREE.CylinderGeometry(0.018, 0.022, bd.h * 0.92, 8);
      const ballGeo = new THREE.SphereGeometry(bd.r * 0.15, 10, 8);
      disposables.push(rodGeo, ballGeo);
      const rodM = new THREE.Mesh(rodGeo, m.wroughtIron);
      rodM.position.y = -bd.h * 0.46;
      const ballM = new THREE.Mesh(ballGeo, m.gildedGold);
      ballM.position.y = -bd.h * 0.88;
      clapperPivot.add(rodM, ballM);
      yokeGroup.add(clapperPivot);

      group.add(yokeGroup);
      bellMeshes.push({ id: bd.id, label: bd.label, freq: bd.freq, yokeGroup, clapperPivot, angle: 0, vel: 0, targetAmp: 0, phase: 0 });
    }

    // Glockenstube Plaque + Interactive Bell Rope ([E] to test-ring the historic 3-bell peal!)
    const bellPlaqueMat = m.makePlaqueMat([
      'GLOCKENSTUBE ST. JAKOB',
      'Glocke g¹ · Melchior Möhring, Erfurt (1631)',
      'Glocken fis¹ & h¹ · F. Schilling, Apolda (1964)'
    ]);
    const bellPlaqueGeo = new THREE.PlaneGeometry(1.45, 0.72);
    disposables.push(bellPlaqueGeo);
    const bellPlaqueMesh = new THREE.Mesh(bellPlaqueGeo, bellPlaqueMat);
    bellPlaqueMesh.position.set(TXC, OCT_BASE + 1.55, TZC - 2.62);
    group.add(bellPlaqueMesh);

    // Hanging hemp bell rope in Glockenstube AND lower pull-rope in Ground Vestibule!
    batch.addCyl(m.sandstone, TXC + 1.15, OCT_BASE + 1.35, TZC + 1.15, 0.025, 0.025, 2.70, 8);
    batch.addCyl(m.crimsonVelvet, TXC + 1.15, OCT_BASE + 1.15, TZC + 1.15, 0.045, 0.045, 0.55, 8);
    batch.addCyl(m.sandstone, TX0 + 1.05, FLOOR_Y + 2.40, TZ1 - 0.95, 0.025, 0.025, 4.80, 8);
    batch.addCyl(m.crimsonVelvet, TX0 + 1.05, FLOOR_Y + 1.25, TZ1 - 0.95, 0.045, 0.045, 0.55, 8);

    addInteractable({
      id: 'bell_rope_upper', lx: TXC + 1.15, ly: OCT_BASE, lz: TZC + 1.15, radius: 2.8,
      promptFn: () => '[E] Glockenseil ziehen · Vollgeläut (fis¹ · g¹ · h¹)',
      onInteract: () => {
        if (bellCtrl) bellCtrl.triggerManualPeal();
        return '🔔 Vollgeläut St. Jakobskirche: Schilling (fis¹/h¹) & Möhring 1631 (g¹)';
      }
    });
    addInteractable({
      id: 'bell_rope_ground', lx: TX0 + 1.05, ly: FLOOR_Y, lz: TZ1 - 0.95, radius: 2.6,
      promptFn: () => '[E] Glockenseil ziehen · Vollgeläut (fis¹ · g¹ · h¹)',
      onInteract: () => {
        if (bellCtrl) bellCtrl.triggerManualPeal();
        return '🔔 Glocken St. Jakobskirche angeschlagen (1631 Möhring g¹ · 1964 Schilling fis¹/h¹)';
      }
    });

    // Continue through the former chamber level to the lookout inside the hood.
    addOctagonTurn(OCT_BASE, OCT_MID, false);
    addOctagonTurn(OCT_MID, ROOM_FLOOR, false);
    addTowerFloor(OCT_MID);
    addTowerFloor(ROOM_FLOOR);
    const railX = TXC + OIN - 0.13;
    // Leave headroom over the north flight below the room's landing.
    const railZ0 = TZC - OIN, railZ1 = TZC + OIN - 0.10;
    for (const z of [railZ0, (railZ0 + railZ1) * 0.5, railZ1]) {
      batch.addBox(m.darkOak, railX - 0.05, railX + 0.05, ROOM_FLOOR, ROOM_FLOOR + 0.96, z - 0.05, z + 0.05);
    }
    for (const lift of [0.48, 0.94]) {
      batch.addBox(m.darkOak, railX - 0.045, railX + 0.045, ROOM_FLOOR + lift - 0.035,
        ROOM_FLOOR + lift + 0.035, railZ0, railZ1);
    }
    regWallCollider(railX - 0.05, railX + 0.05, ROOM_FLOOR, ROOM_FLOOR + 0.97, railZ0, railZ1);

    // The furniture is an interpretation of a modest watchman's room.
    const deskX = TXC - 1.5, deskZ = TZC + 0.75;
    addWall(m.honeyWood, deskX - 0.48, deskX + 0.48, ROOM_FLOOR + 0.77, ROOM_FLOOR + 0.83,
      deskZ - 0.65, deskZ + 0.65, false);
    for (const dx of [-0.37, 0.37]) {
      for (const dz of [-0.53, 0.53]) {
        batch.addBox(m.darkOak, deskX + dx - 0.043, deskX + dx + 0.043, ROOM_FLOOR,
          ROOM_FLOOR + 0.77, deskZ + dz - 0.043, deskZ + dz + 0.043);
      }
      batch.addBox(m.darkOak, deskX + dx - 0.025, deskX + dx + 0.025, ROOM_FLOOR + 0.66,
        ROOM_FLOOR + 0.77, deskZ - 0.56, deskZ + 0.56);
    }
    regWallCollider(deskX - 0.48, deskX + 0.48, ROOM_FLOOR + 0.42, ROOM_FLOOR + 0.83, deskZ - 0.65, deskZ + 0.65);
    const candleX = deskX - 0.19, candleZ = deskZ + 0.24;
    batch.addCyl(m.gildedGold, candleX, ROOM_FLOOR + 0.85, candleZ, 0.12, 0.15, 0.04, 18);
    batch.addCyl(m.gildedGold, candleX, ROOM_FLOOR + 0.95, candleZ, 0.036, 0.055, 0.18, 12);
    batch.addCyl(m.gildedGold, candleX, ROOM_FLOOR + 1.05, candleZ, 0.076, 0.041, 0.047, 14);
    batch.addCyl(m.candleWax, candleX, ROOM_FLOOR + 1.145, candleZ, 0.035, 0.038, 0.15, 12);
    batch.addCyl(m.candleGlow, candleX, ROOM_FLOOR + 1.25, candleZ, 0.004, 0.023, 0.055, 12);
    batch.addCenteredBox(m.darkOak, deskX + 0.10, ROOM_FLOOR + 0.862, deskZ - 0.30,
      0.27, 0.063, 0.36, 0, -0.22);
    batch.addCenteredBox(m.altarLinen, deskX + 0.10, ROOM_FLOOR + 0.883, deskZ - 0.30,
      0.25, 0.01, 0.32, 0, -0.22);
    const stoolZ = deskZ - 0.98;
    batch.addCyl(m.honeyWood, deskX, ROOM_FLOOR + 0.46, stoolZ, 0.21, 0.20, 0.066, 12);
    regWallCollider(deskX - 0.18, deskX + 0.18, ROOM_FLOOR + 0.42, ROOM_FLOOR + 0.50, stoolZ - 0.18, stoolZ + 0.18);
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3;
      batch.addCyl(m.darkOak, deskX + 0.125 * Math.cos(angle), ROOM_FLOOR + 0.218,
        stoolZ + 0.125 * Math.sin(angle), 0.03, 0.035, 0.436, 8);
    }

    // Subtle Warm Interior Point Lights (3 non-shadow-casting warm fills so interior glows richly at dusk/night!)
    const lNave = new THREE.PointLight(0xffe7c7, 11, 13, 1.6);
    lNave.position.set(-2.0, 7.8, NZC);
    const lAltar = new THREE.PointLight(0xffdfae, 9, 10, 1.7);
    lAltar.position.set(5.4, 6.2, NZC);
    const lTuermer = new THREE.PointLight(0xffcb82, 2.0, 3.4, 1.65);
    lTuermer.position.set(candleX, ROOM_FLOOR + 1.31, candleZ);
    group.add(lNave, lAltar, lTuermer);

    // Flush batched geometry & mount to scene
    batch.flush(group, disposables);
    ctx.rootGroup.add(group);

    // World coordinates of the Glockenstube center for 3D bell acoustics
    const bellOriginXZ = kit.toWorld(TXC, TZC);
    const bellOrigin = { x: bellOriginXZ.wx, y: baseY + 22.0, z: bellOriginXZ.wz };

    function isInside(wx, wz, wy) {
      const { lx, lz } = kit.toLocal(wx, wz);
      const ly = wy - baseY;
      // Sakristei (Goethes Trauzimmer)
      if (lx >= NX1 - 0.15 && lx <= 18.2 && lz >= -6.35 && lz <= -0.85 && ly >= -0.2 && ly <= 5.2) {
        return 'Jakobskirche · Sakristei (Goethes Trauzimmer, 1806)';
      }
      // West Tower levels
      if (lx >= TX0 - 0.1 && lx <= TX1 + 0.1 && lz >= TZ0 - 0.1 && lz <= TZ1 + 0.1 && ly >= -0.2 && ly <= ROOM_CEILING) {
        if (ly >= ROOM_FLOOR - 0.05) return 'Jakobskirche · Türmerstube';
        if (ly >= OCT_MID - 0.3) return 'Jakobskirche · Treppe zur Türmerstube';
        if (ly >= OCT_BASE - 0.3) return 'Jakobskirche · Glockenstube (1631 Möhring & 1964 Schilling)';
        if (ly >= 12.2) return 'Jakobskirche · Turmaufstieg (Uhrwerk & Gebälk)';
        if (ly >= EMP_Y[2] - 0.4) return 'Jakobskirche · Turmtreppe · 3. Empore';
        if (ly >= EMP_Y[1] - 0.4) return 'Jakobskirche · Turmtreppe · 2. Empore';
        if (ly >= EMP_Y[0] - 0.4) return 'Jakobskirche · Turmtreppe · 1. Empore';
        return 'Jakobskirche · Turmhalle (Westportal)';
      }
      // Main Nave & 3 Emporen
      if (lx >= NX0 && lx <= NX1 && lz >= NZ0 && lz <= NZ1 && ly >= -0.2 && ly <= NAVE_H) {
        if (ly >= EMP_Y[2] - 0.4) return 'Jakobskirche · 3. Empore (Bachs Cantorey 1713)';
        if (ly >= EMP_Y[1] - 0.4) return 'Jakobskirche · 2. Empore (Schulze-Orgel 1823)';
        if (ly >= EMP_Y[0] - 0.4) return 'Jakobskirche · 1. Empore';
        if (lx >= 3.2) return 'Jakobskirche · Altarraum (Kanzelaltar 1817)';
        return 'Jakobskirche · Kirchenschiff (1712/13)';
      }
      return null;
    }

    return {
      group, disposables, doors: kit.doors, interactables: kit.interactables,
      bellMeshes, bellOrigin, isInside, kit
    };
  }

  // ---------------------------------------------------------------------------
  // 2. KASSENGEWÖLBE (way/230222750 — Friedrich Schillers Begräbnisstätte, 1805)
  //    Matches Photo 0:53! Walkable vaulted Baroque mausoleum pavilion!
  // ---------------------------------------------------------------------------
  function buildKassengewoelbe(THREE, ctx, spec) {
    const [cx, cz] = ctx.llToXZ(spec.lat, spec.lon);
    const baseY = ctx.groundY(cx, cz);
    const m = ctx.mats;
    const kit = createSiteKit(THREE, {
      id: 'Kassengewoelbe',
      cx, baseY, cz, rotY: spec.rotY,
      mats: m,
      registerWalkableQuad: ctx.registerWalkableQuad,
      registerInteriorCollider: ctx.registerInteriorCollider
    });
    const { group, batch, disposables, addWall, addSlab, addStairFlight, addDoubleDoor } = kit;

    // Exact OSM dimensions: 4.43 m W-E (x ∈ [-2.22, +2.22]) × 4.55 m N-S (z ∈ [-2.28, +2.28])
    const X0 = -2.22, X1 = 2.22, Z0 = -2.28, Z1 = 2.28;
    const WT = 0.36;
    const EH = 3.75;
    const RH = 6.35;
    const FY = 0.32;

    // Grounded stone plinth & walkable interior flagstone floor
    batch.addBox(m.sandstoneDark, X0 - 0.12, X1 + 0.12, -1.6, 0.20, Z0 - 0.12, Z1 + 0.12);
    for (const [x0, x1, z0, z1] of [
      [X0 - 0.12, X0 + 0.22, Z0 - 0.12, -0.82],
      [X0 - 0.12, X0 + 0.22, 0.82, Z1 + 0.12],
      [X0, X1, Z0 - 0.12, Z0 + 0.22],
      [X0, X1, Z1 - 0.22, Z1 + 0.12],
      [X1 - 0.22, X1 + 0.12, Z0, Z1]
    ]) {
      batch.addBox(m.sandstoneDark, x0, x1, 0.20, 0.55, z0, z1);
    }
    addSlab(m.flagstone, X0 + WT, X1 - WT, Z0 + WT, Z1 - WT, FY, 0.34, true, true, true);

    // West Facade (facing West into Jakobskirchhof — Photo 0:53!) with round-arched portal z ∈ [-0.82, +0.82]
    addWall(m.kassenStucco, X0, X0 + WT, 0.20, EH, Z0, -0.82, true, 0.28);
    addWall(m.kassenStucco, X0, X0 + WT, 2.68, EH, -0.82, 0.82, true, 0.28);
    addWall(m.kassenStucco, X0, X0 + WT, 0.20, EH, 0.82, Z1, true, 0.28);
    // North, South & East solid walls
    addWall(m.kassenStucco, X0, X1, 0.20, EH, Z0, Z0 + WT, true, 0.28);
    addWall(m.kassenStucco, X0, X1, 0.20, EH, Z1 - WT, Z1, true, 0.28);
    addWall(m.kassenStucco, X1 - WT, X1, 0.20, EH, Z0, Z1, true, 0.28);
    // Vaulted interior plaster ceiling
    batch.addBox(m.interiorWhite, X0 + WT, X1 - WT, 3.25, 3.55, Z0 + WT, Z1 - WT);

    // Rusticated Sandstone Corner Pilasters & Moulded Cornice (Photo 0:53)
    for (const px of [X0, X1]) {
      for (const pz of [Z0, Z1]) {
        batch.addBox(m.sandstone, px - 0.24, px + 0.24, 0.20, EH + 0.04, pz - 0.24, pz + 0.24);
      }
    }
    batch.addBox(m.sandstone, X0 - 0.24, X1 + 0.24, EH - 0.22, EH + 0.10, Z0 - 0.24, Z1 + 0.24);

    // Monumental Baroque Round-Arched Sandstone Portal with Keystone, Broken Pediment & Emblem (Photo 0:53!)
    batch.addBox(m.sandstone, X0 - 0.30, X0 + 0.04, 0.0, 2.75, -1.24, -0.80);
    batch.addBox(m.sandstone, X0 - 0.30, X0 + 0.04, 0.0, 2.75, 0.80, 1.24);
    batch.addCyl(m.sandstone, X0 - 0.15, 2.66, 0, 1.06, 1.06, 0.32, 16, 0, 0, Math.PI * 0.5);
    batch.addBox(m.sandstone, X0 - 0.36, X0 + 0.04, 2.75, 3.16, -1.36, 1.36);
    batch.addTri(m.sandstone, [X0 - 0.32, 3.16, -1.12], [X0 - 0.32, 3.16, 1.12], [X0 - 0.32, 3.68, 0], 0.3);
    batch.addBox(m.gildedGold, X0 - 0.38, X0 - 0.30, 2.95, 3.38, -0.18, 0.18); // baroque keystone crest

    // 2 Walkable Sandstone Steps + Interactive Arched Dark-Oak Double Door
    addStairFlight(X0 - 1.05, X0 - 0.02, -1.15, 1.15, -0.04, FY, 'u', m.sandstone, 2);
    addSlab(m.flagstone, X0 - 0.03, X0 + WT + 0.02, -0.82, 0.82, FY, 0.20, true, true, true);
    addDoubleDoor({
      doorId: 'jakob_kassengewoelbe', x: X0 + 0.14, y: FY, z: 0,
      width: 1.56, height: 2.34, axis: 'z', swingDir: 1,
      mat: m.darkOak, label: 'Kassengewölbe (Friedrich Schillers Gruft, 1805)'
    });

    // Steep Red-Brown Clay Tile Hipped Roof + Stone Finial (Photo 0:53!)
    const ox = 0.36, oz = 0.36;
    batch.addTri(m.clayTile, [X0 - ox, EH, Z1 + oz], [X1 + ox, EH, Z1 + oz], [0, RH, 0], 0.32);
    batch.addTri(m.clayTile, [X1 + ox, EH, Z0 - oz], [X0 - ox, EH, Z0 - oz], [0, RH, 0], 0.32);
    batch.addTri(m.clayTile, [X1 + ox, EH, Z1 + oz], [X1 + ox, EH, Z0 - oz], [0, RH, 0], 0.32);
    batch.addTri(m.clayTile, [X0 - ox, EH, Z0 - oz], [X0 - ox, EH, Z1 + oz], [0, RH, 0], 0.32);
    batch.addCyl(m.sandstone, 0, RH + 0.25, 0, 0.08, 0.16, 0.50, 10);

    // Interior Schiller Memorial Ledger Slab, Laurel Wreath, Glowing Lantern & Wall Plaque
    batch.addBox(m.darkGranite, -0.65, 0.95, FY, FY + 0.28, -0.62, 0.62);
    const wreathGeo = new THREE.TorusGeometry(0.28, 0.055, 8, 18);
    disposables.push(wreathGeo);
    const wreathM = new THREE.Mesh(wreathGeo, m.gildedGold);
    wreathM.rotation.x = Math.PI * 0.5;
    wreathM.position.set(0.15, FY + 0.32, 0);
    group.add(wreathM);

    // Memorial Plaque on East Interior Wall facing West toward doorway
    const schillerPlaqueMat = m.makePlaqueMat([
      'KASSENGEWÖLBE · 1715',
      'FRIEDRICH SCHILLER',
      'Hier beigesetzt in der Nacht vom 11./12. Mai 1805',
      'Historische Begräbnisstätte am Jakobskirchhof'
    ]);
    const spGeo = new THREE.PlaneGeometry(1.55, 0.78);
    disposables.push(spGeo);
    const spMesh = new THREE.Mesh(spGeo, schillerPlaqueMat);
    spMesh.rotation.y = -Math.PI * 0.5;
    spMesh.position.set(X1 - WT - 0.04, FY + 1.65, 0);
    group.add(spMesh);

    // Warm interior memorial candle light
    const kLight = new THREE.PointLight(0xffce7a, 1.1, 7.5, 1.6);
    kLight.position.set(0.2, 2.55, 0);
    group.add(kLight);

    batch.flush(group, disposables);
    ctx.rootGroup.add(group);

    function isInside(wx, wz, wy) {
      const { lx, lz } = kit.toLocal(wx, wz);
      const ly = wy - baseY;
      if (lx >= X0 && lx <= X1 && lz >= Z0 && lz <= Z1 && ly >= -0.2 && ly <= EH) {
        return 'Kassengewölbe · Friedrich Schillers Begräbnisstätte (1805)';
      }
      return null;
    }

    return { group, disposables, doors: kit.doors, isInside };
  }

  // ---------------------------------------------------------------------------
  // 3. HISTORISCHER JAKOBSKIRCHHOF — Sloped Limestone Wall, Covered Timber
  //    Torhaus/Lychgate, Exact OSM Paths, Named Hero Graves, Benches & 18 Trees
  // ---------------------------------------------------------------------------
  function buildJakobskirchhof(THREE, ctx) {
    const m = ctx.mats;
    const group = new THREE.Group();
    group.name = 'Jakobskirchhof_Landscape';
    const batch = createStaticBatcher(THREE);
    const disposables = [];
    const rng = mulberry32(15301713);

    const polyXZ = JAKOB_DATA.boundary.map(pt => ctx.llToXZ(pt[0], pt[1]));
    const gatesXZ = JAKOB_DATA.gates.map(g => {
      const [gx, gz] = ctx.llToXZ(g.lat, g.lon);
      return Object.assign({}, g, { x: gx, z: gz });
    });

    function inBoundary(x, z) {
      let inside = false;
      for (let i = 0, j = polyXZ.length - 1; i < polyXZ.length; j = i++) {
        const xi = polyXZ[i][0], zi = polyXZ[i][1], xj = polyXZ[j][0], zj = polyXZ[j][1];
        if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi)) inside = !inside;
      }
      return inside;
    }

    // Precompute path segments in XZ for rendering & path-clearance checks
    const pathSegsXZ = JAKOB_DATA.paths.map(([la0, lo0, la1, lo1, kind, w]) => {
      const [x0, z0] = ctx.llToXZ(la0, lo0);
      const [x1, z1] = ctx.llToXZ(la1, lo1);
      return { x0, z0, x1, z1, kind, w };
    });

    function distToSeg(px, pz, x0, z0, x1, z1) {
      const dx = x1 - x0, dz = z1 - z0;
      const l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((px - x0) * dx + (pz - z0) * dz) / l2));
      return Math.hypot(px - (x0 + t * dx), pz - (z0 + t * dz));
    }

    function nearAnyPath(x, z, pad = 0.85) {
      for (const s of pathSegsXZ) {
        if (distToSeg(x, z, s.x0, s.z0, s.x1, s.z1) < s.w * 0.5 + pad) return true;
      }
      return false;
    }

    // Subdivide the churchyard footprint to follow the same height field as the paths.
    const lawnPosition = [], lawnUV = [];
    const site=JAKOB_DATA.church;
    const [ox,oz]=ctx.llToXZ(site.lat,site.lon);
    const ca=Math.cos(site.rotY),sa=Math.sin(site.rotY),floor=ctx.groundY(ox,oz);
    function lawnHeight(x,z) {
      const u=(x-ox)*ca-(z-oz)*sa, v=(x-ox)*sa+(z-oz)*ca;
      const under=(u>=-19.31 && u<=-12.90 && v>=-3.65 && v<=4.01) ||
        (u>=-12.90 && u<=8.78 && v>=-5.52 && v<=6.0) ||
        (u>=8.78 && u<=18.54 && v>=-6.68 && v<=3.43);
      // Recess the lawn under the paving, including the outer corners of junctions.
      const y=ctx.groundY(x,z)+(nearAnyPath(x,z,0.18) ? -0.035 : 0.041);
      return under ? Math.min(y,floor+0.09) : y;
    }
    const contour = polyXZ.map(([x, z]) => new THREE.Vector2(x, z));
    for (const face of THREE.ShapeUtils.triangulateShape(contour, [])) {
      const [a, b, c] = face.map(i => contour[i]);
      const divisions = Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / 0.48);
      const put = (u, v) => {
        const x = a.x + ((b.x - a.x) * u + (c.x - a.x) * v) / divisions;
        const z = a.y + ((b.y - a.y) * u + (c.y - a.y) * v) / divisions;
        lawnPosition.push(x, lawnHeight(x,z), z);
        lawnUV.push(x * 0.17, z * 0.17);
      };
      for (let u = 0; u < divisions; u++) {
        for (let v = 0; v < divisions - u; v++) {
          put(u, v); put(u, v + 1); put(u + 1, v);
          if (u + v + 1 < divisions) {
            put(u + 1, v); put(u, v + 1); put(u + 1, v + 1);
          }
        }
      }
    }
    const lawnGeo = new THREE.BufferGeometry();
    lawnGeo.setAttribute('position', new THREE.Float32BufferAttribute(lawnPosition, 3));
    lawnGeo.setAttribute('uv', new THREE.Float32BufferAttribute(lawnUV, 2));
    lawnGeo.computeVertexNormals();
    disposables.push(lawnGeo);
    const lawn = new THREE.Mesh(lawnGeo, m.lawn);
    lawn.receiveShadow = true;
    group.add(lawn);

    // A. Sloped Weathered Limestone Perimeter Wall (way/28382492) with Open Gates!
    const WALL_H = 1.48;
    const WALL_TH = 0.46;
    for (let i = 0; i < polyXZ.length; i++) {
      const [x0, z0] = polyXZ[i];
      const [x1, z1] = polyXZ[(i + 1) % polyXZ.length];
      const segLen = Math.hypot(x1 - x0, z1 - z0);
      if (segLen < 0.3) continue;
      const steps = Math.max(1, Math.ceil(segLen / 1.8));
      const dx = (x1 - x0) / segLen, dz = (z1 - z0) / segLen;
      const yaw = Math.atan2(-dz, dx);

      for (let s = 0; s < steps; s++) {
        const t0 = s / steps, t1 = (s + 1) / steps;
        const tm = (t0 + t1) * 0.5;
        const mx = x0 + (x1 - x0) * tm, mz = z0 + (z1 - z0) * tm;
        const subLen = segLen / steps;
        // Leave clean open gate passages
        let inGate = false;
        for (const g of gatesXZ) {
          if (Math.hypot(mx - g.x, mz - g.z) < g.width * 0.55) { inGate = true; break; }
        }
        if (inGate) continue;
        // Skip wall segment colliding directly with Kassengewölbe footprint
        const [kx, kz] = ctx.llToXZ(JAKOB_DATA.kassengewoelbe.lat, JAKOB_DATA.kassengewoelbe.lon);
        if (Math.hypot(mx - kx, mz - kz) < 3.1) continue;

        const gy = ctx.groundY(mx, mz);
        batch.addCenteredBox(m.wallStone, mx, gy + WALL_H * 0.5 - 0.15, mz, subLen + 0.14, WALL_H + 0.30, WALL_TH, 0, yaw, 0);
        // Flat overhanging sandstone coping slabs on top of wall (Photos 0:13, 0:15, 0:18!)
        batch.addCenteredBox(m.sandstone, mx, gy + WALL_H + 0.06, mz, subLen + 0.16, 0.14, WALL_TH + 0.12, 0, yaw, 0);

        if (typeof ctx.registerInteriorCollider === 'function') {
          ctx.registerInteriorCollider({
            cx: mx, cz: mz, ux: dx, uz: dz, vx: -dz, vz: dx,
            halfU: subLen * 0.52, halfV: WALL_TH * 0.55,
            yMin: gy - 0.4, yMax: gy + WALL_H + 0.2,
            jakobId: 'perimeter_wall'
          });
        }
      }
    }

    // B. West Covered Timber Torhaus / Lychgate (Photo 0:13! at 50.983323, 11.326995)
    {
      const wg = gatesXZ[0];
      const gy = ctx.groundY(wg.x, wg.z);
      const tx = wg.x, tz = wg.z;
      const gW = 3.2, gD = 2.6, gH = 2.75;
      // 4 sturdy timber posts resting on sandstone plinths (leaving center 2.8m wide open to walk through!)
      for (const sx of [-gD * 0.46, gD * 0.46]) {
        for (const sz of [-gW * 0.48, gW * 0.48]) {
          batch.addBox(m.sandstone, tx + sx - 0.22, tx + sx + 0.22, gy - 0.2, gy + 0.48, tz + sz - 0.22, tz + sz + 0.22);
          batch.addBox(m.darkOak, tx + sx - 0.13, tx + sx + 0.13, gy + 0.48, gy + gH, tz + sz - 0.13, tz + sz + 0.13);
        }
      }
      // Wall-plates & tie beams
      batch.addBox(m.darkOak, tx - gD * 0.55, tx + gD * 0.55, gy + gH - 0.16, gy + gH + 0.08, tz - gW * 0.54, tz - gW * 0.42);
      batch.addBox(m.darkOak, tx - gD * 0.55, tx + gD * 0.55, gy + gH - 0.16, gy + gH + 0.08, tz + gW * 0.42, tz + gW * 0.54);
      batch.addBox(m.darkOak, tx - gD * 0.52, tx - gD * 0.40, gy + gH - 0.12, gy + gH + 0.10, tz - gW * 0.54, tz + gW * 0.54);
      batch.addBox(m.darkOak, tx + gD * 0.40, tx + gD * 0.52, gy + gH - 0.12, gy + gH + 0.10, tz - gW * 0.54, tz + gW * 0.54);
      // Hipped dark-slate Torhaus roof canopy (Photo 0:13!)
      const rx0 = tx - gD * 0.72, rx1 = tx + gD * 0.72, rz0 = tz - gW * 0.72, rz1 = tz + gW * 0.72;
      const rTop = gy + gH + 1.55;
      batch.addTri(m.slate, [rx0, gy + gH, rz1], [rx1, gy + gH, rz1], [tx, rTop, tz + 0.45], 0.35);
      batch.addTri(m.slate, [rx1, gy + gH, rz0], [rx0, gy + gH, rz0], [tx, rTop, tz - 0.45], 0.35);
      batch.addTriQuad(m.slate, [rx1, gy + gH, rz1], [rx1, gy + gH, rz0], [tx, rTop, tz - 0.45], [tx, rTop, tz + 0.45], 0.35);
      batch.addTriQuad(m.slate, [rx0, gy + gH, rz0], [rx0, gy + gH, rz1], [tx, rTop, tz + 0.45], [tx, rTop, tz - 0.45], 0.35);
    }

    // South & North Gate Sandstone Piers & 2 Entrance Steps
    for (let gi = 1; gi < gatesXZ.length; gi++) {
      const g = gatesXZ[gi];
      const gy = ctx.groundY(g.x, g.z);
      for (const s of [-1, 1]) {
        const px = g.x + s * (g.width * 0.54);
        batch.addBox(m.sandstone, px - 0.28, px + 0.28, gy - 0.2, gy + 1.78, g.z - 0.28, g.z + 0.28);
        batch.addBox(m.sandstone, px - 0.34, px + 0.34, gy + 1.78, gy + 1.98, g.z - 0.34, g.z + 0.34);
      }
      // 2 broad sandstone threshold steps
      batch.addBox(m.sandstone, g.x - g.width * 0.48, g.x + g.width * 0.48, gy - 0.12, gy + 0.09, g.z - 0.45, g.z + 0.45);
    }

    // Sample both sides of each path to follow the terrain through the churchyard.
    for (const path of pathSegsXZ) {
      const dx = path.x1 - path.x0, dz = path.z1 - path.z0;
      const length = Math.hypot(dx, dz);
      if (length < 0.2) continue;
      const nx = -dz / length, nz = dx / length;
      const half = path.w / 2;
      const mat = path.kind === 'gravel' ? m.gravel : m.cobble;
      const steps = Math.ceil(length / 0.52);
      // Adjacent strips share their end vertices at bends. Intersect the two
      // kerb lines so the outside corner remains paved even on sloping terrain.
      function join(x,z,sign) {
        const adjacent = pathSegsXZ.filter(s => s !== path &&
          (Math.hypot(s.x0-x,s.z0-z)<0.02 || Math.hypot(s.x1-x,s.z1-z)<0.02));
        if (adjacent.length !== 1) return null;
        const other = adjacent[0];
        const fromStart = Math.hypot(other.x0-x,other.z0-z)<0.02;
        const ox = (fromStart ? other.x1 : other.x0)-x;
        const oz = (fromStart ? other.z1 : other.z0)-z;
        const span = Math.hypot(ox,oz);
        const dot = sign*(dx*ox+dz*oz)/(length*span);
        if (!Number.isFinite(dot) || dot < -0.5) return null;
        const scale = (half+other.w/2)/(2*(1+dot));
        return {x,z,rx:(nx-sign*oz/span)*scale,rz:(nz+sign*ox/span)*scale};
      }
      const start = join(path.x0,path.z0,-1), end = join(path.x1,path.z1,1);
      function edge(joint,x,z,side) {
        return [x+side*(joint?.rx ?? nx*half),z+side*(joint?.rz ?? nz*half)];
      }
      const uvScale = path.kind === 'gravel' ? 0.8 : 0.48;
      // Blend the bend across the entire segment to avoid inverted end triangles.
      const strip = (t,side) => {
        const a=edge(start,path.x0,path.z0,side), b=edge(end,path.x1,path.z1,side);
        const x=a[0]+(b[0]-a[0])*t, z=a[1]+(b[1]-a[1])*t;
        return [x,ctx.groundY(x,z)+(path.kind==='gravel'?0.072:0.084),z];
      };
      for (let i = 0; i < steps; i++) {
        const d0 = length*i/steps, t=i/steps, u=(i+1)/steps;
        batch.addTriQuad(mat, strip(t,1),strip(u,1),strip(u,-1),strip(t,-1),
          uvScale, d0 * uvScale);
      }
      const stones = Math.floor(length / 0.30);
      for (let i = 0; i < stones; i++) {
        for (const side of [-1, 1]) {
          const a=strip(i/stones,side), b=strip((i+1)/stones,side);
          const x=(a[0]+b[0])/2, y=(a[1]+b[1])/2, z=(a[2]+b[2])/2;
          const yaw=Math.atan2(a[2]-b[2],b[0]-a[0]);
          if (pathSegsXZ.some(s => s !== path && distToSeg(x, z, s.x0, s.z0, s.x1, s.z1) < s.w / 2 + 0.10)) continue;
          batch.addCenteredBox(m.sandstoneDark, x, y - 0.016, z, Math.hypot(b[0]-a[0],b[2]-a[2]) - 0.016, 0.096, 0.14, 0, yaw, 0);
        }
      }
    }

    // D. Hero Named Historic Graves & Monuments (Cranach, Christiane von Goethe, Neumark, Musäus, Obelisk, Bach Twins)
    for (const ng of JAKOB_DATA.namedGraves) {
      const [gx, gz] = ctx.llToXZ(ng.lat, ng.lon);
      const gy = ctx.groundY(gx, gz);
      const plaqueMat = m.makePlaqueMat([ng.title, ng.sub], '#26221d', '#ebcf8c', '#9d8144');

      if (ng.kind === 'cranach') {
        // LUCAS CRANACH DER ÄLTERE (Photo 1:02!) — lush raised ivy mound + tilted granite-bronze ledger tablet
        const bed = [[-1.42, -1.32], [1.32, -1.25], [1.21, 1.42], [-1.17, 1.62]];
        const bedPoint = ([dx, dz]) => [gx + dx, ctx.groundY(gx + dx, gz + dz) + 0.12, gz + dz];
        batch.addTriQuad(m.ivy, ...bed.map(bedPoint).reverse(), 0.69);
        batch.addCenteredBox(m.darkGranite, gx, gy + 0.19, gz + 0.45, 0.95, 0.13, 0.61, 0.13);
        const pGeo = new THREE.PlaneGeometry(0.83, 0.46);
        disposables.push(pGeo);
        const pm = new THREE.Mesh(pGeo, plaqueMat);
        pm.position.set(gx, gy + 0.261, gz + 0.457);
        pm.rotation.x = -Math.PI * 0.5 + 0.13;
        group.add(pm);
      } else if (ng.kind === 'christiane') {
        // CHRISTIANE VON GOETHE, GEB. VULPIUS (1765–1816) — carved Weimar sandstone stele + ivy bed + white roses
        batch.addBox(m.sandstoneDark, gx - 1.20, gx + 1.20, gy - 0.1, gy + 0.22, gz - 1.15, gz + 1.15);
        batch.addBox(m.ivy, gx - 1.08, gx + 1.08, gy + 0.20, gy + 0.36, gz - 1.02, gz + 1.02, 0.55);
        batch.addBox(m.sandstone, gx - 0.58, gx + 0.58, gy + 0.28, gy + 0.72, gz - 0.46, gz + 0.04);
        batch.addBox(m.sandstone, gx - 0.48, gx + 0.48, gy + 0.72, gy + 1.88, gz - 0.38, gz - 0.04);
        batch.addTri(m.sandstone, [gx - 0.52, gy + 1.88, gz - 0.03], [gx + 0.52, gy + 1.88, gz - 0.03], [gx, gy + 2.26, gz - 0.03], 0.3);
        const pGeo = new THREE.PlaneGeometry(0.76, 0.42);
        disposables.push(pGeo);
        const pm = new THREE.Mesh(pGeo, plaqueMat);
        pm.position.set(gx, gy + 1.32, gz - 0.02);
        group.add(pm);
        // Subtle white rose accents on ivy bed
        for (const [rx, rz] of [[-0.55, 0.42], [-0.18, 0.54], [0.35, 0.48], [0.62, 0.28]]) {
          batch.addCyl(m.roseWhite, gx + rx, gy + 0.42, gz + rz, 0.09, 0.06, 0.10, 7);
        }
      } else if (ng.kind === 'column') {
        // Fluted Classical Sandstone Column Monument on Stepped Plinth (directly from Photo 0:31!)
        batch.addBox(m.sandstoneDark, gx - 0.88, gx + 0.88, gy - 0.1, gy + 0.26, gz - 0.88, gz + 0.88);
        batch.addBox(m.sandstone, gx - 0.68, gx + 0.68, gy + 0.26, gy + 1.05, gz - 0.68, gz + 0.68);
        batch.addCyl(m.sandstone, gx, gy + 2.15, gz, 0.34, 0.38, 2.20, 16);
        batch.addCyl(m.sandstone, gx, gy + 3.32, gz, 0.44, 0.36, 0.20, 16);
        batch.addCyl(m.sandstoneDark, gx, gy + 3.68, gz, 0.22, 0.30, 0.56, 12); // classic urn finial
        const pGeo = new THREE.PlaneGeometry(0.92, 0.44);
        disposables.push(pGeo);
        const pm = new THREE.Mesh(pGeo, plaqueMat);
        pm.position.set(gx, gy + 0.68, gz + 0.70);
        group.add(pm);
      } else if (ng.kind === 'obelisk') {
        // South Cobblestone Plaza Memorial Obelisk on Steps (directly from Photo 0:42!)
        batch.addBox(m.sandstoneDark, gx - 1.10, gx + 1.10, gy - 0.1, gy + 0.28, gz - 1.10, gz + 1.10);
        batch.addBox(m.darkGranite, gx - 0.76, gx + 0.76, gy + 0.28, gy + 1.15, gz - 0.76, gz + 0.76);
        batch.addCyl(m.darkGranite, gx, gy + 2.65, gz, 0.18, 0.46, 3.00, 4, 0, Math.PI / 4, 0);
        batch.addCyl(m.darkGranite, gx, gy + 4.30, gz, 0.01, 0.18, 0.32, 4, 0, Math.PI / 4, 0);
        const pGeo = new THREE.PlaneGeometry(0.96, 0.48);
        disposables.push(pGeo);
        const pm = new THREE.Mesh(pGeo, plaqueMat);
        pm.position.set(gx, gy + 0.74, gz + 0.78);
        group.add(pm);
      } else {
        // Baroque Sandstone Stele / Urn Monument (Georg Neumark, Bach's Twins, Mieding)
        batch.addBox(m.sandstoneDark, gx - 0.72, gx + 0.72, gy - 0.1, gy + 0.24, gz - 0.62, gz + 0.62);
        batch.addBox(m.sandstone, gx - 0.46, gx + 0.46, gy + 0.24, gy + 1.72, gz - 0.22, gz + 0.22);
        batch.addCyl(m.sandstone, gx, gy + 1.98, gz, 0.18, 0.24, 0.48, 10);
        const pGeo = new THREE.PlaneGeometry(0.76, 0.40);
        disposables.push(pGeo);
        const pm = new THREE.Mesh(pGeo, plaqueMat);
        pm.position.set(gx, gy + 1.12, gz + 0.24);
        group.add(pm);
      }
    }

    // E. Path-Safe Historic 17th–18th Century Graves (Table Tombs, Steles, Urns & Iron Crosses)
    const [chX, chZ] = ctx.llToXZ(JAKOB_DATA.church.lat, JAKOB_DATA.church.lon);
    const [kaX, kaZ] = ctx.llToXZ(JAKOB_DATA.kassengewoelbe.lat, JAKOB_DATA.kassengewoelbe.lon);
    const cosCh = Math.cos(JAKOB_DATA.church.rotY), sinCh = Math.sin(JAKOB_DATA.church.rotY);

    function insideChurchKeepout(x, z) {
      const dx = x - chX, dz = z - chZ;
      const lx = dx * cosCh - dz * sinCh;
      const lz = dx * sinCh + dz * cosCh;
      if (lx > -21.2 && lx < 10.6 && lz > -7.2 && lz < 7.6) return true;
      if (lx > 7.5 && lx < 20.2 && lz > -8.2 && lz < 5.0) return true;
      if (Math.hypot(x - kaX, z - kaZ) < 4.5) return true;
      return false;
    }

    const heroPts = JAKOB_DATA.namedGraves.map(g => ctx.llToXZ(g.lat, g.lon));
    const treePts = JAKOB_DATA.trees.map(t => ctx.llToXZ(t[0], t[1]));
    let placedGraves = 0;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [px, pz] of polyXZ) {
      if (px < minX) minX = px; if (px > maxX) maxX = px;
      if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
    }
    const gravePlaced = [];
    for (let attempt = 0; attempt < 420 && placedGraves < 46; attempt++) {
      const gx = minX + 2.2 + rng() * (maxX - minX - 4.4);
      const gz = minZ + 2.2 + rng() * (maxZ - minZ - 4.4);
      if (!inBoundary(gx, gz)) continue;
      if (insideChurchKeepout(gx, gz)) continue;
      if (nearAnyPath(gx, gz, 1.05)) continue;
      const edge = Math.min(...polyXZ.map(([x, z], i) => distToSeg(gx, gz, x, z, ...polyXZ[(i + 1) % polyXZ.length])));
      if (edge > 5.2 && rng() < 0.86) continue;
      let tooClose = false;
      for (const [hx, hz] of heroPts) if (Math.hypot(gx - hx, gz - hz) < 3.0) { tooClose = true; break; }
      if (tooClose) continue;
      for (const [tx, tz] of treePts) if (Math.hypot(gx - tx, gz - tz) < 2.2) { tooClose = true; break; }
      if (tooClose) continue;
      for (const [ox, oz] of gravePlaced) if (Math.hypot(gx - ox, gz - oz) < 2.35) { tooClose = true; break; }
      if (tooClose) continue;

      gravePlaced.push([gx, gz]);
      placedGraves++;
      const gy = ctx.groundY(gx, gz);
      const yaw = (rng() - 0.5) * 0.25;
      const style = placedGraves % 4;
      if (style === 0) {
        // Weathered Baroque sandstone table tomb (Tumba)
        batch.addCenteredBox(m.sandstoneDark, gx, gy + 0.32, gz, 1.55, 0.68, 0.92, 0, yaw, 0);
        batch.addCenteredBox(m.sandstone, gx, gy + 0.72, gz, 1.68, 0.14, 1.04, 0, yaw, 0);
      } else if (style === 1) {
        // Carved sandstone Baroque stele + ivy mound
        batch.addCenteredBox(m.ivy, gx, gy + 0.12, gz + 0.45, 1.05, 0.24, 1.25, 0, yaw, 0);
        batch.addCenteredBox(m.sandstone, gx, gy + 0.72, gz - 0.25, 0.68, 1.48, 0.22, 0, yaw, 0);
        batch.addCyl(m.sandstoneDark, gx, gy + 1.54, gz - 0.25, 0.16, 0.22, 0.28, 8);
      } else if (style === 2) {
        // Wrought-iron historic cemetery cross on sandstone plinth
        batch.addCenteredBox(m.sandstoneDark, gx, gy + 0.22, gz, 0.56, 0.46, 0.56, 0, yaw, 0);
        batch.addCenteredBox(m.wroughtIron, gx, gy + 1.05, gz, 0.08, 1.25, 0.06, 0, yaw, 0);
        batch.addCenteredBox(m.wroughtIron, gx, gy + 1.28, gz, 0.66, 0.08, 0.06, 0, yaw, 0);
      } else {
        // Classicist limestone urn pedestal
        batch.addCenteredBox(m.sandstone, gx, gy + 0.52, gz, 0.62, 1.06, 0.62, 0, yaw, 0);
        batch.addCyl(m.sandstoneDark, gx, gy + 1.32, gz, 0.16, 0.24, 0.52, 10);
      }
    }

    // F. Exact 8 OSM Wooden Park Benches (Photos 0:15, 0:18!) & 4 White Wooden Waste Baskets
    // Seat faces the closest path. Move both feet beyond the paved edge.
    const occupied=[];
    function besidePath(x,z,clearance) {
      let best=Infinity, result={x,z,yaw:0};
      for (const s of pathSegsXZ) {
        const dx=s.x1-s.x0,dz=s.z1-s.z0,len=Math.hypot(dx,dz);
        if(len<0.1) continue;
        const t=Math.max(0,Math.min(len,((x-s.x0)*dx+(z-s.z0)*dz)/len));
        const px=s.x0+t*dx/len,pz=s.z0+t*dz/len;
        const dist=Math.hypot(x-px,z-pz);
        if(dist>=best) continue;
        const side=Math.sign((x-px)*dz-(z-pz)*dx)||1;
        const nx=side*dz/len,nz=-side*dx/len;
        best=dist;
        result={x:px+nx*(s.w/2+clearance),z:pz+nz*(s.w/2+clearance),yaw:Math.atan2(-nx,-nz)};
      }
      return result;
    }
    for (const bench of JAKOB_DATA.benches) {
      const [origX,origZ]=ctx.llToXZ(bench.lat,bench.lon);
      const b=besidePath(origX,origZ,0.60);
      if(Math.hypot(origX-b.x,origZ-b.z)>1.65) Object.assign(b,{x:origX,z:origZ,yaw:bench.yaw});
      const {x:bx,z:bz}=b;
      occupied.push(b);
      const gy = ctx.groundY(bx, bz)+0.045;
      const cY = Math.cos(b.yaw), sY = Math.sin(b.yaw);
      // Natural wood slatted seat & backrest + cast-iron legs & armrests
      batch.addCenteredBox(m.honeyWood, bx, gy + 0.46, bz, 1.65, 0.07, 0.46, 0, b.yaw, 0);
      batch.addCenteredBox(m.honeyWood, bx - sY * 0.22, gy + 0.78, bz - cY * 0.22, 1.65, 0.36, 0.06, -0.18, b.yaw, 0);
      for (const sx of [-0.72, 0.72]) {
        const lx = bx + cY * sx, lz = bz - sY * sx;
        const foot=ctx.groundY(lx,lz)-0.07;
        batch.addCenteredBox(m.wroughtIron,lx,(foot+gy+0.46)/2,lz,0.07,gy+0.46-foot,0.48,0,b.yaw,0);
        batch.addCenteredBox(m.wroughtIron,lx,gy+0.54,lz,0.044,0.18,0.044,0,b.yaw,0);
        batch.addCenteredBox(m.wroughtIron, lx, gy + 0.62, lz, 0.06, 0.06, 0.44, 0, b.yaw, 0);
      }
    }
    for (const [la, lo] of JAKOB_DATA.bins) {
      const bin=besidePath(...ctx.llToXZ(la,lo),0.66);
      let {x:bx,z:bz}=bin;
      for(const d of [0,0.6,-0.6,1.2,-1.2,1.8,-1.8,2.4,-2.4]){
        const x=bin.x+d*Math.cos(bin.yaw),z=bin.z-d*Math.sin(bin.yaw);
        if(inBoundary(x,z)&&!nearAnyPath(x,z,0.27)&&occupied.every(p=>Math.hypot(p.x-x,p.z-z)>1.18)){
          bx=x;bz=z;break;
        }
      }
      occupied.push({x:bx,z:bz});
      const gy=ctx.groundY(bx,bz)+0.01;
      batch.addCyl(m.interiorWhite, bx, gy + 0.42, bz, 0.22, 0.19, 0.84, 8);
      batch.addCyl(m.wroughtIron, bx, gy + 0.86, bz, 0.24, 0.24, 0.06, 8);
    }

    // Broadleaf trees at their surveyed locations. A shared cutout texture provides
    // individual leaf silhouettes without a draw call for every twig.
    const treeRng = mulberry32(417603);
    const foliageMatrices = [];
    const dummy = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);
    const branchGeometry = new THREE.CylinderGeometry(0.47, 1, 1, 9);
    const foliageGeo = new THREE.PlaneGeometry(1, 1);
    disposables.push(foliageGeo);

    function branch(from, to, radius) {
      const direction = to.clone().sub(from);
      dummy.position.copy(from).lerp(to, 0.5);
      dummy.quaternion.setFromUnitVectors(up, direction.clone().normalize());
      dummy.scale.set(radius, direction.length(), radius);
      dummy.updateMatrix();
      batch.appendTransformed(m.bark, branchGeometry, dummy.matrix);
    }

    for (const [lat, lon, radius] of JAKOB_DATA.trees) {
      const [x, z] = ctx.llToXZ(lat, lon);
      const y = ctx.groundY(x, z);
      const h = 4.7 + radius * 0.45 + treeRng() * 1.2;
      const r = 0.23 + radius * 0.037;
      const foot = new THREE.Vector3(x, y - 0.25, z);
      const fork = new THREE.Vector3(x + (treeRng() - 0.5) * 0.8, y + h * 0.62, z + (treeRng() - 0.5) * 0.8);
      const top = new THREE.Vector3(x + (treeRng() - 0.5) * 1.2, y + h + radius * 0.72, z + (treeRng() - 0.5) * 1.2);
      branch(foot, fork, r);
      branch(fork.clone().lerp(foot, 0.033), top, r * 0.47);
      const twist = treeRng() * 6.283;
      for (let i = 0; i < 9; i++) {
        const angle = twist + i * 2.4;
        const reach = radius * (i === 8 ? 0.26 : 0.25 + treeRng() * 0.53);
        const height = h + radius * (i === 8 ? 0.76 : -0.16 + treeRng() * 0.72);
        const start = fork.clone().lerp(top, 0.12 + (i % 5) * 0.12);
        const knot = new THREE.Vector3(x + Math.cos(angle) * reach * 0.62, y + height - 1.0, z + Math.sin(angle) * reach * 0.62);
        const end = new THREE.Vector3(x + Math.cos(angle) * reach, y + height, z + Math.sin(angle) * reach);
        branch(start, knot, r * (0.25 + treeRng() * 0.13));
        branch(knot, end, r * 0.15);
        for (let j = 0; j < 20; j++) {
          const theta = treeRng() * 6.283, t = Math.sqrt(treeRng()) * radius * 0.42;
          const size = 1.30 + treeRng() * 1.50;
          dummy.position.set(end.x + Math.cos(theta) * t, end.y + (treeRng() - 0.42) * radius * 0.69, end.z + Math.sin(theta) * t);
          dummy.rotation.set(0.44 + treeRng() * 2.12, theta, treeRng() * 6.283);
          dummy.scale.set(size, size * (0.75 + treeRng() * 0.34), 1);
          dummy.updateMatrix();
          foliageMatrices.push(dummy.matrix.clone());
        }
      }
    }
    branchGeometry.dispose();

    const canopy = new THREE.InstancedMesh(foliageGeo, m.foliage, foliageMatrices.length);
    const leafTint = new THREE.Color();
    for (let i = 0; i < foliageMatrices.length; i++) {
      canopy.setMatrixAt(i, foliageMatrices[i]);
      const value = 0.77 + treeRng() * 0.51;
      canopy.setColorAt(i, leafTint.setRGB(value * (0.94 + treeRng() * 0.18), value, value * 0.95));
    }
    canopy.computeBoundingSphere();
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    group.add(canopy);

    batch.flush(group, disposables);
    ctx.rootGroup.add(group);

    return {
      group, disposables, inBoundary,
      stats: {
        trees: JAKOB_DATA.trees.length,
        namedGraves: JAKOB_DATA.namedGraves.length,
        historicGraves: placedGraves,
        benches: JAKOB_DATA.benches.length
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 4. WORKING HISTORIC BELL ACOUSTICS & TIMESCALE-AWARE HOURLY RINGING
  //    Glocke 1: fis¹ (369.99 Hz, 1964 F. Schilling Söhne Apolda)
  //    Glocke 2: g¹   (392.00 Hz, 1631 Melchior Möhring Erfurt — Gerode Abbey)
  //    Glocke 3: h¹   (493.88 Hz, 1964 F. Schilling Söhne Apolda)
  // ---------------------------------------------------------------------------
  function createBellAcousticsSystem() {
    let audioCtx = null;
    let unlocked = false;
    let lastGameHour = null;
    let strikeQueue = []; // { delay, bellId, amp, decayScale, isPeal }
    let fastCooldown = 0;
    let lastAnnouncement = '';
    let announcementTimer = 0;

    const BELL_FREQ = { fis1: 369.99, g1: 392.00, h1: 493.88 };
    // Authentic European church bell minor-third overtone spectrum [ratio, relAmp, decaySec]
    const PARTIALS = [
      [0.500, 0.52, 6.2], // Hum tone (Unteroktave)
      [1.000, 1.00, 4.8], // Prime (Schlagton)
      [1.189, 0.58, 3.6], // Minor third (Terz)
      [1.498, 0.34, 2.8], // Fifth (Quinte)
      [2.000, 0.48, 2.1], // Nominal (Oberoktave)
      [2.996, 0.16, 1.1]  // Superquint shimmer
    ];

    function ensureAudio() {
      if (audioCtx) {
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        return audioCtx;
      }
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      try {
        audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        unlocked = true;
      } catch (_) {
        audioCtx = null;
      }
      return audioCtx;
    }

    // Unlock Web Audio cleanly on first user interaction without blocking anything
    function onUserGesture() {
      if (!unlocked) ensureAudio();
    }
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('pointerdown', onUserGesture, { passive: true });
      window.addEventListener('keydown', onUserGesture, { passive: true });
    }

    function synthBellStrike(bellId, distance, decayScale = 1.0, volScale = 1.0) {
      if (!unlocked || distance > 520) return;
      const ac = audioCtx;
      if (!ac || ac.state !== 'running') return;

      const freq = BELL_FREQ[bellId] || 392.00;
      const now = ac.currentTime;
      // Smooth physical inverse-distance rolloff (loud inside Glockenstube, warm across Weimar Altstadt)
      const distGain = Math.min(1.0, 22 / (18 + distance * 1.15));
      const masterAmp = Math.max(0.008, Math.min(0.42, 0.34 * distGain * volScale));

      // Low-pass air-absorption filter (muffles upper shimmer realistically at distance)
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.max(950, 7200 - distance * 14), now);

      const master = ac.createGain();
      master.gain.setValueAtTime(masterAmp, now);
      lp.connect(master);
      master.connect(ac.destination);

      const dScale = Math.max(0.28, Math.min(1.2, decayScale));

      for (let i = 0; i < PARTIALS.length; i++) {
        const [ratio, relAmp, baseDecay] = PARTIALS[i];
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        // Slight historic bronze detuning on 1631 Möhring bell gives unmistakable antique shimmer
        const detune = (bellId === 'g1' && i === 2) ? 6.5 : (i % 2 === 0 ? 1.2 : -1.4);
        osc.frequency.setValueAtTime(freq * ratio, now);
        osc.detune.setValueAtTime(detune, now);
        const dur = baseDecay * dScale;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(relAmp * 0.24, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g);
        g.connect(lp);
        osc.start(now);
        osc.stop(now + dur + 0.05);
      }

      // Metallic bronze clapper transient ping
      const ping = ac.createOscillator();
      const pingG = ac.createGain();
      ping.type = 'triangle';
      ping.frequency.setValueAtTime(freq * 4.18, now);
      pingG.gain.setValueAtTime(0.14, now);
      pingG.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      ping.connect(pingG);
      pingG.connect(lp);
      ping.start(now);
      ping.stop(now + 0.18);
    }

    function scheduleHourlyChime(hour24, timeScale) {
      const h = ((Math.floor(hour24) % 24) + 24) % 24;
      const strikes = (h % 12) || 12;
      const ts = Math.max(1, Number(timeScale) || 20);
      const realSecPerGameHour = 3600 / ts;

      // Clear any stale previous hour queue so chimes never pile up
      strikeQueue.length = 0;

      // Extreme fast-forward (e.g. timescale > 600 where 1 in-game hour < 6 real sec):
      // Emit a clean single resonant chime chord with cooldown so audio stays musical & crisp!
      if (ts > 600) {
        if (fastCooldown > 0) return;
        fastCooldown = 1.25;
        strikeQueue.push({ delay: 0.0, bellId: 'g1', amp: 0.9, decayScale: 0.45, swingAmp: 0.35 });
        strikeQueue.push({ delay: 0.16, bellId: 'h1', amp: 0.75, decayScale: 0.42, swingAmp: 0.30 });
        lastAnnouncement = `🔔 Jakobskirche · ${String(h).padStart(2, '0')}:00 Uhr`;
        announcementTimer = 3.5;
        return;
      }

      // Timescale-dependent spacing:
      // 1x -> 2.55s | 20x -> 1.85s | 60x -> 1.15s | higher -> smoothly compressed inside 45% of the real hour!
      let interval;
      if (ts <= 2) interval = 2.55;
      else if (ts <= 25) interval = 1.85;
      else if (ts <= 75) interval = 1.18;
      else interval = Math.max(0.32, Math.min(1.10, (realSecPerGameHour * 0.45) / strikes));

      const decayScale = Math.max(0.35, Math.min(1.05, interval / 1.65));
      let cursor = 0.0;

      // Festive 3-bell Vollgeläut on liturgical hours (07:00 Morgengeläut, 12:00 Mittag, 18:00 Abend) when timescale allows
      const isLiturgical = (h === 7 || h === 12 || h === 18) && ts <= 90;
      if (isLiturgical) {
        const pealStep = Math.max(0.45, interval * 0.48);
        const seq = ['h1', 'g1', 'fis1', 'h1', 'g1', 'fis1'];
        for (const bid of seq) {
          strikeQueue.push({ delay: cursor, bellId: bid, amp: 0.92, decayScale: decayScale * 0.9, swingAmp: 0.72 });
          cursor += pealStep;
        }
        cursor += interval * 0.65;
      }

      // Authentic Hour Strikes on the historic 1631 Melchior Möhring g¹ bell (reinforced by fis¹ on 12:00/00:00)
      for (let i = 0; i < strikes; i++) {
        strikeQueue.push({ delay: cursor, bellId: 'g1', amp: 1.0, decayScale, swingAmp: 0.48 });
        if (strikes === 12 && i === strikes - 1) {
          strikeQueue.push({ delay: cursor + 0.14, bellId: 'fis1', amp: 0.85, decayScale: decayScale * 1.1, swingAmp: 0.56 });
        }
        cursor += interval;
      }

      const tag = isLiturgical ? 'Vollgeläut & Stundenschlag' : `${strikes}× Stundenschlag (Möhring 1631, g¹)`;
      lastAnnouncement = `🔔 Jakobskirche ${String(h).padStart(2, '0')}:00 · ${tag}`;
      announcementTimer = Math.min(6.0, Math.max(3.5, cursor));
    }

    function triggerManualPeal() {
      strikeQueue.length = 0;
      const pattern = [
        [0.00, 'h1'], [0.65, 'g1'], [1.35, 'fis1'],
        [2.05, 'h1'], [2.70, 'g1'], [3.40, 'fis1'],
        [4.15, 'h1'], [4.50, 'g1'], [4.95, 'fis1']
      ];
      for (const [d, bid] of pattern) {
        strikeQueue.push({ delay: d, bellId: bid, amp: 1.0, decayScale: 1.05, swingAmp: 0.76 });
      }
      lastAnnouncement = '🔔 Vollgeläut St. Jakobskirche (fis¹ · g¹ · h¹)';
      announcementTimer = 6.5;
    }

    function update(dt, gameHour, timeScale, isTimeFrozen, listenerPos, bellOrigin, bellMeshes) {
      const step = Math.min(0.1, Math.max(0.0, dt || 0));
      if (fastCooldown > 0) fastCooldown = Math.max(0, fastCooldown - step);
      if (announcementTimer > 0) announcementTimer = Math.max(0, announcementTimer - step);

      // Detect crossing a full in-game hour (handling 23.99 -> 0.00 midnight wrap and ignoring manual time jumps)
      if (typeof gameHour === 'number' && Number.isFinite(gameHour)) {
        if (lastGameHour !== null && !isTimeFrozen && (timeScale || 0) > 0 && step > 0) {
          const prevFloor = Math.floor(lastGameHour) % 24;
          const currFloor = Math.floor(gameHour) % 24;
          const deltaH = (gameHour - lastGameHour + 24) % 24;
          // Only trigger on natural forward progression across an hour boundary (not big manual `set time` jumps)
          if (currFloor !== prevFloor && deltaH > 0 && deltaH < 1.5) {
            scheduleHourlyChime(currFloor, timeScale);
          }
        }
        lastGameHour = gameHour;
      }

      // Drain scheduled bell strikes
      const dist = (listenerPos && bellOrigin)
        ? Math.hypot(listenerPos.x - bellOrigin.x, (listenerPos.y || 0) - bellOrigin.y, listenerPos.z - bellOrigin.z)
        : 40;

      if (strikeQueue.length > 0 && step > 0) {
        for (let i = strikeQueue.length - 1; i >= 0; i--) {
          strikeQueue[i].delay -= step;
          if (strikeQueue[i].delay <= 0) {
            const ev = strikeQueue.splice(i, 1)[0];
            synthBellStrike(ev.bellId, dist, ev.decayScale, ev.amp);
            if (bellMeshes) {
              for (const bm of bellMeshes) {
                if (bm.id === ev.bellId) {
                  bm.targetAmp = Math.max(bm.targetAmp, ev.swingAmp || 0.5);
                  // Impulse kick so the bell visibly swings & shudders on every strike!
                  bm.vel += (bm.angle >= 0 ? -1 : 1) * (1.8 + (ev.swingAmp || 0.5) * 2.2);
                }
              }
            }
          }
        }
      }

      // Physically animate the 3 swinging 3D Bronze Bells & lagging internal clappers
      if (bellMeshes && step > 0) {
        const tsSpeed = Math.max(0.85, Math.min(2.6, Math.sqrt(Math.max(1, (timeScale || 20) / 20))));
        for (const bm of bellMeshes) {
          const omega = 3.2 * tsSpeed;
          const accel = -omega * omega * bm.angle - 0.85 * bm.vel;
          bm.vel += accel * step;
          bm.angle += bm.vel * step;
          bm.angle = Math.max(-0.85, Math.min(0.85, bm.angle));
          bm.targetAmp *= Math.exp(-0.55 * step);
          bm.yokeGroup.rotation.x = bm.angle;
          // Internal clapper lags & swings slightly wider than the bell body
          bm.clapperPivot.rotation.x = bm.angle * 0.35 - bm.vel * 0.08;
        }
      }

      return {
        announcement: announcementTimer > 0 && dist < 240 ? lastAnnouncement : '',
        pendingStrikes: strikeQueue.length,
        distance: dist
      };
    }

    function dispose() {
      if (typeof window !== 'undefined' && window.removeEventListener) {
        window.removeEventListener('pointerdown', onUserGesture);
        window.removeEventListener('keydown', onUserGesture);
      }
      strikeQueue.length = 0;
      if (audioCtx && typeof audioCtx.close === 'function') {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
    }

    return {
      update,
      scheduleHourlyChime,
      triggerManualPeal,
      dispose,
      getDebugState() {
        return { lastGameHour, pendingStrikes: strikeQueue.length, lastAnnouncement };
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 5. MAIN PUBLIC MANAGER (Drop-In Contract Matching WeimarHistorischerFriedhof!)
  // ---------------------------------------------------------------------------
  function createJakobskircheManager(input) {
    const THREE = input.THREE || global.THREE;
    const {
      scene,
      groundY,
      llToXZ,
      registerWalkableQuad,
      registerInteriorCollider,
      maxAnisotropy
    } = input;

    const rootGroup = new THREE.Group();
    rootGroup.name = 'Weimar_Jakobskirche_Ensemble';
    if (scene) scene.add(rootGroup);

    const mats = createMaterialPool(THREE, maxAnisotropy);
    const ctx = {
      rootGroup, mats, groundY, llToXZ,
      registerWalkableQuad, registerInteriorCollider
    };
    const bellCtrl = createBellAcousticsSystem();

    const mountedIds = new Set();
    const disposables = [];
    const allDoors = [];
    const allInteractables = [];
    let churchInst = null;
    let kassenInst = null;
    let landscapeInst = null;

    // Precompute Jakobskirchhof polygon immediately for containsXZ() tree-exclusion hook
    const polyXZ = JAKOB_DATA.boundary.map(pt => llToXZ(pt[0], pt[1]));
    let polyMinX = Infinity, polyMaxX = -Infinity, polyMinZ = Infinity, polyMaxZ = -Infinity;
    for (const [px, pz] of polyXZ) {
      if (px < polyMinX) polyMinX = px; if (px > polyMaxX) polyMaxX = px;
      if (pz < polyMinZ) polyMinZ = pz; if (pz > polyMaxZ) polyMaxZ = pz;
    }

    function containsXZ(x, z) {
      if (x < polyMinX || x > polyMaxX || z < polyMinZ || z > polyMaxZ) return false;
      let inside = false;
      for (let i = 0, j = polyXZ.length - 1; i < polyXZ.length; j = i++) {
        const xi = polyXZ[i][0], zi = polyXZ[i][1], xj = polyXZ[j][0], zj = polyXZ[j][1];
        if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi)) inside = !inside;
      }
      return inside;
    }

    function matchOsmBuilding(id, tags) {
      const numId = Number(id);
      if (numId === BUILDING_IDS.JAKOBSKIRCHE) return JAKOB_DATA.church;
      if (numId === BUILDING_IDS.KASSENGEWOELBE) return JAKOB_DATA.kassengewoelbe;
      const nm = (tags && tags.name) ? String(tags.name).toLowerCase() : '';
      if (nm === 'jakobskirche' || nm === 'st. jakobskirche') return JAKOB_DATA.church;
      if (nm === 'kassengewölbe') return JAKOB_DATA.kassengewoelbe;
      return null;
    }

    function mountSpec(spec) {
      if (!spec || mountedIds.has(spec.osmId)) return null;
      let res = null;
      if (spec.osmId === BUILDING_IDS.JAKOBSKIRCHE) {
        churchInst = buildJakobskirche(THREE, ctx, spec, bellCtrl);
        res = churchInst;
        for (const d of churchInst.doors) allDoors.push(d);
        for (const it of churchInst.interactables) allInteractables.push(it);
      } else if (spec.osmId === BUILDING_IDS.KASSENGEWOELBE) {
        kassenInst = buildKassengewoelbe(THREE, ctx, spec);
        res = kassenInst;
        for (const d of kassenInst.doors) allDoors.push(d);
      }
      if (!res) return null;
      mountedIds.add(spec.osmId);
      disposables.push(...res.disposables);
      return { height: spec.height, skipOuterCollider: !!spec.skipOuterCollider };
    }

    function mountOsmBuilding(osmBldg, spec) {
      return mountSpec(spec);
    }

    function mountMissingFallbacks() {
      if (!mountedIds.has(BUILDING_IDS.JAKOBSKIRCHE)) mountSpec(JAKOB_DATA.church);
      if (!mountedIds.has(BUILDING_IDS.KASSENGEWOELBE)) mountSpec(JAKOB_DATA.kassengewoelbe);
      if (!landscapeInst) {
        landscapeInst = buildJakobskirchhof(THREE, ctx);
        disposables.push(...landscapeInst.disposables);
      }
    }

    function isColliderPassable(col) {
      if (!col || !col.doorId) return false;
      for (const d of allDoors) {
        if (d.id === col.doorId) return d.open;
      }
      return false;
    }

    function handleInteractKey(player) {
      if (!player) return null;
      for (const it of allInteractables) {
        const dist = Math.hypot(player.x - it.wx, player.z - it.wz);
        if (dist < it.radius && Math.abs(player.y - it.yWorld) < 2.2) {
          return it.onInteract();
        }
      }
      for (const d of allDoors) {
        const dist = Math.hypot(player.x - d.wx, player.z - d.wz);
        if (dist < 3.4 && Math.abs(player.y - d.yWorld) < 2.2) {
          d.open = !d.open;
          return `${d.label}: ${d.open ? 'geöffnet (E)' : 'geschlossen (E)'}`;
        }
      }
      return null;
    }

    function update(dt, player, gameHour, timeScale, isTimeFrozen) {
      const step = Math.min(0.1, Math.max(0.001, dt || 0.016));
      for (const d of allDoors) {
        const target = d.open ? 1.48 * (d.swingDir || 1) : 0;
        d.angle += (target - d.angle) * Math.min(1, step * 7.5);
        d.gL.rotation.y = +d.angle;
        d.gR.rotation.y = -d.angle;
      }

      const bellState = bellCtrl.update(
        step, gameHour, timeScale, !!isTimeFrozen,
        player,
        churchInst ? churchInst.bellOrigin : null,
        churchInst ? churchInst.bellMeshes : null
      );

      if (!player) return { promptText: '', inBuilding: false, floorLabel: null, bellAnnouncement: bellState.announcement };

      let promptText = '';
      for (const it of allInteractables) {
        const dist = Math.hypot(player.x - it.wx, player.z - it.wz);
        if (dist < it.radius && Math.abs(player.y - it.yWorld) < 2.2) {
          promptText = it.promptFn();
          break;
        }
      }
      if (!promptText) {
        for (const d of allDoors) {
          const dist = Math.hypot(player.x - d.wx, player.z - d.wz);
          if (dist < 3.4 && Math.abs(player.y - d.yWorld) < 2.2) {
            promptText = `[E] ${d.label} ${d.open ? 'schließen' : 'öffnen'}`;
            break;
          }
        }
      }

      let floorLabel = churchInst ? churchInst.isInside(player.x, player.z, player.y) : null;
      if (!floorLabel && kassenInst) floorLabel = kassenInst.isInside(player.x, player.z, player.y);

      return {
        promptText,
        inBuilding: !!floorLabel,
        floorLabel,
        bellAnnouncement: bellState.announcement
      };
    }

    function dispose() {
      bellCtrl.dispose();
      for (const g of disposables) {
        if (g && typeof g.dispose === 'function') g.dispose();
      }
      disposables.length = 0;
      mats.dispose();
      if (rootGroup.parent) rootGroup.parent.remove(rootGroup);
    }

    return {
      rootGroup,
      containsXZ,
      matchOsmBuilding,
      mountOsmBuilding,
      mountMissingFallbacks,
      isColliderPassable,
      handleInteractKey,
      update,
      triggerBellPeal: () => bellCtrl.triggerManualPeal(),
      triggerHourStrike: (h, ts) => bellCtrl.scheduleHourlyChime(h, ts),
      dispose,
      getStats() {
        return {
          mountedBuildings: mountedIds.size,
          doors: allDoors.length,
          interactables: allInteractables.length,
          bells: churchInst ? churchInst.bellMeshes.length : 0,
          landscape: landscapeInst ? landscapeInst.stats : null
        };
      },
      getChurchInstance() { return churchInst; },
      getKassengewoelbeInstance() { return kassenInst; }
    };
  }

  function getFastTravelGroup() {
    return {
      plz: 'JK',
      label: 'St. Jakobskirche & Jakobskirchhof (1712/13)',
      places: [
        { id: 'jk_westportal', name: 'Jakobskirche · Westportal & Turmaufstieg', lat: 50.983407, lon: 11.327144, landmarkId: BUILDING_IDS.JAKOBSKIRCHE, useExactPosition: true },
        { id: 'jk_southportal', name: 'Jakobskirche · Südportal & Cranach-Grab', lat: 50.983343, lon: 11.327497, landmarkId: BUILDING_IDS.JAKOBSKIRCHE, useExactPosition: true },
        { id: 'jk_kassengewoelbe', name: 'Kassengewölbe (Friedrich Schiller 1805)', lat: 50.983246, lon: 11.328126, landmarkId: BUILDING_IDS.KASSENGEWOELBE, useExactPosition: true },
        { id: 'jk_torhaus', name: 'Jakobskirchhof · West-Torhaus & Christiane v. Goethe', lat: 50.98332, lon: 11.32702 }
      ]
    };
  }

  global.WeimarJakobskirche = {
    BUILDING_IDS,
    JAKOB_DATA,
    createJakobskircheManager,
    getFastTravelGroup
  };
})(window);
