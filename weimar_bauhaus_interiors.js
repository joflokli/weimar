// Weimar 3D — Bauhaus-Universität Core Campus Walkable Multi-Story Flagship Interiors
// Implements full walkable multi-story interiors with working elevators, stairs,
// wheelchair ramps, hinged doors, wall colliders, and PDF-accurate signage for:
//   1. Hauptgebäude (Geschwister-Scholl-Straße 8, UNESCO — KG, EG, 1.OG, 2.ZG, 2.OG)
//   2. Van-de-Velde-Bau (Geschwister-Scholl-Straße 7, UNESCO — EG, ZG, 1.OG)
//   3. Mensa am Park (Marienstraße 15 B — EG Foyer/Cafeteria, 1.OG Speisesaal)
//   4. Hörsaalgebäude (Marienstraße 13 A–E — EG–3.OG, Hörsäle A–D, 2 Elevators + Stairlift)
// Load after weimar_bauhaus_campus.js and before the main script in weimar3d_herder_chars_dgm.html.
(function (global) {
  'use strict';

  let THREE = global.THREE;

  // =========================================================================
  // 1. SHARED STATIC MESH BATCHER (HIGH FPS, MINIMAL DRAW CALLS)
  // =========================================================================
  class StaticMeshBatcher {
    constructor() {
      this.buckets = new Map();
    }
    addBox(mat, x0, x1, y0, y1, z0, z1) {
      const sx = Math.abs(x1 - x0);
      const sy = Math.abs(y1 - y0);
      const sz = Math.abs(z1 - z0);
      if (sx < 0.002 || sy < 0.002 || sz < 0.002) return;
      let list = this.buckets.get(mat);
      if (!list) { list = []; this.buckets.set(mat, list); }
      list.push({ x: (x0 + x1) * 0.5, y: (y0 + y1) * 0.5, z: (z0 + z1) * 0.5, sx, sy, sz, rotX: 0, rotY: 0, rotZ: 0 });
    }
    addCenteredBox(mat, x, y, z, sx, sy, sz, rotX = 0, rotY = 0, rotZ = 0) {
      if (sx < 0.002 || sy < 0.002 || sz < 0.002) return;
      let list = this.buckets.get(mat);
      if (!list) { list = []; this.buckets.set(mat, list); }
      list.push({ x, y, z, sx, sy, sz, rotX, rotY, rotZ });
    }
    buildInto(parent, glassMat) {
      const unitBox = new THREE.BoxGeometry(1, 1, 1);
      const basePos = unitBox.attributes.position.array;
      const baseNorm = unitBox.attributes.normal.array;
      const baseIdx = unitBox.index.array;
      const vPerBox = basePos.length / 3;
      const iPerBox = baseIdx.length;
      const vTmp = new THREE.Vector3();
      const nTmp = new THREE.Vector3();
      const euler = new THREE.Euler();
      const quat = new THREE.Quaternion();

      for (const [mat, list] of this.buckets.entries()) {
        if (!list.length) continue;
        const count = list.length;
        const positions = new Float32Array(count * vPerBox * 3);
        const normals = new Float32Array(count * vPerBox * 3);
        const uvs = new Float32Array(count * vPerBox * 2);
        const indices = new Uint32Array(count * iPerBox);

        for (let b = 0; b < count; b++) {
          const item = list[b];
          const hasRot = !!(item.rotX || item.rotY || item.rotZ);
          if (hasRot) {
            euler.set(item.rotX || 0, item.rotY || 0, item.rotZ || 0);
            quat.setFromEuler(euler);
          }
          const vOff = b * vPerBox;
          for (let i = 0; i < vPerBox; i++) {
            vTmp.set(basePos[i * 3] * item.sx, basePos[i * 3 + 1] * item.sy, basePos[i * 3 + 2] * item.sz);
            nTmp.set(baseNorm[i * 3], baseNorm[i * 3 + 1], baseNorm[i * 3 + 2]);
            if (hasRot) { vTmp.applyQuaternion(quat); nTmp.applyQuaternion(quat); }
            vTmp.x += item.x; vTmp.y += item.y; vTmp.z += item.z;
            positions[(vOff + i) * 3] = vTmp.x;
            positions[(vOff + i) * 3 + 1] = vTmp.y;
            positions[(vOff + i) * 3 + 2] = vTmp.z;
            normals[(vOff + i) * 3] = nTmp.x;
            normals[(vOff + i) * 3 + 1] = nTmp.y;
            normals[(vOff + i) * 3 + 2] = nTmp.z;
            // World-scale triplanar UVs
            if (Math.abs(nTmp.y) > 0.7) {
              uvs[(vOff + i) * 2] = vTmp.x * 0.25;
              uvs[(vOff + i) * 2 + 1] = vTmp.z * 0.25;
            } else if (Math.abs(nTmp.x) > 0.7) {
              uvs[(vOff + i) * 2] = vTmp.z * 0.25;
              uvs[(vOff + i) * 2 + 1] = vTmp.y * 0.25;
            } else {
              uvs[(vOff + i) * 2] = vTmp.x * 0.25;
              uvs[(vOff + i) * 2 + 1] = vTmp.y * 0.25;
            }
          }
          const iOff = b * iPerBox;
          for (let i = 0; i < iPerBox; i++) indices[iOff + i] = baseIdx[i] + vOff;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        geo.setIndex(new THREE.BufferAttribute(indices, 1));
        geo.computeBoundingSphere();
        const mesh = new THREE.Mesh(geo, mat);
        const isGlass = mat === glassMat;
        mesh.castShadow = !isGlass;
        mesh.receiveShadow = !isGlass;
        if (isGlass) mesh.renderOrder = 2;
        parent.add(mesh);
      }
      unitBox.dispose();
    }
  }

  // =========================================================================
  // 2. PROCEDURAL INTERIOR PBR MATERIAL LIBRARY
  // =========================================================================
  function createInteriorMaterials(spec, maxAniso) {
    const textures = [];
    const materials = [];
    const aniso = Math.min(8, maxAniso || 4);

    function makeTex(w, h, draw, rx = 1, ry = 1) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = aniso;
      textures.push(t);
      return t;
    }
    const regMat = m => { materials.push(m); return m; };

    const extTex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = spec.wallColor || '#dfd1b0';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3600; i++) {
        const d = ((i * 37) % 22) - 11;
        ctx.fillStyle = d > 0 ? `rgba(255,255,255,${d * 0.01})` : `rgba(0,0,0,${-d * 0.01})`;
        ctx.fillRect((i * 73) % w, (i * 139) % h, 2, 2);
      }
    }, 2, 2);

    const terrazzoTex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#dad4c8';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) {
        const cols = ['#8f8779', '#b5a894', '#f2ede4', '#5c5852'];
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect((i * 83) % w, (i * 197) % h, 3, 3);
      }
      ctx.strokeStyle = 'rgba(110,104,96,0.35)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= w; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }
    }, 2, 2);

    const accessibleCorridorTex = makeTex(256, 256, (ctx, w, h) => {
      // Subtle Bauhaus light stone with PDF-inspired green accessible guidance edge strips
      ctx.fillStyle = '#d7dfd4';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7db88d';
      ctx.fillRect(0, 0, w, 12);
      ctx.fillRect(0, h - 12, w, 12);
      ctx.strokeStyle = 'rgba(85,115,92,0.22)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= w; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      }
    }, 2, 2);

    const oakTex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#bd9464';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) {
        const d = ((y / 32) % 3) * 8 - 8;
        ctx.fillStyle = `rgb(${188 + d},${148 + d},${100 + d})`;
        ctx.fillRect(0, y + 1, w, 30);
        ctx.fillStyle = 'rgba(105,72,38,0.35)';
        ctx.fillRect(0, y, w, 1.5);
      }
    }, 2, 2);

    const wcTileTex = makeTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#e7ecef';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c2ccd2';
      ctx.lineWidth = 1;
      for (let i = 0; i <= w; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
      }
    }, 2, 2);

    const mats = {
      extWall: regMat(new THREE.MeshStandardMaterial({ map: extTex, roughness: 0.85, metalness: 0.03 })),
      extTrim: regMat(new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.trimColor || '#f2ead6'), roughness: 0.70, metalness: 0.05 })),
      extPlinth: regMat(new THREE.MeshStandardMaterial({ color: 0x8c877e, roughness: 0.88, metalness: 0.04 })),
      roof: regMat(new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.roofColor || '#584e46'), roughness: 0.74, metalness: 0.05 })),
      intWall: regMat(new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.90, metalness: 0.0 })),
      accentWall: regMat(new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.86, metalness: 0.02 })),
      ceiling: regMat(new THREE.MeshStandardMaterial({ color: 0xf9f7f2, roughness: 0.92, metalness: 0.0 })),
      terrazzo: regMat(new THREE.MeshStandardMaterial({ map: terrazzoTex, roughness: 0.56, metalness: 0.06 })),
      accessibleFloor: regMat(new THREE.MeshStandardMaterial({ map: accessibleCorridorTex, roughness: 0.54, metalness: 0.04 })),
      oak: regMat(new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.52, metalness: 0.05 })),
      wcTile: regMat(new THREE.MeshStandardMaterial({ map: wcTileTex, roughness: 0.42, metalness: 0.05 })),
      concrete: regMat(new THREE.MeshStandardMaterial({ color: 0xb6b8ba, roughness: 0.86, metalness: 0.04 })),
      basementFloor: regMat(new THREE.MeshStandardMaterial({ color: 0x898c8f, roughness: 0.88, metalness: 0.04 })),
      darkMetal: regMat(new THREE.MeshStandardMaterial({ color: 0x2f353c, roughness: 0.36, metalness: 0.70 })),
      steel: regMat(new THREE.MeshStandardMaterial({ color: 0xc4cacf, roughness: 0.28, metalness: 0.82 })),
      brass: regMat(new THREE.MeshStandardMaterial({ color: 0xc9a356, roughness: 0.30, metalness: 0.84 })),
      doorWood: regMat(new THREE.MeshStandardMaterial({ color: 0xb88c5a, roughness: 0.50, metalness: 0.06 })),
      doorWhite: regMat(new THREE.MeshStandardMaterial({ color: 0xebe8e0, roughness: 0.55, metalness: 0.04 })),
      bauhausRed: regMat(new THREE.MeshStandardMaterial({ color: 0xc92c25, roughness: 0.46, metalness: 0.08 })),
      bauhausYellow: regMat(new THREE.MeshStandardMaterial({ color: 0xe3b936, roughness: 0.46, metalness: 0.08 })),
      bauhausBlue: regMat(new THREE.MeshStandardMaterial({ color: 0x245fa6, roughness: 0.48, metalness: 0.08 })),
      chalkboard: regMat(new THREE.MeshStandardMaterial({ color: 0x243b30, roughness: 0.72, metalness: 0.04 })),
      sanitary: regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.08 })),
      aedGreen: regMat(new THREE.MeshStandardMaterial({ color: 0x1e914d, roughness: 0.42, metalness: 0.06 })),
      ledGlow: regMat(new THREE.MeshBasicMaterial({ color: 0xfff8e2 })),
      glass: regMat(new THREE.MeshPhysicalMaterial({
        color: 0xa2c6db, roughness: 0.09, metalness: 0.10,
        transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide
      }))
    };

    function makePlaque(bg, fg, title, sub) {
      const t = makeTex(256, 96, (ctx, w, h) => {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = fg;
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = fg;
        ctx.textAlign = 'center';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(title.slice(0, 18), w / 2, sub ? 44 : 58);
        if (sub) {
          ctx.font = '18px sans-serif';
          ctx.fillText(sub.slice(0, 24), w / 2, 76);
        }
      }, 1, 1);
      return regMat(new THREE.MeshStandardMaterial({ map: t, roughness: 0.42, metalness: 0.05 }));
    }

    function dispose() {
      textures.forEach(t => t.dispose());
      materials.forEach(m => m.dispose());
    }

    return { mats, makePlaque, regMat, dispose };
  }

  // =========================================================================
  // 3. REUSABLE ARCHITECTURAL BUILDING KIT (WALLS, DOORS, STAIRS, RAMPS, LIFTS)
  // =========================================================================
  function createBuildingKit(input) {
    const { spec, centerX, centerZ, baseY, rotY, maxAnisotropy, registerWalkableQuad, registerInteriorCollider } = input;
    const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
    const ux = cosR, uz = -sinR, vx = sinR, vz = cosR;
    const toWorld = (lx, lz) => ({ wx: centerX + lx * ux + lz * vx, wz: centerZ + lx * uz + lz * vz });

    const group = new THREE.Group();
    group.name = `Bauhaus_Walkable_${spec.id}`;
    group.position.set(centerX, baseY, centerZ);
    group.rotation.y = rotY;

    const matLib = createInteriorMaterials(spec, maxAnisotropy);
    const { mats } = matLib;
    const batch = new StaticMeshBatcher();
    const doors = [];
    const doorOpenMap = new Map();
    const elevators = [];
    const extraDisposables = [];
    let doorSeq = 0;

    function regFloor(x0, x1, z0, z1, yLocal0, yLocal1 = yLocal0, slopeAxis = 'flat', wheelchairAllowed = true, kind = 'bauhaus_floor', allowBelowTerrain = false) {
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
        kind,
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
        yMin: baseY + y0,
        yMax: baseY + y1,
        campusBuildingId: spec.id
      }, extra || {});
      if (typeof registerInteriorCollider === 'function') registerInteriorCollider(col);
      return col;
    }

    function addWall(mat, x0, x1, y0, y1, z0, z1, collide = true) {
      batch.addBox(mat, x0, x1, y0, y1, z0, z1);
      if (collide) regWallCollider(x0, x1, y0, y1, z0, z1);
    }

    function addSlab(mat, x0, x1, z0, z1, yTop, thickness = 0.28, walkable = true, wheelchair = true, belowTerrain = false) {
      batch.addBox(mat, x0, x1, yTop - thickness, yTop, z0, z1);
      if (walkable) regFloor(x0, x1, z0, z1, yTop, yTop, 'flat', wheelchair, 'bauhaus_floor', belowTerrain);
    }

    // Wall with a rectangular window band (sill + lintel + glass pane + mullions)
    function addWindowWallX(wallMat, x0, x1, yFloor, yCeil, zCenter, wallThick, winH = 2.0, sillH = 0.95) {
      const ht = wallThick * 0.5;
      addWall(wallMat, x0, x1, yFloor, yFloor + sillH, zCenter - ht, zCenter + ht, true);
      const yWinTop = Math.min(yCeil - 0.25, yFloor + sillH + winH);
      addWall(wallMat, x0, x1, yWinTop, yCeil, zCenter - ht, zCenter + ht, true);
      // Glass pane + invisible wall collider across window so player can't walk out of window
      batch.addBox(mats.glass, x0, x1, yFloor + sillH, yWinTop, zCenter - 0.03, zCenter + 0.03);
      regWallCollider(x0, x1, yFloor + sillH, yWinTop, zCenter - ht, zCenter + ht);
      // Vertical mullions every ~2.6 m
      const span = Math.abs(x1 - x0);
      const nMul = Math.max(2, Math.round(span / 2.6));
      for (let i = 0; i <= nMul; i++) {
        const mx = Math.min(x0, x1) + (span * i) / nMul;
        batch.addBox(mats.darkMetal, mx - 0.05, mx + 0.05, yFloor + sillH, yWinTop, zCenter - ht * 0.7, zCenter + ht * 0.7);
      }
    }

    function addWindowWallZ(wallMat, z0, z1, yFloor, yCeil, xCenter, wallThick, winH = 2.0, sillH = 0.95) {
      const ht = wallThick * 0.5;
      addWall(wallMat, xCenter - ht, xCenter + ht, yFloor, yFloor + sillH, z0, z1, true);
      const yWinTop = Math.min(yCeil - 0.25, yFloor + sillH + winH);
      addWall(wallMat, xCenter - ht, xCenter + ht, yWinTop, yCeil, z0, z1, true);
      batch.addBox(mats.glass, xCenter - 0.03, xCenter + 0.03, yFloor + sillH, yWinTop, z0, z1);
      regWallCollider(xCenter - ht, xCenter + ht, yFloor + sillH, yWinTop, z0, z1);
      const span = Math.abs(z1 - z0);
      const nMul = Math.max(2, Math.round(span / 2.6));
      for (let i = 0; i <= nMul; i++) {
        const mz = Math.min(z0, z1) + (span * i) / nMul;
        batch.addBox(mats.darkMetal, xCenter - ht * 0.7, xCenter + ht * 0.7, yFloor + sillH, yWinTop, mz - 0.05, mz + 0.05);
      }
    }

    // Hinged single or double door along X-wall (opening spans along X) or Z-wall (along Z)
    function addDoor(opts) {
      const id = `${spec.id}_door_${++doorSeq}`;
      const w = opts.width || 1.15;
      const h = opts.height || 2.25;
      const isDouble = !!opts.double;
      const axis = opts.axis || 'x'; // 'x' means wall runs along X (door normal is Z)
      const cx = opts.x, cz = opts.z, yFloor = opts.y;
      const mat = opts.mat || mats.doorWood;
      const label = opts.label || 'Tür';
      doorOpenMap.set(id, false);

      // Door frame jambs & lintel
      const ft = 0.07;
      if (axis === 'x') {
        batch.addBox(mats.darkMetal, cx - w * 0.5 - ft, cx - w * 0.5, yFloor, yFloor + h + ft, cz - 0.12, cz + 0.12);
        batch.addBox(mats.darkMetal, cx + w * 0.5, cx + w * 0.5 + ft, yFloor, yFloor + h + ft, cz - 0.12, cz + 0.12);
        batch.addBox(mats.darkMetal, cx - w * 0.5 - ft, cx + w * 0.5 + ft, yFloor + h, yFloor + h + ft, cz - 0.12, cz + 0.12);
        regWallCollider(cx - w * 0.5, cx + w * 0.5, yFloor, yFloor + h, cz - 0.10, cz + 0.10, { doorId: id });
      } else {
        batch.addBox(mats.darkMetal, cx - 0.12, cx + 0.12, yFloor, yFloor + h + ft, cz - w * 0.5 - ft, cz - w * 0.5);
        batch.addBox(mats.darkMetal, cx - 0.12, cx + 0.12, yFloor, yFloor + h + ft, cz + w * 0.5, cz + w * 0.5 + ft);
        batch.addBox(mats.darkMetal, cx - 0.12, cx + 0.12, yFloor + h, yFloor + h + ft, cz - w * 0.5 - ft, cz + w * 0.5 + ft);
        regWallCollider(cx - 0.10, cx + 0.10, yFloor, yFloor + h, cz - w * 0.5, cz + w * 0.5, { doorId: id });
      }

      const leafW = isDouble ? w * 0.5 - 0.02 : w - 0.03;
      const { wx, wz } = toWorld(cx, cz);

      function makeLeaf(leafId, hingeX, hingeZ, leafOffsetSign, openAngle) {
        const pivot = new THREE.Group();
        pivot.position.set(hingeX, yFloor, hingeZ);
        const geo = axis === 'x'
          ? new THREE.BoxGeometry(leafW, h - 0.04, 0.055)
          : new THREE.BoxGeometry(0.055, h - 0.04, leafW);
        extraDisposables.push(geo);
        const leaf = new THREE.Mesh(geo, mat);
        if (axis === 'x') leaf.position.set(leafOffsetSign * leafW * 0.5, h * 0.5, 0);
        else leaf.position.set(0, h * 0.5, leafOffsetSign * leafW * 0.5);
        leaf.castShadow = true;
        pivot.add(leaf);
        // Handle bar
        const hGeo = new THREE.BoxGeometry(0.14, 0.04, 0.12);
        extraDisposables.push(hGeo);
        const handle = new THREE.Mesh(hGeo, mats.steel);
        if (axis === 'x') handle.position.set(leafOffsetSign * (leafW - 0.14), 1.05, 0);
        else handle.position.set(0, 1.05, leafOffsetSign * (leafW - 0.14));
        pivot.add(handle);
        group.add(pivot);
        doors.push({
          id: leafId, label, pivot, wx, wy: baseY + yFloor, wz,
          openAngle, currentAngle: 0, targetOpen: false, manualOverride: false
        });
      }

      const swing = opts.swingSign || 1;
      if (isDouble) {
        if (axis === 'x') {
          makeLeaf(id, cx - w * 0.5, cz, 1, swing * 1.48);
          makeLeaf(id + '_r', cx + w * 0.5, cz, -1, -swing * 1.48);
        } else {
          makeLeaf(id, cx, cz - w * 0.5, 1, -swing * 1.48);
          makeLeaf(id + '_r', cx, cz + w * 0.5, -1, swing * 1.48);
        }
      } else {
        if (axis === 'x') makeLeaf(id, cx - w * 0.5, cz, 1, swing * 1.52);
        else makeLeaf(id, cx, cz - w * 0.5, 1, -swing * 1.52);
      }
      return id;
    }

    // Wheelchair Ramp (sloped concrete + brushed steel handrails + wheelchairAllowed walkable quad)
    function addRamp(x0, x1, z0, z1, y0, y1, slopeAxis) {
      const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
      const minZ = Math.min(z0, z1), maxZ = Math.max(z0, z1);
      const len = slopeAxis === 'u' ? (maxX - minX) : (maxZ - minZ);
      const wid = slopeAxis === 'u' ? (maxZ - minZ) : (maxX - minX);
      const rise = y1 - y0;
      const hyp = Math.hypot(len, rise);
      const ang = Math.atan2(rise, len);
      const cx = (minX + maxX) * 0.5, cz = (minZ + maxZ) * 0.5, cy = (y0 + y1) * 0.5;
      if (slopeAxis === 'u') {
        batch.addCenteredBox(mats.concrete, cx, cy - 0.12, cz, hyp, 0.24, wid, 0, 0, ang);
        // Side curbs + handrails
        for (const rz of [minZ + 0.06, maxZ - 0.06]) {
          batch.addCenteredBox(mats.steel, cx, cy + 0.90, rz, hyp, 0.045, 0.045, 0, 0, ang);
        }
      } else {
        batch.addCenteredBox(mats.concrete, cx, cy - 0.12, cz, wid, 0.24, hyp, -ang, 0, 0);
        for (const rx of [minX + 0.06, maxX - 0.06]) {
          batch.addCenteredBox(mats.steel, rx, cy + 0.90, cz, 0.045, 0.045, hyp, -ang, 0, 0);
        }
      }
      regFloor(minX, maxX, minZ, maxZ, y0, y1, slopeAxis, true, 'bauhaus_ramp', false);
    }

    // Straight Staircase Flight (stepped risers + handrails + walkable quad with wheelchairAllowed: false!)
    function addStairFlight(x0, x1, z0, z1, yStart, yEnd, slopeAxis, stepMat) {
      const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
      const minZ = Math.min(z0, z1), maxZ = Math.max(z0, z1);
      const steps = Math.max(6, Math.round(Math.abs(yEnd - yStart) / 0.18));
      const mat = stepMat || mats.oak;
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps, t1 = (i + 1) / steps;
        const yTop = yStart + (yEnd - yStart) * t1;
        const yBot = Math.min(yStart, yEnd) + (yEnd - yStart) * t0 - 0.22;
        if (slopeAxis === 'u') {
          const sx0 = minX + (maxX - minX) * t0;
          const sx1 = minX + (maxX - minX) * t1;
          batch.addBox(mat, sx0, sx1, Math.max(Math.min(yStart, yEnd) - 0.25, yBot), yTop, minZ, maxZ);
        } else {
          const sz0 = minZ + (maxZ - minZ) * t0;
          const sz1 = minZ + (maxZ - minZ) * t1;
          batch.addBox(mat, minX, maxX, Math.max(Math.min(yStart, yEnd) - 0.25, yBot), yTop, sz0, sz1);
        }
      }
      // Handrails
      const len = slopeAxis === 'u' ? (maxX - minX) : (maxZ - minZ);
      const rise = yEnd - yStart;
      const hyp = Math.hypot(len, rise);
      const ang = Math.atan2(rise, len);
      const cx = (minX + maxX) * 0.5, cz = (minZ + maxZ) * 0.5, cy = (yStart + yEnd) * 0.5;
      if (slopeAxis === 'u') {
        for (const rz of [minZ + 0.06, maxZ - 0.06]) {
          batch.addCenteredBox(mats.brass, cx, cy + 0.94, rz, hyp, 0.045, 0.045, 0, 0, ang);
        }
      } else {
        for (const rx of [minX + 0.06, maxX - 0.06]) {
          batch.addCenteredBox(mats.brass, rx, cy + 0.94, cz, 0.045, 0.045, hyp, -ang, 0, 0);
        }
      }
      // Smooth inclined walkable surface (wheelchairAllowed: false so wheelchair users must use elevators!)
      regFloor(minX, maxX, minZ, maxZ, yStart, yEnd, slopeAxis, false, 'bauhaus_stairs', yStart < -0.1 || yEnd < -0.1);
    }

    // Working Multi-Floor Elevator (sliding doors, live floor display, player vertical transport)
    function addElevator(opts) {
      const elId = opts.id || `${spec.id}_lift_${elevators.length + 1}`;
      const elLabel = opts.label || 'Aufzug';
      const cx = opts.x, cz = opts.z;
      const floors = opts.floors; // [{ index, code, label, yLocal }]
      const doorSide = opts.doorSide || '+z'; // '+z' or '-z'
      const cabW = 1.9, cabD = 1.85, cabH = 2.38;
      const hw = cabW * 0.5, hd = cabD * 0.5;
      const minY = floors[0].yLocal - 0.35;
      const maxY = floors[floors.length - 1].yLocal + 3.2;

      // Solid shaft walls on the 3 non-door sides
      addWall(mats.concrete, cx - hw - 0.16, cx - hw, minY, maxY, cz - hd - 0.16, cz + hd + 0.16, true);
      addWall(mats.concrete, cx + hw, cx + hw + 0.16, minY, maxY, cz - hd - 0.16, cz + hd + 0.16, true);
      if (doorSide === '+z') {
        addWall(mats.concrete, cx - hw - 0.16, cx + hw + 0.16, minY, maxY, cz - hd - 0.16, cz - hd, true);
      } else {
        addWall(mats.concrete, cx - hw - 0.16, cx + hw + 0.16, minY, maxY, cz + hd, cz + hd + 0.16, true);
      }

      const doorZ = doorSide === '+z' ? cz + hd + 0.06 : cz - hd - 0.06;
      const shaftDoors = [];
      for (const fl of floors) {
        // Wall segment above door opening up to next floor
        const nextY = fl.yLocal + 3.2;
        addWall(mats.concrete, cx - hw - 0.16, cx + hw + 0.16, fl.yLocal + 2.25, nextY, doorZ - 0.08, doorZ + 0.08, true);
        // Side jambs
        addWall(mats.darkMetal, cx - hw - 0.16, cx - 0.56, fl.yLocal, fl.yLocal + 2.25, doorZ - 0.08, doorZ + 0.08, true);
        addWall(mats.darkMetal, cx + 0.56, cx + hw + 0.16, fl.yLocal, fl.yLocal + 2.25, doorZ - 0.08, doorZ + 0.08, true);
        // Collidable shaft door gate (passable ONLY when cabin is parked at fl.index and doors are open)
        regWallCollider(cx - 0.56, cx + 0.56, fl.yLocal, fl.yLocal + 2.25, doorZ - 0.08, doorZ + 0.08, {
          elevatorDoor: true, elevatorId: elId, elevatorFloorIdx: fl.index
        });
        // Sliding steel shaft doors
        const dGeo = new THREE.BoxGeometry(0.56, 2.22, 0.05);
        extraDisposables.push(dGeo);
        const left = new THREE.Mesh(dGeo, mats.steel);
        left.position.set(cx - 0.28, fl.yLocal + 1.11, doorZ);
        const right = new THREE.Mesh(dGeo, mats.steel);
        right.position.set(cx + 0.28, fl.yLocal + 1.11, doorZ);
        group.add(left, right);
        shaftDoors.push({ floorIdx: fl.index, left, right });
      }

      // Moving Cabin Group
      const startIdx = floors.findIndex(f => f.code === 'EG') >= 0 ? floors.findIndex(f => f.code === 'EG') : 0;
      const startY = floors[startIdx].yLocal;
      const cabinGroup = new THREE.Group();
      cabinGroup.position.set(cx, startY, cz);

      const floorGeo = new THREE.BoxGeometry(cabW - 0.04, 0.12, cabD - 0.04);
      const ceilGeo = new THREE.BoxGeometry(cabW - 0.04, 0.10, cabD - 0.04);
      const sideGeo = new THREE.BoxGeometry(0.06, cabH, cabD - 0.08);
      const backGeo = new THREE.BoxGeometry(cabW - 0.08, cabH, 0.06);
      const lightGeo = new THREE.BoxGeometry(0.9, 0.04, 0.6);
      const cabDoorGeo = new THREE.BoxGeometry(0.54, 2.18, 0.04);
      extraDisposables.push(floorGeo, ceilGeo, sideGeo, backGeo, lightGeo, cabDoorGeo);

      const cabFloor = new THREE.Mesh(floorGeo, mats.terrazzo);
      cabFloor.position.set(0, -0.06, 0);
      const cabCeil = new THREE.Mesh(ceilGeo, mats.ceiling);
      cabCeil.position.set(0, cabH, 0);
      const cabLight = new THREE.Mesh(lightGeo, mats.ledGlow);
      cabLight.position.set(0, cabH - 0.06, 0);
      const cabL = new THREE.Mesh(sideGeo, mats.steel);
      cabL.position.set(-hw + 0.04, cabH * 0.5, 0);
      const cabR = new THREE.Mesh(sideGeo, mats.steel);
      cabR.position.set(hw - 0.04, cabH * 0.5, 0);
      const cabBack = new THREE.Mesh(backGeo, mats.oak);
      cabBack.position.set(0, cabH * 0.5, doorSide === '+z' ? -hd + 0.04 : hd - 0.04);
      // Interior handrail
      const railGeo = new THREE.BoxGeometry(cabW - 0.24, 0.04, 0.04);
      extraDisposables.push(railGeo);
      const cabRail = new THREE.Mesh(railGeo, mats.brass);
      cabRail.position.set(0, 0.92, doorSide === '+z' ? -hd + 0.14 : hd - 0.14);

      const cabDoorZ = doorSide === '+z' ? hd - 0.04 : -hd + 0.04;
      const cabDoorL = new THREE.Mesh(cabDoorGeo, mats.steel);
      cabDoorL.position.set(-0.27, 1.10, cabDoorZ);
      const cabDoorR = new THREE.Mesh(cabDoorGeo, mats.steel);
      cabDoorR.position.set(0.27, 1.10, cabDoorZ);

      // Live LED floor display inside cabin
      const dispCanvas = document.createElement('canvas');
      dispCanvas.width = 128; dispCanvas.height = 64;
      const dispTex = new THREE.CanvasTexture(dispCanvas);
      dispTex.colorSpace = THREE.SRGBColorSpace;
      extraDisposables.push(dispTex);
      const dispMat = matLib.regMat(new THREE.MeshBasicMaterial({ map: dispTex }));
      const dispGeo = new THREE.PlaneGeometry(0.46, 0.22);
      extraDisposables.push(dispGeo);
      const dispMesh = new THREE.Mesh(dispGeo, dispMat);
      dispMesh.position.set(0, 2.08, doorSide === '+z' ? -hd + 0.08 : hd - 0.08);
      if (doorSide === '-z') dispMesh.rotation.y = Math.PI;

      cabinGroup.add(cabFloor, cabCeil, cabLight, cabL, cabR, cabBack, cabRail, cabDoorL, cabDoorR, dispMesh);
      group.add(cabinGroup);

      const walkableQuad = regFloor(cx - hw + 0.08, cx + hw - 0.08, cz - hd + 0.08, cz + hd - 0.08, startY, startY, 'flat', true, 'bauhaus_elevator', floors[0].yLocal < -0.1);

      const elObj = {
        id: elId, label: elLabel, cx, cz, doorSide,
        halfX: hw - 0.05, halfZ: hd - 0.05,
        floors, cabinGroup, cabDoorL, cabDoorR, shaftDoors,
        walkableQuad, dispCanvas, dispTex, lastDispKey: '',
        currentYLocal: startY, targetFloorIdx: startIdx,
        doorsOpenAmt: 1, moving: false
      };

      const drawDisp = (code, arrow) => {
        const k = `${code}_${arrow}`;
        if (elObj.lastDispKey === k) return;
        elObj.lastDispKey = k;
        const ctx = dispCanvas.getContext('2d');
        ctx.fillStyle = '#12161c';
        ctx.fillRect(0, 0, 128, 64);
        ctx.strokeStyle = '#586472';
        ctx.lineWidth = 3;
        ctx.strokeRect(2, 2, 124, 60);
        ctx.fillStyle = '#ffd54a';
        ctx.font = 'bold 28px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${arrow} ${code}`, 64, 42);
        dispTex.needsUpdate = true;
      };
      elObj.drawDisp = drawDisp;
      drawDisp(floors[startIdx].code, '\u2022');
      elevators.push(elObj);
      return elObj;
    }

    // Accessible WC Room Plaque + Fixture Props
    function addAccessibleWCProps(x, y, z) {
      batch.addBox(mats.sanitary, x - 0.22, x + 0.22, y, y + 0.46, z - 0.32, z + 0.24);
      batch.addBox(mats.sanitary, x + 0.72, x + 1.24, y + 0.78, y + 0.88, z - 0.28, z + 0.20);
      batch.addBox(mats.steel, x - 0.42, x - 0.36, y + 0.72, y + 0.78, z - 0.28, z + 0.32);
      batch.addBox(mats.steel, x + 0.36, x + 0.42, y + 0.72, y + 0.78, z - 0.28, z + 0.32);
      const signM = matLib.makePlaque('#1e60ad', '#ffffff', 'WC BARRIEREFREI', 'DIN 18040');
      const g = new THREE.PlaneGeometry(0.46, 0.22);
      extraDisposables.push(g);
      const s = new THREE.Mesh(g, signM);
      s.position.set(x, y + 1.65, z + 0.96);
      group.add(s);
    }

    function addAEDStation(x, y, z, rotYLocal = 0) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.16), mats.aedGreen);
      box.position.set(x, y + 1.45, z);
      box.rotation.y = rotYLocal;
      group.add(box);
      const signM = matLib.makePlaque('#1e914d', '#ffffff', 'AED', 'Defibrillator');
      const g = new THREE.PlaneGeometry(0.38, 0.18);
      extraDisposables.push(g);
      const s = new THREE.Mesh(g, signM);
      s.position.set(x, y + 1.48, z + (rotYLocal === 0 ? 0.09 : -0.09));
      s.rotation.y = rotYLocal;
      group.add(s);
    }

    function addWallSign(x, y, z, rotYLocal, bg, fg, title, sub, w = 1.4, h = 0.52) {
      const m = matLib.makePlaque(bg, fg, title, sub);
      const g = new THREE.PlaneGeometry(w, h);
      extraDisposables.push(g);
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotYLocal;
      group.add(mesh);
    }

    function finalize(bounds) {
      batch.buildInto(group, mats.glass);
      const radius = Math.hypot(bounds.halfW, bounds.halfD) + 12;

      const isDoorOpen = doorId => !!doorOpenMap.get(doorId);
      const isElevatorDoorOpen = (elevatorId, floorIdx) => {
        const el = elevators.find(e => e.id === elevatorId);
        if (!el || el.moving || el.doorsOpenAmt < 0.55) return false;
        const fl = el.floors[floorIdx];
        return !!fl && Math.abs(el.currentYLocal - fl.yLocal) < 0.15;
      };

      const inst = {
        id: spec.id,
        name: spec.name,
        group,
        centerX, centerZ, baseY, rotY,
        radius,
        doors,
        elevators,
        lastState: null,
        isDoorOpen,
        isElevatorDoorOpen,

        toggleNearestDoor(px, py, pz) {
          let best = null, bestD = 2.6;
          for (const d of doors) {
            if (d.id.endsWith('_r')) continue;
            if (Math.abs(py - d.wy) > 1.85) continue;
            const dist = Math.hypot(px - d.wx, pz - d.wz);
            if (dist < bestD) { bestD = dist; best = d; }
          }
          if (!best) return null;
          best.targetOpen = !best.targetOpen;
          best.manualOverride = true;
          doorOpenMap.set(best.id, best.targetOpen);
          const partner = doors.find(x => x.id === best.id + '_r');
          if (partner) { partner.targetOpen = best.targetOpen; partner.manualOverride = true; }
          return `${spec.shortName} · ${best.label}: ${best.targetOpen ? 'geöffnet' : 'geschlossen'}`;
        },

        getActiveElevator() {
          if (inst.lastState && inst.lastState.activeElevator) return inst.lastState.activeElevator;
          return elevators[0] || null;
        },

        callOrCycleElevator(playerY) {
          const el = inst.getActiveElevator();
          if (!el) return null;
          const ly = playerY - baseY;
          if (inst.lastState && inst.lastState.inElevator) {
            const next = (el.targetFloorIdx + 1) % el.floors.length;
            el.targetFloorIdx = next;
            return `${spec.shortName} · ${el.label} fährt nach ${el.floors[next].label}`;
          }
          // Call elevator to player's closest floor
          let bestIdx = 0, bestDist = Infinity;
          for (const fl of el.floors) {
            const d = Math.abs(ly - fl.yLocal);
            if (d < bestDist) { bestDist = d; bestIdx = fl.index; }
          }
          el.targetFloorIdx = bestIdx;
          return `${spec.shortName} · ${el.label} gerufen (${el.floors[bestIdx].label})`;
        },

        selectElevatorFloor(digit) {
          const el = inst.getActiveElevator();
          if (!el || digit < 0 || digit >= el.floors.length) return null;
          el.targetFloorIdx = digit;
          return `${spec.shortName} · ${el.label} fährt nach ${el.floors[digit].label}`;
        },

        update(dt, player, _isWheelchair, flying) {
          const dx = player.x - centerX, dz = player.z - centerZ;
          const lx = dx * ux + dz * uz;
          const lz = dx * vx + dz * vz;
          const ly = player.y - baseY;
          const inBuilding = Math.abs(lx) <= bounds.halfW + 1.8 && Math.abs(lz) <= bounds.halfD + 1.8 && ly >= bounds.minY - 1.0 && ly <= bounds.maxY + 2.0;

          // Auto-open hinged doors when walking up to them
          if (inBuilding || Math.hypot(lx, lz) < radius) {
            for (const d of doors) {
              if (d.id.endsWith('_r')) continue;
              const dist = Math.hypot(player.x - d.wx, player.z - d.wz);
              const sameFl = Math.abs(player.y - d.wy) < 1.7;
              if (sameFl && dist < 1.85) {
                if (!d.manualOverride) d.targetOpen = true;
              } else if (dist > 2.8 || !sameFl) {
                d.manualOverride = false;
                d.targetOpen = false;
              }
              doorOpenMap.set(d.id, d.currentAngle !== 0 ? Math.abs(d.currentAngle) > 0.5 : d.targetOpen);
              const partner = doors.find(x => x.id === d.id + '_r');
              if (partner) partner.targetOpen = d.targetOpen;
            }
          }

          const doorLerp = 1 - Math.exp(-8.5 * Math.min(dt, 0.05));
          for (const d of doors) {
            const want = d.targetOpen ? d.openAngle : 0;
            if (Math.abs(d.currentAngle - want) > 0.002) {
              d.currentAngle += (want - d.currentAngle) * doorLerp;
              d.pivot.rotation.y = d.currentAngle;
            }
          }

          // Update every elevator in this flagship
          let activeEl = null, inElevator = false, nearElevator = false, promptText = '';
          for (const el of elevators) {
            const prevY = el.currentYLocal;
            const targetFl = el.floors[el.targetFloorIdx];
            const distToTarget = targetFl.yLocal - el.currentYLocal;
            const inside = Math.abs(lx - el.cx) < el.halfX && Math.abs(lz - el.cz) < el.halfZ && Math.abs(ly - el.currentYLocal) < 1.55;
            const near = Math.abs(lx - el.cx) < 2.5 && Math.abs(lz - el.cz) < 2.5 && ly >= el.floors[0].yLocal - 0.6 && ly <= el.floors[el.floors.length - 1].yLocal + 2.5;

            if (Math.abs(distToTarget) > 0.015) {
              if (el.doorsOpenAmt > 0.02) {
                el.doorsOpenAmt = Math.max(0, el.doorsOpenAmt - dt * 1.9);
                el.moving = false;
              } else {
                el.doorsOpenAmt = 0;
                el.moving = true;
                const step = Math.sign(distToTarget) * Math.min(Math.abs(distToTarget), 1.65 * Math.min(dt, 0.05));
                el.currentYLocal += step;
              }
            } else {
              el.currentYLocal = targetFl.yLocal;
              el.moving = false;
              el.doorsOpenAmt = Math.min(1, el.doorsOpenAmt + dt * 1.8);
            }

            el.cabinGroup.position.y = el.currentYLocal;
            el.walkableQuad.y0 = baseY + el.currentYLocal;
            el.walkableQuad.y1 = baseY + el.currentYLocal;
            if (inside && !flying && Math.abs(el.currentYLocal - prevY) > 1e-4) {
              player.y = baseY + el.currentYLocal;
            }

            const slide = el.doorsOpenAmt * 0.44;
            el.cabDoorL.position.x = -0.27 - slide;
            el.cabDoorR.position.x = 0.27 + slide;
            for (const sd of el.shaftDoors) {
              const flY = el.floors[sd.floorIdx].yLocal;
              const atFl = !el.moving && Math.abs(el.currentYLocal - flY) < 0.09;
              const s = atFl ? slide : 0;
              sd.left.position.x = el.cx - 0.28 - s;
              sd.right.position.x = el.cx + 0.28 + s;
            }

            let closestIdx = 0, closestD = Infinity;
            for (const fl of el.floors) {
              const d = Math.abs(el.currentYLocal - fl.yLocal);
              if (d < closestD) { closestD = d; closestIdx = fl.index; }
            }
            const arrow = el.moving ? (distToTarget > 0 ? '\u25B2' : '\u25BC') : '\u2022';
            el.drawDisp(el.floors[closestIdx].code, arrow);

            if (inside || near) {
              activeEl = el;
              if (inside) {
                inElevator = true;
                const keysHint = el.floors.map(f => `[${f.index}] ${f.code}`).join(' \u00B7 ');
                promptText = `${spec.shortName} · ${el.label} (${el.floors[closestIdx].code}) · ${keysHint}`;
              } else if (!inElevator) {
                nearElevator = true;
                promptText = `${spec.shortName} · ${el.label} rufen [E] (aktuell: ${el.floors[closestIdx].code})`;
              }
            }
          }

          let floorLabel = 'Außenbereich';
          if (inBuilding) {
            let bestF = bounds.floorLevels[0], bd = Infinity;
            for (const fl of bounds.floorLevels) {
              const d = Math.abs(ly - fl.yLocal);
              if (d < bd) { bd = d; bestF = fl; }
            }
            floorLabel = `${spec.shortName} · ${bestF.label}`;
          }

          const state = {
            inBuilding,
            buildingName: spec.name,
            floorLabel,
            nearElevator,
            inElevator,
            activeElevator: activeEl,
            promptText,
            inUnderground: inBuilding && ly < -0.25
          };
          inst.lastState = state;
          return state;
        },

        dispose() {
          group.traverse(obj => { if (obj.geometry) obj.geometry.dispose(); });
          extraDisposables.forEach(d => d.dispose());
          matLib.dispose();
        }
      };
      return inst;
    }

    return {
      group, mats, batch, matLib,
      regFloor, regWallCollider, addWall, addSlab,
      addWindowWallX, addWindowWallZ, addDoor,
      addRamp, addStairFlight, addElevator,
      addAccessibleWCProps, addAEDStation, addWallSign,
      finalize
    };
  }

  // =========================================================================
  // 4. FLAGSHIP 1 — HAUPTGEBÄUDE (GESCHWISTER-SCHOLL-STR. 8 · UNESCO)
  //    Walkable levels: KG, EG, 1.OG, 2.ZG, 2.OG + Iconic Spiral Atrium & Lift
  // =========================================================================
  function buildHauptgebaeude(input) {
    const kit = createBuildingKit(input);
    const { mats, batch, addWall, addSlab, addWindowWallX, addWindowWallZ, addDoor, addRamp, addStairFlight, addElevator, addAccessibleWCProps, addAEDStation, addWallSign } = kit;

    const W = Math.min(62, Math.max(46, input.spanU * 0.72));
    const D = Math.min(22, Math.max(17, input.spanV * 0.80));
    const hw = W * 0.5, hd = D * 0.5;
    const tExt = 0.42, tInt = 0.22;

    const Y_KG = -3.15;
    const Y_EG = 0.55;
    const Y_OG1 = 4.45;
    const Y_ZG2 = 8.15;
    const Y_OG2 = 11.20;
    const Y_ROOF = 15.20;

    const FLOORS = [
      { index: 0, code: 'KG', label: 'KG · Werkstätten & Archiv', yLocal: Y_KG },
      { index: 1, code: 'EG', label: 'EG · Foyer & Haupttreppenhaus', yLocal: Y_EG },
      { index: 2, code: '1.OG', label: '1. OG · Ateliers & Präsidium', yLocal: Y_OG1 },
      { index: 3, code: '2.ZG', label: '2. ZG · Galerie', yLocal: Y_ZG2 },
      { index: 4, code: '2.OG', label: '2. OG · Oberlichtsaal', yLocal: Y_OG2 }
    ];

    // Deep foundation plinth
    batch.addBox(mats.extPlinth, -hw - 0.12, hw + 0.12, -4.0, Y_EG, -hd - 0.12, hd + 0.12);

    // --- KG (Basement accessible via elevator & stair) ---
    addSlab(mats.basementFloor, -hw + tExt, hw - tExt, -hd + tExt, hd - tExt, Y_KG, 0.25, true, true, true);
    addWall(mats.concrete, -hw, -hw + tExt, Y_KG, Y_EG, -hd, hd);
    addWall(mats.concrete, hw - tExt, hw, Y_KG, Y_EG, -hd, hd);
    addWall(mats.concrete, -hw, hw, Y_KG, Y_EG, -hd, -hd + tExt);
    addWall(mats.concrete, -hw, hw, Y_KG, Y_EG, hd - tExt, hd);
    addWallSign(0, Y_KG + 1.85, -hd + 0.5, 0, '#2e343b', '#ffffff', 'KG · HAUPTGEBÄUDE', 'Werkstätten & Lager', 2.2, 0.65);

    // --- EG (Erdgeschoss: Main Portal + Accessible South Ramp + Atrium + Corridors + WC + AED) ---
    // Full slab on EG (with opening only for KG stair)
    addSlab(mats.terrazzo, -hw + tExt, hw - tExt, -hd + tExt, hd - tExt, Y_EG, 0.28, true, true, false);
    // Green accessible spine corridor stripe (PDF schematic cue)
    batch.addBox(mats.accessibleFloor, -hw + 2.0, hw - 2.0, Y_EG - 0.01, Y_EG + 0.015, -2.1, 2.1);

    // Accessible South Entrance Ramp (+Z side) leading straight to main double doors
    addRamp(-5.8, -1.8, hd + 0.1, hd + 2.1, 0.0, Y_EG, 'u');
    addSlab(mats.concrete, -2.0, 2.2, hd, hd + 2.2, Y_EG, 0.24, true, true, false);
    // Exterior welcome stairs on right of landing
    addStairFlight(2.2, 4.2, hd + 0.1, hd + 2.1, Y_EG, 0.0, 'u', mats.concrete);

    // Front (+Z) Entrance Portal & Walls on EG
    addWindowWallX(mats.extWall, -hw, -2.0, Y_EG, Y_OG1, hd - tExt * 0.5, tExt, 2.35, 0.85);
    addWindowWallX(mats.extWall, 2.0, hw, Y_EG, Y_OG1, hd - tExt * 0.5, tExt, 2.35, 0.85);
    addWall(mats.extWall, -2.0, 2.0, Y_EG + 2.65, Y_OG1, hd - tExt, hd);
    addDoor({ x: 0, y: Y_EG, z: hd - tExt * 0.5, width: 3.4, height: 2.6, double: true, axis: 'x', mat: mats.doorWood, label: 'Haupteingang Hauptgebäude' });
    addWallSign(0, Y_EG + 3.25, hd + 0.16, 0, '#f4efe2', '#22262b', 'BAUHAUS-UNIVERSITÄT WEIMAR', 'Hauptgebäude · UNESCO Welterbe', 4.6, 0.92);

    // Rear (-Z) & Side Walls on EG
    addWindowWallX(mats.extWall, -hw, hw, Y_EG, Y_OG1, -hd + tExt * 0.5, tExt, 2.35, 0.85);
    addWindowWallZ(mats.extWall, -hd, hd, Y_EG, Y_OG1, -hw + tExt * 0.5, tExt, 2.35, 0.85);
    addWindowWallZ(mats.extWall, -hd, hd, Y_EG, Y_OG1, hw - tExt * 0.5, tExt, 2.35, 0.85);

    // Interior Corridor Partitions & Studio Rooms on EG (leaving central atrium -6..+6 open!)
    for (const side of [-1, 1]) {
      const xStart = side < 0 ? -hw + tExt : 7.5;
      const xEnd = side < 0 ? -7.5 : hw - tExt;
      const xMid = (xStart + xEnd) * 0.5;
      // North studio partitions
      addWall(mats.intWall, xStart, xMid - 0.8, Y_EG, Y_OG1 - 0.25, -2.3, -2.3 + tInt);
      addWall(mats.intWall, xMid + 0.8, xEnd, Y_EG, Y_OG1 - 0.25, -2.3, -2.3 + tInt);
      addDoor({ x: xMid, y: Y_EG, z: -2.2, width: 1.4, height: 2.25, axis: 'x', label: side < 0 ? 'Atelier EG West' : 'Ausstellungsraum EG Ost' });
      // South studio partitions
      addWall(mats.intWall, xStart, xMid - 0.8, Y_EG, Y_OG1 - 0.25, 2.3 - tInt, 2.3);
      addWall(mats.intWall, xMid + 0.8, xEnd, Y_EG, Y_OG1 - 0.25, 2.3 - tInt, 2.3);
      addDoor({ x: xMid, y: Y_EG, z: 2.2, width: 1.4, height: 2.25, axis: 'x', label: side < 0 ? 'Ruheraum / Büro' : 'Seminarraum EG' });
    }
    // Accessible WC & AED in EG Foyer
    addAccessibleWCProps(-10.5, Y_EG, -hd + 2.4);
    addAEDStation(5.4, Y_EG, hd - tExt - 0.14, Math.PI);

    // --- UPPER LEVELS: 1.OG, 2.ZG, 2.OG (Open Central Atrium -5.6..+5.6 x -4.8..+4.8) ---
    const upperFloors = [
      { y: Y_OG1, yNext: Y_ZG2, label: '1. OG · Ateliers & Ausstellungsflur', hasWC: true },
      { y: Y_ZG2, yNext: Y_OG2, label: '2. ZG · Galerie-Umgang', hasWC: false },
      { y: Y_OG2, yNext: Y_ROOF, label: '2. OG · Oberlichtsaal & Studios', hasWC: true }
    ];

    for (const uf of upperFloors) {
      // Floor slab surrounding central sunlit atrium (-5.4..+5.4 x -4.4..+4.4)
      addSlab(mats.oak, -hw + tExt, -5.4, -hd + tExt, hd - tExt, uf.y, 0.26, true, true, false);
      addSlab(mats.oak, 5.4, hw - tExt, -hd + tExt, hd - tExt, uf.y, 0.26, true, true, false);
      addSlab(mats.terrazzo, -5.4, 5.4, -hd + tExt, -4.4, uf.y, 0.26, true, true, false);
      addSlab(mats.terrazzo, -5.4, 5.4, 4.4, hd - tExt, uf.y, 0.26, true, true, false);

      // Atrium Van-de-Velde Cream Plaster Parapet Railings around central stairwell void
      addWall(mats.accentWall, -5.4, 5.4, uf.y, uf.y + 1.05, -4.4, -4.18, true);
      addWall(mats.accentWall, -5.4, 5.4, uf.y, uf.y + 1.05, 4.18, 4.4, true);
      addWall(mats.accentWall, -5.4, -5.18, uf.y, uf.y + 1.05, -4.4, 4.4, true);
      addWall(mats.accentWall, 5.18, 5.4, uf.y, uf.y + 1.05, -4.4, 4.4, true);

      // Exterior tall UNESCO studio window walls
      const winH = Math.min(2.45, (uf.yNext - uf.y) - 1.05);
      addWindowWallX(mats.extWall, -hw, hw, uf.y, uf.yNext, hd - tExt * 0.5, tExt, winH, 0.85);
      addWindowWallX(mats.extWall, -hw, hw, uf.y, uf.yNext, -hd + tExt * 0.5, tExt, winH, 0.85);
      addWindowWallZ(mats.extWall, -hd, hd, uf.y, uf.yNext, -hw + tExt * 0.5, tExt, winH, 0.85);
      addWindowWallZ(mats.extWall, -hd, hd, uf.y, uf.yNext, hw - tExt * 0.5, tExt, winH, 0.85);

      // Accessible green corridor guide strip
      batch.addBox(mats.accessibleFloor, -hw + 2.0, -5.4, uf.y - 0.01, uf.y + 0.015, -1.8, 1.8);
      batch.addBox(mats.accessibleFloor, 5.4, hw - 2.0, uf.y - 0.01, uf.y + 0.015, -1.8, 1.8);
      addWallSign(-7.8, uf.y + 1.9, -4.3, 0, '#f4efe2', '#20262c', uf.label, 'Barrierefreier Aufzug West', 2.6, 0.58);

      if (uf.hasWC) addAccessibleWCProps(-10.5, uf.y, -hd + 2.4);
    }

    // Iconic Central Atrium Grand Staircase Flights (EG -> 1.OG -> 2.ZG -> 2.OG) + KG stair
    addStairFlight(-4.8, 0.2, -3.6, -1.4, Y_EG, (Y_EG + Y_OG1) * 0.5, 'u', mats.oak);
    addSlab(mats.terrazzo, 0.2, 2.8, -3.8, 1.6, (Y_EG + Y_OG1) * 0.5, 0.22, true, false, false);
    addStairFlight(0.2, -5.4, -0.8, 1.4, (Y_EG + Y_OG1) * 0.5, Y_OG1, 'u', mats.oak);

    // 1.OG -> 2.ZG -> 2.OG sculptural flights around atrium
    addStairFlight(5.4, 0.4, 2.0, 3.9, Y_OG1, Y_ZG2, 'u', mats.oak);
    addStairFlight(-0.4, -5.4, 2.0, 3.9, Y_ZG2, Y_OG2, 'u', mats.oak);
    // Basement stair (East corridor)
    addStairFlight(12.0, 18.0, -hd + 1.2, -hd + 3.2, Y_EG, Y_KG, 'u', mats.concrete);

    // Working Main Elevator (West of Atrium, serving KG, EG, 1.OG, 2.ZG, 2.OG)
    addElevator({
      id: 'gs8_lift_main',
      label: 'Hauptaufzug GS 8',
      x: -7.2, z: -5.8,
      doorSide: '+z',
      floors: FLOORS
    });

    // Iconic Barrel-Vaulted Roof & Glazed Atelier Skylights over 2.OG Oberlichtsaal
    batch.addBox(mats.roof, -hw - 0.3, hw + 0.3, Y_ROOF, Y_ROOF + 0.36, -hd - 0.3, -4.5);
    batch.addBox(mats.roof, -hw - 0.3, hw + 0.3, Y_ROOF, Y_ROOF + 0.36, 4.5, hd + 0.3);
    batch.addBox(mats.glass, -hw + 2.0, hw - 2.0, Y_ROOF + 0.36, Y_ROOF + 0.44, -4.5, 4.5);
    // Curved skylight roof trusses
    for (let tx = -hw + 4; tx <= hw - 4; tx += 5.5) {
      batch.addBox(mats.darkMetal, tx - 0.12, tx + 0.12, Y_ROOF + 0.1, Y_ROOF + 1.85, -5.2, 5.2);
    }
    const vaultGeo = new THREE.CylinderGeometry(hd * 0.46, hd * 0.46, W * 0.92, 16, 1, false, 0, Math.PI);
    vaultGeo.rotateZ(Math.PI / 2);
    vaultGeo.scale(1, 2.8 / (hd * 0.46), 1);
    const vaultMesh = new THREE.Mesh(vaultGeo, mats.roof);
    vaultMesh.position.set(0, Y_ROOF + 0.35, 0);
    vaultMesh.castShadow = true;
    kit.group.add(vaultMesh);

    return kit.finalize({ halfW: hw, halfD: hd, minY: Y_KG, maxY: Y_ROOF, floorLevels: FLOORS });
  }

  // =========================================================================
  // 5. FLAGSHIP 2 — VAN-DE-VELDE-BAU (GESCHWISTER-SCHOLL-STR. 7 · UNESCO)
  //    Walkable levels: EG, ZG, 1.OG + North-Light Atelier Studios & Elevator
  // =========================================================================
  function buildVanDeVeldeBau(input) {
    const kit = createBuildingKit(input);
    const { mats, batch, addWall, addSlab, addWindowWallX, addWindowWallZ, addDoor, addRamp, addStairFlight, addElevator, addAccessibleWCProps, addWallSign } = kit;

    const W = Math.min(42, Math.max(32, input.spanU * 0.85));
    const D = Math.min(22, Math.max(16, input.spanV * 0.44));
    const hw = W * 0.5, hd = D * 0.5;
    const tExt = 0.40, tInt = 0.22;

    const Y_EG = 0.45;
    const Y_ZG = 4.25;
    const Y_OG1 = 7.65;
    const Y_ROOF = 12.10;

    const FLOORS = [
      { index: 0, code: 'EG', label: 'EG · Werkstätten & Foyer', yLocal: Y_EG },
      { index: 1, code: 'ZG', label: 'ZG · Zwischengeschoss', yLocal: Y_ZG },
      { index: 2, code: '1.OG', label: '1. OG · Van-de-Velde-Ateliers', yLocal: Y_OG1 }
    ];

    batch.addBox(mats.extPlinth, -hw - 0.1, hw + 0.1, -3.2, Y_EG, -hd - 0.1, hd + 0.1);

    // EG Slab + Accessible Ramp
    addSlab(mats.terrazzo, -hw + tExt, hw - tExt, -hd + tExt, hd - tExt, Y_EG, 0.26, true, true, false);
    batch.addBox(mats.accessibleFloor, -hw + 2.0, hw - 2.0, Y_EG - 0.01, Y_EG + 0.015, -1.8, 1.8);
    addRamp(-5.2, -1.6, hd + 0.1, hd + 1.9, 0.0, Y_EG, 'u');
    addSlab(mats.concrete, -1.8, 1.8, hd, hd + 2.0, Y_EG, 0.22, true, true, false);

    // EG Exterior Walls & Portal
    addWindowWallX(mats.extWall, -hw, -1.8, Y_EG, Y_ZG, hd - tExt * 0.5, tExt, 2.4, 0.8);
    addWindowWallX(mats.extWall, 1.8, hw, Y_EG, Y_ZG, hd - tExt * 0.5, tExt, 2.4, 0.8);
    addWall(mats.extWall, -1.8, 1.8, Y_EG + 2.55, Y_ZG, hd - tExt, hd);
    addDoor({ x: 0, y: Y_EG, z: hd - tExt * 0.5, width: 3.1, height: 2.5, double: true, axis: 'x', mat: mats.doorWood, label: 'Eingang Van-de-Velde-Bau' });
    addWallSign(0, Y_EG + 3.15, hd + 0.14, 0, '#f4efe2', '#22262b', 'VAN-DE-VELDE-BAU', 'Geschwister-Scholl-Str. 7 · UNESCO', 4.2, 0.82);

    addWindowWallX(mats.extWall, -hw, hw, Y_EG, Y_ZG, -hd + tExt * 0.5, tExt, 2.4, 0.8);
    addWindowWallZ(mats.extWall, -hd, hd, Y_EG, Y_ZG, -hw + tExt * 0.5, tExt, 2.4, 0.8);
    addWindowWallZ(mats.extWall, -hd, hd, Y_EG, Y_ZG, hw - tExt * 0.5, tExt, 2.4, 0.8);

    // EG Studio Rooms & Accessible WC
    addWall(mats.intWall, -hw + tExt, -4.5, Y_EG, Y_ZG - 0.22, -2.0, -2.0 + tInt);
    addWall(mats.intWall, 4.5, hw - tExt, Y_EG, Y_ZG - 0.22, -2.0, -2.0 + tInt);
    addDoor({ x: -10.5, y: Y_EG, z: -1.9, width: 1.4, height: 2.25, axis: 'x', label: 'Bildhauer-Atelier EG' });
    addAccessibleWCProps(8.5, Y_EG, -hd + 2.2);

    // ZG & 1.OG Slabs (with central stairwell cutout + curved atelier skylights on 1.OG)
    for (const lvl of [{ y: Y_ZG, yNext: Y_OG1, name: 'ZG · Zwischengeschoss' }, { y: Y_OG1, yNext: Y_ROOF, name: '1. OG · Nordlicht-Ateliers' }]) {
      addSlab(mats.oak, -hw + tExt, -3.5, -hd + tExt, hd - tExt, lvl.y, 0.26, true, true, false);
      addSlab(mats.oak, 3.5, hw - tExt, -hd + tExt, hd - tExt, lvl.y, 0.26, true, true, false);
      addSlab(mats.terrazzo, -3.5, 3.5, 2.2, hd - tExt, lvl.y, 0.26, true, true, false);
      addWall(mats.accentWall, -3.5, 3.5, lvl.y, lvl.y + 1.02, 2.0, 2.22, true);
      const winH = Math.min(2.8, (lvl.yNext - lvl.y) - 0.95);
      addWindowWallX(mats.extWall, -hw, hw, lvl.y, lvl.yNext, hd - tExt * 0.5, tExt, winH, 0.75);
      addWindowWallX(mats.extWall, -hw, hw, lvl.y, lvl.yNext, -hd + tExt * 0.5, tExt, winH, 0.75);
      addWindowWallZ(mats.extWall, -hd, hd, lvl.y, lvl.yNext, -hw + tExt * 0.5, tExt, winH, 0.75);
      addWindowWallZ(mats.extWall, -hd, hd, lvl.y, lvl.yNext, hw - tExt * 0.5, tExt, winH, 0.75);
      batch.addBox(mats.accessibleFloor, -hw + 2.0, hw - 2.0, lvl.y - 0.01, lvl.y + 0.015, 2.4, 5.2);
      addWallSign(-6.2, lvl.y + 1.85, 2.1, 0, '#f4efe2', '#22262b', lvl.name, 'Van-de-Velde-Bau', 2.4, 0.54);
    }

    // Central Stair Flights (EG -> ZG -> 1.OG)
    addStairFlight(-3.4, 3.4, -2.6, -0.4, Y_EG, Y_ZG, 'u', mats.oak);
    addStairFlight(3.4, -3.4, -0.2, 1.9, Y_ZG, Y_OG1, 'u', mats.oak);

    // Working Elevator
    addElevator({
      id: 'gs7_lift',
      label: 'Aufzug Van-de-Velde-Bau',
      x: -5.5, z: -4.8,
      doorSide: '+z',
      floors: FLOORS
    });

    // Curved Jugendstil Barrel-Vault Roof with Glazed Studio Skylight
    batch.addBox(mats.roof, -hw - 0.25, hw + 0.25, Y_ROOF, Y_ROOF + 0.34, -hd - 0.25, -3.8);
    batch.addBox(mats.roof, -hw - 0.25, hw + 0.25, Y_ROOF, Y_ROOF + 0.34, 3.8, hd + 0.25);
    batch.addBox(mats.glass, -hw + 1.5, hw - 1.5, Y_ROOF + 0.34, Y_ROOF + 0.42, -3.8, 3.8);
    const vGeo = new THREE.CylinderGeometry(hd * 0.48, hd * 0.48, W * 0.94, 16, 1, false, 0, Math.PI);
    vGeo.rotateZ(Math.PI / 2);
    vGeo.scale(1, 2.6 / (hd * 0.48), 1);
    const vMesh = new THREE.Mesh(vGeo, mats.roof);
    vMesh.position.set(0, Y_ROOF + 0.34, 0);
    vMesh.castShadow = true;
    kit.group.add(vMesh);

    return kit.finalize({ halfW: hw, halfD: hd, minY: 0, maxY: Y_ROOF, floorLevels: FLOORS });
  }

  // =========================================================================
  // 6. FLAGSHIP 3 — MENSA AM PARK (MARIENSTRASSE 15 B)
  //    Walkable levels: EG (Foyer + Cafeteria) & 1.OG (Glazed Dining Hall)
  // =========================================================================
  function buildMensaAmPark(input) {
    const kit = createBuildingKit(input);
    const { mats, batch, addWall, addSlab, addWindowWallX, addWindowWallZ, addDoor, addRamp, addStairFlight, addElevator, addAccessibleWCProps, addAEDStation, addWallSign } = kit;

    const W = Math.min(38, Math.max(28, input.spanU * 0.85));
    const D = Math.min(26, Math.max(20, input.spanV * 0.48));
    const hw = W * 0.5, hd = D * 0.5;
    const tExt = 0.36;

    const Y_EG = 0.35;
    const Y_OG1 = 4.65;
    const Y_ROOF = 9.25;

    const FLOORS = [
      { index: 0, code: 'EG', label: 'EG · Foyer & Cafeteria', yLocal: Y_EG },
      { index: 1, code: '1.OG', label: '1. OG · Speisesaal (Parkblick)', yLocal: Y_OG1 }
    ];

    batch.addBox(mats.extPlinth, -hw - 0.1, hw + 0.1, -3.2, Y_EG, -hd - 0.1, hd + 0.1);

    // --- EG: Level Accessible Foyer & Cafeteria ---
    addSlab(mats.terrazzo, -hw + tExt, hw - tExt, -hd + tExt, hd - tExt, Y_EG, 0.26, true, true, false);
    batch.addBox(mats.accessibleFloor, -hw + 2.5, hw - 2.5, Y_EG - 0.01, Y_EG + 0.015, 2.0, 5.2);
    addRamp(-3.0, 3.0, hd + 0.1, hd + 2.6, 0.0, Y_EG, 'v');

    // Modern Curtain-Wall Glazed Exterior (EG + 1.OG)
    addWindowWallX(mats.extWall, -hw, -2.2, Y_EG, Y_OG1, hd - tExt * 0.5, tExt, 3.2, 0.45);
    addWindowWallX(mats.extWall, 2.2, hw, Y_EG, Y_OG1, hd - tExt * 0.5, tExt, 3.2, 0.45);
    addWall(mats.extWall, -2.2, 2.2, Y_EG + 2.7, Y_OG1, hd - tExt, hd);
    addDoor({ x: 0, y: Y_EG, z: hd - tExt * 0.5, width: 3.8, height: 2.65, double: true, axis: 'x', mat: mats.glass, label: 'Haupteingang Mensa am Park' });
    addWallSign(0, Y_EG + 3.45, hd + 0.16, 0, '#222830', '#ffe066', 'MENSA AM PARK', 'Marienstraße 15 B · Cafeteria & Speisesaal', 4.6, 0.88);

    addWindowWallX(mats.extWall, -hw, hw, Y_EG, Y_OG1, -hd + tExt * 0.5, tExt, 3.2, 0.45);
    addWindowWallZ(mats.extWall, -hd, hd, Y_EG, Y_OG1, -hw + tExt * 0.5, tExt, 3.2, 0.45);
    addWindowWallZ(mats.extWall, -hd, hd, Y_EG, Y_OG1, hw - tExt * 0.5, tExt, 3.2, 0.45);

    // Cafeteria Counter & Tables on EG
    batch.addBox(mats.oak, -hw + 2.2, -3.5, Y_EG, Y_EG + 1.05, -hd + 3.2, -hd + 4.3);
    batch.addBox(mats.steel, -hw + 2.2, -3.5, Y_EG + 1.05, Y_EG + 1.12, -hd + 3.1, -hd + 4.4);
    addWallSign(-10.0, Y_EG + 2.35, -hd + 3.1, 0, '#c92c25', '#ffffff', 'CAFETERIA', 'Kaffee · Snacks · Barrierefrei', 2.6, 0.58);
    for (let tx = 4.0; tx <= hw - 4.0; tx += 4.2) {
      batch.addBox(mats.oak, tx - 0.8, tx + 0.8, Y_EG + 0.72, Y_EG + 0.78, -2.5, -0.9);
      batch.addBox(mats.darkMetal, tx - 0.1, tx + 0.1, Y_EG, Y_EG + 0.72, -1.8, -1.6);
    }
    addAccessibleWCProps(hw - 3.6, Y_EG, -hd + 2.4);
    addAEDStation(3.4, Y_EG, hd - tExt - 0.14, Math.PI);

    // --- 1.OG: Expansive Glazed Dining Hall ("Speisesaal") ---
    // Cutout for wide central staircase (x: -4..+4, z: 0..+6.5)
    addSlab(mats.oak, -hw + tExt, -4.0, -hd + tExt, hd - tExt, Y_OG1, 0.28, true, true, false);
    addSlab(mats.oak, 4.0, hw - tExt, -hd + tExt, hd - tExt, Y_OG1, 0.28, true, true, false);
    addSlab(mats.terrazzo, -4.0, 4.0, -hd + tExt, 0.0, Y_OG1, 0.28, true, true, false);
    addSlab(mats.terrazzo, -4.0, 4.0, 6.5, hd - tExt, Y_OG1, 0.28, true, true, false);
    // Glass balustrade around stair well
    addWall(mats.glass, -4.0, -3.9, Y_OG1, Y_OG1 + 1.05, 0.0, 6.5, true);
    addWall(mats.glass, 3.9, 4.0, Y_OG1, Y_OG1 + 1.05, 0.0, 6.5, true);

    // Floor-to-ceiling panoramic Park-an-der-Ilm windows on 1.OG
    addWindowWallX(mats.extWall, -hw, hw, Y_OG1, Y_ROOF, hd - tExt * 0.5, tExt, 3.55, 0.4);
    addWindowWallX(mats.extWall, -hw, hw, Y_OG1, Y_ROOF, -hd + tExt * 0.5, tExt, 3.55, 0.4);
    addWindowWallZ(mats.extWall, -hd, hd, Y_OG1, Y_ROOF, -hw + tExt * 0.5, tExt, 3.55, 0.4);
    addWindowWallZ(mats.extWall, -hd, hd, Y_OG1, Y_ROOF, hw - tExt * 0.5, tExt, 3.55, 0.4);

    // Serving Line Counter & Rows of Mensa Dining Tables on 1.OG
    batch.addBox(mats.steel, -hw + 2.4, hw - 5.5, Y_OG1, Y_OG1 + 0.96, -hd + 2.4, -hd + 3.6);
    addWallSign(0, Y_OG1 + 2.65, -hd + 2.3, 0, '#245fa6', '#ffffff', 'ESSENSAUSGABE 1–4', 'Speisesaal · 1. Obergeschoss', 3.6, 0.65);
    for (let tx = -hw + 5.0; tx <= hw - 5.0; tx += 5.2) {
      if (Math.abs(tx) < 5.0) continue;
      for (const tz of [-3.5, 1.5, 6.2]) {
        batch.addBox(mats.oak, tx - 1.5, tx + 1.5, Y_OG1 + 0.74, Y_OG1 + 0.80, tz - 0.55, tz + 0.55);
        batch.addBox(mats.darkMetal, tx - 1.3, tx - 1.2, Y_OG1, Y_OG1 + 0.74, tz - 0.45, tz + 0.45);
        batch.addBox(mats.darkMetal, tx + 1.2, tx + 1.3, Y_OG1, Y_OG1 + 0.74, tz - 0.45, tz + 0.45);
      }
    }
    addAccessibleWCProps(hw - 3.6, Y_OG1, -hd + 2.4);

    // Wide Open Staircase (EG -> 1.OG) + Working Elevator
    addStairFlight(-1.8, 1.8, 6.5, 0.0, Y_EG, Y_OG1, 'v', mats.terrazzo);
    addElevator({
      id: 'mensa_lift',
      label: 'Aufzug Mensa am Park',
      x: -6.2, z: -2.0,
      doorSide: '+z',
      floors: FLOORS
    });

    // Flat Architectural Roof Deck + Parapet + Skylight
    batch.addBox(mats.roof, -hw - 0.25, hw + 0.25, Y_ROOF, Y_ROOF + 0.36, -hd - 0.25, hd + 0.25);
    batch.addBox(mats.extTrim, -hw - 0.3, hw + 0.3, Y_ROOF + 0.36, Y_ROOF + 0.78, hd - 0.1, hd + 0.3);
    batch.addBox(mats.extTrim, -hw - 0.3, hw + 0.3, Y_ROOF + 0.36, Y_ROOF + 0.78, -hd - 0.3, -hd + 0.1);
    batch.addBox(mats.glass, -6, 6, Y_ROOF + 0.36, Y_ROOF + 1.2, -3, 3);

    return kit.finalize({ halfW: hw, halfD: hd, minY: 0, maxY: Y_ROOF, floorLevels: FLOORS });
  }

  // =========================================================================
  // 7. FLAGSHIP 4 — HÖRSAALGEBÄUDE (MARIENSTRASSE 13 A–E)
  //    Walkable levels: EG–3.OG · Hörsäle A–D · 2 Elevators (13B & 13C) + Stairlift 13E
  // =========================================================================
  function buildHoersaalgebaeudeM13(input) {
    const kit = createBuildingKit(input);
    const { mats, batch, addWall, addSlab, addWindowWallX, addWindowWallZ, addDoor, addRamp, addStairFlight, addElevator, addAccessibleWCProps, addAEDStation, addWallSign } = kit;

    const W = Math.min(52, Math.max(42, input.spanU * 0.94));
    const D = Math.min(15.2, Math.max(13.2, input.spanV * 0.95));
    const hw = W * 0.5, hd = D * 0.5;
    const tExt = 0.38, tInt = 0.22;

    const Y_EG = 0.45;
    const Y_OG1 = 4.00;
    const Y_OG2 = 7.55;
    const Y_OG3 = 11.10;
    const Y_ROOF = 14.65;

    const FLOORS = [
      { index: 0, code: 'EG', label: 'EG · Foyer & Hörsaal A / B', yLocal: Y_EG },
      { index: 1, code: '1.OG', label: '1. OG · Hörsaal C / D', yLocal: Y_OG1 },
      { index: 2, code: '2.OG', label: '2. OG · Seminarräume Bauing.', yLocal: Y_OG2 },
      { index: 3, code: '3.OG', label: '3. OG · Lehrstühle & Büros', yLocal: Y_OG3 }
    ];

    batch.addBox(mats.extPlinth, -hw - 0.1, hw + 0.1, -3.2, Y_EG, -hd - 0.1, hd + 0.1);

    // Accessible Ramp & Portal on +Z side
    addRamp(-5.8, -2.0, hd + 0.1, hd + 1.9, 0.0, Y_EG, 'u');
    addSlab(mats.concrete, -2.2, 2.2, hd, hd + 2.0, Y_EG, 0.22, true, true, false);
    addWallSign(0, Y_EG + 3.05, hd + 0.16, 0, '#f4efe2', '#20262c', 'HÖRSAALGEBÄUDE M13', 'Marienstraße 13 A–E · Hörsäle A, B, C, D', 4.6, 0.85);

    // Helper: Build a Lecture Hall ("Hörsaal") with tiered seating, podium & chalkboard
    function buildLectureHall(x0, x1, yFloor, yNext, zBack, zCorr, hallTitle) {
      const cx = (x0 + x1) * 0.5;
      addWall(mats.intWall, x0, cx - 0.95, yFloor, yNext - 0.24, zCorr, zCorr + tInt);
      addWall(mats.intWall, cx + 0.95, x1, yFloor, yNext - 0.24, zCorr, zCorr + tInt);
      addDoor({ x: cx, y: yFloor, z: zCorr + tInt * 0.5, width: 1.8, height: 2.25, double: true, axis: 'x', label: hallTitle });
      addWallSign(cx, yFloor + 2.55, zCorr + tInt + 0.05, 0, '#245fa6', '#ffffff', hallTitle, 'Barrierefreier Zugang', 1.8, 0.45);
      // Podium & Chalkboard on rear wall
      batch.addBox(mats.oak, cx - 3.6, cx + 3.6, yFloor, yFloor + 0.22, zBack + 0.4, zBack + 1.7);
      batch.addBox(mats.chalkboard, cx - 3.2, cx + 3.2, yFloor + 1.05, yFloor + 2.45, zBack + 0.08, zBack + 0.16);
      // 4 rows of lecture desks
      for (let r = 0; r < 4; r++) {
        const rz = zBack + 2.6 + r * 1.35;
        if (rz > zCorr - 1.0) break;
        const stepH = r * 0.14;
        batch.addBox(mats.oak, x0 + 1.1, x1 - 1.1, yFloor + stepH + 0.68, yFloor + stepH + 0.74, rz, rz + 0.42);
        batch.addBox(mats.darkMetal, x0 + 1.2, x1 - 1.2, yFloor, yFloor + stepH + 0.68, rz + 0.18, rz + 0.24);
      }
    }

    for (let fIdx = 0; fIdx < FLOORS.length; fIdx++) {
      const fl = FLOORS[fIdx];
      const y = fl.yLocal;
      const yNext = fIdx < FLOORS.length - 1 ? FLOORS[fIdx + 1].yLocal : Y_ROOF;

      // Full floor slab (leaving stairwell cutout on east side x: 16..20, z: -2.2..2.2 on upper floors)
      if (fIdx === 0) {
        addSlab(mats.terrazzo, -hw + tExt, hw - tExt, -hd + tExt, hd - tExt, y, 0.26, true, true, false);
      } else {
        addSlab(mats.terrazzo, -hw + tExt, 15.5, -hd + tExt, hd - tExt, y, 0.26, true, true, false);
        addSlab(mats.terrazzo, 19.5, hw - tExt, -hd + tExt, hd - tExt, y, 0.26, true, true, false);
        addSlab(mats.terrazzo, 15.5, 19.5, 2.2, hd - tExt, y, 0.26, true, true, false);
        addSlab(mats.terrazzo, 15.5, 19.5, -hd + tExt, -2.2, y, 0.26, true, true, false);
      }
      // Green accessible spine corridor along South (+Z) side
      batch.addBox(mats.accessibleFloor, -hw + 1.5, hw - 1.5, y - 0.01, y + 0.015, 2.5, hd - 1.2);

      // Exterior walls
      if (fIdx === 0) {
        addWindowWallX(mats.extWall, -hw, -2.0, y, yNext, hd - tExt * 0.5, tExt, 2.1, 0.9);
        addWindowWallX(mats.extWall, 2.0, hw, y, yNext, hd - tExt * 0.5, tExt, 2.1, 0.9);
        addWall(mats.extWall, -2.0, 2.0, y + 2.55, yNext, hd - tExt, hd);
        addDoor({ x: 0, y, z: hd - tExt * 0.5, width: 3.4, height: 2.5, double: true, axis: 'x', mat: mats.doorWood, label: 'Haupteingang M13' });
      } else {
        addWindowWallX(mats.extWall, -hw, hw, y, yNext, hd - tExt * 0.5, tExt, 2.1, 0.9);
      }
      addWindowWallX(mats.extWall, -hw, hw, y, yNext, -hd + tExt * 0.5, tExt, 2.1, 0.9);
      addWindowWallZ(mats.extWall, -hd, hd, y, yNext, -hw + tExt * 0.5, tExt, 2.1, 0.9);
      addWindowWallZ(mats.extWall, -hd, hd, y, yNext, hw - tExt * 0.5, tExt, 2.1, 0.9);

      // Lecture Halls A & B on EG, C & D on 1.OG, Seminar rooms on 2.OG & 3.OG
      const leftName = fIdx === 0 ? 'Hörsaal A' : fIdx === 1 ? 'Hörsaal C' : `Seminarraum ${fIdx}01`;
      const rightName = fIdx === 0 ? 'Hörsaal B' : fIdx === 1 ? 'Hörsaal D' : `Seminarraum ${fIdx}02`;
      buildLectureHall(-hw + tExt + 0.2, -3.0, y, yNext, -hd + tExt, 2.1, leftName);
      buildLectureHall(2.5, 14.5, y, yNext, -hd + tExt, 2.1, rightName);

      if (fIdx === 0 || fIdx === 1) addAccessibleWCProps(hw - 3.0, y, -hd + 2.2);
      if (fIdx === 0) addAEDStation(3.6, y, hd - tExt - 0.14, Math.PI);

      // East Wing Staircase connecting floors + Stairlift 13E platform visual on EG->1.OG
      if (fIdx < FLOORS.length - 1) {
        addStairFlight(15.6, 19.4, -2.0, 2.0, y, yNext, 'v', mats.concrete);
        if (fIdx === 0) {
          // Stairlift 13E guide rail & folded wheelchair platform (PDF p. 48)
          batch.addBox(mats.bauhausBlue, 19.05, 19.35, y + 0.25, y + 1.05, -1.7, -0.6);
          addWallSign(19.6, y + 1.9, 1.8, -Math.PI / 2, '#245fa6', '#ffffff', 'TREPPENLIFT 13E', 'Plattformlift EG–1.OG', 1.5, 0.42);
        }
      }
    }

    // TWO Working Elevators (matching PDF p. 48–49: Lift 13B West & Lift 13C Central)
    addElevator({ id: 'm13b_lift', label: 'Aufzug 13 B (West)', x: -1.2, z: -1.4, doorSide: '+z', floors: FLOORS });
    addElevator({ id: 'm13c_lift', label: 'Aufzug 13 C (Ost)', x: 21.8, z: -1.4, doorSide: '+z', floors: FLOORS });

    // Hipped Clay-Tile Roof over M13
    batch.addBox(mats.roof, -hw - 0.3, hw + 0.3, Y_ROOF, Y_ROOF + 0.32, -hd - 0.3, hd + 0.3);
    const hipGeo = new THREE.CylinderGeometry(0.08, 1.0, 3.6, 4);
    hipGeo.rotateY(Math.PI / 4);
    const hip = new THREE.Mesh(hipGeo, mats.roof);
    hip.position.set(0, Y_ROOF + 2.1, 0);
    hip.scale.set(W * 0.72, 1, D * 0.72);
    hip.castShadow = true;
    kit.group.add(hip);

    return kit.finalize({ halfW: hw, halfD: hd, minY: 0, maxY: Y_ROOF, floorLevels: FLOORS });
  }

  // =========================================================================
  // 8. PUBLIC FACTORY DISPATCHER
  // =========================================================================
  function createFlagshipInterior(input) {
    if (input && input.THREE) THREE = input.THREE;
    if (!input || !input.spec) return null;
    switch (input.spec.id) {
      case 'gs8': return buildHauptgebaeude(input);
      case 'gs7': return buildVanDeVeldeBau(input);
      case 'marien15b': return buildMensaAmPark(input);
      case 'marien13': return buildHoersaalgebaeudeM13(input);
      default: return null;
    }
  }

  global.WeimarBauhausInteriors = {
    FLAGSHIP_IDS: ['gs8', 'gs7', 'marien15b', 'marien13'],
    createFlagshipInterior
  };
})(window);
