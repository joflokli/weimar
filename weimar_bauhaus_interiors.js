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
        const isGlass = mat === glassMat || !!(mat && mat.transparent);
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
      const t = (global.WeimarDenkmalTextures?.pixelTexture?.(THREE,c,128) || new THREE.CanvasTexture(c));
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

    const bauhausCreamTex = makeTex(256, 256, (ctx, w, h) => {
      const dApi = global.WeimarDenkmalTextures;
      const gs8Denkmal = dApi ? dApi.matchBuilding(110288877, null, null, null) : null;
      ctx.fillStyle = (gs8Denkmal && gs8Denkmal.palette && gs8Denkmal.palette.wall) || '#e5c872';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4200; i++) {
        const d = ((i * 41) % 18) - 9;
        ctx.fillStyle = d > 0 ? `rgba(255,250,235,${d * 0.011})` : `rgba(120,98,62,${-d * 0.009})`;
        ctx.fillRect((i * 79) % w, (i * 151) % h, 2, 2);
      }
    }, 2, 2);

    const travertineTex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d4cdc0';
      ctx.fillRect(0, 0, w, h);
      for (let row = 0; row < 8; row++) {
        const y = row * 32;
        const off = (row % 2) * 32;
        for (let x = -32; x < w; x += 64) {
          const shade = ((row * 7 + x) % 15) - 7;
          ctx.fillStyle = `rgb(${210 + shade},${203 + shade},${190 + shade})`;
          ctx.fillRect(x + off + 1, y + 1, 62, 30);
        }
        ctx.fillStyle = 'rgba(110,104,95,0.28)';
        ctx.fillRect(0, y, w, 1.5);
      }
    }, 2, 2);

    const terracottaTex = makeTex(256, 256, (ctx, w, h) => {
      const dApi = global.WeimarDenkmalTextures;
      const gs8Denkmal = dApi ? dApi.matchBuilding(110288877, null, null, null) : null;
      ctx.fillStyle = (gs8Denkmal && gs8Denkmal.palette && gs8Denkmal.palette.roof) || '#b84a32';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        const alt = (y / 16) % 2;
        ctx.fillStyle = alt ? 'rgba(65,18,10,0.22)' : 'rgba(255,190,150,0.10)';
        ctx.fillRect(0, y, w, 3);
        for (let x = 0; x < w; x += 22) {
          const v = ((x * 3 + y * 5) % 16) - 8;
          ctx.fillStyle = v > 0 ? `rgba(255,175,130,${v * 0.012})` : `rgba(70,22,12,${-v * 0.014})`;
          ctx.fillRect(x + alt * 11, y + 3, 20, 12);
          ctx.fillStyle = 'rgba(60,18,10,0.18)';
          ctx.fillRect(x + alt * 11, y, 2, 16);
        }
      }
    }, 3, 3);

    const verdigrisTex = makeTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#5b9482';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const cols = ['rgba(128,188,168,0.28)', 'rgba(48,88,76,0.24)', 'rgba(90,150,130,0.22)', 'rgba(35,62,56,0.18)'];
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect((i * 47) % w, (i * 89) % h, 5, 8);
      }
      ctx.strokeStyle = 'rgba(35,62,55,0.38)';
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
    }, 1, 1);

    // Exact Photo 13 & 14 Hauptgebäude Entrance Foyer Geometric Mosaic Floor
    const mosaicFloorTex = makeTex(512, 512, (ctx, w, h) => {
      const cell = 16; // 32x32 ceramic mosaic tiles per repeat
      ctx.fillStyle = '#cfc9bc';
      ctx.fillRect(0, 0, w, h);
      for (let gy = 0; gy < 32; gy++) {
        for (let gx = 0; gx < 32; gx++) {
          const lx = gx % 4, ly = gy % 4;
          const isAccent = (lx === 0 && ly === 0) || (lx === 1 && ly === 0) || (lx === 0 && ly === 1) || (lx === 2 && ly === 2);
          const isBorder = (lx === 0 && ly === 2) || (lx === 2 && ly === 0);
          if (isAccent) ctx.fillStyle = '#3c3b39';
          else if (isBorder) ctx.fillStyle = '#979184';
          else ctx.fillStyle = ((gx + gy) % 2 === 0) ? '#ddd8cc' : '#d2ccb9';
          ctx.fillRect(gx * cell + 1, gy * cell + 1, cell - 2, cell - 2);
        }
      }
    }, 2.2, 2.2);

    const castStoneTex = makeTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#b4aca0';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        const cols = ['#8c857a', '#cfc8bc', '#6e685f', '#dfd9ce'];
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect((i * 59) % w, (i * 107) % h, 2, 2);
      }
    }, 2, 2);

    const goldenOakTex = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#9e6734';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        const d = ((y / 16) % 3) * 8 - 8;
        ctx.fillStyle = `rgb(${158 + d},${103 + d},${52 + d})`;
        ctx.fillRect(0, y + 1, w, 14);
        ctx.fillStyle = 'rgba(72,42,18,0.28)';
        ctx.fillRect(0, y, w, 1.5);
      }
    }, 2, 2);

    const mats = {
      extWall: regMat(new THREE.MeshStandardMaterial({ map: extTex, roughness: 0.85, metalness: 0.03 })),
      bauhausCream: regMat(new THREE.MeshStandardMaterial({ map: bauhausCreamTex, roughness: 0.86, metalness: 0.02 })),
      bauhausRelief: regMat(new THREE.MeshStandardMaterial({ color: 0xe3cfa0, roughness: 0.88, metalness: 0.01 })),
      travertine: regMat(new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.84, metalness: 0.03 })),
      terracottaRoof: regMat(new THREE.MeshStandardMaterial({ map: terracottaTex, roughness: 0.70, metalness: 0.04 })),
      verdigrisCopper: regMat(new THREE.MeshStandardMaterial({ map: verdigrisTex, roughness: 0.50, metalness: 0.36 })),
      slateFrame: regMat(new THREE.MeshStandardMaterial({ color: 0x465054, roughness: 0.44, metalness: 0.30 })),
      darkSlateRoof: regMat(new THREE.MeshStandardMaterial({ color: 0x383e42, roughness: 0.64, metalness: 0.22 })),
      mosaicFloor: regMat(new THREE.MeshStandardMaterial({ map: mosaicFloorTex, roughness: 0.48, metalness: 0.05 })),
      castStone: regMat(new THREE.MeshStandardMaterial({ map: castStoneTex, roughness: 0.72, metalness: 0.04 })),
      goldenOak: regMat(new THREE.MeshStandardMaterial({ map: goldenOakTex, roughness: 0.40, metalness: 0.06 })),
      rodinBronze: regMat(new THREE.MeshStandardMaterial({ color: 0x262420, roughness: 0.34, metalness: 0.74 })),
      radiatorWhite: regMat(new THREE.MeshStandardMaterial({ color: 0xeae6de, roughness: 0.36, metalness: 0.22 })),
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
      })),
      atelierGlass: regMat(new THREE.MeshPhysicalMaterial({
        color: 0x90b9d1, roughness: 0.08, metalness: 0.16,
        transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide
      }))
    };

    if (spec.id === 'gs7' || spec.id === 'gs8') {
      const workshop = spec.id === 'gs7';
      const glass = workshop ? mats.glass : mats.atelierGlass;
      const pane = makeTex(128,128,(ctx,w,h) => {
        const sky=ctx.createLinearGradient(0,0,w*0.24,h);
        sky.addColorStop(0,workshop ? '#65798c' : '#c0d0cc');
        sky.addColorStop(0.55,workshop ? '#49586d' : '#8caaa8');
        sky.addColorStop(1,workshop ? '#35404e' : '#6a8183');
        ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
        // Slight variations between panes, without an opaque photograph behind the glass.
        for (let col=0;col<4;col++) {
          ctx.fillStyle=['#ffffff0d','#242c3510','#d3e2d80a','#28304108'][col];
          ctx.fillRect(col*w/4,0,w/4,h);
        }
      });
      glass.color.set(0xffffff); glass.map=pane;
      glass.roughness=workshop ? 0.32 : 0.23; glass.opacity=workshop ? 0.53 : 0.41;
      if (workshop) {
        mats.slateFrame.color.set('#59616b');
        const slate=makeTex(96,96,(ctx,w,h)=>{
          ctx.fillStyle='#484a49';ctx.fillRect(0,0,w,h);
          for(let row=0;row<12;row++)for(let col=-1;col<8;col++){
            const x=col*12+(row%2)*6,y=row*8;
            ctx.fillStyle=['#545858','#646663','#555956','#5d615f'][(row*7+col+9)%4];
            ctx.fillRect(x+1,y+1,11,7);ctx.fillStyle='#70736e';ctx.fillRect(x+1,y+1,10,1);
          }
        });
        mats.roof.map=slate;mats.roof.color.set(0xffffff);
      }
      for(const [key,name] of Object.entries({extWall:'aussenputz',glass:'werkstattglas',bauhausCream:'cremeputz',
        atelierGlass:'atelierglas',terracottaRoof:'dachziegel',travertine:'travertin',verdigrisCopper:'kupfer',roof:'dach'})){
        if(mats[key].map)mats[key].map.name=name;
      }
    }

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

    // Oriented walkable quad in local (x, z) along arbitrary local unit tangent (tx, tz)
    function regOrientedFloor(cxL, czL, halfU, halfV, tx, tz, yLocal0, yLocal1, slopeAxis = 'u', wheelchairAllowed = false, kind = 'bauhaus_stairs', allowBelowTerrain = false) {
      const len = Math.hypot(tx, tz) || 1;
      const ntx = tx / len, ntz = tz / len;
      const qux = ntx * ux + ntz * vx;
      const quz = ntx * uz + ntz * vz;
      const qvx = -ntz * ux + ntx * vx;
      const qvz = -ntz * uz + ntx * vz;
      const { wx, wz } = toWorld(cxL, czL);
      const q = {
        cx: wx, cz: wz,
        ux: qux, uz: quz, vx: qvx, vz: qvz,
        halfU, halfV,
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

    // Oriented wall/railing collider along local unit tangent (tx, tz)
    function regOrientedCollider(cxL, czL, halfU, halfV, tx, tz, y0, y1, extra) {
      const len = Math.hypot(tx, tz) || 1;
      const ntx = tx / len, ntz = tz / len;
      const qux = ntx * ux + ntz * vx;
      const quz = ntx * uz + ntz * vz;
      const qvx = -ntz * ux + ntx * vx;
      const qvz = -ntz * uz + ntx * vz;
      const { wx, wz } = toWorld(cxL, czL);
      const col = Object.assign({
        cx: wx, cz: wz,
        ux: qux, uz: quz, vx: qvx, vz: qvz,
        halfU: Math.max(0.06, halfU),
        halfV: Math.max(0.06, halfV),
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
    function addWindowWallX(wallMat, x0, x1, yFloor, yCeil, zCenter, wallThick, winH = 2.0, sillH = 0.95, mullionSpacing = 2.6) {
      const ht = wallThick * 0.5;
      addWall(wallMat, x0, x1, yFloor, yFloor + sillH, zCenter - ht, zCenter + ht, true);
      const yWinTop = Math.min(yCeil - 0.25, yFloor + sillH + winH);
      addWall(wallMat, x0, x1, yWinTop, yCeil, zCenter - ht, zCenter + ht, true);
      // Glass pane + invisible wall collider across window so player can't walk out of window
      batch.addBox(mats.glass, x0, x1, yFloor + sillH, yWinTop, zCenter - 0.03, zCenter + 0.03);
      regWallCollider(x0, x1, yFloor + sillH, yWinTop, zCenter - ht, zCenter + ht);
      // Vertical mullions every ~2.6 m
      const span = Math.abs(x1 - x0);
      const nMul = Math.max(2, Math.round(span / mullionSpacing));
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
      for (let fIdx = 0; fIdx < floors.length; fIdx++) {
        const fl = floors[fIdx];
        // Wall segment above door opening seamlessly reaching exact next floor slab
        const nextY = (fIdx + 1 < floors.length) ? floors[fIdx + 1].yLocal : (fl.yLocal + 4.0);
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
      group, mats, batch, matLib, extraDisposables,
      regFloor, regWallCollider, regOrientedFloor, regOrientedCollider,
      addWall, addSlab, addWindowWallX, addWindowWallZ, addDoor,
      addRamp, addStairFlight, addElevator,
      addAccessibleWCProps, addAEDStation, addWallSign,
      finalize
    };
  }

  // =========================================================================
  // 4. FLAGSHIP 1 — HAUPTGEBÄUDE (GESCHWISTER-SCHOLL-STR. 8 · UNESCO)
  //    Photo-Accurate L-Shaped Exterior + South Cylindrical Rotunda + GS 8B
  //    Walkable Interior: KG, EG, 1.OG, 2.ZG, 2.OG + Elliptical Wendeltreppe,
  //    Rodin "Eva", Joost Schmidt Relief, Mosaic Floor & PDF-Exact Elevator
  // =========================================================================
  function buildHauptgebaeude(input) {
    const kit = createBuildingKit(input);
    const {
      group, mats, batch, extraDisposables,
      regFloor, regWallCollider, regOrientedFloor, regOrientedCollider,
      addWall, addSlab, addDoor, addRamp, addStairFlight,
      addElevator, addAccessibleWCProps, addAEDStation, addWallSign
    } = kit;

    // Canonical local coordinates calibrated 1:1 to OSM way/110288877 (rotY = +0.5012 rad):
    //   +X = East-Northeast (-46.3 West tip -> -10.8 Main Axis -> +26.25 East corner -> +46.4 GS 8B)
    //   -Z = North-Northwest (Geschwister-Scholl-Straße Main Facade at z = -13.10)
    //   +Z = South-Southeast (Rear Courtyard at z = +3.10, Rotunda to +7.10, East L-Wing to +13.25)
    const X_W = -46.30;
    const X_W_STEP = -38.40;
    const X_C_W = -25.20;   // Center Pavilion West pylon outer edge
    const X_AXIS = -10.80;  // Main Portal + Cupola + Elliptical Wendeltreppe + South Rotunda axis
    const X_C_E = +3.50;    // Center Pavilion East pylon outer edge
    const X_L_W = +14.80;   // East Return L-Wing West courtyard face
    const X_E = +26.25;     // Historic GS 8A East corner
    const X_B_E = +46.40;   // GS 8B East annex far end

    const Z_N = -13.10;     // North main facade plane
    const Z_S = +3.10;      // South courtyard main facade plane
    const Z_S_WEST = -1.70; // Narrower far-west tip South wall (OSM v0-v1)
    const Z_L_S = +13.25;   // East Return L-Wing South end
    const Z_B_N = -11.60;   // GS 8B North wall
    const Z_B_S = -0.35;    // GS 8B South wall

    const ROT_CX = X_AXIS;
    const ROT_CZ = +2.85;
    const ROT_R_EXT = 4.25; // Matches OSM vertices 8-14 (reaches z = +7.10)
    const ROT_R_IN = 3.90;

    // Elliptical Wendeltreppe center & semi-axes (fits snugly inside South Rotunda)
    const SCX = X_AXIS;
    const SCZ = +2.35;
    const RX_IN = 2.02, RZ_IN = 1.42;
    const RX_OUT = 3.82, RZ_OUT = 3.52;

    const tExt = 0.42;
    const tInt = 0.22;

    // Real floor elevations (4.30 m floor-to-floor matching monumental studio proportions)
    const Y_KG = -3.10;
    const Y_EG = +0.55;
    const Y_OG1 = +4.85;
    const Y_ZG2 = +7.00;   // Split-level mezzanine (PDF 2. Zwischengeschoss, rooms 123-124)
    const Y_OG2 = +9.15;
    const Y_EAVE_SIDE = +9.50;
    const Y_EAVE_MAIN = +13.15;
    const Y_RIDGE_EAST = +14.25;
    const Y_RIDGE_WEST = +14.65;
    const Y_RIDGE_MAIN = +15.70;

    const FLOORS_ALL = [
      { index: 0, code: 'KG', label: 'KG · Werkstätten & Archiv (K01–K15)', yLocal: Y_KG },
      { index: 1, code: 'EG', label: 'EG · Foyer, Rodin "Eva" & Haupttreppenhaus', yLocal: Y_EG },
      { index: 2, code: '1.OG', label: '1. OG · Ateliers, Hörsaal 105 & Ruheraum 101', yLocal: Y_OG1 },
      { index: 3, code: '2.ZG', label: '2. ZG · Zwischengeschoss (123–124)', yLocal: Y_ZG2 },
      { index: 4, code: '2.OG', label: '2. OG · Nordlicht-Ateliers & Saal 213', yLocal: Y_OG2 }
    ];
    // Official PDF p. 38-39 Elevator stops ONLY at KG, EG, 1.OG, 2.OG (not 2.ZG!)
    const ELEVATOR_FLOORS = [
      { index: 0, code: 'KG', label: 'KG · Kellergeschoss', yLocal: Y_KG },
      { index: 1, code: 'EG', label: 'EG · Erdgeschoss (Barrierefreier Eingang)', yLocal: Y_EG },
      { index: 2, code: '1.OG', label: '1. OG · Ateliers & Ruheraum 101', yLocal: Y_OG1 },
      { index: 3, code: '2.OG', label: '2. OG · Nordlicht-Ateliers & Galerie', yLocal: Y_OG2 }
    ];

    const cream = mats.bauhausCream;
    const trav = mats.travertine;
    const roofTile = mats.terracottaRoof;
    const frameMat = mats.slateFrame;
    const glassMat = mats.atelierGlass;

    // -----------------------------------------------------------------------
    // HELPER: Recessed Multi-Pane Architectural Window Assembly (North/South)
    // -----------------------------------------------------------------------
    function addMultiPaneWindowX(x0, x1, yFloor, yCeil, zWall, sillH, winH, cols, rows, wallM = cream) {
      const w = x1 - x0;
      const yBot = yFloor + sillH;
      const yTop = Math.min(yCeil - 0.16, yBot + winH);
      const ht = tExt * 0.5;
      // Solid sill below & spandrel above
      addWall(wallM, x0, x1, yFloor, yBot, zWall - ht, zWall + ht, true);
      addWall(wallM, x0, x1, yTop, yCeil, zWall - ht, zWall + ht, true);
      // Recessed stone sill ledge & dark metal outer frame
      batch.addBox(trav, x0 - 0.04, x1 + 0.04, yBot - 0.08, yBot + 0.02, zWall - ht - 0.06, zWall + ht + 0.06);
      batch.addBox(frameMat, x0, x1, yBot, yBot + 0.07, zWall - 0.08, zWall + 0.08);
      batch.addBox(frameMat, x0, x1, yTop - 0.07, yTop, zWall - 0.08, zWall + 0.08);
      batch.addBox(frameMat, x0, x0 + 0.07, yBot, yTop, zWall - 0.08, zWall + 0.08);
      batch.addBox(frameMat, x1 - 0.07, x1, yBot, yTop, zWall - 0.08, zWall + 0.08);
      // Glazing pane + interior collider
      batch.addBox(glassMat, x0 + 0.05, x1 - 0.05, yBot + 0.05, yTop - 0.05, zWall - 0.02, zWall + 0.02);
      regWallCollider(x0, x1, yBot, yTop, zWall - ht, zWall + ht);
      // Vertical & horizontal dark steel glazing bars
      for (let c = 1; c < cols; c++) {
        const mx = x0 + (w * c) / cols;
        const thick = (cols >= 4 && (c === 1 || c === cols - 1 || c === Math.floor(cols / 2))) ? 0.045 : 0.024;
        batch.addBox(frameMat, mx - thick, mx + thick, yBot, yTop, zWall - 0.06, zWall + 0.06);
      }
      for (let r = 1; r < rows; r++) {
        const my = yBot + ((yTop - yBot) * r) / rows;
        const thick = (r === rows - 1) ? 0.042 : 0.022;
        batch.addBox(frameMat, x0, x1, my - thick, my + thick, zWall - 0.055, zWall + 0.055);
      }
    }

    function addMultiPaneWindowZ(z0, z1, yFloor, yCeil, xWall, sillH, winH, cols, rows, wallM = cream) {
      const span = z1 - z0;
      const yBot = yFloor + sillH;
      const yTop = Math.min(yCeil - 0.16, yBot + winH);
      const ht = tExt * 0.5;
      addWall(wallM, xWall - ht, xWall + ht, yFloor, yBot, z0, z1, true);
      addWall(wallM, xWall - ht, xWall + ht, yTop, yCeil, z0, z1, true);
      batch.addBox(trav, xWall - ht - 0.05, xWall + ht + 0.05, yBot - 0.07, yBot + 0.02, z0 - 0.03, z1 + 0.03);
      batch.addBox(frameMat, xWall - 0.08, xWall + 0.08, yBot, yBot + 0.07, z0, z1);
      batch.addBox(frameMat, xWall - 0.08, xWall + 0.08, yTop - 0.07, yTop, z0, z1);
      batch.addBox(frameMat, xWall - 0.08, xWall + 0.08, yBot, yTop, z0, z0 + 0.07);
      batch.addBox(frameMat, xWall - 0.08, xWall + 0.08, yBot, yTop, z1 - 0.07, z1);
      batch.addBox(glassMat, xWall - 0.02, xWall + 0.02, yBot + 0.05, yTop - 0.05, z0 + 0.05, z1 - 0.05);
      regWallCollider(xWall - ht, xWall + ht, yBot, yTop, z0, z1);
      for (let c = 1; c < cols; c++) {
        const mz = z0 + (span * c) / cols;
        batch.addBox(frameMat, xWall - 0.055, xWall + 0.055, yBot, yTop, mz - 0.028, mz + 0.028);
      }
      for (let r = 1; r < rows; r++) {
        const my = yBot + ((yTop - yBot) * r) / rows;
        batch.addBox(frameMat, xWall - 0.055, xWall + 0.055, my - 0.024, my + 0.024, z0, z1);
      }
    }

    // HELPER: Wrought-Iron Jugendstil Balcony with Interlocking Circle/Ring Filigree (Photos 1-6)
    function addJugendstilBalcony(x0, x1, yFloor, zFront, depth, bowed = false) {
      const w = x1 - x0;
      const cx = (x0 + x1) * 0.5;
      const segs = bowed ? 10 : 1;
      // Balcony slab + soffit
      if (bowed) {
        const bShape = new THREE.Shape();
        bShape.moveTo(-w * 0.5, 0);
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const bx = -w * 0.5 + w * t;
          const bz = depth + Math.sin(t * Math.PI) * 0.62;
          bShape.lineTo(bx, bz);
        }
        bShape.lineTo(w * 0.5, 0);
        bShape.closePath();
        const bGeo = new THREE.ExtrudeGeometry(bShape, { depth: 0.24, bevelEnabled: false });
        bGeo.rotateX(Math.PI / 2); // extrude downward along -Y, shape +Y -> +Z, wait: we want North (-Z)!
        // Reflect so shape +Y projects toward -Z (North outward)
        bGeo.scale(1, 1, -1);
        bGeo.translate(cx, yFloor + 0.02, zFront);
        extraDisposables.push(bGeo);
        const bMesh = new THREE.Mesh(bGeo, cream);
        bMesh.castShadow = true; bMesh.receiveShadow = true;
        group.add(bMesh);
      } else {
        batch.addBox(cream, x0 - 0.06, x1 + 0.06, yFloor - 0.22, yFloor + 0.02, zFront - depth, zFront + 0.06);
      }
      // Wrought-iron top rail, bottom rail, vertical pickets & interlocking decorative circles!
      const nRings = Math.max(5, Math.round(w / 0.62));
      const railH = 0.94;
      for (let i = 0; i < nRings; i++) {
        const t0 = i / nRings, t1 = (i + 1) / nRings, tm = (t0 + t1) * 0.5;
        const px0 = x0 + w * t0, px1 = x0 + w * t1, pxm = x0 + w * tm;
        const z0 = zFront - depth - (bowed ? Math.sin(t0 * Math.PI) * 0.58 : 0);
        const z1 = zFront - depth - (bowed ? Math.sin(t1 * Math.PI) * 0.58 : 0);
        const zm = (z0 + z1) * 0.5;
        const dx = px1 - px0, dz = z1 - z0;
        const segL = Math.hypot(dx, dz);
        const yaw = Math.atan2(-dz, dx);
        batch.addCenteredBox(frameMat, pxm, yFloor + railH, zm, segL + 0.02, 0.045, 0.045, 0, yaw, 0);
        batch.addCenteredBox(frameMat, pxm, yFloor + 0.14, zm, segL + 0.02, 0.032, 0.032, 0, yaw, 0);
        batch.addBox(frameMat, px0 - 0.016, px0 + 0.016, yFloor + 0.02, yFloor + railH, z0 - 0.016, z0 + 0.016);
        // Circle/ring filigree inside each bay segment (signature Van de Velde motif!)
        const ringGeo = new THREE.TorusGeometry(0.24, 0.018, 6, 14);
        extraDisposables.push(ringGeo);
        const ring = new THREE.Mesh(ringGeo, frameMat);
        ring.position.set(pxm, yFloor + 0.54, zm);
        ring.rotation.y = yaw;
        group.add(ring);
      }
      // Side return railings
      batch.addBox(frameMat, x0 - 0.02, x0 + 0.02, yFloor + 0.02, yFloor + railH, zFront - depth, zFront);
      batch.addBox(frameMat, x1 - 0.02, x1 + 0.02, yFloor + 0.02, yFloor + railH, zFront - depth, zFront);
    }

    // HELPER: Iconic Curved Wrap-Around North Atelier Glass Roof Bay (5 total on North facade!)
    function addCurvedAtelierBay(x0, x1, yBase, yTop, zFront, zBack, nRibs = 8) {
      const w = x1 - x0;
      const vertH = (yTop - yBase) * 0.44;
      const yCurveStart = yBase + vertH;
      const curveH = yTop - yCurveStart;
      const curveD = zBack - zFront; // +Z goes inward/south up the roof slope
      const segs = 6;

      // Solid sill plinth & cheek flanks
      addWall(cream, x0, x1, Y_OG2, yBase, zFront - 0.18, zFront + 0.18, true);
      batch.addBox(frameMat, x0, x1, yBase, yBase + 0.08, zFront - 0.12, zFront + 0.12);
      regWallCollider(x0, x1, yBase, yTop, zFront - 0.20, zFront + 0.20);

      // Vertical lower glazed section
      batch.addBox(glassMat, x0 + 0.05, x1 - 0.05, yBase + 0.06, yCurveStart, zFront - 0.02, zFront + 0.02);
      for (let r = 0; r <= nRibs; r++) {
        const rx = x0 + (w * r) / nRibs;
        batch.addBox(frameMat, rx - 0.032, rx + 0.032, yBase, yCurveStart, zFront - 0.07, zFront + 0.07);
      }
      // Horizontal transoms on vertical section
      for (const frac of [0.34, 0.68, 1.0]) {
        const hy = yBase + vertH * frac;
        batch.addBox(frameMat, x0, x1, hy - 0.03, hy + 0.03, zFront - 0.07, zFront + 0.07);
      }

      // Curved quarter-arch glass & dark steel ribs sweeping backward into the red tile roof!
      for (let s = 0; s < segs; s++) {
        const a0 = (s / segs) * (Math.PI * 0.44);
        const a1 = ((s + 1) / segs) * (Math.PI * 0.44);
        const y0 = yCurveStart + Math.sin(a0) * curveH;
        const z0 = zFront + (1 - Math.cos(a0)) * curveD * 1.18;
        const y1 = yCurveStart + Math.sin(a1) * curveH;
        const z1 = zFront + (1 - Math.cos(a1)) * curveD * 1.18;
        const dy = y1 - y0, dz = z1 - z0;
        const segLen = Math.hypot(dy, dz);
        const pitch = Math.atan2(dz, dy); // tilt backward toward +Z
        const ym = (y0 + y1) * 0.5, zm = (z0 + z1) * 0.5;
        // Curved glass panel
        batch.addCenteredBox(glassMat, (x0 + x1) * 0.5, ym, zm, w - 0.08, segLen + 0.02, 0.035, pitch, 0, 0);
        // Horizontal purlin
        batch.addCenteredBox(frameMat, (x0 + x1) * 0.5, y1, z1, w, 0.045, 0.07, pitch, 0, 0);
        // Curved steel ribs
        for (let r = 0; r <= nRibs; r++) {
          const rx = x0 + (w * r) / nRibs;
          batch.addCenteredBox(frameMat, rx, ym, zm, 0.055, segLen + 0.04, 0.11, pitch, 0, 0);
        }
      }
      // Cream plaster side cheeks framing the curved bay cleanly against the red roof
      const cheekShape = new THREE.Shape();
      cheekShape.moveTo(0, 0);
      cheekShape.lineTo(0, vertH);
      for (let s = 1; s <= segs; s++) {
        const a = (s / segs) * (Math.PI * 0.44);
        cheekShape.lineTo((1 - Math.cos(a)) * curveD * 1.18, vertH + Math.sin(a) * curveH);
      }
      cheekShape.lineTo(curveD * 1.18, 0);
      cheekShape.closePath();
      for (const sideX of [x0 - 0.16, x1]) {
        const cGeo = new THREE.ExtrudeGeometry(cheekShape, { depth: 0.16, bevelEnabled: false });
        cGeo.rotateY(-Math.PI / 2); // shape +X -> +Z (inward), extrude depth -> -X
        cGeo.translate(sideX + 0.16, yBase, zFront);
        extraDisposables.push(cGeo);
        const cMesh = new THREE.Mesh(cGeo, cream);
        cMesh.castShadow = true; cMesh.receiveShadow = true;
        group.add(cMesh);
      }
    }

    // HELPER: Custom Sheared 3D Diagonal Parallelogram Window (South Facade Photo 11!)
    function addDiagonalWindowX(x0, x1, yBot0, yBot1, hVert, zWall, cols = 2, rows = 2) {
      const shape = new THREE.Shape();
      shape.moveTo(x0, yBot0);
      shape.lineTo(x1, yBot1);
      shape.lineTo(x1, yBot1 + hVert);
      shape.lineTo(x0, yBot0 + hVert);
      shape.closePath();
      const gGeo = new THREE.ShapeGeometry(shape);
      gGeo.translate(0, 0, zWall);
      extraDisposables.push(gGeo);
      const gMesh = new THREE.Mesh(gGeo, glassMat);
      gMesh.renderOrder = 2;
      group.add(gMesh);

      const dx = x1 - x0, dy = yBot1 - yBot0;
      const slopeLen = Math.hypot(dx, dy);
      const slopeAng = Math.atan2(dy, dx);
      // Diagonal sill & top frame bars
      batch.addCenteredBox(frameMat, (x0 + x1) * 0.5, (yBot0 + yBot1) * 0.5, zWall + 0.04, slopeLen + 0.08, 0.09, 0.14, 0, 0, slopeAng);
      batch.addCenteredBox(frameMat, (x0 + x1) * 0.5, (yBot0 + yBot1) * 0.5 + hVert, zWall + 0.04, slopeLen + 0.08, 0.09, 0.14, 0, 0, slopeAng);
      // Vertical side jambs
      batch.addBox(frameMat, x0 - 0.05, x0 + 0.05, yBot0, yBot0 + hVert, zWall - 0.04, zWall + 0.10);
      batch.addBox(frameMat, x1 - 0.05, x1 + 0.05, yBot1, yBot1 + hVert, zWall - 0.04, zWall + 0.10);
      // Internal mullions
      for (let c = 1; c < cols; c++) {
        const t = c / cols;
        const mx = x0 + dx * t, my = yBot0 + dy * t;
        batch.addBox(frameMat, mx - 0.025, mx + 0.025, my, my + hVert, zWall - 0.02, zWall + 0.08);
      }
      for (let r = 1; r < rows; r++) {
        const off = (hVert * r) / rows;
        batch.addCenteredBox(frameMat, (x0 + x1) * 0.5, (yBot0 + yBot1) * 0.5 + off, zWall + 0.03, slopeLen, 0.04, 0.08, 0, 0, slopeAng);
      }
      // Subtle recessed dark interior shadow backing so diagonal windows pop against cream plaster
      const backGeo = new THREE.ShapeGeometry(shape);
      backGeo.translate(0, 0, zWall - 0.04);
      extraDisposables.push(backGeo);
      const backMesh = new THREE.Mesh(backGeo, mats.darkSlateRoof);
      backMesh.material = mats.darkMetal;
      // Only add recessed jamb surround, leave glass see-through from inside!
      backMesh.geometry.dispose();
    }

    // =======================================================================
    // A. TRAVERTINE LIMESTONE PLINTH & FOUNDATION (EXACT L-SHAPE + ROTUNDA + 8B)
    // =======================================================================
    // Main historic GS 8A plinth (deep anchor to y = -3.8 for terrain slopes)
    batch.addBox(trav, X_W - 0.12, X_W_STEP + 0.12, -3.8, Y_EG + 0.05, Z_N - 0.12, Z_S_WEST + 0.12);
    batch.addBox(trav, X_W_STEP - 0.12, X_E + 0.12, -3.8, Y_EG + 0.05, Z_N - 0.12, Z_S + 0.12);
    // East Return L-Wing plinth
    batch.addBox(trav, X_L_W - 0.12, X_E + 0.12, -3.8, Y_EG + 0.05, Z_S, Z_L_S + 0.12);
    // East Annex GS 8B plinth
    batch.addBox(trav, X_E, X_B_E + 0.12, -3.8, Y_EG + 0.05, Z_B_N - 0.12, Z_B_S + 0.12);
    // Cylindrical Rotunda travertine circular base plinth
    const rotPlinthGeo = new THREE.CylinderGeometry(ROT_R_EXT + 0.10, ROT_R_EXT + 0.12, 4.35, 28, 1, false, -Math.PI * 0.55, Math.PI * 1.1);
    extraDisposables.push(rotPlinthGeo);
    const rotPlinth = new THREE.Mesh(rotPlinthGeo, trav);
    rotPlinth.position.set(ROT_CX, Y_EG - 2.12, ROT_CZ);
    rotPlinth.castShadow = true; rotPlinth.receiveShadow = true;
    group.add(rotPlinth);

    // =======================================================================
    // B. KELLERGESCHOSS (KG, y = -3.10 — PDF p. 39, Rooms K01-K15)
    // =======================================================================
    addSlab(mats.basementFloor, X_W_STEP + tExt, X_L_W - tExt, Z_N + 4.0, Z_S - tExt, Y_KG, 0.25, true, true, true);
    addWall(mats.concrete, X_W_STEP, X_W_STEP + tExt, Y_KG, Y_EG, Z_N + 4.0, Z_S, true);
    addWall(mats.concrete, X_L_W - tExt, X_L_W, Y_KG, Y_EG, Z_N + 4.0, Z_S, true);
    addWall(mats.concrete, X_W_STEP, X_L_W, Y_KG, Y_EG, Z_N + 4.0, Z_N + 4.0 + tExt, true);
    addWall(mats.concrete, X_W_STEP, X_L_W, Y_KG, Y_EG, Z_S - tExt, Z_S, true);
    // Basement corridor partitions (K01-K09 & K10-K15)
    addWall(mats.intWall, X_W_STEP + tExt, -22.5, Y_KG, Y_EG - 0.24, -2.8, -2.8 + tInt, true);
    addWall(mats.intWall, -16.0, +7.0, Y_KG, Y_EG - 0.24, -2.8, -2.8 + tInt, true);
    addWallSign(-15.0, Y_KG + 1.85, -2.95, 0, '#2e343b', '#ffffff', 'KG · HAUPTGEBÄUDE', 'Werkstätten K01–K15 & Archiv', 2.4, 0.62);

    // =======================================================================
    // C. ERDGESCHOSS (EG, y = +0.55) SLABS, MOSAIC FOYER & CORRIDORS
    // =======================================================================
    // Main West & East floor slabs (leaving cutout ONLY at East KG stair lx = +8.6..+12.4, lz = +0.4..+1.75)
    addSlab(mats.terrazzo, X_W + tExt, X_W_STEP + 0.10, Z_N + tExt, Z_S_WEST - tExt * 0.5, Y_EG, 0.26, true, true, false);
    addSlab(mats.terrazzo, X_W_STEP, X_AXIS - 4.2, Z_N + tExt, Z_S - tExt * 0.5, Y_EG, 0.26, true, true, false);
    addSlab(mats.terrazzo, X_AXIS + 4.2, +8.75, Z_N + tExt, Z_S - tExt * 0.5, Y_EG, 0.26, true, true, false);
    addSlab(mats.terrazzo, +8.5, X_E - tExt, Z_N + tExt, +0.52, Y_EG, 0.26, true, true, false);
    addSlab(mats.terrazzo, +12.40, X_E - tExt, +0.35, Z_S - tExt * 0.5, Y_EG, 0.26, true, true, false);
    addSlab(mats.terrazzo, +8.4, +12.6, +1.74, Z_S - tExt * 0.5, Y_EG, 0.26, true, true, false);
    // Flush stone doorway threshold slabs through exterior wall thickness (prevents ANY threshold drop!)
    addSlab(trav, X_AXIS - 1.7, X_AXIS + 1.7, Z_N + 1.20, Z_N + 2.30, Y_EG, 0.24, true, true, false); // North Main Portal
    addSlab(trav, -20.2, -16.8, Z_S - 0.60, Z_S + 0.30, Y_EG, 0.24, true, true, false);              // South Accessible Door
    addSlab(trav, +6.4, +9.6, Z_S - 0.60, Z_S + 0.30, Y_EG, 0.24, true, true, false);                // South East Stair Door
    // East Return L-Wing EG slab (rooms 008-011)
    addSlab(mats.oak, X_L_W + tExt, X_E - tExt, Z_S - tExt, Z_L_S - tExt, Y_EG, 0.26, true, true, false);
    // East Annex GS 8B EG slab (rooms 001-008)
    addSlab(mats.terrazzo, X_E - tExt, X_B_E - tExt, Z_B_N + tExt, Z_B_S - tExt, Y_EG, 0.26, true, true, false);

    // ICONIC GEOMETRIC BAUHAUS MOSAIC TILE FLOOR in Entrance Foyer & Circular Rotunda Well (Photos 13-14!)
    addSlab(mats.mosaicFloor, X_AXIS - 4.3, X_AXIS + 4.3, Z_N + tExt, ROT_CZ + 0.5, Y_EG, 0.28, true, true, false);
    const rotFloorGeo = new THREE.CylinderGeometry(ROT_R_IN, ROT_R_IN, 0.26, 28);
    extraDisposables.push(rotFloorGeo);
    const rotFloorMesh = new THREE.Mesh(rotFloorGeo, mats.mosaicFloor);
    rotFloorMesh.position.set(ROT_CX, Y_EG - 0.13, ROT_CZ);
    rotFloorMesh.receiveShadow = true;
    group.add(rotFloorMesh);
    regFloor(ROT_CX - 3.6, ROT_CX + 3.6, ROT_CZ - 0.2, ROT_CZ + 3.6, Y_EG, Y_EG, 'flat', true, 'bauhaus_floor', false);

    // Green Accessible Corridor Spine Strip (PDF p. 38 visual wayfinding)
    batch.addBox(mats.accessibleFloor, X_W + 2.0, X_AXIS - 4.3, Y_EG - 0.005, Y_EG + 0.015, -4.10, -1.95);
    batch.addBox(mats.accessibleFloor, X_AXIS + 4.3, X_E - 1.5, Y_EG - 0.005, Y_EG + 0.015, -4.10, -1.95);

    // =======================================================================
    // D. NORTH FACADE (lz = -13.10, Geschwister-Scholl-Straße — Photos 1–8!)
    // =======================================================================
    // 1. CENTER PAVILION (lx = -25.20 .. +3.50): 4 Bold Vertical Projecting Pylons + 3 Monumental Bays
    const pylonRanges = [
      [X_C_W, X_C_W + 1.45],         // West Outer Pylon (-25.20 .. -23.75)
      [X_AXIS - 4.75, X_AXIS - 3.45],// Inner West Pylon (-15.55 .. -14.25)
      [X_AXIS + 3.45, X_AXIS + 4.75],// Inner East Pylon (-7.35 .. -6.05)
      [X_C_E - 1.45, X_C_E]          // East Outer Pylon (+2.05 .. +3.50)
    ];
    for (const [px0, px1] of pylonRanges) {
      // Tall continuous cream stucco pylon rising cleanly from plinth to roof eave!
      addWall(cream, px0, px1, Y_EG, Y_EAVE_MAIN + 0.25, Z_N - 0.62, Z_N + tExt, true);
      batch.addBox(trav, px0 - 0.05, px1 + 0.05, -0.4, Y_EG + 0.15, Z_N - 0.68, Z_N + 0.1);
      // Dark zinc rain gutter cap / cornice block
      batch.addBox(frameMat, px0 - 0.06, px1 + 0.06, Y_EAVE_MAIN + 0.15, Y_EAVE_MAIN + 0.30, Z_N - 0.70, Z_N + 0.15);
    }

    // Center-Middle Bay (MAIN RECESSED CURVED PORTAL at lx = -14.25 .. -7.35, Photo 1 & 3!)
    // 3 Wide Pale Travertine Welcome Steps leading up from courtyard (0.0 -> 0.55)
    addStairFlight(X_AXIS - 2.3, X_AXIS + 2.3, Z_N - 1.35, Z_N + 0.05, 0.0, Y_EG, 'v', trav);
    // Recessed porch floor slab inside portal
    addSlab(trav, X_AXIS - 3.45, X_AXIS + 3.45, Z_N - 0.10, Z_N + 1.85, Y_EG, 0.24, true, false, false);
    // Angled/curved portal side cheeks with tall narrow flanking sidelight windows (Photo 1!)
    addWall(cream, X_AXIS - 3.45, X_AXIS - 1.45, Y_EG, Y_OG1, Z_N + 1.45, Z_N + 1.85, true);
    addWall(cream, X_AXIS + 1.45, X_AXIS + 3.45, Y_EG, Y_OG1, Z_N + 1.45, Z_N + 1.85, true);
    // Flanking vertical cheek windows (visual detail in recessed portal)
    batch.addBox(frameMat, X_AXIS - 2.85, X_AXIS - 1.95, Y_EG + 0.65, Y_EG + 2.95, Z_N + 1.38, Z_N + 1.50);
    batch.addBox(glassMat, X_AXIS - 2.78, X_AXIS - 2.02, Y_EG + 0.72, Y_EG + 2.88, Z_N + 1.42, Z_N + 1.46);
    batch.addBox(frameMat, X_AXIS + 1.95, X_AXIS + 2.85, Y_EG + 0.65, Y_EG + 2.95, Z_N + 1.38, Z_N + 1.50);
    batch.addBox(glassMat, X_AXIS + 2.02, X_AXIS + 2.78, Y_EG + 0.72, Y_EG + 2.88, Z_N + 1.42, Z_N + 1.46);
    // Portal recess side walls connecting inner portal plane (z = -11.45) to front pylons (z = -13.10)
    addWall(cream, X_AXIS - 3.45, X_AXIS - 3.10, Y_EG, Y_OG1, Z_N - 0.10, Z_N + 1.85, true);
    addWall(cream, X_AXIS + 3.10, X_AXIS + 3.45, Y_EG, Y_OG1, Z_N - 0.10, Z_N + 1.85, true);
    // Glazed transom window above main double door
    addWall(cream, X_AXIS - 1.45, X_AXIS + 1.45, Y_EG + 3.55, Y_OG1, Z_N + 1.45, Z_N + 1.85, true);
    batch.addBox(frameMat, X_AXIS - 1.40, X_AXIS + 1.40, Y_EG + 2.75, Y_EG + 3.55, Z_N + 1.56, Z_N + 1.72);
    batch.addBox(glassMat, X_AXIS - 1.34, X_AXIS + 1.34, Y_EG + 2.80, Y_EG + 3.50, Z_N + 1.62, Z_N + 1.66);
    // Dark Slate-Grey Main Double Entrance Door (Photo 1!)
    addDoor({
      x: X_AXIS, y: Y_EG, z: Z_N + 1.65,
      width: 2.70, height: 2.75, double: true, axis: 'x',
      mat: frameMat, swingSign: 1,
      label: 'Haupteingang Geschwister-Scholl-Str. 8'
    });
    // Portal ceiling soffit
    batch.addBox(cream, X_AXIS - 3.45, X_AXIS + 3.45, Y_OG1 - 0.30, Y_OG1, Z_N - 0.15, Z_N + 1.85);

    // Center-West Bay (-23.75 .. -15.55) & Center-East Bay (-6.05 .. +2.05) on EG
    addMultiPaneWindowX(X_C_W + 1.45, X_AXIS - 4.75, Y_EG, Y_OG1, Z_N, 0.72, 3.05, 5, 4);
    addMultiPaneWindowX(X_AXIS + 4.75, X_C_E - 1.45, Y_EG, Y_OG1, Z_N, 0.72, 3.05, 5, 4);

    // Center Pavilion 1.OG (All 3 Bays: Tall Double-Height Studio Windows + Wrought-Iron Circle Balconies!)
    const centerBays = [
      { x0: X_C_W + 1.45, x1: X_AXIS - 4.75, bowed: false },
      { x0: X_AXIS - 3.45, x1: X_AXIS + 3.45, bowed: true },
      { x0: X_AXIS + 4.75, x1: X_C_E - 1.45, bowed: false }
    ];
    for (const cb of centerBays) {
      addMultiPaneWindowX(cb.x0, cb.x1, Y_OG1, Y_OG2, Z_N, 0.18, 3.62, 5, 5);
      addJugendstilBalcony(cb.x0 + 0.08, cb.x1 - 0.08, Y_OG1, Z_N - 0.16, 0.78, cb.bowed);
    }

    // Center Pavilion 2.OG: 3 MONUMENTAL CURVED WRAP-AROUND GLASS ATELIER ROOF BAYS (#3, #4, #5)!
    for (const cb of centerBays) {
      addCurvedAtelierBay(cb.x0 + 0.15, cb.x1 - 0.15, Y_OG2 + 0.25, Y_EAVE_MAIN + 0.65, Z_N, Z_N + 2.85, 8);
    }

    // 2. WEST WING (lx = -46.30 .. -25.20): 2 Tall Narrow Bays + 1 Wide West Studio Bay + 2 Curved Glass Bays (#1, #2)!
    // Solid West corner pier + pilasters
    addWall(cream, X_W, X_W + 1.15, Y_EG, Y_OG2 + 0.45, Z_N - 0.25, Z_N + tExt, true);
    addWall(cream, -35.60, -34.65, Y_EG, Y_OG2 + 0.45, Z_N - 0.28, Z_N + tExt, true);
    addWall(cream, -30.50, -29.80, Y_EG, Y_OG2 + 0.45, Z_N - 0.24, Z_N + tExt, true);
    // EG & 1.OG West Wing windows (Photo 2 twilight view exact rhythm: wide bay + 2 tall bays!)
    for (const yL of [Y_EG, Y_OG1]) {
      const yNext = yL === Y_EG ? Y_OG1 : Y_OG2;
      addMultiPaneWindowX(X_W + 1.15, -35.60, yL, yNext, Z_N, 0.72, 3.05, 5, 4);
      addMultiPaneWindowX(-34.65, -30.50, yL, yNext, Z_N, 0.72, 3.05, 3, 4);
      addMultiPaneWindowX(-29.80, X_C_W, yL, yNext, Z_N, 0.72, 3.05, 3, 4);
    }
    // 2.OG West Wing: 2 Curved Wrap-Around Atelier Glass Roof Bays (#1 & #2) set into the red roof!
    addCurvedAtelierBay(-44.10, -36.10, Y_OG2 + 0.35, Y_EAVE_MAIN - 0.10, Z_N + 0.25, Z_N + 2.75, 7);
    addCurvedAtelierBay(-34.20, -26.30, Y_OG2 + 0.35, Y_EAVE_MAIN - 0.10, Z_N + 0.25, Z_N + 2.75, 7);

    // 3. EAST WING (lx = +3.50 .. +26.25): 4 Equal Recessed Bays + 4 Mansard Dormers (Photos 3, 5, 8!)
    const eastStep = (X_E - X_C_E) / 4; // 5.6875 m per bay
    for (let i = 0; i < 4; i++) {
      const bx0 = X_C_E + i * eastStep;
      const bx1 = bx0 + eastStep;
      // Vertical plaster pilaster between bays
      addWall(cream, bx1 - 0.95, bx1, Y_EG, Y_EAVE_SIDE + 0.05, Z_N - 0.32, Z_N + tExt, true);
      if (i === 0) addWall(cream, bx0, bx0 + 0.65, Y_EG, Y_EAVE_SIDE + 0.05, Z_N - 0.26, Z_N + tExt, true);
      const wx0 = i === 0 ? bx0 + 0.65 : bx0;
      const wx1 = bx1 - 0.95;
      addMultiPaneWindowX(wx0, wx1, Y_EG, Y_OG1, Z_N, 0.78, 2.95, 4, 4);
      addMultiPaneWindowX(wx0, wx1, Y_OG1, Y_OG2 + 0.35, Z_N, 0.72, 3.05, 4, 4);
      // Flush rectangular 2.OG mansard dormer window (Photo 1 & 8!)
      const dCx = (wx0 + wx1) * 0.5;
      const dW = 2.15;
      batch.addCenteredBox(frameMat, dCx, Y_EAVE_SIDE + 1.55, Z_N + 0.58, dW + 0.14, 2.35, 0.16, 0.30, 0, 0);
      batch.addCenteredBox(glassMat, dCx, Y_EAVE_SIDE + 1.55, Z_N + 0.56, dW - 0.06, 2.15, 0.04, 0.30, 0, 0);
      batch.addCenteredBox(frameMat, dCx, Y_EAVE_SIDE + 1.55, Z_N + 0.56, 0.05, 2.20, 0.12, 0.30, 0, 0);
      batch.addCenteredBox(frameMat, dCx, Y_EAVE_SIDE + 1.55, Z_N + 0.56, dW, 0.05, 0.12, 0.30, 0, 0);
    }

    // =======================================================================
    // E. SOUTH COURTYARD FACADE (lz = +3.10 — Photos 9–12!)
    // =======================================================================
    // 1. PROJECTING CYLINDRICAL STAIRCASE ROTUNDA (Treppenturm, lx = -15.05 .. -6.55)
    //    Centered at (ROT_CX = -10.80, ROT_CZ = +2.85), R = 4.25 m
    //    5 curved columns of spiraling staggered multi-pane windows rising East -> West!
    const rotStartAng = -Math.PI * 0.52;
    const rotEndAng = Math.PI * 0.52;
    const rotCols = 5;
    const colSpan = (rotEndAng - rotStartAng) / rotCols;
    // Smooth solid lower drum band (EG plinth -> sill) + horizontal plaster stringcourse (Photo 10-11!)
    const lowDrumGeo = new THREE.CylinderGeometry(ROT_R_EXT, ROT_R_EXT, 2.10, 28, 1, true, rotStartAng, rotEndAng - rotStartAng);
    extraDisposables.push(lowDrumGeo);
    const lowDrum = new THREE.Mesh(lowDrumGeo, cream);
    lowDrum.position.set(ROT_CX, Y_EG + 1.05, ROT_CZ);
    lowDrum.material = cream.clone();
    lowDrum.material.side = THREE.DoubleSide;
    extraDisposables.push(lowDrum.material);
    lowDrum.castShadow = true; lowDrum.receiveShadow = true;
    group.add(lowDrum);

    // Stringcourse molding ring at y = Y_EG + 2.08
    const stringGeo = new THREE.CylinderGeometry(ROT_R_EXT + 0.08, ROT_R_EXT + 0.08, 0.14, 28, 1, false, rotStartAng, rotEndAng - rotStartAng);
    extraDisposables.push(stringGeo);
    const stringMesh = new THREE.Mesh(stringGeo, cream);
    stringMesh.position.set(ROT_CX, Y_EG + 2.08, ROT_CZ);
    group.add(stringMesh);

    // Dark cornice ring & shallow conical terracotta roof cap (Photo 10-11!)
    const corniceGeo = new THREE.CylinderGeometry(ROT_R_EXT + 0.24, ROT_R_EXT + 0.14, 0.28, 28);
    extraDisposables.push(corniceGeo);
    const corniceMesh = new THREE.Mesh(corniceGeo, frameMat);
    corniceMesh.position.set(ROT_CX, Y_EAVE_MAIN + 0.22, ROT_CZ);
    group.add(corniceMesh);

    const rotCapGeo = new THREE.ConeGeometry(ROT_R_EXT + 0.28, 1.85, 28);
    extraDisposables.push(rotCapGeo);
    const rotCapMesh = new THREE.Mesh(rotCapGeo, roofTile);
    rotCapMesh.position.set(ROT_CX, Y_EAVE_MAIN + 1.25, ROT_CZ);
    rotCapMesh.castShadow = true;
    group.add(rotCapMesh);

    // Build the 5 spiraling window columns + curved mullions + interior wall colliders around South arc!
    // Note: In Three.js CylinderGeometry, angle phi=0 is +Z (South!), +phi is +X (East!), -phi is -X (West!)
    // Photo 11: Windows are LOW on East (+phi) and RISE UPWARD toward West (-phi)!
    const spirWinSpecs = [
      // i=0: Westmost (-phi, highest!) -> i=4: Eastmost (+phi, lowest!)
      { y1a: 5.55, y1b: 9.15, y2a: 10.75, y2b: 12.65 }, // Westmost (-56 deg)
      { y1a: 4.55, y1b: 8.45, y2a: 9.85,  y2b: 12.65 }, // Mid-West (-28 deg)
      { y1a: 3.65, y1b: 7.75, y2a: 8.95,  y2b: 12.65 }, // Center South (0 deg)
      { y1a: 2.95, y1b: 6.95, y2a: 7.95,  y2b: 12.65 }, // Mid-East (+28 deg)
      { y1a: 2.35, y1b: 5.75, y2a: 6.95,  y2b: 12.55 }  // Eastmost (+56 deg)
    ];
    for (let i = 0; i < rotCols; i++) {
      const a0 = rotStartAng + i * colSpan;
      const a1 = a0 + colSpan;
      const am = (a0 + a1) * 0.5;
      const sp = spirWinSpecs[i];
      // Vertical plaster piers flanking each window column
      for (const pierA of (i === rotCols - 1 ? [a0, a1] : [a0])) {
        const px = ROT_CX + Math.sin(pierA) * (ROT_R_EXT - 0.14);
        const pz = ROT_CZ + Math.cos(pierA) * (ROT_R_EXT - 0.14);
        batch.addCenteredBox(cream, px, (Y_EG + 2.0 + Y_EAVE_MAIN + 0.15) * 0.5, pz, 0.54, Y_EAVE_MAIN - Y_EG - 1.85, 0.36, 0, pierA, 0);
      }
      // Solid cream spandrel segments below lower win, between lower & upper win, and above upper win
      const chordW = 2 * ROT_R_EXT * Math.sin(colSpan * 0.5) - 0.32;
      const wx = ROT_CX + Math.sin(am) * (ROT_R_EXT - 0.16);
      const wz = ROT_CZ + Math.cos(am) * (ROT_R_EXT - 0.16);
      const spans = [
        [Y_EG + 2.05, sp.y1a],
        [sp.y1b, sp.y2a],
        [sp.y2b, Y_EAVE_MAIN + 0.15]
      ];
      for (const [ya, yb] of spans) {
        if (yb - ya > 0.08) {
          batch.addCenteredBox(cream, wx, (ya + yb) * 0.5, wz, chordW + 0.14, yb - ya, 0.34, 0, am, 0);
        }
      }
      // Two tall multi-pane dark-framed spiraling windows in this curved bay
      for (const [wa, wb] of [[sp.y1a, sp.y1b], [sp.y2a, sp.y2b]]) {
        const wh = wb - wa;
        const wm = (wa + wb) * 0.5;
        batch.addCenteredBox(glassMat, wx, wm, wz, chordW - 0.06, wh - 0.06, 0.04, 0, am, 0);
        batch.addCenteredBox(frameMat, wx, wa + 0.04, wz, chordW, 0.08, 0.12, 0, am, 0);
        batch.addCenteredBox(frameMat, wx, wb - 0.04, wz, chordW, 0.08, 0.12, 0, am, 0);
        // Center vertical mullion & horizontal panes
        batch.addCenteredBox(frameMat, wx, wm, wz, 0.045, wh, 0.09, 0, am, 0);
        const nH = Math.max(2, Math.round(wh / 0.85));
        for (let r = 1; r < nH; r++) {
          batch.addCenteredBox(frameMat, wx, wa + (wh * r) / nH, wz, chordW, 0.032, 0.08, 0, am, 0);
        }
      }
      // Curved outer rotunda wall collider (prevents walking out through curved drum windows!)
      const colX = ROT_CX + Math.sin(am) * (ROT_R_IN + 0.14);
      const colZ = ROT_CZ + Math.cos(am) * (ROT_R_IN + 0.14);
      const tx = Math.cos(am), tz = -Math.sin(am);
      regOrientedCollider(colX, colZ, chordW * 0.62, 0.22, tx, tz, Y_EG, Y_EAVE_MAIN + 0.2);
    }

    // 2. SOUTH WALL WEST OF ROTUNDA (lx = -38.40 .. -15.05, lz = +3.10 — Photos 9–11 & PDF p. 38!)
    // Accessible Wheelchair Ramp leading directly to the South Accessible Double Door at lx = -18.50!
    addRamp(-27.20, -20.10, Z_S + 0.25, Z_S + 2.05, 0.0, Y_EG, 'u');
    addSlab(mats.concrete, -20.20, -16.80, Z_S, Z_S + 2.15, Y_EG, 0.24, true, true, false);
    // Safety handrail along outer south edge of accessible landing
    batch.addBox(mats.steel, -20.15, -16.85, Y_EG + 0.88, Y_EG + 0.94, Z_S + 2.05, Z_S + 2.12);
    batch.addBox(mats.steel, -16.88, -16.82, Y_EG, Y_EG + 0.94, Z_S + 0.05, Z_S + 2.10);

    // South Accessible Double Door (lx = -18.50, opens directly into Main Elevator Lobby!)
    addWall(cream, -17.35, X_AXIS - 4.25, Y_EG, Y_EAVE_MAIN, Z_S - tExt * 0.5, Z_S + tExt * 0.5, true);
    addWall(cream, -19.65, -17.35, Y_EG + 3.40, Y_OG1, Z_S - tExt * 0.5, Z_S + tExt * 0.5, true);
    batch.addBox(frameMat, -19.60, -17.40, Y_EG + 2.65, Y_EG + 3.40, Z_S - 0.06, Z_S + 0.06);
    batch.addBox(glassMat, -19.54, -17.46, Y_EG + 2.70, Y_EG + 3.35, Z_S - 0.02, Z_S + 0.02);
    addDoor({
      x: -18.50, y: Y_EG, z: Z_S,
      width: 2.20, height: 2.65, double: true, axis: 'x',
      mat: frameMat, swingSign: -1,
      label: 'Barrierefreier Südeingang (Aufzug)'
    });
    addWallSign(-18.50, Y_EG + 3.65, Z_S + 0.28, 0, '#1e60ad', '#ffffff', 'BARRIEREFREIER ZUGANG', 'Aufzug KG · EG · 1.OG · 2.OG', 2.4, 0.54);
    // Tall staircase window & paired attic windows above South Accessible Door (Photo 11!)
    addMultiPaneWindowX(-19.50, -17.50, Y_OG1, Y_OG2 + 1.80, Z_S, 0.65, 4.35, 3, 6);
    addWall(cream, -19.65, -17.35, Y_OG2 + 1.80, Y_EAVE_MAIN, Z_S - tExt * 0.5, Z_S + tExt * 0.5, true);
    // Second grey double door at lx = -23.50 + West courtyard studio windows
    addMultiPaneWindowX(-24.50, -22.50, Y_EG, Y_OG1, Z_S, 0.05, 3.25, 2, 4);
    addWall(cream, -22.50, -19.65, Y_EG, Y_EAVE_MAIN, Z_S - tExt * 0.5, Z_S + tExt * 0.5, true);
    addMultiPaneWindowX(-38.40, -24.50, Y_EG, Y_OG1, Z_S, 0.80, 2.65, 6, 3);
    addMultiPaneWindowX(-38.40, -22.50, Y_OG1, Y_OG2, Z_S, 0.80, 2.75, 6, 4);
    addMultiPaneWindowX(-38.40, -22.50, Y_OG2, Y_EAVE_MAIN - 0.35, Z_S, 0.85, 1.95, 6, 2);
    // Narrow far-west tip South & West walls (lx = -46.30 .. -38.40)
    addWall(cream, X_W_STEP - tExt * 0.5, X_W_STEP + tExt * 0.5, Y_EG, Y_EAVE_MAIN - 0.35, Z_S_WEST, Z_S, true);
    addMultiPaneWindowX(X_W, X_W_STEP, Y_EG, Y_OG1, Z_S_WEST, 0.80, 2.65, 4, 3);
    addMultiPaneWindowX(X_W, X_W_STEP, Y_OG1, Y_OG2, Z_S_WEST, 0.80, 2.75, 4, 4);
    addMultiPaneWindowX(X_W, X_W_STEP, Y_OG2, Y_EAVE_MAIN - 0.35, Z_S_WEST, 0.85, 1.95, 4, 2);
    // Far-West End Facade (lx = -46.30)
    addMultiPaneWindowZ(Z_N, Z_S_WEST, Y_EG, Y_OG1, X_W, 0.80, 2.75, 4, 4);
    addMultiPaneWindowZ(Z_N, Z_S_WEST, Y_OG1, Y_OG2, X_W, 0.80, 2.85, 4, 4);
    addMultiPaneWindowZ(Z_N, Z_S_WEST, Y_OG2, Y_EAVE_MAIN - 0.35, X_W, 0.85, 2.15, 4, 3);

    // 3. SOUTH WALL EAST OF ROTUNDA (lx = -6.55 .. +14.80, lz = +3.10 — Photos 9, 11, 12!)
    // Solid piers + stacked windows immediately East of Rotunda (lx = -6.55 .. +0.80)
    addWall(cream, X_AXIS + 4.25, -5.20, Y_EG, Y_EAVE_MAIN, Z_S - tExt * 0.5, Z_S + tExt * 0.5, true);
    addMultiPaneWindowX(-5.20, -2.80, Y_EG, Y_OG1, Z_S, 0.80, 2.40, 3, 3);
    addMultiPaneWindowX(-5.20, -2.80, Y_OG1, Y_ZG2, Z_S, 0.45, 1.55, 3, 2);
    addMultiPaneWindowX(-5.20, -2.80, Y_ZG2, Y_OG2, Z_S, 0.45, 1.55, 3, 2);
    addMultiPaneWindowX(-5.20, -2.80, Y_OG2, Y_EAVE_MAIN, Z_S, 1.40, 1.35, 2, 2);
    addWall(cream, -2.80, +0.90, Y_EG, Y_EAVE_MAIN, Z_S - tExt * 0.5, Z_S + tExt * 0.5, true);
    // Basement lightwell safety railing along ground outside lx = -5.6..-1.0 (Photo 11!)
    batch.addBox(mats.darkMetal, -5.60, -1.00, 0.0, 0.12, Z_S + 0.15, Z_S + 1.05);
    batch.addBox(mats.steel, -5.60, -1.00, 0.88, 0.94, Z_S + 1.02, Z_S + 1.08);
    batch.addBox(mats.steel, -5.60, -5.54, 0.0, 0.94, Z_S + 0.10, Z_S + 1.08);
    batch.addBox(mats.steel, -1.06, -1.00, 0.0, 0.94, Z_S + 0.10, Z_S + 1.08);

    // PROJECTING RECTANGULAR EG ERKER + METAL-RAILED 1.OG BALCONY (lx = +0.90 .. +4.30, Photo 11!)
    batch.addBox(trav, +0.85, +4.35, -0.4, Y_EG + 0.10, Z_S, Z_S + 1.48);
    addMultiPaneWindowX(+0.90, +4.30, Y_EG, Y_OG1 - 0.15, Z_S + 1.28, 0.78, 2.30, 3, 3);
    addWall(cream, +0.90, +1.25, Y_EG, Y_OG1 - 0.15, Z_S, Z_S + 1.45, true);
    addWall(cream, +3.95, +4.30, Y_EG, Y_OG1 - 0.15, Z_S, Z_S + 1.45, true);
    // Erker roof = 1.OG balcony deck + dark grey vertical-bar railing (Photo 11!)
    batch.addBox(trav, +0.82, +4.38, Y_OG1 - 0.22, Y_OG1 + 0.02, Z_S, Z_S + 1.54);
    batch.addBox(frameMat, +0.88, +4.32, Y_OG1 + 0.92, Y_OG1 + 0.98, Z_S + 1.46, Z_S + 1.52);
    batch.addBox(frameMat, +0.88, +0.94, Y_OG1 + 0.02, Y_OG1 + 0.98, Z_S, Z_S + 1.52);
    batch.addBox(frameMat, +4.26, +4.32, Y_OG1 + 0.02, Y_OG1 + 0.98, Z_S, Z_S + 1.52);
    for (let bx = +1.10; bx <= +4.10; bx += 0.24) {
      batch.addBox(frameMat, bx - 0.018, bx + 0.018, Y_OG1 + 0.02, Y_OG1 + 0.94, Z_S + 1.47, Z_S + 1.51);
    }
    // 1.OG French balcony door + 2.ZG & 2.OG windows above Erker
    addMultiPaneWindowX(+1.40, +3.80, Y_OG1, Y_ZG2, Z_S, 0.05, 1.95, 2, 3);
    addMultiPaneWindowX(+1.20, +4.00, Y_ZG2, Y_OG2, Z_S, 0.45, 1.55, 3, 2);
    addMultiPaneWindowX(+1.50, +3.70, Y_OG2, Y_EAVE_MAIN, Z_S, 1.40, 1.35, 2, 2);
    addWall(cream, +4.30, +6.85, Y_EG, Y_EAVE_MAIN, Z_S - tExt * 0.5, Z_S + tExt * 0.5, true);

    // SOUTH COURTYARD EAST ENTRANCE DOOR (lx = +8.00) + 4 Limestone Steps (Photo 11 & PDF p. 38!)
    addStairFlight(+6.40, +9.60, Z_S + 1.45, Z_S + 0.05, 0.0, Y_EG, 'v', trav);
    addDoor({
      x: +8.00, y: Y_EG, z: Z_S,
      width: 2.10, height: 2.55, double: true, axis: 'x',
      mat: frameMat, swingSign: -1,
      label: 'Südeingang Hof (Osttreppenhaus)'
    });
    // Solid cream stairwell wall (lx = +6.85 .. +14.80) pierced visually by the ICONIC DIAGONAL PARALLELOGRAM WINDOWS!
    addWall(cream, +6.85, +9.15, Y_EG + 2.55, Y_EAVE_MAIN, Z_S - tExt * 0.5, Z_S + tExt * 0.5, true);
    addWall(cream, +9.15, X_L_W, Y_EG, Y_EAVE_MAIN, Z_S - tExt * 0.5, Z_S + tExt * 0.5, true);
    // Iconic Bauhaus Diagonal Parallelogram Staircase Windows (exact Photo 11 layout!)
    //   1. Lower-right single slanted window (lx = +10.2..+11.9, y = 2.0..4.4)
    addDiagonalWindowX(+10.20, +11.90, Y_EG + 1.45, Y_EG + 2.30, 1.75, Z_S + 0.23, 2, 2);
    //   2. Three ascending staggered diagonal windows (mid-level, climbing up-right!)
    addDiagonalWindowX(+8.20,  +9.40,  Y_EG + 4.30, Y_EG + 4.95, 1.65, Z_S + 0.23, 1, 2);
    addDiagonalWindowX(+9.65,  +10.85, Y_EG + 5.05, Y_EG + 5.70, 1.75, Z_S + 0.23, 1, 2);
    addDiagonalWindowX(+11.10, +12.30, Y_EG + 5.80, Y_EG + 6.45, 1.75, Z_S + 0.23, 1, 2);
    //   3. Tall upper wide window with diagonally sloped bottom sill!
    addDiagonalWindowX(+9.40,  +11.75, Y_EG + 8.35, Y_EG + 9.55, 3.15, Z_S + 0.23, 3, 4);

    // =======================================================================
    // F. EAST RETURN L-WING (lx = +14.80 .. +26.25, lz = +3.10 .. +13.25)
    //    Photos 7, 8, 9: Steep Mansard, Giant Glass Skylight & Sculpted Jugendstil Gable Cheeks!
    // =======================================================================
    // West courtyard face (lx = +14.80, Photo 9!)
    addMultiPaneWindowZ(Z_S + 0.6, Z_L_S - 1.2, Y_EG, Y_OG1, X_L_W, 0.25, 3.35, 4, 4);
    addMultiPaneWindowZ(Z_S + 0.6, Z_L_S - 1.2, Y_OG1, Y_OG2 + 0.35, X_L_W, 0.72, 3.05, 4, 4);
    // South end wall (lz = +13.25) with bold smooth cream Jugendstil corner cheek (Photo 9!)
    addWall(cream, X_L_W - 0.15, X_E + 0.15, Y_EG, Y_EAVE_SIDE + 0.20, Z_L_S - tExt, Z_L_S, true);
    // East outer wall (lx = +26.25)
    addMultiPaneWindowZ(Z_B_S, Z_L_S - 0.6, Y_EG, Y_OG1, X_E, 0.78, 2.95, 4, 4);
    addMultiPaneWindowZ(Z_B_S, Z_L_S - 0.6, Y_OG1, Y_OG2 + 0.35, X_E, 0.72, 3.05, 4, 4);
    // Upper East wall of GS 8A above GS 8B annex (lx = +26.25, lz = -13.10 .. -0.35)
    addWall(cream, X_E - tExt * 0.5, X_E + tExt * 0.5, Y_OG2 - 0.5, Y_EAVE_SIDE + 0.3, Z_N, Z_B_S, true);
    // 2.OG East Return L-Wing gable wall & mansard skylight walls
    addWall(cream, X_L_W, X_L_W + tExt, Y_OG2, Y_EAVE_MAIN - 0.2, Z_S, Z_L_S, true);
    addWall(cream, X_E - tExt, X_E, Y_OG2, Y_EAVE_MAIN - 0.2, Z_S, Z_L_S, true);
    // Sculpted Art-Nouveau / Jugendstil Stepped Parapet Gable Cheeks on North-East & South-East peaks (Photo 8!)
    for (const gz of [Z_N + 0.35, Z_L_S - 0.35]) {
      const gShape = new THREE.Shape();
      const gw = (X_E - X_L_W) * 0.5;
      gShape.moveTo(-gw - 0.25, 0);
      gShape.lineTo(-gw - 0.25, 1.3);
      gShape.lineTo(-gw * 0.68, 3.6);
      gShape.lineTo(-gw * 0.40, 4.9);
      gShape.lineTo(-gw * 0.12, 4.9);
      gShape.lineTo(0, 5.25);
      gShape.lineTo(gw * 0.12, 4.9);
      gShape.lineTo(gw * 0.40, 4.9);
      gShape.lineTo(gw * 0.68, 3.6);
      gShape.lineTo(gw + 0.25, 1.3);
      gShape.lineTo(gw + 0.25, 0);
      gShape.closePath();
      const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.44, bevelEnabled: false });
      gGeo.translate((X_L_W + X_E) * 0.5, Y_EAVE_SIDE, gz - 0.22);
      extraDisposables.push(gGeo);
      const gMesh = new THREE.Mesh(gGeo, cream);
      gMesh.castShadow = true; gMesh.receiveShadow = true;
      group.add(gMesh);
      // Triple-fluted Jugendstil crest relief pillars on peak (Photo 8!)
      for (const ox of [-0.45, 0, 0.45]) {
        batch.addBox(mats.bauhausRelief, (X_L_W + X_E) * 0.5 + ox - 0.11, (X_L_W + X_E) * 0.5 + ox + 0.11, Y_EAVE_SIDE + 4.35, Y_EAVE_SIDE + 5.15, gz - 0.30, gz + 0.30);
      }
    }

    // =======================================================================
    // G. EAST ANNEX GS 8B (lx = +26.25 .. +46.40, lz = -11.60 .. -0.35)
    //    Low 2-story dark-roofed annex extending East to Marienstraße (OSM v22-v30)
    // =======================================================================
    const Y_8B_TOP = Y_OG1 + 4.05;
    addMultiPaneWindowX(X_E + 0.4, X_B_E - 0.4, Y_EG, Y_OG1, Z_B_N, 0.85, 2.35, 8, 3);
    addMultiPaneWindowX(X_E + 0.4, X_B_E - 0.4, Y_OG1, Y_8B_TOP, Z_B_N, 0.85, 2.15, 8, 3);
    addMultiPaneWindowX(X_E + 0.4, X_B_E - 0.4, Y_EG, Y_OG1, Z_B_S, 0.85, 2.35, 8, 3);
    addMultiPaneWindowX(X_E + 0.4, X_B_E - 0.4, Y_OG1, Y_8B_TOP, Z_B_S, 0.85, 2.15, 8, 3);
    addMultiPaneWindowZ(Z_B_N, Z_B_S, Y_EG, Y_OG1, X_B_E, 0.85, 2.35, 4, 3);
    addMultiPaneWindowZ(Z_B_N, Z_B_S, Y_OG1, Y_8B_TOP, X_B_E, 0.85, 2.15, 4, 3);
    // Dark flat/zinc roof cap over GS 8B (visible bottom-left of Photo 8!)
    batch.addBox(mats.darkSlateRoof, X_E - 0.1, X_B_E + 0.25, Y_8B_TOP, Y_8B_TOP + 0.42, Z_B_N - 0.25, Z_B_S + 0.25);

    // =======================================================================
    // H. TERRACOTTA TILED ROOFS + GIANT L-WING SKYLIGHT + OCTAGONAL VERDIGRIS CUPOLA!
    // =======================================================================
    // Helper: Pitched / Mansard roof prism along X
    function addPitchedRoofX(x0, x1, zNorth, zSouth, yEave, yRidge, zRidge, mat = roofTile) {
      const shape = new THREE.Shape();
      // 2D shape in (Z, Y) then extruded along X
      shape.moveTo(zNorth - 0.25, yEave);
      shape.lineTo(zRidge, yRidge);
      shape.lineTo(zSouth + 0.25, yEave);
      shape.closePath();
      const rGeo = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false });
      rGeo.rotateY(-Math.PI / 2); // shape +X (-> +Z), extrude +Z (-> -X), so translate +x1!
      rGeo.translate(x1, 0, 0);
      extraDisposables.push(rGeo);
      const rMesh = new THREE.Mesh(rGeo, mat);
      rMesh.castShadow = true; rMesh.receiveShadow = true;
      group.add(rMesh);
    }

    // 1. Center Pavilion Terracotta Roof (taller ridge y = 15.70, behind the 3 curved glass bays!)
    addPitchedRoofX(X_C_W - 0.15, X_C_E + 0.15, Z_N + 2.45, Z_S + 0.15, Y_EAVE_MAIN + 0.12, Y_RIDGE_MAIN, -4.60);
    // Narrow terracotta strips between the 3 Center curved glass bays
    for (const [px0, px1] of pylonRanges) {
      batch.addCenteredBox(roofTile, (px0 + px1) * 0.5, Y_EAVE_MAIN + 0.35, Z_N + 1.35, px1 - px0 + 0.2, 0.26, 2.75, 0.36, 0, 0);
    }

    // 2. West Wing Terracotta Roof (slightly lower ridge y = 14.65, wraps around 2 West curved glass bays!)
    addPitchedRoofX(X_W - 0.15, X_C_W + 0.15, Z_N + 2.30, Z_S + 0.10, Y_EAVE_MAIN - 0.30, Y_RIDGE_WEST, -4.90);
    // Steep lower red tile strips flanking the 2 West curved glass bays
    for (const [wx0, wx1] of [[X_W - 0.1, -44.05], [-36.15, -34.15], [-26.35, X_C_W + 0.1]]) {
      batch.addCenteredBox(roofTile, (wx0 + wx1) * 0.5, Y_OG2 + 1.75, Z_N + 1.25, wx1 - wx0, 3.85, 0.24, 0.58, 0, 0);
    }
    // Small hipped West Rear attic turret roof seen in Photo 11 left!
    batch.addBox(cream, -26.4, -21.8, Y_EAVE_MAIN - 0.4, Y_EAVE_MAIN + 1.55, Z_S - 3.6, Z_S + 0.05);
    const wTurGeo = new THREE.ConeGeometry(3.45, 1.65, 4);
    wTurGeo.rotateY(Math.PI / 4);
    extraDisposables.push(wTurGeo);
    const wTur = new THREE.Mesh(wTurGeo, roofTile);
    wTur.position.set(-24.1, Y_EAVE_MAIN + 2.35, Z_S - 1.8);
    group.add(wTur);

    // 3. East Wing Terracotta Mansard Roof (lx = +3.50 .. +26.25, steep red mansard + 4 dormers — Photo 8!)
    const mansShape = new THREE.Shape();
    mansShape.moveTo(Z_N - 0.25, Y_EAVE_SIDE);
    mansShape.lineTo(Z_N + 1.30, Y_EAVE_MAIN - 0.20);
    mansShape.lineTo(-4.80, Y_RIDGE_EAST);
    mansShape.lineTo(Z_S + 0.20, Y_EAVE_MAIN - 0.20);
    mansShape.lineTo(Z_S + 0.25, Y_EAVE_SIDE);
    mansShape.closePath();
    const eRoofGeo = new THREE.ExtrudeGeometry(mansShape, { depth: X_E - X_C_E + 0.1, bevelEnabled: false });
    eRoofGeo.rotateY(-Math.PI / 2);
    eRoofGeo.translate(X_E + 0.05, 0, 0);
    extraDisposables.push(eRoofGeo);
    const eRoof = new THREE.Mesh(eRoofGeo, roofTile);
    eRoof.castShadow = true; eRoof.receiveShadow = true;
    group.add(eRoof);

    // 4. East Return L-Wing Terracotta Mansard Roof (running N-S) + Giant Glass Studio Skylight (Photo 8!)
    const lMans = new THREE.Shape();
    const lwHalf = (X_E - X_L_W) * 0.5;
    lMans.moveTo(-lwHalf - 0.20, Y_EAVE_SIDE);
    lMans.lineTo(-lwHalf + 1.15, Y_EAVE_MAIN - 0.15);
    lMans.lineTo(0, Y_RIDGE_EAST + 0.15);
    lMans.lineTo(lwHalf - 1.15, Y_EAVE_MAIN - 0.15);
    lMans.lineTo(lwHalf + 0.20, Y_EAVE_SIDE);
    lMans.closePath();
    const lRoofGeo = new THREE.ExtrudeGeometry(lMans, { depth: Z_L_S - Z_S + 1.2, bevelEnabled: false });
    lRoofGeo.translate((X_L_W + X_E) * 0.5, 0, Z_S - 1.0);
    extraDisposables.push(lRoofGeo);
    const lRoof = new THREE.Mesh(lRoofGeo, roofTile);
    lRoof.castShadow = true; lRoof.receiveShadow = true;
    group.add(lRoof);
    // Giant sloped glass roof skylight on East slope of L-wing (Photo 8!)
    batch.addCenteredBox(glassMat, X_E - 2.65, Y_EAVE_MAIN + 0.72, (Z_S + Z_L_S) * 0.5, 4.10, 0.08, 7.20, 0, 0, -0.32);
    for (let sz = Z_S + 1.5; sz <= Z_L_S - 1.4; sz += 0.72) {
      batch.addCenteredBox(frameMat, X_E - 2.65, Y_EAVE_MAIN + 0.76, sz, 4.20, 0.09, 0.06, 0, 0, -0.32);
    }

    // 5. ICONIC OCTAGONAL VERDIGRIS COPPER CUPOLA ("Dachreiter", centered at X_AXIS = -10.80 — Photos 1-6, 8!)
    const cupX = X_AXIS, cupZ = -4.60, cupBaseY = Y_RIDGE_MAIN - 0.35;
    const cupBaseGeo = new THREE.CylinderGeometry(1.78, 1.88, 1.45, 8);
    const cupLouvGeo = new THREE.CylinderGeometry(1.66, 1.66, 1.15, 8);
    const cupEaveGeo = new THREE.CylinderGeometry(2.05, 1.92, 0.22, 8);
    const cupDomeGeo = new THREE.CylinderGeometry(0.65, 1.98, 0.78, 8);
    extraDisposables.push(cupBaseGeo, cupLouvGeo, cupEaveGeo, cupDomeGeo);
    const cupBase = new THREE.Mesh(cupBaseGeo, mats.verdigrisCopper);
    cupBase.position.set(cupX, cupBaseY + 0.72, cupZ);
    cupBase.castShadow = true;
    const cupLouv = new THREE.Mesh(cupLouvGeo, mats.darkSlateRoof);
    cupLouv.position.set(cupX, cupBaseY + 1.95, cupZ);
    const cupEave = new THREE.Mesh(cupEaveGeo, mats.verdigrisCopper);
    cupEave.position.set(cupX, cupBaseY + 2.58, cupZ);
    const cupDome = new THREE.Mesh(cupDomeGeo, mats.verdigrisCopper);
    cupDome.position.set(cupX, cupBaseY + 3.05, cupZ);
    cupDome.castShadow = true;
    group.add(cupBase, cupLouv, cupEave, cupDome);
    // 8 copper corner pilasters framing the dark louvers
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      batch.addCenteredBox(mats.verdigrisCopper, cupX + Math.sin(a) * 1.72, cupBaseY + 1.95, cupZ + Math.cos(a) * 1.72, 0.22, 1.25, 0.22, 0, a, 0);
    }

    // =======================================================================
    // I. GRAND FOYER ARTWORKS (PHOTO 13): RODIN "EVA" + JOOST SCHMIDT RELIEF!
    // =======================================================================
    // 1. JOOST SCHMIDT 3D GEOMETRIC PLASTER BAS-RELIEF + WHITE RIBBED CAST-IRON RADIATOR
    //    Mounted on East wall of Entrance Foyer (lx = -6.95, facing West -X into foyer, Photo 13 left!)
    const relX = X_AXIS + 3.85; // lx = -6.95 (East wall of North Entrance Foyer, immediately left of Main Portal!)
    const relZ = -6.80;
    // Recessed backing wall panel in North Foyer (keeps EG East-West accessible corridor lz=-4.35..-1.50 100% clear!)
    addWall(mats.intWall, relX, relX + 0.26, Y_EG, Y_OG1, -8.45, -5.15, true);
    // Warm ochre-cream relief backing slab (2.35 m wide x 2.85 m tall)
    batch.addBox(mats.bauhausRelief, relX - 0.10, relX, Y_EG + 1.18, Y_EG + 4.02, relZ - 1.18, relZ + 1.18);
    // Sculptural Bauhaus geometric elements matching Joost Schmidt's iconic 1923 relief (Photo 13!):
    batch.addBox(mats.bauhausRelief, relX - 0.20, relX - 0.08, Y_EG + 2.60, Y_EG + 3.92, relZ - 0.22, relZ + 0.36); // tall central vertical prism
    batch.addBox(mats.bauhausRelief, relX - 0.26, relX - 0.08, Y_EG + 1.85, Y_EG + 1.97, relZ - 1.12, relZ + 0.45); // crisp horizontal shelf bar
    batch.addCenteredBox(mats.bauhausRelief, relX - 0.22, Y_EG + 2.55, relZ + 0.05, 0.20, 0.68, 0.56, 0.42, 0, 0);  // central faceted wedge
    batch.addBox(mats.bauhausRelief, relX - 0.16, relX - 0.08, Y_EG + 1.26, Y_EG + 1.85, relZ - 0.25, relZ + 0.68); // lower sweeping geometric curve base
    const relSphGeo = new THREE.SphereGeometry(0.16, 14, 12);
    const relDiskGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.09, 18);
    relDiskGeo.rotateZ(Math.PI / 2);
    extraDisposables.push(relSphGeo, relDiskGeo);
    const relSph = new THREE.Mesh(relSphGeo, mats.castStone);
    relSph.position.set(relX - 0.17, Y_EG + 2.26, relZ - 0.24); // signature recessed sphere!
    const relDisk1 = new THREE.Mesh(relDiskGeo, mats.bauhausRelief);
    relDisk1.position.set(relX - 0.14, Y_EG + 3.22, relZ - 0.42);
    const relDisk2 = new THREE.Mesh(relDiskGeo, mats.bauhausRelief);
    relDisk2.position.set(relX - 0.14, Y_EG + 3.16, relZ + 0.66);
    relDisk2.scale.set(1, 0.72, 0.72);
    group.add(relSph, relDisk1, relDisk2);

    // White 18-Fin Ribbed Cast-Iron Radiator directly beneath the Joost Schmidt relief (Photo 13!)
    batch.addBox(frameMat, relX - 0.26, relX, Y_EG + 1.06, Y_EG + 1.12, relZ - 1.14, relZ + 1.14); // dark radiator shelf top
    for (let f = 0; f < 18; f++) {
      const fz = relZ - 1.02 + (2.04 * f) / 17;
      batch.addBox(mats.radiatorWhite, relX - 0.24, relX - 0.06, Y_EG + 0.16, Y_EG + 1.02, fz - 0.032, fz + 0.032);
    }
    batch.addBox(mats.radiatorWhite, relX - 0.18, relX - 0.12, Y_EG + 0.24, Y_EG + 0.30, relZ - 1.05, relZ + 1.05);
    batch.addBox(mats.radiatorWhite, relX - 0.18, relX - 0.12, Y_EG + 0.90, Y_EG + 0.96, relZ - 1.05, relZ + 1.05);

    // 2. AUGUSTE RODIN "EVA" DARK PATINATED BRONZE STATUE ON CYLINDRICAL STONE PEDESTAL (Photos 13 & 14!)
    const evaX = SCX;
    const evaZ = SCZ - 0.10;
    const evaGroup = new THREE.Group();
    evaGroup.position.set(evaX, Y_EG, evaZ);
    evaGroup.rotation.y = Math.PI + 0.18; // faces visitors entering from North Main Portal!
    // Smooth cylindrical pale limestone pedestal (r = 0.44, h = 0.82) + bronze plinth (top y = 0.94)
    const pedGeo = new THREE.CylinderGeometry(0.44, 0.46, 0.82, 24);
    const baseBronGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.12, 16);
    extraDisposables.push(pedGeo, baseBronGeo);

    const ped = new THREE.Mesh(pedGeo, trav);
    ped.position.y = 0.41; ped.castShadow = true; ped.receiveShadow = true;
    const bBron = new THREE.Mesh(baseBronGeo, mats.rodinBronze);
    bBron.position.y = 0.88; bBron.castShadow = true;
    evaGroup.add(ped, bBron);

    const fkStatueBuilder = (typeof window !== 'undefined') && (
      window.buildFigurenkammerStatue ||
      (window.WeimarFigurenkammerEngine && window.WeimarFigurenkammerEngine.buildFigurenkammerStatue)
    );
    if (typeof fkStatueBuilder === 'function') {
      // Static single-material Rodin bronze Figurenkammer mannequin in Eva's iconic bowed-head, folded-arms pose
      const evaStatue = fkStatueBuilder(THREE, {
        id: 'rodin_eva_bauhaus',
        material: mats.rodinBronze,
        targetHeight: 1.66,
        spec: {
          frame: 'feminine',
          coatKind: 'none',
          under: 'none',
          legs: 'shorts',
          shoes: 'barefoot',
          wrap: 'none',
          hairStyle: 'bun',
          headwear: 'none',
          neckwear: 'none',
          face: 'none',
          prop: 'none'
        },
        pose: {
          torso: { x: 0.14, y: 0.06, z: -0.04 },
          head: { x: 0.44, y: -0.10, z: 0.06 },
          armL: { x: -1.36, y: 0.34, z: 0.56 },
          armR: { x: -1.48, y: -0.32, z: -0.52 },
          legL: { x: -0.10, z: 0.04 },
          legR: { x: 0.14, z: -0.05 }
        }
      });
      evaStatue.position.set(0, 0.94, 0);
      evaGroup.add(evaStatue);
    } else {
      const legLGeo = new THREE.CylinderGeometry(0.085, 0.065, 0.78, 12);
      const legRGeo = new THREE.CylinderGeometry(0.085, 0.062, 0.76, 12);
      const hipGeo = new THREE.SphereGeometry(0.17, 14, 12);
      const torsoGeo = new THREE.CylinderGeometry(0.16, 0.13, 0.48, 14);
      const shldGeo = new THREE.SphereGeometry(0.16, 12, 10);
      const headGeo = new THREE.SphereGeometry(0.115, 14, 12);
      const armGeo = new THREE.CylinderGeometry(0.052, 0.044, 0.44, 10);
      extraDisposables.push(legLGeo, legRGeo, hipGeo, torsoGeo, shldGeo, headGeo, armGeo);
      const legL = new THREE.Mesh(legLGeo, mats.rodinBronze);
      legL.position.set(-0.08, 1.30, 0.02); legL.rotation.z = 0.07; legL.rotation.x = -0.06;
      const legR = new THREE.Mesh(legRGeo, mats.rodinBronze);
      legR.position.set(0.09, 1.29, -0.04); legR.rotation.z = -0.10; legR.rotation.x = 0.12;
      const hip = new THREE.Mesh(hipGeo, mats.rodinBronze);
      hip.position.set(0.01, 1.66, 0); hip.scale.set(1.05, 0.88, 0.88);
      const torso = new THREE.Mesh(torsoGeo, mats.rodinBronze);
      torso.position.set(0.0, 1.94, 0.03); torso.rotation.x = 0.16;
      const shld = new THREE.Mesh(shldGeo, mats.rodinBronze);
      shld.position.set(0.0, 2.18, 0.08); shld.scale.set(1.25, 0.65, 0.82);
      const head = new THREE.Mesh(headGeo, mats.rodinBronze);
      head.position.set(0.0, 2.34, 0.14); head.rotation.x = 0.42;
      const armL = new THREE.Mesh(armGeo, mats.rodinBronze);
      armL.position.set(-0.14, 2.14, 0.16); armL.rotation.z = -0.78; armL.rotation.x = -0.45;
      const armR = new THREE.Mesh(armGeo, mats.rodinBronze);
      armR.position.set(0.12, 2.18, 0.18); armR.rotation.z = 0.68; armR.rotation.x = -0.58;
      for (const m of [legL, legR, hip, torso, shld, head, armL, armR]) m.castShadow = true;
      evaGroup.add(legL, legR, hip, torso, shld, head, armL, armR);
    }
    group.add(evaGroup);
    // Compact pedestal collider so player walks cleanly around Eva without clipping through her
    regWallCollider(evaX - 0.46, evaX + 0.46, Y_EG, Y_EG + 2.55, evaZ - 0.46, evaZ + 0.46);

    // =======================================================================
    // J. HENRY VAN DE VELDE TRUE ELLIPTICAL WENDELTREPPE (EG -> 1.OG -> 2.OG!)
    //    Photos 13 & 14: Sweeping cast-stone stringer, 26 radial golden-oak
    //    treads per story, dark-iron Jugendstil balusters, golden-oak handrail,
    //    wood-capped newel post, and smooth walkable sloped radial physics!
    // =======================================================================
    function buildEllipticalFlight(yStart, yEnd, thetaStart, thetaEnd, nSteps) {
      const dTheta = (thetaEnd - thetaStart) / nSteps;
      const dY = (yEnd - yStart) / nSteps;
      const rxMid = (RX_IN + RX_OUT) * 0.5;
      const rzMid = (RZ_IN + RZ_OUT) * 0.5;
      const wRad = (RX_OUT - RX_IN) * 0.5; // ~0.90 m half-width (1.80 m clear stair width!)

      for (let i = 0; i < nSteps; i++) {
        const th0 = thetaStart + i * dTheta;
        const th1 = th0 + dTheta;
        const thm = (th0 + th1) * 0.5;
        const y0 = yStart + i * dY;
        const y1 = y0 + dY;
        const ym = (y0 + y1) * 0.5;

        // Inner & outer arc endpoints
        const ix0 = SCX + Math.cos(th0) * RX_IN,  iz0 = SCZ + Math.sin(th0) * RZ_IN;
        const ix1 = SCX + Math.cos(th1) * RX_IN,  iz1 = SCZ + Math.sin(th1) * RZ_IN;
        const ox0 = SCX + Math.cos(th0) * RX_OUT, oz0 = SCZ + Math.sin(th0) * RZ_OUT;
        const ox1 = SCX + Math.cos(th1) * RX_OUT, oz1 = SCZ + Math.sin(th1) * RZ_OUT;

        // Midline tangent vector along ascending spiral
        const mx0 = SCX + Math.cos(th0) * rxMid, mz0 = SCZ + Math.sin(th0) * rzMid;
        const mx1 = SCX + Math.cos(th1) * rxMid, mz1 = SCZ + Math.sin(th1) * rzMid;
        const tx = mx1 - mx0, tz = mz1 - mz0;
        const segArc = Math.hypot(tx, tz);
        const midX = (mx0 + mx1) * 0.5, midZ = (mz0 + mz1) * 0.5;
        const yaw = Math.atan2(-tz, tx);

        // 1. Radial Golden-Oak Tread + Pale Cast-Stone Under-Slab (Photo 14 exact look!)
        const treadWidth = Math.hypot((ox0 + ox1) * 0.5 - (ix0 + ix1) * 0.5, (oz0 + oz1) * 0.5 - (iz0 + iz1) * 0.5);
        // Slightly wedge-widened box covering outer arc seamlessly
        const outerArc = Math.hypot(ox1 - ox0, oz1 - oz0);
        batch.addCenteredBox(mats.goldenOak, midX, y1 - 0.035, midZ, outerArc + 0.06, 0.07, treadWidth + 0.08, 0, yaw, 0);
        // Cast-stone riser & continuous underside soffit
        batch.addCenteredBox(mats.castStone, midX, y1 - 0.16, midZ, outerArc + 0.08, 0.22, treadWidth + 0.04, 0, yaw, 0);

        // 2. Sweeping Inner Cast-Stone Stringer Beam (Photo 13 iconic curved concrete/terrazzo ribbon!)
        const itx = ix1 - ix0, itz = iz1 - iz0;
        const inLen = Math.hypot(itx, itz);
        const inYaw = Math.atan2(-itz, itx);
        const inPitch = Math.atan2(dY, inLen);
        const imx = (ix0 + ix1) * 0.5, imz = (iz0 + iz1) * 0.5;
        batch.addCenteredBox(mats.castStone, imx, ym + 0.04, imz, inLen + 0.06, 0.34, 0.16, 0, inYaw, inPitch);

        // 3. Continuous Sweeping Golden-Oak Elliptical Handrail + Dark-Iron Top/Bottom Rail Bars!
        batch.addCenteredBox(mats.goldenOak, imx, ym + 1.00, imz, inLen + 0.06, 0.065, 0.085, 0, inYaw, inPitch);
        batch.addCenteredBox(frameMat, imx, ym + 0.92, imz, inLen + 0.05, 0.025, 0.035, 0, inYaw, inPitch);
        batch.addCenteredBox(frameMat, imx, ym + 0.24, imz, inLen + 0.05, 0.025, 0.035, 0, inYaw, inPitch);

        // 4. Slender Dark-Iron Jugendstil Vertical Balusters (2 per tread, Photo 13 & 14!)
        for (const f of [0.25, 0.75]) {
          const bx = ix0 + itx * f, bz = iz0 + itz * f;
          const by = y0 + dY * f;
          batch.addBox(frameMat, bx - 0.015, bx + 0.015, by + 0.16, by + 0.96, bz - 0.015, bz + 0.015);
        }

        // 5. Smooth Overlapping Walkable Sloped Quad (wheelchairAllowed: false, ZERO SNAGS!)
        //    Extend halfU by +0.16 m so adjacent radial segments overlap smoothly with zero gaps!
        regOrientedFloor(midX, midZ, segArc * 0.5 + 0.16, wRad + 0.14, tx, tz, y0, y1, 'u', false, 'bauhaus_stairs', false);

        // 6. Curved Inner Balustrade Collider (prevents falling into the open elliptical eye!)
        regOrientedCollider(imx, imz, inLen * 0.55, 0.12, itx, itz, y0, y1 + 1.08);
      }
    }

    // Flight 1: EG (0.55) -> 1.OG (4.85) — Starts East-Northeast (-0.22 rad), sweeps South past windows -> West -> North-West landing!
    buildEllipticalFlight(Y_EG, Y_OG1, -0.22, Math.PI * 1.34, 26);

    // Sculpted Ground-Floor Newel Post with Dark-Iron Cage & Rounded Golden-Oak Finial Cap (Photo 13 centerpiece!)
    const npX = SCX + Math.cos(-0.22) * RX_IN;
    const npZ = SCZ + Math.sin(-0.22) * RZ_IN;
    batch.addBox(mats.castStone, npX - 0.14, npX + 0.14, Y_EG, Y_EG + 0.42, npZ - 0.14, npZ + 0.14);
    batch.addBox(frameMat, npX - 0.10, npX + 0.10, Y_EG + 0.42, Y_EG + 1.02, npZ - 0.10, npZ + 0.10);
    const finialGeo = new THREE.SphereGeometry(0.11, 14, 12);
    extraDisposables.push(finialGeo);
    const finial = new THREE.Mesh(finialGeo, mats.goldenOak);
    finial.position.set(npX, Y_EG + 1.10, npZ);
    finial.scale.set(1, 1.25, 1);
    group.add(finial);
    // Smooth entry pad connecting EG mosaic foyer straight onto Flight 1 step 0
    regFloor(SCX + 1.6, SCX + 4.1, SCZ - 1.8, SCZ + 0.3, Y_EG, Y_EG, 'flat', false, 'bauhaus_floor', false);

    // Flight 2: 1.OG (4.85) -> 2.OG (9.15) — Directly 4.30 m above Flight 1 (3.95 m clear headroom everywhere!)
    buildEllipticalFlight(Y_OG1, Y_OG2, -0.18, Math.PI * 1.34, 26);

    // Helper: Curved Elliptical Balcony Gallery Railing along open elliptical eye on 1.OG (North arc) & 2.OG (Full 360°!)
    function addEllipticalBalconyRail(yLevel, thStart, thEnd, segs) {
      const dTh = (thEnd - thStart) / segs;
      for (let i = 0; i < segs; i++) {
        const a0 = thStart + i * dTh, a1 = a0 + dTh;
        const x0 = SCX + Math.cos(a0) * RX_IN, z0 = SCZ + Math.sin(a0) * RZ_IN;
        const x1 = SCX + Math.cos(a1) * RX_IN, z1 = SCZ + Math.sin(a1) * RZ_IN;
        const tx = x1 - x0, tz = z1 - z0;
        const len = Math.hypot(tx, tz);
        const yaw = Math.atan2(-tz, tx);
        const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
        // Cast-stone curb + dark-iron rails + golden-oak top handrail
        batch.addCenteredBox(mats.castStone, mx, yLevel + 0.08, mz, len + 0.04, 0.22, 0.16, 0, yaw, 0);
        batch.addCenteredBox(mats.goldenOak, mx, yLevel + 1.00, mz, len + 0.05, 0.065, 0.085, 0, yaw, 0);
        batch.addCenteredBox(frameMat, mx, yLevel + 0.92, mz, len + 0.04, 0.025, 0.035, 0, yaw, 0);
        batch.addCenteredBox(frameMat, mx, yLevel + 0.22, mz, len + 0.04, 0.025, 0.035, 0, yaw, 0);
        batch.addBox(frameMat, mx - 0.015, mx + 0.015, yLevel + 0.16, yLevel + 0.96, mz - 0.015, mz + 0.015);
        regOrientedCollider(mx, mz, len * 0.55, 0.12, tx, tz, yLevel, yLevel + 1.12);
      }
    }

    // 1.OG North Gallery Overlook Railing (between Flight 1 arrival at 1.34*PI and Flight 2 start at 1.82*PI!)
    addEllipticalBalconyRail(Y_OG1, Math.PI * 1.34, Math.PI * 1.82, 12);
    // 2.OG North & Complete Elliptical Viewing Gallery Railing (Photo 14 camera vantage overlooking Rodin Eva!)
    addEllipticalBalconyRail(Y_OG2, Math.PI * 1.34, Math.PI * 1.98, 16);

    // =======================================================================
    // K. UPPER FLOOR SLABS (1.OG, 2.ZG, 2.OG), CORRIDORS & PDF ROOM PARTITIONS
    // =======================================================================
    // Helper: Build upper floor slab around the open elliptical Wendeltreppe well AND East stair well!
    function buildUpperMainSlab(yLevel, floorMat) {
      // Far West wing (-46.3 .. -38.4, z = -13.1 .. -1.7)
      addSlab(floorMat, X_W + tExt, X_W_STEP + 0.10, Z_N + tExt, Z_S_WEST - tExt * 0.5, yLevel, 0.26, true, true, false);
      // West main block (-38.4 .. SCX - 3.9, full depth)
      addSlab(floorMat, X_W_STEP, SCX - 3.9, Z_N + tExt, Z_S - tExt * 0.5, yLevel, 0.26, true, true, false);
      // North side across stairwell (SCX - 3.9 .. SCX + 3.9, North studios + North landing gallery down to z = +0.89!)
      addSlab(mats.terrazzo, SCX - 3.9, SCX + 3.9, Z_N + tExt, SCZ - RZ_IN - 0.04, yLevel, 0.26, true, true, false);
      // Precision East-North departure bridge reaching right up to curved balcony railing (theta = 1.82*PI -> x = SCX + 1.62)
      // (West arrival at theta = 1.34*PI lands cleanly on North gallery lz <= +0.89 with ZERO early snap-up!)
      addSlab(mats.terrazzo, SCX + 1.55, SCX + 3.95, SCZ - RZ_IN - 0.15, SCZ - 0.20, yLevel, 0.24, true, true, false);
      // East main block (SCX + 3.9 .. +8.7, full depth)
      addSlab(floorMat, SCX + 3.9, +8.75, Z_N + tExt, Z_S - tExt * 0.5, yLevel, 0.26, true, true, false);
      // North & East around East Diagonal Staircase well (well = lx +8.75..+12.40, lz +0.52..+2.90; overlapped by flights +8.55..+12.55!)
      addSlab(floorMat, +8.65, X_E - tExt, Z_N + tExt, +0.52, yLevel, 0.26, true, true, false);
      addSlab(floorMat, +12.40, X_E - tExt, +0.35, Z_S - tExt * 0.5, yLevel, 0.26, true, true, false);
      // East Return L-Wing upper floor (rooms 117-121 on 1.OG; large Oberlichtsaal/Atelier 213 on 2.OG!)
      addSlab(mats.oak, X_L_W + tExt, X_E - tExt, Z_S - tExt, Z_L_S - tExt, yLevel, 0.26, true, true, false);
      // Green accessible corridor guide strip
      batch.addBox(mats.accessibleFloor, X_W + 2.0, X_E - 1.5, yLevel - 0.005, yLevel + 0.015, -4.10, -1.95);
    }

    buildUpperMainSlab(Y_OG1, mats.oak);
    buildUpperMainSlab(Y_OG2, mats.oak);

    // 2.ZG Mezzanine Slab (PDF p. 39: rooms 124 & 123 on South-East side, y = 7.00!)
    addSlab(mats.oak, -4.8, +8.8, -0.4, Z_S - tExt * 0.5, Y_ZG2, 0.24, true, true, false);
    addWall(mats.intWall, -4.8, +6.6, Y_ZG2, Y_OG2 - 0.24, -0.4, -0.4 + tInt, true);
    addWall(mats.intWall, -4.8, -4.8 + tInt, Y_ZG2, Y_OG2 - 0.24, -0.4, Z_S - tExt, true);
    addDoor({ x: +7.5, y: Y_ZG2, z: -0.3, width: 1.35, height: 2.05, axis: 'x', label: '2. ZG · Räume 123–124' });
    addWallSign(+2.5, Y_ZG2 + 1.45, -0.1, 0, '#f4efe2', '#22262c', '2. ZWISCHENGESCHOSS', 'Räume 123 · 124', 2.0, 0.48);

    // 2.OG Complete East-West North-Light Ceiling over corridor & studios (leaving curved glass bays open to daylight!)
    batch.addBox(mats.ceiling, X_W + tExt, X_E - tExt, Y_EAVE_MAIN - 0.15, Y_EAVE_MAIN + 0.05, Z_N + 3.2, Z_S - tExt);

    // =======================================================================
    // L. INTERIOR ROOM PARTITIONS, DOORS, PDF FACILITIES (WCs, RUHERAUM, AED)
    // =======================================================================
    // Helper: North studio wall along lz = -4.35 (2.65 m spacious corridor into far-west wing!)
    function addNorthCorridorWall(yFloor, yCeil, roomList) {
      const yTop = yCeil - 0.26;
      const zW = -4.35;
      for (const rm of roomList) {
        const mid = (rm.x0 + rm.x1) * 0.5;
        if (rm.door) {
          addWall(mats.intWall, rm.x0, mid - 0.85, yFloor, yTop, zW - tInt * 0.5, zW + tInt * 0.5, true);
          addWall(mats.intWall, mid + 0.85, rm.x1, yFloor, yTop, zW - tInt * 0.5, zW + tInt * 0.5, true);
          addDoor({ x: mid, y: yFloor, z: zW, width: 1.55, height: 2.35, axis: 'x', label: rm.label });
        } else {
          addWall(mats.intWall, rm.x0, rm.x1, yFloor, yTop, zW - tInt * 0.5, zW + tInt * 0.5, true);
        }
        // Dividing partition between rooms
        if (rm.divRight) {
          addWall(mats.intWall, rm.x1 - tInt * 0.5, rm.x1 + tInt * 0.5, yFloor, yTop, Z_N + tExt, zW, true);
        }
      }
    }

    // EG North Studios (leaving center foyer lx = -14.8..-6.8 wide open to Main Portal!)
    addNorthCorridorWall(Y_EG, Y_OG1, [
      { x0: X_W + tExt, x1: -36.0, door: true, divRight: true, label: 'Atelier 018 (EG West)' },
      { x0: -36.0, x1: -24.0, door: true, divRight: true, label: 'Räume 019–020' },
      { x0: -24.0, x1: -15.0, door: true, divRight: false, label: 'Raum 021 (Foyer West)' },
      { x0: -6.8,  x1: +3.5,  door: true, divRight: true, label: 'Raum 002 (Ausstellung)' },
      { x0: +3.5,  x1: +14.8, door: true, divRight: true, label: 'Räume 003–004' },
      { x0: +14.8, x1: X_E - tExt, door: true, divRight: false, label: 'Raum 005 (Ost)' }
    ]);
    // EG South Accessible WCs (PDF p. 38: 017 West, 012 East "WC für alle Geschlechter / Wickelplatz") & AED!
    addAccessibleWCProps(-34.2, Y_EG, Z_S - 1.6);
    addAccessibleWCProps(+13.4, Y_EG, Z_S - 1.6);
    addWallSign(+13.4, Y_EG + 1.85, +0.25, Math.PI, '#1e60ad', '#ffffff', 'WC 012 · ALLE GESCHLECHTER', 'Barrierefrei & Wickelplatz', 2.0, 0.48);
    addAEDStation(X_AXIS + 4.8, Y_EG, -4.20, 0);
    // Open doorway from GS 8A East corridor into East Annex GS 8B
    addWall(mats.intWall, X_E - tExt, X_E, Y_EG, Y_OG1 - 0.25, Z_N, -3.6, true);
    addWall(mats.intWall, X_E - tExt, X_E, Y_EG, Y_OG1 - 0.25, -1.2, Z_B_S, true);
    addDoor({ x: X_E - tExt * 0.5, y: Y_EG, z: -2.4, width: 2.1, height: 2.35, double: true, axis: 'z', label: 'Durchgang GS 8B' });

    // 1.OG North Studios (105 Hörsaal, 106-114) + Ruhe- und Notfallraum 101 + WCs 104/122 (PDF p. 39!)
    addNorthCorridorWall(Y_OG1, Y_OG2, [
      { x0: X_W + tExt, x1: -36.0, door: true, divRight: true, label: 'Hörsaal / Atelier 105' },
      { x0: -36.0, x1: -23.5, door: true, divRight: true, label: 'Ateliers 106–108' },
      { x0: -23.5, x1: -14.8, door: true, divRight: true, label: 'Atelier 109 (Balkon)' },
      { x0: -14.8, x1: -6.8,  door: true, divRight: true, label: 'Präsidium / Mittelatelier (Balkon)' },
      { x0: -6.8,  x1: +3.5,  door: true, divRight: true, label: 'Atelier 110 (Balkon)' },
      { x0: +3.5,  x1: +14.8, door: true, divRight: true, label: 'Räume 111–112' },
      { x0: +14.8, x1: X_E - tExt, door: true, divRight: false, label: 'Räume 113–114' }
    ]);
    // Studio drafting tables inside 1.OG West Hörsaal 105 (PDF p. 39 seating rows!)
    for (let row = 0; row < 4; row++) {
      const rx = X_W + 2.2 + row * 1.9;
      batch.addBox(mats.oak, rx, rx + 0.65, Y_OG1 + 0.72, Y_OG1 + 0.78, Z_N + 1.8, -5.2);
      batch.addBox(mats.darkMetal, rx + 0.08, rx + 0.14, Y_OG1, Y_OG1 + 0.72, Z_N + 2.0, Z_N + 2.08);
      batch.addBox(mats.darkMetal, rx + 0.08, rx + 0.14, Y_OG1, Y_OG1 + 0.72, -5.4, -5.32);
    }
    // Ruhe- und Notfallraum 101 right beside 1.OG Elevator (exact PDF p. 39 green Zzz location!)
    addWall(mats.intWall, -19.8, -19.8 + tInt, Y_OG1, Y_OG2 - 0.25, -0.2, Z_S - tExt, true);
    addWall(mats.intWall, -16.2, -16.2 + tInt, Y_OG1, Y_OG2 - 0.25, -0.2, Z_S - tExt, true);
    addDoor({ x: -18.0, y: Y_OG1, z: -0.2, width: 1.25, height: 2.25, axis: 'x', label: 'Ruhe- & Notfallraum 101' });
    addWallSign(-18.0, Y_OG1 + 2.55, -0.35, Math.PI, '#2c8a4b', '#ffffff', 'RUHE- & NOTFALLRAUM 101', 'Zzz · Erster Stock', 2.0, 0.48);
    // Rest room daybed bench inside Room 101
    batch.addBox(mats.oak, -19.2, -17.1, Y_OG1 + 0.35, Y_OG1 + 0.52, Z_S - 1.35, Z_S - 0.55);
    addAccessibleWCProps(-34.2, Y_OG1, Z_S - 1.6);
    addAccessibleWCProps(+13.4, Y_OG1, Z_S - 1.6);

    // 2.OG North Curved-Glass Ateliers (203–207) + East Dormer Studios (208–211) + Large Hall 213!
    addNorthCorridorWall(Y_OG2, Y_EAVE_MAIN, [
      { x0: X_W + tExt, x1: -35.8, door: true, divRight: true, label: 'Nordlicht-Atelier 203–204' },
      { x0: -35.8, x1: -24.2, door: true, divRight: true, label: 'Nordlicht-Atelier 205' },
      { x0: -24.2, x1: -14.8, door: true, divRight: true, label: 'Nordlicht-Atelier 206' },
      { x0: -14.8, x1: -6.8,  door: true, divRight: true, label: 'Mittel-Atelier (Unter Dachreiter)' },
      { x0: -6.8,  x1: +3.5,  door: true, divRight: true, label: 'Nordlicht-Atelier 207' },
      { x0: +3.5,  x1: +14.8, door: true, divRight: true, label: 'Mansarden-Ateliers 208–209' },
      { x0: +14.8, x1: X_E - tExt, door: true, divRight: false, label: 'Mansarden-Ateliers 210–211' }
    ]);
    // Large Oberlicht-Saal / Seminar Room 213 in 2.OG East Return L-Wing (PDF p. 39!)
    addWallSign((X_L_W + X_E) * 0.5, Y_OG2 + 2.2, Z_L_S - 0.55, Math.PI, '#f4efe2', '#22262c', 'SAAL 213 · OBERLICHT-ATELIER', '2. Obergeschoss Ostflügel', 2.8, 0.60);
    addAccessibleWCProps(-32.2, Y_OG2, Z_S - 1.6);
    addAccessibleWCProps(+13.4, Y_OG2, Z_S - 1.6);

    // =======================================================================
    // M. WORKING MAIN ELEVATOR (EXACT PDF LOCATION: lx = -21.2, lz = +0.85)
    //    Serves KG, EG, 1.OG, 2.OG — Directly inside South Accessible Entrance!
    // =======================================================================
    addElevator({
      id: 'gs8_lift_main',
      label: 'Hauptaufzug GS 8',
      x: -21.20,
      z: +0.85,
      doorSide: '-z',
      floors: ELEVATOR_FLOORS
    });

    // =======================================================================
    // N. WALKABLE EAST SECONDARY STAIRCASE (BEHIND SOUTH DIAGONAL WINDOWS!)
    //    Connects KG (-3.10) <-> EG (0.55) <-> 1.OG (4.85) <-> 2.ZG (7.00) <-> 2.OG (9.15)
    //    Note: addStairFlight puts yStart at minX and yEnd at maxX!
    // =======================================================================
    // KG (-3.10 at x=+12.55) <-> EG (+0.55 at x=+8.55)
    addStairFlight(+8.55, +12.55, +0.42, +1.76, Y_EG, Y_KG, 'u', mats.concrete);
    // EG (+0.55 at x=+8.55) -> Mid-landing (+2.70 at x=+12.35..+13.90) -> 1.OG (+4.85 at x=+8.55)
    const Y_MID_EG1 = (Y_EG + Y_OG1) * 0.5;
    addStairFlight(+8.55, +12.55, +1.74, +2.90, Y_EG, Y_MID_EG1, 'u', mats.terrazzo);
    addSlab(mats.terrazzo, +12.35, +13.90, +0.40, +2.90, Y_MID_EG1, 0.22, true, false, false);
    addStairFlight(+8.55, +12.55, +0.42, +1.76, Y_OG1, Y_MID_EG1, 'u', mats.terrazzo);
    // 1.OG (+4.85 at x=+12.55) -> 2.ZG Mezzanine (+7.00 at x=+8.55, steps straight into rooms 123-124!) -> 2.OG (+9.15 at x=+12.55)
    addStairFlight(+8.55, +12.55, +1.74, +2.90, Y_ZG2, Y_OG1, 'u', mats.terrazzo);
    addSlab(mats.terrazzo, +7.20, +8.75, +0.40, +2.90, Y_ZG2, 0.22, true, false, false);
    addStairFlight(+8.55, +12.55, +0.42, +1.76, Y_ZG2, Y_OG2, 'u', mats.terrazzo);

    // Architectural wayfinding plaques inside Foyer & Upper Galleries
    addWallSign(X_AXIS, Y_OG1 + 2.40, -4.22, 0, '#f4efe2', '#22262c', '1. OG · HAUPTTREPPENHAUS', 'Henry van de Velde (1904–1911)', 2.8, 0.56);
    addWallSign(X_AXIS, Y_OG2 + 2.40, -4.22, 0, '#f4efe2', '#22262c', '2. OG · NORDLICHT-ATELIERS', 'Galerieblick auf Rodins "Eva"', 2.8, 0.56);

    return kit.finalize({
      halfW: 46.8,
      halfD: 13.8,
      minY: Y_KG,
      maxY: Y_RIDGE_MAIN + 3.8,
      floorLevels: FLOORS_ALL
    });
  }

  // =========================================================================
  // 5. FLAGSHIP 2 — VAN-DE-VELDE-BAU (GESCHWISTER-SCHOLL-STR. 7 · UNESCO)
  //    Walkable levels: EG, ZG, 1.OG + North-Light Atelier Studios & Elevator
  // =========================================================================
  function buildVanDeVeldeBau(input) {
    const kit = createBuildingKit({...input,spec:{...input.spec,wallColor:"#c6c4ba"}});
    const { mats, batch, extraDisposables, addWall, addSlab, addWindowWallX, addWindowWallZ, addDoor, addRamp, addStairFlight, addElevator, addAccessibleWCProps, addWallSign } = kit;

    const W = input.workshopReturn ? input.spanU : Math.min(42, Math.max(32, input.spanU * 0.85));
    const D = input.workshopReturn ? input.spanV : Math.min(22, Math.max(16, input.spanV * 0.44));
    const hw = W * 0.5, hd = D * 0.5;
    const tExt = 0.40, tInt = 0.22;

    const Y_EG = 0.45;
    const Y_ZG = 3.85;
    const Y_OG1 = 6.95;
    const Y_ROOF = 10.15;

    const FLOORS = [
      { index: 0, code: 'EG', label: 'EG · Werkstätten & Foyer', yLocal: Y_EG },
      { index: 1, code: 'ZG', label: 'ZG · Zwischengeschoss', yLocal: Y_ZG },
      { index: 2, code: '1.OG', label: '1. OG · Van-de-Velde-Ateliers', yLocal: Y_OG1 }
    ];

    batch.addBox(mats.extPlinth, -hw - 0.1, hw + 0.1, -3.2, Y_EG, -hd - 0.1, hd + 0.1);

    // EG Slab + Accessible Ramp
    addSlab(mats.terrazzo, -hw + tExt, hw - tExt, -hd + tExt, hd - tExt, Y_EG, 0.26, true, true, false);
    batch.addBox(mats.accessibleFloor, -hw + 2.0, hw - 2.0, Y_EG - 0.01, Y_EG + 0.015, -1.8, 1.8);
    // Two distinct elevations share a continuous eave. The low workshop wing
    // has grouped lights under a tiled apron. The end hall has one steel band.
    const joint=W*0.055, gateX=(joint+hw)/2, gateWidth=3.8, gateHeight=3.1;
    const edge=gateWidth/2+0.07;
    addRamp(gateX-5.2,gateX-1.6,hd+0.1,hd+1.9,0,Y_EG,'u');
    addSlab(mats.concrete,gateX-1.8,gateX+1.8,hd,hd+2,Y_EG,0.22,true,true,false);
    function solid(x0,x1,y0,y1) {
      addWall(mats.extWall,x0,x1,y0,y1,hd-tExt,hd);
    }
    function lights(groups,lightsPerGroup,y0,y1,sill,openingHeight) {
      const step=(joint+hw)/groups;
      for(let i=0;i<groups;i++) {
        const base=-hw+step*i;
        let cursor=base;
        for(let j=0;j<lightsPerGroup;j++) {
          const left=base+step*(.13+j*.24),right=left+step*.14;
          solid(cursor,left,y0,y1);
          addWindowWallX(mats.extWall,left,right,y0,y1,hd-tExt/2,tExt,openingHeight,sill,1.0);
          cursor=right;
        }
        solid(cursor,base+step,y0,y1);
      }
    }
    lights(5,2,Y_EG,Y_ZG,.92,1.75);
    solid(joint,gateX-edge,Y_EG,Y_ZG);
    solid(gateX+edge,hw,Y_EG,Y_ZG);
    solid(gateX-edge,gateX+edge,Y_EG+gateHeight+.07,Y_ZG);
    addDoor({x:gateX,y:Y_EG,z:hd-tExt*.5,width:gateWidth,height:gateHeight,double:true,
      axis:'x',mat:mats.slateFrame,label:'Werkstatt-Tor (Geschwister-Scholl-Str. 7)'});
    // Folded timber shutter at the jamb, with horizontal battens.
    batch.addBox(mats.slateFrame,gateX-edge-1.45,gateX-edge-.12,Y_EG+.08,Y_EG+gateHeight,hd,hd+.09);
    for(const dy of [.25,1.55,2.85])batch.addBox(mats.darkMetal,gateX-edge-1.45,gateX-edge-.12,Y_EG+dy,Y_EG+dy+.055,hd+.09,hd+.12);
    solid(-hw,joint,Y_ZG,Y_OG1);
    lights(5,3,Y_OG1,Y_ROOF,.28,2.28);
    const band=(hw-joint)*.68, bandL=gateX-band/2, bandR=gateX+band/2;
    solid(joint,bandL,Y_ZG,Y_ROOF);
    solid(bandR,hw,Y_ZG,Y_ROOF);
    addWindowWallX(mats.extWall,bandL,bandR,Y_ZG,Y_ROOF,hd-tExt/2,tExt,3.55,1.9,band/12);
    // Glazing bars sit inside the reveal; the sill stands proud of the render.
    batch.addBox(mats.extTrim,bandL-.12,bandR+.12,Y_ZG+1.76,Y_ZG+1.9,hd-.1,hd+.12);
    function apron(x0,x1,top,depth,drop) {
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute([
        x0,top,hd,x0,top-drop,hd+depth,x1,top,hd,
        x1,top,hd,x0,top-drop,hd+depth,x1,top-drop,hd+depth
      ],3));
      const repeat=(x1-x0)/4;
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,0,0,repeat,1,repeat,1,0,0,repeat,0],2));
      geometry.computeVertexNormals();
      const mesh=new THREE.Mesh(geometry,mats.roof);
      extraDisposables.push(geometry);kit.group.add(mesh);mesh.castShadow=true;
    }
    apron(-hw,joint,Y_OG1-.17,1.16,1.38);
    apron(bandL-.30,bandR+.30,Y_ZG+5.66,.58,.38);
    const wing=input.workshopReturn;
    function rearElevation(y0,y1,winH,sill) {
      const wall=(l,r)=>addWindowWallX(mats.extWall,l,r,y0,y1,-hd+tExt/2,tExt,winH,sill);
      if(!wing){wall(-hw,hw);return;}
      const passage=(wing.left+wing.right)/2;
      wall(-hw,passage-1);wall(passage+1,hw);
      addWall(mats.extWall,passage-1,passage+1,y0+2.35,y1,-hd,-hd+tExt);
    }
    rearElevation(Y_EG,Y_ZG,2.4,.8);
    if(wing) {
      const {left,right,back}=wing;
      batch.addBox(mats.extPlinth,left,right,-3.2,Y_EG,back,-hd);
      for(const [floor,ceil] of [[Y_EG,Y_ZG],[Y_ZG,Y_OG1],[Y_OG1,Y_ROOF]]){
        addSlab(mats.terrazzo,left,right,back,-hd+tExt,floor,.24,true,true,false);
        for(const x of [left+tExt/2,right-tExt/2]) {
          const pitch=(-hd-back)/5;
          for(let i=0;i<5;i++){
            const start=back+i*pitch;
            addWall(mats.extWall,x-tExt/2,x+tExt/2,floor,ceil,start,start+pitch*.35);
            addWindowWallZ(mats.extWall,start+pitch*.35,start+pitch, floor,ceil,x,tExt,ceil-floor-1.25,.84);
          }
        }
        addWindowWallX(mats.extWall,left,right,floor,ceil,back+tExt/2,tExt,ceil-floor-1.4,.9,1.4);
      }
      const mid=(left+right)/2;
      for(const end of [left,right]){
        const geometry=new THREE.BufferGeometry();
        const pts=[end,Y_ROOF,back,mid,Y_ROOF+1.6,back,mid,Y_ROOF+1.6,-hd,
                   end,Y_ROOF,back,mid,Y_ROOF+1.6,-hd,end,Y_ROOF,-hd];
        geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
        geometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,2,6,0,0,2,6,0,6],2));
        if(end===left)geometry.setIndex([0,2,1,3,5,4]);
        geometry.computeVertexNormals();extraDisposables.push(geometry);
        const panel=new THREE.Mesh(geometry,mats.roof);panel.castShadow=true;kit.group.add(panel);
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute([left,Y_ROOF,back,mid,Y_ROOF+1.6,back,right,Y_ROOF,back],3));
      g.computeVertexNormals();extraDisposables.push(g);kit.group.add(new THREE.Mesh(g,mats.extTrim));
    }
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
      const upper = lvl.y === Y_OG1;
      const winH = upper ? lvl.yNext-lvl.y-1.11 : Math.min(2.8,lvl.yNext-lvl.y-0.95);
      rearElevation(lvl.y,lvl.yNext,winH,.75);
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

    // The skylight replaces part of the sloped roof surface.
    const roofD = hd+0.22, roofW = hw+0.22, ridgeH = 1.65;
    const roofY = z => Y_ROOF+ridgeH*(1-Math.abs(z)/roofD);
    function roofPanel(x0,x1,z0,z1,material,name,offset=0) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute([
        x0,roofY(z0)+offset,z0,x1,roofY(z1)+offset,z1,x1,roofY(z0)+offset,z0,
        x0,roofY(z0)+offset,z0,x0,roofY(z1)+offset,z1,x1,roofY(z1)+offset,z1
      ],3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute([
        x0/5,z0/5,x1/5,z1/5,x1/5,z0/5,x0/5,z0/5,x0/5,z1/5,x1/5,z1/5
      ],2));
      geo.computeVertexNormals();
      extraDisposables.push(geo);
      const panel = new THREE.Mesh(geo,material);
      panel.name = name;
      panel.castShadow = material===mats.roof;
      kit.group.add(panel);
    }
    const glassZ0=roofD*0.33, glassZ1=roofD*0.67, glassX=hw-1.8;
    roofPanel(-roofW,roofW,-roofD,0,mats.roof,'GS7 north roof');
    roofPanel(-roofW,roofW,0,glassZ0,mats.roof,'GS7 south ridge');
    roofPanel(-roofW,roofW,glassZ1,roofD,mats.roof,'GS7 south eave');
    roofPanel(-roofW,-glassX,glassZ0,glassZ1,mats.roof,'GS7 west skylight edge');
    roofPanel(glassX,roofW,glassZ0,glassZ1,mats.roof,'GS7 east skylight edge');
    const skylight = mats.atelierGlass.clone();
    skylight.opacity = 0.67;
    extraDisposables.push(skylight);
    roofPanel(-glassX,glassX,glassZ0,glassZ1,skylight,'GS7 studio skylight');
    const mullions = Math.max(2,Math.round(glassX*2/2.1));
    for (let i=0;i<=mullions;i++) {
      const x = -glassX+i*glassX*2/mullions;
      roofPanel(x-0.032,x+0.032,glassZ0,glassZ1,mats.darkMetal,'GS7 skylight mullion',0.035);
    }
    for (const sign of [-1,1]) {
      const geo = new THREE.BufferGeometry();
      const x=sign*hw;
      geo.setAttribute('position',new THREE.Float32BufferAttribute([
        x,Y_ROOF,sign*hd,x,Y_ROOF,-sign*hd,x,Y_ROOF+ridgeH,0
      ],3));
      geo.computeVertexNormals();
      extraDisposables.push(geo);
      const gable = new THREE.Mesh(geo,mats.extTrim);
      gable.castShadow = true;
      kit.group.add(gable);
    }

    return kit.finalize({ halfW: hw, halfD: wing ? Math.max(hd,-wing.back) : hd, minY: 0, maxY: Y_ROOF+ridgeH, floorLevels: FLOORS });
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
