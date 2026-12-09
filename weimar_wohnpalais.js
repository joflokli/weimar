// Standalone Weimar 3D Modul: Wohnpalais Rathenauplatz 2+2a / Ernst-Thaelmann-Str. 4-6
// Einbindung vor dem Hauptskript in weimar3d_herder_chars_dgm.html:
//   <script src="weimar_wohnpalais.js"></script>
(function (global) {
  'use strict';
  let THREE = global.THREE;

var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
const W_TOTAL = 35;
const D_TOTAL = 20.66;
const HALF_W = W_TOTAL / 2;
const HALF_D = D_TOTAL / 2;
const X_F = -17.5;
const X_E = -10.6;
const X_D = -6.75;
const X_C = 6.75;
const X_B = 10.6;
const X_A = 17.5;
const Z_7 = -10.33;
const Z_6 = -6.2;
const Z_5 = -3;
const Z_4 = -2.2;
const Z_3 = 1.8;
const Z_2 = 6.2;
const Z_1 = 10.33;
const Y_TG = -2.375;
const Y_STREET = 0;
const Y_FOYER = 0.525;
const Y_EG = 1.05;
const Y_OG1 = 4.38;
const Y_OG2 = 7.71;
const Y_DG = 11.32;
const Y_ROOF_DG = 14.48;
const Y_PARAPET_DG = 14.91;
const SLAB_T = 0.34;
const CLEAR_H_EG = 2.98;
const CLEAR_H_OG = 2.98;
const CLEAR_H_OG2 = 3.25;
const CLEAR_H_DG = 2.82;
const ELEVATOR_FLOORS = [
  { index: 0, code: "UG", label: "UG \xB7 Tiefgarage (-3,43 m)", yLocal: Y_TG },
  { index: 1, code: "EG", label: "EG \xB7 Erdgeschoss (\xB10,00 m)", yLocal: Y_EG },
  { index: 2, code: "1.OG", label: "1. OG \xB7 P_W1.1\u20131.4 (+3,33 m)", yLocal: Y_OG1 },
  { index: 3, code: "2.OG", label: "2. OG \xB7 P_W2.1\u20132.4 (+6,66 m)", yLocal: Y_OG2 },
  { index: 4, code: "DG", label: "DG \xB7 Penthouse P_W3.1\u20133.2 (+10,27 m)", yLocal: Y_DG }
];
function makeCanvasTex(w, h, draw, repX = 1, repY = 1, maxAnisotropy = 4) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}
function createMaterials(maxAnisotropy) {
  const textures = [];
  const materials = [];
  const regTex = (t) => {
    textures.push(t);
    return t;
  };
  const regMat = (m) => {
    materials.push(m);
    return m;
  };
  const plasterTex = regTex(
    makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#dfd9ce";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4200; i++) {
        const v = 212 + i * 37 % 24 - 12;
        ctx.fillStyle = `rgba(${v},${v - 5},${v - 14},0.28)`;
        ctx.fillRect(i * 73 % w, i * 139 % h, 2, 2);
      }
    }, 3, 3, maxAnisotropy)
  );
  const parquetTex = regTex(
    makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#c49b6c";
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const offset = r % 2 * 64;
        for (let c = -1; c < 3; c++) {
          const x = c * 128 + offset;
          const tone = (r * 7 + c * 13 & 7) * 4 - 14;
          ctx.fillStyle = `rgb(${194 + tone},${154 + tone},${108 + tone})`;
          ctx.fillRect(x + 1, r * rh + 1, 126, rh - 2);
          ctx.strokeStyle = "rgba(115,82,48,0.35)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, r * rh + 0.5, 127, rh - 1);
        }
      }
    }, 6, 6, maxAnisotropy)
  );
  const tileTex = regTex(
    makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#cfcbc2";
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const d = (x / step * 3 + y / step * 5) % 4 * 3 - 4;
          ctx.fillStyle = `rgb(${206 + d},${202 + d},${194 + d})`;
          ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        }
      }
      ctx.strokeStyle = "rgba(130,126,118,0.45)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= w; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }
    }, 4, 4, maxAnisotropy)
  );
  const bathTex = regTex(
    makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = "#e4e7e8";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#c5cccf";
      ctx.lineWidth = 1;
      for (let i = 0; i <= w; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }
    }, 4, 4, maxAnisotropy)
  );
  const gravelTex = regTex(
    makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#b9b4a8";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 6500; i++) {
        const g = 148 + i * 53 % 68;
        ctx.fillStyle = `rgb(${g},${g - 3},${g - 8})`;
        ctx.fillRect(i * 97 % w, i * 193 % h, 2 + i % 2, 2);
      }
    }, 5, 5, maxAnisotropy)
  );
  const garageTex = regTex(
    makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#7b7f82";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3600; i++) {
        const v = 112 + i * 29 % 26;
        ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.35)`;
        ctx.fillRect(i * 61 % w, i * 149 % h, 3, 2);
      }
    }, 6, 6, maxAnisotropy)
  );
  const deckTex = regTex(
    makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#9c7c5c";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        const d = y / 16 % 3 * 6 - 6;
        ctx.fillStyle = `rgb(${156 + d},${124 + d},${92 + d})`;
        ctx.fillRect(0, y + 1, w, 14);
        ctx.fillStyle = "#5c4632";
        ctx.fillRect(0, y, w, 1.5);
      }
    }, 3, 3, maxAnisotropy)
  );
  const mats = {
    extWall: regMat(new THREE.MeshStandardMaterial({ map: plasterTex, color: 16052456, roughness: 0.86, metalness: 0.02 })),
    extBand: regMat(new THREE.MeshStandardMaterial({ color: 13749184, roughness: 0.72, metalness: 0.04 })),
    extPlinth: regMat(new THREE.MeshStandardMaterial({ color: 11709859, roughness: 0.82, metalness: 0.04 })),
    intWall: regMat(new THREE.MeshStandardMaterial({ color: 16118766, roughness: 0.9, metalness: 0 })),
    ceiling: regMat(new THREE.MeshStandardMaterial({ color: 16447990, roughness: 0.92, metalness: 0 })),
    parquet: regMat(new THREE.MeshStandardMaterial({ map: parquetTex, roughness: 0.58, metalness: 0.04 })),
    tile: regMat(new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.62, metalness: 0.06 })),
    bathTile: regMat(new THREE.MeshStandardMaterial({ map: bathTex, roughness: 0.45, metalness: 0.05 })),
    gravel: regMat(new THREE.MeshStandardMaterial({ map: gravelTex, roughness: 0.96, metalness: 0 })),
    deck: regMat(new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.76, metalness: 0.02 })),
    garageFloor: regMat(new THREE.MeshStandardMaterial({ map: garageTex, roughness: 0.85, metalness: 0.05 })),
    garageWall: regMat(new THREE.MeshStandardMaterial({ color: 10067361, roughness: 0.88, metalness: 0.04 })),
    oakFrame: regMat(new THREE.MeshStandardMaterial({ color: 11897431, roughness: 0.52, metalness: 0.06 })),
    darkMetal: regMat(new THREE.MeshStandardMaterial({ color: 3883079, roughness: 0.38, metalness: 0.68 })),
    steel: regMat(new THREE.MeshStandardMaterial({ color: 12107462, roughness: 0.28, metalness: 0.82 })),
    glass: regMat(new THREE.MeshPhysicalMaterial({
      color: 12178400,
      roughness: 0.08,
      metalness: 0.08,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide
    })),
    doorWood: regMat(new THREE.MeshStandardMaterial({ color: 15526111, roughness: 0.52, metalness: 0.05 })),
    doorApt: regMat(new THREE.MeshStandardMaterial({ color: 9399111, roughness: 0.5, metalness: 0.08 })),
    doorFire: regMat(new THREE.MeshStandardMaterial({ color: 8094344, roughness: 0.46, metalness: 0.38 })),
    sauberlauf: regMat(new THREE.MeshStandardMaterial({ color: 4079941, roughness: 0.95, metalness: 0 })),
    sanitary: regMat(new THREE.MeshStandardMaterial({ color: 16777215, roughness: 0.22, metalness: 0.08 })),
    kitchen: regMat(new THREE.MeshStandardMaterial({ color: 15131612, roughness: 0.42, metalness: 0.08 })),
    counter: regMat(new THREE.MeshStandardMaterial({ color: 4934216, roughness: 0.48, metalness: 0.12 })),
    foliage: regMat(new THREE.MeshStandardMaterial({ color: 5075777, roughness: 0.85, metalness: 0 })),
    carBodyA: regMat(new THREE.MeshStandardMaterial({ color: 3099502, roughness: 0.3, metalness: 0.62 })),
    carBodyB: regMat(new THREE.MeshStandardMaterial({ color: 9321269, roughness: 0.3, metalness: 0.62 })),
    carBodyC: regMat(new THREE.MeshStandardMaterial({ color: 14080220, roughness: 0.3, metalness: 0.55 })),
    ledGlow: regMat(new THREE.MeshBasicMaterial({ color: 16774620 })),
    paintWhite: regMat(new THREE.MeshBasicMaterial({ color: 15263970 })),
    brass: regMat(new THREE.MeshStandardMaterial({ color: 13215836, roughness: 0.3, metalness: 0.85 }))
  };
  return { mats, textures, materials };
}
class StaticMeshBatcher {
  constructor() {
    __publicField(this, "buckets", /* @__PURE__ */ new Map());
  }
  addBox(mat, x0, x1, y0, y1, z0, z1) {
    const sx = Math.abs(x1 - x0);
    const sy = Math.abs(y1 - y0);
    const sz = Math.abs(z1 - z0);
    if (sx < 2e-3 || sy < 2e-3 || sz < 2e-3) return;
    let list = this.buckets.get(mat);
    if (!list) {
      list = [];
      this.buckets.set(mat, list);
    }
    list.push({
      x: (x0 + x1) * 0.5,
      y: (y0 + y1) * 0.5,
      z: (z0 + z1) * 0.5,
      sx,
      sy,
      sz
    });
  }
  addCenteredBox(mat, x, y, z, sx, sy, sz, rotX = 0, rotY = 0, rotZ = 0) {
    if (sx < 2e-3 || sy < 2e-3 || sz < 2e-3) return;
    let list = this.buckets.get(mat);
    if (!list) {
      list = [];
      this.buckets.set(mat, list);
    }
    list.push({ x, y, z, sx, sy, sz, rotX, rotY, rotZ });
  }
  buildInto(parent, glassMat) {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const basePos = unitBox.attributes.position.array;
    const baseNorm = unitBox.attributes.normal.array;
    const baseUv = unitBox.attributes.uv.array;
    const baseIdx = unitBox.index.array;
    const vPerBox = basePos.length / 3;
    const iPerBox = baseIdx.length;
    const vTmp = new THREE.Vector3();
    const nTmp = new THREE.Vector3();
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const posV = new THREE.Vector3();
    const sclV = new THREE.Vector3();
    const nMat = new THREE.Matrix3();
    for (const [mat, boxes] of this.buckets.entries()) {
      if (!boxes.length) continue;
      const totalV = boxes.length * vPerBox;
      const totalI = boxes.length * iPerBox;
      const positions = new Float32Array(totalV * 3);
      const normals = new Float32Array(totalV * 3);
      const uvs = new Float32Array(totalV * 2);
      const indices = totalV > 65535 ? new Uint32Array(totalI) : new Uint16Array(totalI);
      for (let b = 0; b < boxes.length; b++) {
        const bx = boxes[b];
        euler.set(bx.rotX || 0, bx.rotY || 0, bx.rotZ || 0);
        q.setFromEuler(euler);
        posV.set(bx.x, bx.y, bx.z);
        sclV.set(bx.sx, bx.sy, bx.sz);
        m4.compose(posV, q, sclV);
        nMat.getNormalMatrix(m4);
        const vOff = b * vPerBox;
        for (let i = 0; i < vPerBox; i++) {
          vTmp.set(basePos[i * 3], basePos[i * 3 + 1], basePos[i * 3 + 2]).applyMatrix4(m4);
          positions[(vOff + i) * 3] = vTmp.x;
          positions[(vOff + i) * 3 + 1] = vTmp.y;
          positions[(vOff + i) * 3 + 2] = vTmp.z;
          nTmp.set(baseNorm[i * 3], baseNorm[i * 3 + 1], baseNorm[i * 3 + 2]).applyMatrix3(nMat).normalize();
          normals[(vOff + i) * 3] = nTmp.x;
          normals[(vOff + i) * 3 + 1] = nTmp.y;
          normals[(vOff + i) * 3 + 2] = nTmp.z;
          const nx = Math.abs(nTmp.x);
          const ny = Math.abs(nTmp.y);
          if (ny > 0.6) {
            uvs[(vOff + i) * 2] = vTmp.x * 0.25;
            uvs[(vOff + i) * 2 + 1] = vTmp.z * 0.25;
          } else if (nx > 0.6) {
            uvs[(vOff + i) * 2] = vTmp.z * 0.25;
            uvs[(vOff + i) * 2 + 1] = vTmp.y * 0.25;
          } else {
            uvs[(vOff + i) * 2] = vTmp.x * 0.25;
            uvs[(vOff + i) * 2 + 1] = vTmp.y * 0.25;
          }
          if (baseUv.length === 0) uvs[0] = 0;
        }
        const iOff = b * iPerBox;
        for (let i = 0; i < iPerBox; i++) {
          indices[iOff + i] = baseIdx[i] + vOff;
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
      geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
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
function createWohnpalaisRathenauplatz(input) {
  if (input && input.THREE) THREE = input.THREE;
  const { centerX, centerZ, baseY, rotY, registerWalkableQuad, registerInteriorCollider } = input;
  const maxAniso = input.maxAnisotropy || 4;
  const cosR = Math.cos(rotY);
  const sinR = Math.sin(rotY);
  const ux = cosR;
  const uz = -sinR;
  const vx = sinR;
  const vz = cosR;
  const toWorld = (lx, lz) => ({
    wx: centerX + lx * ux + lz * vx,
    wz: centerZ + lx * uz + lz * vz
  });
  const group = new THREE.Group();
  group.name = "Wohnpalais_Rathenauplatz_2_2a";
  group.position.set(centerX, baseY, centerZ);
  group.rotation.y = rotY;
  const { mats, textures, materials } = createMaterials(maxAniso);
  const batch = new StaticMeshBatcher();
  const doors = [];
  const doorOpenMap = /* @__PURE__ */ new Map();
  const extraDisposables = [];
  const regFloor = (x0, x1, z0, z1, yLocal0, yLocal1 = yLocal0, slopeAxis = "flat", wheelchairAllowed = true, kind = "wohnpalais_floor", allowBelowTerrain = false) => {
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minZ = Math.min(z0, z1);
    const maxZ = Math.max(z0, z1);
    const lcx = (minX + maxX) * 0.5;
    const lcz = (minZ + maxZ) * 0.5;
    const { wx, wz } = toWorld(lcx, lcz);
    const q = {
      cx: wx,
      cz: wz,
      ux,
      uz,
      vx,
      vz,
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
    registerWalkableQuad(q);
    return q;
  };
  const regWallCollider = (x0, x1, y0, y1, z0, z1, doorId, elevatorDoor, elevatorFloorIdx) => {
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minZ = Math.min(z0, z1);
    const maxZ = Math.max(z0, z1);
    const { wx, wz } = toWorld((minX + maxX) * 0.5, (minZ + maxZ) * 0.5);
    registerInteriorCollider({
      cx: wx,
      cz: wz,
      ux,
      uz,
      vx,
      vz,
      halfU: Math.max(0.06, (maxX - minX) * 0.5),
      halfV: Math.max(0.06, (maxZ - minZ) * 0.5),
      yMin: baseY + y0,
      yMax: baseY + y1,
      doorId,
      elevatorDoor,
      elevatorFloorIdx
    });
  };
  const addWall = (mat, x0, x1, y0, y1, z0, z1, collide = true) => {
    batch.addBox(mat, x0, x1, y0, y1, z0, z1);
    if (collide) regWallCollider(x0, x1, y0, y1, z0, z1);
  };
  let doorSeq = 0;
  const addHingedDoor = (opts) => {
    const w = opts.width ?? 0.96;
    const h = opts.height ?? 2.12;
    const mat = opts.mat ?? mats.doorWood;
    const swing = opts.swingSign ?? 1;
    const id = `wp_door_${++doorSeq}`;
    doorOpenMap.set(id, false);
    const ft = 0.06;
    const fd = 0.18;
    if (opts.axis === "x") {
      batch.addBox(mats.oakFrame, opts.pos - w / 2 - ft, opts.pos - w / 2, opts.yBase, opts.yBase + h + ft, opts.wallCoord - fd / 2, opts.wallCoord + fd / 2);
      batch.addBox(mats.oakFrame, opts.pos + w / 2, opts.pos + w / 2 + ft, opts.yBase, opts.yBase + h + ft, opts.wallCoord - fd / 2, opts.wallCoord + fd / 2);
      batch.addBox(mats.oakFrame, opts.pos - w / 2 - ft, opts.pos + w / 2 + ft, opts.yBase + h, opts.yBase + h + ft, opts.wallCoord - fd / 2, opts.wallCoord + fd / 2);
      regWallCollider(opts.pos - w / 2, opts.pos + w / 2, opts.yBase, opts.yBase + h, opts.wallCoord - 0.08, opts.wallCoord + 0.08, id);
    } else {
      batch.addBox(mats.oakFrame, opts.wallCoord - fd / 2, opts.wallCoord + fd / 2, opts.yBase, opts.yBase + h + ft, opts.pos - w / 2 - ft, opts.pos - w / 2);
      batch.addBox(mats.oakFrame, opts.wallCoord - fd / 2, opts.wallCoord + fd / 2, opts.yBase, opts.yBase + h + ft, opts.pos + w / 2, opts.pos + w / 2 + ft);
      batch.addBox(mats.oakFrame, opts.wallCoord - fd / 2, opts.wallCoord + fd / 2, opts.yBase + h, opts.yBase + h + ft, opts.pos - w / 2 - ft, opts.pos + w / 2 + ft);
      regWallCollider(opts.wallCoord - 0.08, opts.wallCoord + 0.08, opts.yBase, opts.yBase + h, opts.pos - w / 2, opts.pos + w / 2, id);
    }
    const pivot = new THREE.Group();
    const leafW = opts.doubleLeaf ? w * 0.49 : w - 0.02;
    const leafThick = 0.045;
    const leafGeo = new THREE.BoxGeometry(leafW, h - 0.02, leafThick);
    extraDisposables.push(leafGeo);
    const leaf = new THREE.Mesh(leafGeo, opts.isGlass ? mats.glass : mat);
    leaf.position.set(leafW * 0.5, h * 0.5, 0);
    leaf.castShadow = !opts.isGlass;
    pivot.add(leaf);
    const handleGeo = new THREE.BoxGeometry(0.14, 0.025, 0.11);
    extraDisposables.push(handleGeo);
    const handle = new THREE.Mesh(handleGeo, mats.steel);
    handle.position.set(leafW - 0.11, 1.02, 0);
    pivot.add(handle);
    if (opts.isGlass) {
      const fGeo = new THREE.BoxGeometry(leafW, 0.08, 0.055);
      extraDisposables.push(fGeo);
      const topRail = new THREE.Mesh(fGeo, mats.darkMetal);
      topRail.position.set(leafW * 0.5, h - 0.05, 0);
      pivot.add(topRail);
      const botRail = new THREE.Mesh(fGeo, mats.darkMetal);
      botRail.position.set(leafW * 0.5, 0.06, 0);
      pivot.add(botRail);
    }
    let baseAngle = 0;
    let hx = 0;
    let hz = 0;
    if (opts.axis === "x") {
      hx = opts.pos - w * 0.5;
      hz = opts.wallCoord;
      baseAngle = 0;
    } else {
      hx = opts.wallCoord;
      hz = opts.pos - w * 0.5;
      baseAngle = -Math.PI / 2;
    }
    pivot.position.set(hx, opts.yBase, hz);
    pivot.rotation.y = baseAngle;
    group.add(pivot);
    if (opts.doubleLeaf) {
      const pivot2 = new THREE.Group();
      const leaf2 = new THREE.Mesh(leafGeo, opts.isGlass ? mats.glass : mat);
      leaf2.position.set(-leafW * 0.5, h * 0.5, 0);
      pivot2.add(leaf2);
      const h2 = new THREE.Mesh(handleGeo, mats.steel);
      h2.position.set(-leafW + 0.11, 1.02, 0);
      pivot2.add(h2);
      if (opts.axis === "x") {
        pivot2.position.set(opts.pos + w * 0.5, opts.yBase, opts.wallCoord);
        pivot2.rotation.y = 0;
      } else {
        pivot2.position.set(opts.wallCoord, opts.yBase, opts.pos + w * 0.5);
        pivot2.rotation.y = -Math.PI / 2;
      }
      group.add(pivot2);
      const wCenter2 = toWorld(
        opts.axis === "x" ? opts.pos : opts.wallCoord,
        opts.axis === "x" ? opts.wallCoord : opts.pos
      );
      doors.push({
        id: id + "_r",
        pivot: pivot2,
        wx: wCenter2.wx,
        wz: wCenter2.wz,
        wy: baseY + opts.yBase,
        baseAngle: pivot2.rotation.y,
        openAngle: -swing * (Math.PI * 0.48),
        currentAngle: 0,
        targetOpen: false,
        manualOverride: false,
        label: opts.label || "Doppelt\xFCr",
        isGlass: opts.isGlass
      });
    }
    const wCenter = toWorld(
      opts.axis === "x" ? opts.pos : opts.wallCoord,
      opts.axis === "x" ? opts.wallCoord : opts.pos
    );
    doors.push({
      id,
      pivot,
      wx: wCenter.wx,
      wz: wCenter.wz,
      wy: baseY + opts.yBase,
      baseAngle,
      openAngle: swing * (Math.PI * 0.48),
      currentAngle: 0,
      targetOpen: false,
      manualOverride: false,
      label: opts.label || "T\xFCr (90 cm)",
      isGlass: opts.isGlass
    });
  };
  const addSegmentedWall = (axis, coord, t0, t1, y0, y1, thick, mat, openings, outwardSign = 1) => {
    const start = Math.min(t0, t1);
    const end = Math.max(t0, t1);
    const sorted = [...openings].filter((o) => o.c + o.w * 0.5 > start + 0.05 && o.c - o.w * 0.5 < end - 0.05).sort((a, b) => a.c - b.c);
    const placeSeg = (a, b, sy0, sy1, col = true) => {
      if (b - a < 0.03 || sy1 - sy0 < 0.03) return;
      if (axis === "x") {
        addWall(mat, a, b, sy0, sy1, coord - thick * 0.5, coord + thick * 0.5, col);
      } else {
        addWall(mat, coord - thick * 0.5, coord + thick * 0.5, sy0, sy1, a, b, col);
      }
    };
    let cursor = start;
    for (const op of sorted) {
      const o0 = Math.max(start, op.c - op.w * 0.5);
      const o1 = Math.min(end, op.c + op.w * 0.5);
      placeSeg(cursor, o0, y0, y1, true);
      const sill = op.sill ?? 0;
      const head = y0 + sill + (op.h ?? (op.isWindow ? 2.55 : 2.14));
      if (sill > 0.03) placeSeg(o0, o1, y0, y0 + sill, true);
      if (head < y1 - 0.03) placeSeg(o0, o1, head, y1, false);
      if (op.isWindow) {
        const wy0 = y0 + sill;
        const wy1 = Math.min(y1, head);
        const fr = 0.065;
        if (axis === "x") {
          batch.addBox(mats.oakFrame, o0, o0 + fr, wy0, wy1, coord - 0.09, coord + 0.09);
          batch.addBox(mats.oakFrame, o1 - fr, o1, wy0, wy1, coord - 0.09, coord + 0.09);
          batch.addBox(mats.oakFrame, o0, o1, wy0, wy0 + fr, coord - 0.09, coord + 0.09);
          batch.addBox(mats.oakFrame, o0, o1, wy1 - fr, wy1, coord - 0.09, coord + 0.09);
          if (o1 - o0 > 1.35) {
            const mid = (o0 + o1) * 0.5;
            batch.addBox(mats.oakFrame, mid - 0.03, mid + 0.03, wy0, wy1, coord - 0.08, coord + 0.08);
          }
          batch.addBox(mats.glass, o0 + fr, o1 - fr, wy0 + fr, wy1 - fr, coord - 0.015, coord + 0.015);
          regWallCollider(o0, o1, wy0, wy1, coord - thick * 0.5, coord + thick * 0.5);
          if (op.frenchRailing) {
            const rz = coord + outwardSign * (thick * 0.5 + 0.03);
            batch.addBox(mats.darkMetal, o0 + 0.02, o1 - 0.02, wy0 + 0.96, wy0 + 1.01, rz - 0.015, rz + 0.015);
            batch.addBox(mats.darkMetal, o0 + 0.02, o1 - 0.02, wy0 + 0.04, wy0 + 0.08, rz - 0.015, rz + 0.015);
            const bars = Math.max(4, Math.floor((o1 - o0) / 0.14));
            for (let k = 0; k <= bars; k++) {
              const bx = o0 + 0.04 + k / bars * (o1 - o0 - 0.08);
              batch.addBox(mats.darkMetal, bx - 8e-3, bx + 8e-3, wy0 + 0.06, wy0 + 0.98, rz - 0.01, rz + 0.01);
            }
          }
        } else {
          batch.addBox(mats.oakFrame, coord - 0.09, coord + 0.09, wy0, wy1, o0, o0 + fr);
          batch.addBox(mats.oakFrame, coord - 0.09, coord + 0.09, wy0, wy1, o1 - fr, o1);
          batch.addBox(mats.oakFrame, coord - 0.09, coord + 0.09, wy0, wy0 + fr, o0, o1);
          batch.addBox(mats.oakFrame, coord - 0.09, coord + 0.09, wy1 - fr, wy1, o0, o1);
          if (o1 - o0 > 1.35) {
            const mid = (o0 + o1) * 0.5;
            batch.addBox(mats.oakFrame, coord - 0.08, coord + 0.08, wy0, wy1, mid - 0.03, mid + 0.03);
          }
          batch.addBox(mats.glass, coord - 0.015, coord + 0.015, wy0 + fr, wy1 - fr, o0 + fr, o1 - fr);
          regWallCollider(coord - thick * 0.5, coord + thick * 0.5, wy0, wy1, o0, o1);
          if (op.frenchRailing) {
            const rx = coord + outwardSign * (thick * 0.5 + 0.03);
            batch.addBox(mats.darkMetal, rx - 0.015, rx + 0.015, wy0 + 0.96, wy0 + 1.01, o0 + 0.02, o1 - 0.02);
            batch.addBox(mats.darkMetal, rx - 0.015, rx + 0.015, wy0 + 0.04, wy0 + 0.08, o0 + 0.02, o1 - 0.02);
            const bars = Math.max(4, Math.floor((o1 - o0) / 0.14));
            for (let k = 0; k <= bars; k++) {
              const bz = o0 + 0.04 + k / bars * (o1 - o0 - 0.08);
              batch.addBox(mats.darkMetal, rx - 0.01, rx + 0.01, wy0 + 0.06, wy0 + 0.98, bz - 8e-3, bz + 8e-3);
            }
          }
        }
      } else if (op.door) {
        addHingedDoor({
          axis,
          pos: op.c,
          wallCoord: coord,
          yBase: y0,
          width: op.w,
          height: op.h ?? 2.14,
          swingSign: op.doorSwing ?? 1,
          mat: op.doorMat ?? mats.doorWood,
          label: op.doorLabel,
          isGlass: op.isGlassDoor,
          doubleLeaf: op.doubleLeaf
        });
      }
      cursor = o1;
    }
    placeSeg(cursor, end, y0, y1, true);
  };
  const addSteelRailing = (axis, coord, t0, t1, yBase, height = 1.04, collide = true) => {
    const a = Math.min(t0, t1);
    const b = Math.max(t0, t1);
    const len = b - a;
    if (len < 0.15) return;
    const bars = Math.max(2, Math.floor(len / 0.16));
    if (axis === "x") {
      batch.addBox(mats.darkMetal, a, b, yBase + height - 0.04, yBase + height, coord - 0.025, coord + 0.025);
      batch.addBox(mats.darkMetal, a, b, yBase + 0.04, yBase + 0.08, coord - 0.02, coord + 0.02);
      for (let k = 0; k <= bars; k++) {
        const x = a + k / bars * len;
        const thick = k === 0 || k === bars || k % 6 === 0 ? 0.022 : 9e-3;
        batch.addBox(mats.darkMetal, x - thick, x + thick, yBase, yBase + height, coord - thick, coord + thick);
      }
      if (collide) regWallCollider(a, b, yBase, yBase + height, coord - 0.06, coord + 0.06);
    } else {
      batch.addBox(mats.darkMetal, coord - 0.025, coord + 0.025, yBase + height - 0.04, yBase + height, a, b);
      batch.addBox(mats.darkMetal, coord - 0.02, coord + 0.02, yBase + 0.04, yBase + 0.08, a, b);
      for (let k = 0; k <= bars; k++) {
        const z = a + k / bars * len;
        const thick = k === 0 || k === bars || k % 6 === 0 ? 0.022 : 9e-3;
        batch.addBox(mats.darkMetal, coord - thick, coord + thick, yBase, yBase + height, z - thick, z + thick);
      }
      if (collide) regWallCollider(coord - 0.06, coord + 0.06, yBase, yBase + height, a, b);
    }
  };
  const addStairFlight = (opts) => {
    const mat = opts.mat ?? mats.tile;
    const steps = opts.steps;
    const rise = (opts.yEnd - opts.yStart) / steps;
    if (opts.dir === "x") {
      const run = (opts.xEnd - opts.xStart) / steps;
      const w = opts.z1 - opts.z0;
      for (let i = 0; i < steps; i++) {
        const sx0 = opts.xStart + i * run;
        const sx1 = opts.xStart + (i + 1) * run;
        const syTop = opts.yStart + (i + 1) * rise;
        const syBot = Math.max(opts.yStart - 0.25, syTop - rise - 0.22);
        batch.addBox(mat, Math.min(sx0, sx1), Math.max(sx0, sx1), syBot, syTop, opts.z0, opts.z1);
      }
      const ascendingEast = opts.xEnd > opts.xStart;
      regFloor(
        Math.min(opts.xStart, opts.xEnd),
        Math.max(opts.xStart, opts.xEnd),
        opts.z0,
        opts.z1,
        ascendingEast ? opts.yStart : opts.yEnd,
        ascendingEast ? opts.yEnd : opts.yStart,
        "u",
        opts.wheelchairAllowed ?? false,
        "wohnpalais_stairs",
        opts.allowBelowTerrain ?? false
      );
      if (opts.handrailSide !== "none" && w > 0.6) {
        const lenX = opts.xEnd - opts.xStart;
        const dy = opts.yEnd - opts.yStart;
        const hyp = Math.hypot(lenX, dy);
        const angle = Math.atan2(dy, lenX);
        const sides = opts.handrailSide === "north" ? [opts.z0 + 0.06] : opts.handrailSide === "south" ? [opts.z1 - 0.06] : [opts.z0 + 0.06, opts.z1 - 0.06];
        for (const rz of sides) {
          batch.addCenteredBox(
            mats.oakFrame,
            (opts.xStart + opts.xEnd) * 0.5,
            (opts.yStart + opts.yEnd) * 0.5 + 0.94,
            rz,
            hyp,
            0.055,
            0.055,
            0,
            0,
            angle
          );
        }
      }
    } else {
      const run = (opts.z1 - opts.z0) / steps;
      for (let i = 0; i < steps; i++) {
        const sz0 = opts.z0 + i * run;
        const sz1 = opts.z0 + (i + 1) * run;
        const syTop = opts.yStart + (i + 1) * rise;
        const syBot = Math.max(opts.yStart - 0.25, syTop - rise - 0.22);
        batch.addBox(mat, opts.xStart, opts.xEnd, syBot, syTop, Math.min(sz0, sz1), Math.max(sz0, sz1));
      }
      const ascendingSouth = opts.z1 > opts.z0;
      regFloor(
        opts.xStart,
        opts.xEnd,
        Math.min(opts.z0, opts.z1),
        Math.max(opts.z0, opts.z1),
        ascendingSouth ? opts.yStart : opts.yEnd,
        ascendingSouth ? opts.yEnd : opts.yStart,
        "v",
        opts.wheelchairAllowed ?? false,
        "wohnpalais_stairs",
        opts.allowBelowTerrain ?? false
      );
    }
  };
  const addBathFixtures = (cx, cz, y, flipX = 1) => {
    batch.addBox(mats.sanitary, cx - 0.85, cx + 0.85, y, y + 0.54, cz - 1.55, cz - 0.78);
    batch.addBox(mats.sanitary, cx - 0.62, cx + 0.58, y, y + 0.03, cz + 0.35, cz + 1.55);
    batch.addBox(mats.glass, cx - 0.62, cx + 0.22, y + 0.03, y + 2.02, cz + 0.33, cz + 0.36);
    batch.addBox(mats.sanitary, cx + flipX * 0.42, cx + flipX * 0.92, y + 0.76, y + 0.88, cz - 0.48, cz + 0.22);
    batch.addBox(mats.sanitary, cx - flipX * 0.78, cx - flipX * 0.28, y, y + 0.44, cz - 0.2, cz + 0.24);
  };
  const addKitchenCounter = (x0, x1, z0, z1, y) => {
    batch.addBox(mats.kitchen, x0, x1, y, y + 0.86, z0, z1);
    batch.addBox(mats.counter, x0 - 0.02, x1 + 0.02, y + 0.86, y + 0.91, z0 - 0.02, z1 + 0.02);
  };
  batch.addBox(mats.garageFloor, X_F, X_A, Y_TG - 0.45, Y_TG, Z_7, Z_1);
  regFloor(X_F + 0.3, X_A - 0.3, Z_7 + 0.3, Z_1 - 0.3, Y_TG, Y_TG, "flat", true, "wohnpalais_tg", true);
  addWall(mats.garageWall, X_F, X_F + 0.32, Y_TG, Y_EG, Z_7, Z_1);
  addWall(mats.garageWall, X_A - 0.32, X_A, Y_TG, Y_EG, Z_7, Z_1);
  addWall(mats.garageWall, X_F, X_A, Y_TG, Y_EG, Z_1 - 0.32, Z_1);
  addWall(mats.garageWall, X_F, -15.3, Y_TG, Y_EG, Z_7, Z_7 + 0.32);
  addWall(mats.garageWall, -10.7, X_A, Y_TG, Y_EG, Z_7, Z_7 + 0.32);
  for (const cx of [X_E, X_D, 0, X_C, X_B]) {
    for (const cz of [Z_6, -2.2, 1.8, Z_2]) {
      if (Math.abs(cx) < 1 && Math.abs(cz - 1.8) < 1.5) continue;
      addWall(mats.garageWall, cx - 0.22, cx + 0.22, Y_TG, Y_EG - SLAB_T, cz - 0.22, cz + 0.22);
    }
  }
  for (let px = -14.5; px <= 14.5; px += 2.65) {
    batch.addBox(mats.paintWhite, px - 0.04, px + 0.04, Y_TG + 5e-3, Y_TG + 0.015, Z_7 + 0.6, Z_7 + 5.6);
    batch.addBox(mats.paintWhite, px - 0.04, px + 0.04, Y_TG + 5e-3, Y_TG + 0.015, Z_1 - 5.6, Z_1 - 0.6);
  }
  for (const lx of [-12, -5, 2, 9, 14]) {
    for (const lz of [-6.2, -0.5, 5.8]) {
      batch.addBox(mats.ledGlow, lx - 0.75, lx + 0.75, Y_EG - SLAB_T - 0.08, Y_EG - SLAB_T - 0.02, lz - 0.1, lz + 0.1);
    }
  }
  const addParkedCar = (cx, cz, bodyMat, carId, yaw) => {
    // Echte Prozeduralmodelle aus cars.js (createWeimarVehicleModel),
    // Fallback: bisheriges Kistenauto aus Batch-Boxen.
    let placed = false;
    if (carId) {
      const g = typeof window !== "undefined" ? window : globalThis;
      if (typeof g.createWeimarVehicleModel === "function") {
        const made = g.createWeimarVehicleModel(carId, THREE);
        if (made && made.visual) {
          made.visual.position.set(cx, Y_TG, cz);
          if (yaw) made.visual.rotation.y = yaw;
          group.add(made.visual);
          placed = true;
        }
      }
    }
    if (!placed) {
      batch.addBox(bodyMat, cx - 0.9, cx + 0.9, Y_TG + 0.34, Y_TG + 0.92, cz - 2.15, cz + 2.15);
      batch.addBox(bodyMat, cx - 0.78, cx + 0.78, Y_TG + 0.92, Y_TG + 1.42, cz - 1.05, cz + 1.15);
      batch.addBox(mats.glass, cx - 0.74, cx + 0.74, Y_TG + 0.95, Y_TG + 1.38, cz - 1.12, cz + 1.22);
      for (const wx of [-0.88, 0.88]) {
        for (const wz of [-1.35, 1.35]) {
          batch.addBox(mats.darkMetal, cx + wx - 0.14, cx + wx + 0.14, Y_TG, Y_TG + 0.56, cz + wz - 0.28, cz + wz + 0.28);
        }
      }
    }
    regWallCollider(cx - 0.95, cx + 0.95, Y_TG, Y_TG + 1.5, cz - 2.2, cz + 2.2);
  };
  // Stellplaetze: vordere Reihe (Nordwand, Bug zur Wand), hintere Reihe (Suedwand)
  addParkedCar(-5.2, Z_7 + 3, mats.carBodyA, "bmw_x5_e53", Math.PI);
  addParkedCar(8.4, Z_7 + 3, mats.carBodyC, "ford_transit_2020", Math.PI);
  addParkedCar(-12.2, Z_1 - 3.1, mats.carBodyB, "mercedes_s_w223", 0);
  addParkedCar(11.6, Z_1 - 3.1, mats.carBodyA, "golf_mk5", 0);
  addSegmentedWall("x", 4.05, -5.2, 4.1, Y_TG, Y_EG - SLAB_T, 0.22, mats.garageWall, [
    { c: 0.9, w: 1.05, door: true, doorMat: mats.doorFire, doorLabel: "T30-RS Tiefgarage -> Treppenhaus" }
  ]);
  addSegmentedWall("x", 1.95, -5.2, 1.9, Y_TG, Y_EG - SLAB_T, 0.22, mats.garageWall, [
    { c: -4.2, w: 1.05, door: true, doorMat: mats.doorFire, doorLabel: "T30-RS Treppenhaus -> TG" }
  ]);
  addStairFlight({
    xStart: 0.55,
    xEnd: -3.75,
    z0: 2.25,
    z1: 3.7,
    yStart: Y_TG,
    yEnd: Y_EG,
    steps: 16,
    dir: "x",
    wheelchairAllowed: false,
    mat: mats.garageWall,
    handrailSide: "both",
    allowBelowTerrain: true
  });
  const RAMP_Z0 = -14.3;
  const RAMP_Z1 = -10.7;
  const RAMP_X_TOP = 1.6;
  const RAMP_X_BOT = -12.6;
  const rampLen = RAMP_X_TOP - RAMP_X_BOT;
  const rampDy = Y_STREET - Y_TG;
  const rampHyp = Math.hypot(rampLen, rampDy);
  const rampAng = Math.atan2(rampDy, rampLen);
  batch.addCenteredBox(
    mats.garageFloor,
    (RAMP_X_BOT + RAMP_X_TOP) * 0.5,
    (Y_TG + Y_STREET) * 0.5 - 0.14,
    (RAMP_Z0 + RAMP_Z1) * 0.5,
    rampHyp + 0.3,
    0.28,
    RAMP_Z1 - RAMP_Z0,
    0,
    0,
    rampAng
  );
  regFloor(RAMP_X_BOT, RAMP_X_TOP, RAMP_Z0, RAMP_Z1, Y_TG, Y_STREET, "u", true, "wohnpalais_tg_ramp", true);
  batch.addBox(mats.garageFloor, -15.4, RAMP_X_BOT + 0.1, Y_TG - 0.35, Y_TG, RAMP_Z0, Z_7 + 0.2);
  regFloor(-15.3, RAMP_X_BOT + 0.1, RAMP_Z0, Z_7 + 0.35, Y_TG, Y_TG, "flat", true, "wohnpalais_tg_turn", true);
  addWall(mats.garageWall, -15.6, RAMP_X_TOP + 0.4, Y_TG - 0.2, Y_STREET + 0.18, RAMP_Z0 - 0.28, RAMP_Z0);
  addWall(mats.garageWall, -15.6, -15.3, Y_TG - 0.2, Y_STREET + 0.18, RAMP_Z0 - 0.28, Z_7);
  addSteelRailing("x", RAMP_Z0 - 0.14, -15.5, RAMP_X_TOP + 0.2, Y_STREET + 0.18, 1, true);
  addSteelRailing("z", -15.45, RAMP_Z0 - 0.14, Z_7, Y_STREET + 0.18, 1, true);
  batch.addBox(mats.extPlinth, -15.6, -10.6, Y_EG - 0.32, Y_EG, RAMP_Z0 - 0.28, Z_7);
  batch.addBox(mats.extPlinth, RAMP_X_TOP, X_A + 0.6, Y_STREET - 0.25, Y_STREET, -15, Z_7);
  regFloor(RAMP_X_TOP, X_A + 0.6, -15, Z_7 + 0.1, Y_STREET, Y_STREET, "flat", true, "wohnpalais_driveway", false);
  batch.addBox(mats.extPlinth, X_F - 1.2, X_A + 1.2, Y_STREET - 0.35, Y_STREET, Z_1, Z_1 + 1.8);
  batch.addBox(mats.extPlinth, X_A, X_A + 1.2, Y_STREET - 0.35, Y_STREET, -15, Z_1 + 1.8);
  batch.addBox(mats.extPlinth, X_F - 1.2, X_F, Y_STREET - 0.35, Y_STREET, -15, Z_1 + 1.8);
  regFloor(X_F - 1.2, X_A + 1.2, Z_1, Z_1 + 1.8, Y_STREET, Y_STREET, "flat", true, "wohnpalais_sidewalk");
  batch.addBox(mats.tile, X_F, X_D, Y_STREET - 0.25, Y_STREET + 0.04, Z_2, Z_1);
  regFloor(X_F, X_D, Z_2, Z_1, Y_STREET + 0.04, Y_STREET + 0.04, "flat", true, "wohnpalais_arcade");
  batch.addBox(mats.tile, X_F - 1, X_F, Y_STREET - 0.2, Y_STREET + 0.04, Z_7, Z_1);
  regFloor(X_F - 1, X_F, Z_7, Z_1, Y_STREET + 0.04, Y_STREET + 0.04, "flat", true, "wohnpalais_west_walk");
  addStairFlight({
    xStart: -0.9,
    xEnd: 4.5,
    z0: 10.25,
    z1: 9.15,
    yStart: Y_STREET,
    yEnd: Y_FOYER,
    steps: 3,
    dir: "z",
    wheelchairAllowed: false,
    mat: mats.extBand,
    handrailSide: "none"
  });
  batch.addBox(mats.extPlinth, X_D, -0.95, Y_STREET, Y_FOYER + 0.1, 6.2, 10.25);
  batch.addBox(mats.gravel, X_D + 0.12, -1.07, Y_FOYER + 0.06, Y_FOYER + 0.14, 6.32, 10.12);
  regWallCollider(X_D, -0.95, Y_STREET, Y_FOYER + 0.5, 6.2, 10.25);
  batch.addBox(mats.tile, -0.95, X_C, Y_STREET, Y_FOYER, 5.75, 9.18);
  regFloor(-0.95, X_C, 5.75, 9.18, Y_FOYER, Y_FOYER, "flat", true, "wohnpalais_foyer");
  batch.addBox(mats.sauberlauf, 0.45, 3.25, Y_FOYER + 4e-3, Y_FOYER + 0.018, 6.05, 7.65);
  batch.addBox(mats.steel, X_C - 0.18, X_C - 0.02, Y_FOYER + 0.95, Y_FOYER + 1.65, 8.05, 9.05);
  addSegmentedWall("x", 7.75, X_D, X_C, Y_FOYER, Y_OG1 - SLAB_T, 0.14, mats.darkMetal, [
    { c: -3.8, w: 5.2, h: 3.1, sill: 0.05, isWindow: true },
    { c: 1.85, w: 2.1, h: 2.35, door: true, isGlassDoor: true, doubleLeaf: true, doorLabel: "Haupteingang Wohnpalais (Rathenauplatz)" },
    { c: 4.95, w: 3.1, h: 3.1, sill: 0.05, isWindow: true }
  ], 1);
  addStairFlight({
    xStart: 0.45,
    xEnd: 3.25,
    z0: 5.78,
    z1: 4.88,
    yStart: Y_FOYER,
    yEnd: Y_EG,
    steps: 3,
    dir: "z",
    wheelchairAllowed: false,
    mat: mats.tile,
    handrailSide: "none"
  });
  addWall(mats.intWall, -0.95, 0.45, Y_FOYER, Y_EG + 0.95, 4.85, 5.82);
  addWall(mats.intWall, 3.25, X_C, Y_FOYER, Y_EG + 0.95, 4.85, 5.82);
batch.addBox(mats.extPlinth, X_F, X_D, Y_EG - SLAB_T, Y_EG - 0.02, Z_7, Z_2);
  batch.addBox(mats.parquet, X_F + 0.25, X_D - 0.15, Y_EG - 0.02, Y_EG, Z_7 + 0.25, 2);
  batch.addBox(mats.garageFloor, X_F + 0.25, X_D - 0.15, Y_EG - 0.02, Y_EG, 2, Z_2 - 0.2);
  regFloor(X_F + 0.2, X_D, Z_7 + 0.2, Z_2 - 0.1, Y_EG, Y_EG, "flat", true, "wohnpalais_eg_west");
  batch.addBox(mats.deck, X_F - 1.9, X_F, Y_EG - 0.14, Y_EG, Z_7 + 0.3, 2.2);
  regFloor(X_F - 1.85, X_F, Z_7 + 0.35, 2.15, Y_EG, Y_EG, "flat", true, "wohnpalais_eg_west_terrace");
  addSteelRailing("z", X_F - 1.86, Z_7 + 0.35, 2.15, Y_EG, 1, true);
  addSteelRailing("x", Z_7 + 0.35, X_F - 1.86, X_F, Y_EG, 1, true);
  addSteelRailing("x", 2.15, X_F - 1.86, X_F, Y_EG, 1, true);
  batch.addBox(mats.extPlinth, X_C, X_A, Y_EG - SLAB_T, Y_EG - 0.02, Z_7, Z_1);
  batch.addBox(mats.parquet, X_C + 0.15, X_A - 0.25, Y_EG - 0.02, Y_EG, Z_7 + 0.25, Z_1 - 0.25);
  regFloor(X_C, X_A - 0.2, Z_7 + 0.2, Z_1 - 0.2, Y_EG, Y_EG, "flat", true, "wohnpalais_eg_east");
  batch.addBox(mats.tile, X_D, X_C, Y_EG - SLAB_T, Y_EG, Z_4, 2.22);
  regFloor(X_D, X_C, Z_4, 2.22, Y_EG, Y_EG, "flat", true, "wohnpalais_eg_flur");
  batch.addBox(mats.tile, X_D, -3.85, Y_EG - SLAB_T, Y_EG, 2.22, 4.9);
  regFloor(X_D, -3.85, 2.22, 4.9, Y_EG, Y_EG, "flat", true, "wohnpalais_eg_west_land");
  batch.addBox(mats.tile, 0.55, 1.95, Y_EG - SLAB_T, Y_EG, 2.22, 4.9);
  regFloor(0.55, 1.95, 2.22, 4.9, Y_EG, Y_EG, "flat", true, "wohnpalais_eg_mid_land");
  batch.addBox(mats.tile, 3.75, X_C, Y_EG - SLAB_T, Y_EG, 2.22, 4.9);
  regFloor(3.75, X_C, 2.22, 4.9, Y_EG, Y_EG, "flat", true, "wohnpalais_eg_east_land");
  batch.addBox(mats.tile, -3.85, 3.75, Y_EG - SLAB_T, Y_EG, 3.75, 4.9);
  regFloor(-3.85, 3.75, 3.75, 4.9, Y_EG, Y_EG, "flat", true, "wohnpalais_eg_south_land");
  addSteelRailing("x", 2.22, -3.85, 0.55, Y_EG, 1, true);
  addSteelRailing("x", 3.72, -3.85, 0.55, Y_EG, 1, true);
  batch.addBox(mats.extPlinth, X_D, X_C, Y_EG - SLAB_T, Y_EG - 0.04, Z_7, Z_4);
  batch.addBox(mats.gravel, X_D + 0.1, X_C - 2.1, Y_EG - 0.04, Y_EG, Z_7 + 0.1, Z_4);
  batch.addBox(mats.deck, X_C - 2.1, X_C, Y_EG - 0.04, Y_EG, Z_7 + 0.1, Z_4);
  regFloor(X_D, X_C, Z_7, Z_4, Y_EG, Y_EG, "flat", true, "wohnpalais_courtyard");
  addSteelRailing("x", Z_7 + 0.08, X_D, 0.65, Y_EG, 1, true);
  addSteelRailing("x", Z_7 + 0.08, 3.35, X_C, Y_EG, 1, true);
  addStairFlight({
    xStart: 0.65,
    xEnd: 3.35,
    z0: -11.55,
    z1: Z_7,
    yStart: Y_STREET,
    yEnd: Y_EG,
    steps: 5,
    dir: "z",
    wheelchairAllowed: false,
    mat: mats.extBand,
    handrailSide: "none"
  });
  for (const px of [-4.6, 4.1]) {
    for (const pz of [-9.1, -7.2, -5.3, -3.5]) {
      batch.addBox(mats.extPlinth, px - 0.55, px + 0.55, Y_EG, Y_EG + 0.36, pz - 0.55, pz + 0.55);
      batch.addBox(mats.foliage, px - 0.45, px + 0.45, Y_EG + 0.36, Y_EG + 1.05, pz - 0.45, pz + 0.45);
      regWallCollider(px - 0.55, px + 0.55, Y_EG, Y_EG + 1.1, pz - 0.55, pz + 0.55);
    }
  }
  const egTop = Y_OG1 - SLAB_T;
  addSegmentedWall("z", X_F + 0.16, Z_7, Z_2, Y_EG, egTop, 0.32, mats.extWall, [
    { c: -8.3, w: 2.2, h: 2.58, sill: 0.04, isWindow: true },
    { c: -4.4, w: 2.2, h: 2.58, sill: 0.04, isWindow: true },
    { c: -0.2, w: 1.15, h: 2.3, door: true, isGlassDoor: true, doorLabel: "Terrassent\xFCr West (EG)" },
    { c: 4.1, w: 2, h: 2.2, sill: 0.35, isWindow: true }
    // Fahrradraum window
  ], -1);
  addSegmentedWall("x", Z_2 - 0.16, X_F, X_D, Y_EG, egTop, 0.32, mats.extWall, [
    { c: -14.8, w: 1.05, h: 2.15, door: true, doorMat: mats.doorFire, doorLabel: "Fahrradraum (90 cm)" }
  ], 1);
  addSegmentedWall("z", X_A - 0.16, Z_7, Z_1, Y_EG, egTop, 0.32, mats.extWall, [
    { c: -8.2, w: 2.2, h: 2.58, sill: 0.04, isWindow: true },
    { c: -4.3, w: 2.2, h: 2.58, sill: 0.04, isWindow: true },
    { c: -0.2, w: 2.2, h: 2.58, sill: 0.04, isWindow: true },
    { c: 3.8, w: 2.2, h: 2.58, sill: 0.04, isWindow: true },
    { c: 8.1, w: 1.25, h: 2.3, door: true, isGlassDoor: true, doorLabel: "Eingang Ost (Gewerbe / EG)" }
  ], 1);
  addSegmentedWall("x", Z_1 - 0.16, X_C, X_A, Y_EG, egTop, 0.32, mats.extWall, [
    { c: 10.6, w: 2.2, h: 2.58, sill: 0.04, isWindow: true },
    { c: 14.4, w: 2.2, h: 2.58, sill: 0.04, isWindow: true }
  ], 1);
  addSegmentedWall("x", Z_7 + 0.16, X_F, X_D, Y_EG, egTop, 0.32, mats.extWall, [
    { c: -14.2, w: 1.2, h: 2.58, sill: 0.04, isWindow: true }
  ], -1);
  addSegmentedWall("x", Z_7 + 0.16, X_C, X_A, Y_EG, egTop, 0.32, mats.extWall, [
    { c: 14.2, w: 1.2, h: 2.58, sill: 0.04, isWindow: true }
  ], -1);
  addSegmentedWall("z", X_D - 0.14, Z_7, Z_4, Y_EG, egTop, 0.28, mats.extWall, [
    { c: -8, w: 1.6, h: 2.58, sill: 0.04, isWindow: true },
    { c: -4.2, w: 1.6, h: 2.58, sill: 0.04, isWindow: true }
  ], 1);
  addSegmentedWall("z", X_C + 0.14, Z_7, Z_4, Y_EG, egTop, 0.28, mats.extWall, [
    { c: -8, w: 1.6, h: 2.58, sill: 0.04, isWindow: true },
    { c: -4.2, w: 1.15, h: 2.3, door: true, isGlassDoor: true, doorLabel: "Hof-Balkont\xFCr Ost (EG)" }
  ], -1);
  addSegmentedWall("x", Z_4 + 0.14, X_D, X_C, Y_EG, egTop, 0.28, mats.extWall, [
    { c: -4.2, w: 2.2, h: 2.4, sill: 0.2, isWindow: true },
    { c: 2.2, w: 2, h: 2.3, door: true, isGlassDoor: true, doubleLeaf: true, doorLabel: "Hofausgang Innenhof (EG)" },
    { c: 5, w: 1.8, h: 2.4, sill: 0.2, isWindow: true }
  ], -1);
  addSegmentedWall("x", -0.45, X_D, X_C, Y_EG, egTop, 0.18, mats.intWall, [
    { c: 2.2, w: 1.8, h: 2.25, door: false }
    // open passage into Courtyard Windfang
  ]);
  addWall(mats.intWall, 1, 1.16, Y_EG, egTop, Z_4, -0.45);
  addWall(mats.intWall, 3.24, 3.4, Y_EG, egTop, Z_4, -0.45);
  addSegmentedWall("z", X_D, -0.45, 6.2, Y_EG, egTop, 0.22, mats.intWall, [
    { c: 0.75, w: 1, door: true, doorMat: mats.doorApt, doorLabel: "Wohnung EG West (90 cm)" },
    { c: 3.4, w: 1, door: true, doorMat: mats.doorFire, doorLabel: "T30-RS Fahrradraum (90 cm)" }
  ]);
  addSegmentedWall("z", X_C, -0.45, 6.2, Y_EG, egTop, 0.22, mats.intWall, [
    { c: 0.75, w: 1, door: true, doorMat: mats.doorApt, doorLabel: "Wohnung EG Ost (90 cm)" },
    { c: 3.4, w: 1, door: true, doorMat: mats.doorFire, doorLabel: "T30-RS Einheit EG S\xFCdost (90 cm)" }
  ]);
  addWall(mats.intWall, X_F + 0.3, X_D - 0.1, Y_EG, egTop, 1.92, 2.12);
  addSegmentedWall("z", -13.2, Z_7 + 0.3, -2.5, Y_EG, egTop, 0.14, mats.intWall, [
    { c: -7.8, w: 0.96, door: true, doorLabel: "Zimmer 1 EG West (90 cm)" },
    { c: -4.4, w: 0.96, door: true, doorLabel: "Zimmer 2 EG West (90 cm)" }
  ]);
  addWall(mats.intWall, X_F + 0.3, -13.2, Y_EG, egTop, -6.1, -5.96);
  addSegmentedWall("z", -10.5, Z_7 + 0.3, -2.5, Y_EG, egTop, 0.14, mats.intWall, [
    { c: -8, w: 0.96, door: true, doorLabel: "Bad Barrierefrei EG West (90 cm)" },
    { c: -3.6, w: 0.96, door: true, doorLabel: "G\xE4ste-WC EG West (90 cm)" }
  ]);
  batch.addBox(mats.bathTile, -13.1, -10.6, Y_EG - 0.01, Y_EG + 0.015, Z_7 + 0.35, -5.5);
  addBathFixtures(-11.85, -7.8, Y_EG, 1);
  addKitchenCounter(-5.8, -2.8, Z_4 + 0.32, Z_4 + 0.92, Y_EG);
  for (let rx = -15.5; rx <= -8.5; rx += 1) {
    batch.addBox(mats.steel, rx - 0.025, rx + 0.025, Y_EG, Y_EG + 0.78, 2.55, 2.6);
    batch.addBox(mats.steel, rx - 0.025, rx + 0.025, Y_EG, Y_EG + 0.78, 3.25, 3.3);
    batch.addBox(mats.steel, rx - 0.025, rx + 0.025, Y_EG + 0.74, Y_EG + 0.78, 2.55, 3.3);
  }
  addWall(mats.intWall, X_C + 0.1, X_A - 0.3, Y_EG, egTop, 2.02, 2.2);
  addSegmentedWall("z", 13.2, Z_7 + 0.3, -2.2, Y_EG, egTop, 0.14, mats.intWall, [
    { c: -7.8, w: 0.96, door: true, doorLabel: "Zimmer 1 EG Ost (90 cm)" },
    { c: -4.4, w: 0.96, door: true, doorLabel: "Zimmer 2 EG Ost (90 cm)" }
  ]);
  addWall(mats.intWall, 13.2, X_A - 0.3, Y_EG, egTop, -6.1, -5.96);
  addSegmentedWall("z", 10.6, Z_7 + 0.3, -2.2, Y_EG, egTop, 0.14, mats.intWall, [
    { c: -8, w: 0.96, door: true, doorLabel: "Bad Barrierefrei EG Ost (90 cm)" },
    { c: -3.6, w: 0.96, door: true, doorLabel: "WC EG Ost (90 cm)" }
  ]);
  batch.addBox(mats.bathTile, 10.7, 13.1, Y_EG - 0.01, Y_EG + 0.015, Z_7 + 0.35, -5.5);
  addBathFixtures(11.9, -7.8, Y_EG, -1);
  addKitchenCounter(3.8, 6.3, Z_4 + 0.32, Z_4 + 0.92, Y_EG);
  addSegmentedWall("z", 10.6, 4.8, 7.2, Y_EG, egTop, 0.14, mats.intWall, [
    { c: 6, w: 0.96, door: true, doorLabel: "WC Einheit S\xFCdost (90 cm)" }
  ]);
  addWall(mats.intWall, 8.2, 10.6, Y_EG, egTop, 4.8, 4.94);
  addWall(mats.intWall, 8.2, 10.6, Y_EG, egTop, 7.06, 7.2);
  addWall(mats.intWall, 8.2, 8.34, Y_EG, egTop, 4.8, 7.2);
  addKitchenCounter(8.4, 10.5, 4.15, 4.75, Y_EG);
  addStairFlight({
    xStart: 0.55,
    xEnd: -4.13,
    z0: 2.25,
    z1: 3.7,
    yStart: Y_EG,
    yEnd: Y_OG1,
    steps: 18,
    dir: "x",
    wheelchairAllowed: false,
    mat: mats.tile,
    handrailSide: "both"
  });
  const buildTypicalOG = (floorIdx, yFloor, yNext) => {
    const yCeil = yNext - SLAB_T;
    const tag = floorIdx === 1 ? "1. OG" : "2. OG";
    const pfx = floorIdx === 1 ? "P_W1" : "P_W2";
    batch.addBox(mats.extBand, X_F - 0.08, X_A + 0.08, yFloor - 0.42, yFloor + 0.08, Z_1 - 0.06, Z_1 + 0.08);
    batch.addBox(mats.extBand, X_F - 0.08, X_F + 0.06, yFloor - 0.42, yFloor + 0.08, Z_7 - 0.08, Z_1 + 0.08);
    batch.addBox(mats.extBand, X_A - 0.06, X_A + 0.08, yFloor - 0.42, yFloor + 0.08, Z_7 - 0.08, Z_1 + 0.08);
    batch.addBox(mats.extBand, X_F - 0.08, X_D + 0.08, yFloor - 0.42, yFloor + 0.08, Z_7 - 0.08, Z_7 + 0.06);
    batch.addBox(mats.extBand, X_C - 0.08, X_A + 0.08, yFloor - 0.42, yFloor + 0.08, Z_7 - 0.08, Z_7 + 0.06);
    batch.addBox(mats.extBand, X_D - 0.04, X_C + 0.04, yFloor - 0.42, yFloor + 0.08, Z_4 - 0.08, Z_4 + 0.06);
    batch.addBox(mats.ceiling, X_F, X_D, yFloor - SLAB_T, yFloor - 0.03, Z_7, Z_1);
    batch.addBox(mats.parquet, X_F + 0.28, X_D - 0.1, yFloor - 0.03, yFloor, Z_7 + 0.28, Z_1 - 0.28);
    regFloor(X_F + 0.25, X_D, Z_7 + 0.25, Z_1 - 0.25, yFloor, yFloor, "flat", true, `wohnpalais_og${floorIdx}_west`);
    batch.addBox(mats.ceiling, X_C, X_A, yFloor - SLAB_T, yFloor - 0.03, Z_7, Z_1);
    batch.addBox(mats.parquet, X_C + 0.1, X_A - 0.28, yFloor - 0.03, yFloor, Z_7 + 0.28, Z_1 - 0.28);
    regFloor(X_C, X_A - 0.25, Z_7 + 0.25, Z_1 - 0.25, yFloor, yFloor, "flat", true, `wohnpalais_og${floorIdx}_east`);
    batch.addBox(mats.ceiling, X_D, X_C, yFloor - SLAB_T, yFloor - 0.03, Z_4, 2.22);
    batch.addBox(mats.tile, X_D, X_C, yFloor - 0.03, yFloor, -0.45, 2.22);
    batch.addBox(mats.parquet, X_D, X_C, yFloor - 0.03, yFloor, Z_4 + 0.25, -0.45);
    regFloor(X_D, X_C, Z_4 + 0.2, 2.22, yFloor, yFloor, "flat", true, `wohnpalais_og${floorIdx}_flur`);
    batch.addBox(mats.tile, X_D, -4.15, yFloor - SLAB_T, yFloor, 2.22, 3.85);
    regFloor(X_D, -4.15, 2.22, 3.85, yFloor, yFloor, "flat", true, `wohnpalais_og${floorIdx}_land_w`);
    batch.addBox(mats.tile, 0.55, 1.95, yFloor - SLAB_T, yFloor, 2.22, 3.85);
    regFloor(0.55, 1.95, 2.22, 3.85, yFloor, yFloor, "flat", true, `wohnpalais_og${floorIdx}_land_m`);
    batch.addBox(mats.tile, 3.75, X_C, yFloor - SLAB_T, yFloor, 2.22, 3.85);
    regFloor(3.75, X_C, 2.22, 3.85, yFloor, yFloor, "flat", true, `wohnpalais_og${floorIdx}_land_e`);
    batch.addBox(mats.ceiling, X_D, X_C, yFloor - SLAB_T, yFloor - 0.03, 3.85, Z_1);
    batch.addBox(mats.parquet, X_D, X_C, yFloor - 0.03, yFloor, 3.85, 8.15);
    batch.addBox(mats.tile, X_D + 0.2, X_C - 0.2, yFloor - 0.03, yFloor, 8.15, Z_1 - 0.2);
    regFloor(X_D, X_C, 3.85, Z_1 - 0.25, yFloor, yFloor, "flat", true, `wohnpalais_og${floorIdx}_south`);
    batch.addBox(mats.tile, X_C - 2, X_C, yFloor - 0.24, yFloor, Z_7 + 0.2, Z_4);
    regFloor(X_C - 1.95, X_C, Z_7 + 0.25, Z_4, yFloor, yFloor, "flat", true, `wohnpalais_og${floorIdx}_balkon`);
    addSteelRailing("z", X_C - 1.96, Z_7 + 0.25, Z_4, yFloor, 1.04, true);
    addSteelRailing("x", Z_7 + 0.25, X_C - 1.96, X_C, yFloor, 1.04, true);
    addSteelRailing("x", 2.22, -4.15, 0.55, yFloor, 1.02, true);
    addSegmentedWall("x", Z_1 - 0.16, X_F, X_D, yFloor, yCeil, 0.32, mats.extWall, [
      { c: -14.8, w: 2.3, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: -9.3, w: 1.2, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true }
    ], 1);
    addSegmentedWall("x", Z_1 - 0.16, X_C, X_A, yFloor, yCeil, 0.32, mats.extWall, [
      { c: 9.3, w: 1.2, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: 14.8, w: 2.3, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true }
    ], 1);
    addWall(mats.extWall, X_D, X_C, yFloor, yFloor + 1.05, Z_1 - 0.24, Z_1);
    addWall(mats.extWall, -0.55, 0.55, yFloor, yCeil, 8.15, Z_1);
    addSegmentedWall("x", 8.15, X_D, -0.55, yFloor, yCeil, 0.2, mats.extWall, [
      { c: -4.8, w: 2.4, h: 2.55, sill: 0.04, isWindow: true },
      { c: -2, w: 1.2, h: 2.3, door: true, isGlassDoor: true, doorLabel: `Loggia ${pfx}.3 (${tag})` }
    ], 1);
    addSegmentedWall("x", 8.15, 0.55, X_C, yFloor, yCeil, 0.2, mats.extWall, [
      { c: 2, w: 1.2, h: 2.3, door: true, isGlassDoor: true, doorLabel: `Loggia ${pfx}.2 (${tag})` },
      { c: 4.8, w: 2.4, h: 2.55, sill: 0.04, isWindow: true }
    ], 1);
    addSegmentedWall("z", X_F + 0.16, Z_7, Z_1, yFloor, yCeil, 0.32, mats.extWall, [
      { c: -8.3, w: 2.3, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: -4.5, w: 2.3, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: -0.1, w: 2.5, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: 4, w: 2.3, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true }
    ], -1);
    addSegmentedWall("z", X_A - 0.16, Z_7, Z_1, yFloor, yCeil, 0.32, mats.extWall, [
      { c: -8.2, w: 2.3, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: -4.3, w: 2.3, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: -0.2, w: 2.3, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: 3.9, w: 2.3, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true }
    ], 1);
    addSegmentedWall("x", Z_7 + 0.16, X_F, X_D, yFloor, yCeil, 0.32, mats.extWall, [
      { c: -14.2, w: 1.2, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: -9, w: 2.3, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true }
    ], -1);
    addSegmentedWall("x", Z_7 + 0.16, X_C, X_A, yFloor, yCeil, 0.32, mats.extWall, [
      { c: 14.2, w: 1.2, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true }
    ], -1);
    addSegmentedWall("z", X_D - 0.14, Z_7, Z_4, yFloor, yCeil, 0.28, mats.extWall, [
      { c: -8, w: 1.6, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: -4.2, w: 1.6, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true }
    ], 1);
    addSegmentedWall("z", X_C + 0.14, Z_7, Z_4, yFloor, yCeil, 0.28, mats.extWall, [
      { c: -8, w: 1.6, h: 2.62, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: -4.5, w: 1.15, h: 2.3, door: true, isGlassDoor: true, doorLabel: `Balkon ${pfx}.1 (${tag})` }
    ], -1);
    addSegmentedWall("x", Z_4 + 0.14, X_D, X_C, yFloor, yCeil, 0.28, mats.extWall, [
      { c: -4.6, w: 2.2, h: 2.55, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: -1.4, w: 1.1, h: 2.55, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: 1.4, w: 1.1, h: 2.55, sill: 0.04, isWindow: true, frenchRailing: true },
      { c: 4.6, w: 2.2, h: 2.55, sill: 0.04, isWindow: true, frenchRailing: true }
    ], -1);
    addWall(mats.intWall, X_D, X_C, yFloor, yCeil, -0.55, -0.37);
    addWall(mats.intWall, X_D, X_C, yFloor, yCeil, 3.82, 4.02);
    addWall(mats.intWall, -0.12, 0.12, yFloor, yCeil, Z_4, -0.45);
    addWall(mats.intWall, -0.12, 0.12, yFloor, yCeil, 3.92, 8.15);
    addWall(mats.intWall, X_F + 0.3, X_D - 0.1, yFloor, yCeil, 2.02, 2.22);
    addWall(mats.intWall, X_C + 0.1, X_A - 0.3, yFloor, yCeil, 2.02, 2.22);
    addSegmentedWall("z", X_D, -0.45, 3.92, yFloor, yCeil, 0.22, mats.intWall, [
      { c: 0.75, w: 1, door: true, doorMat: mats.doorApt, doorLabel: `${pfx}.4 (119,7 m\xB2 \xB7 NW)` },
      { c: 2.95, w: 1, door: true, doorMat: mats.doorApt, doorLabel: `${pfx}.3 (101,9 m\xB2 \xB7 SW)` }
    ]);
    addSegmentedWall("z", X_C, -0.45, 3.92, yFloor, yCeil, 0.22, mats.intWall, [
      { c: 0.75, w: 1, door: true, doorMat: mats.doorApt, doorLabel: `${pfx}.1 (128,5 m\xB2 \xB7 NE)` },
      { c: 2.95, w: 1, door: true, doorMat: mats.doorApt, doorLabel: `${pfx}.2 (101,1 m\xB2 \xB7 SE)` }
    ]);
    addSegmentedWall("z", -13.1, Z_7 + 0.3, -2.2, yFloor, yCeil, 0.14, mats.intWall, [
      { c: -8, w: 0.94, door: true, doorLabel: `Zimmer (${pfx}.4)` },
      { c: -4.4, w: 0.94, door: true, doorLabel: `Zimmer (${pfx}.4)` }
    ]);
    addWall(mats.intWall, X_F + 0.3, -13.1, yFloor, yCeil, -6.1, -5.96);
    addSegmentedWall("z", -10.5, Z_7 + 0.3, -2.2, yFloor, yCeil, 0.14, mats.intWall, [
      { c: -8, w: 0.94, door: true, doorLabel: `Bad (${pfx}.4)` },
      { c: -3.5, w: 0.94, door: true, doorLabel: `WC (${pfx}.4)` }
    ]);
    batch.addBox(mats.bathTile, -13, -10.6, yFloor - 0.01, yFloor + 0.012, Z_7 + 0.35, -5.4);
    addBathFixtures(-11.8, -7.8, yFloor, 1);
    addKitchenCounter(-6.2, -2.5, Z_4 + 0.3, Z_4 + 0.92, yFloor);
    addSegmentedWall("z", 13.1, Z_7 + 0.3, 2, yFloor, yCeil, 0.14, mats.intWall, [
      { c: -8, w: 0.94, door: true, doorLabel: `Zimmer (${pfx}.1)` },
      { c: -4.4, w: 0.94, door: true, doorLabel: `Zimmer (${pfx}.1)` },
      { c: 0.2, w: 0.94, door: true, doorLabel: `Zimmer (${pfx}.1)` }
    ]);
    addWall(mats.intWall, 13.1, X_A - 0.3, yFloor, yCeil, -6.1, -5.96);
    addWall(mats.intWall, 13.1, X_A - 0.3, yFloor, yCeil, -2.1, -1.96);
    addSegmentedWall("z", 10.6, Z_7 + 0.3, -2, yFloor, yCeil, 0.14, mats.intWall, [
      { c: -8, w: 0.94, door: true, doorLabel: `Bad (${pfx}.1)` },
      { c: -3.5, w: 0.94, door: true, doorLabel: `WC (${pfx}.1)` }
    ]);
    batch.addBox(mats.bathTile, 10.7, 13, yFloor - 0.01, yFloor + 0.012, Z_7 + 0.35, -5.4);
    addBathFixtures(11.85, -7.8, yFloor, -1);
    addKitchenCounter(2.5, 6.2, Z_4 + 0.3, Z_4 + 0.92, yFloor);
    addSegmentedWall("z", -13.1, 2.2, Z_1 - 0.3, yFloor, yCeil, 0.14, mats.intWall, [
      { c: 4, w: 0.94, door: true, doorLabel: `Zimmer (${pfx}.3)` },
      { c: 8.1, w: 0.94, door: true, doorLabel: `Zimmer (${pfx}.3)` }
    ]);
    addWall(mats.intWall, X_F + 0.3, -13.1, yFloor, yCeil, 5.95, 6.1);
    addSegmentedWall("z", -10.5, 4.4, Z_1 - 0.3, yFloor, yCeil, 0.14, mats.intWall, [
      { c: 8.1, w: 0.94, door: true, doorLabel: `Bad (${pfx}.3)` }
    ]);
    batch.addBox(mats.bathTile, -13, -10.6, yFloor - 0.01, yFloor + 0.012, 6.2, Z_1 - 0.35);
    addBathFixtures(-11.8, 8.2, yFloor, 1);
    addKitchenCounter(-10.2, -7.2, Z_1 - 0.95, Z_1 - 0.35, yFloor);
    addSegmentedWall("z", 13.1, 2.2, Z_1 - 0.3, yFloor, yCeil, 0.14, mats.intWall, [
      { c: 4, w: 0.94, door: true, doorLabel: `Zimmer (${pfx}.2)` },
      { c: 8.1, w: 0.94, door: true, doorLabel: `Zimmer (${pfx}.2)` }
    ]);
    addWall(mats.intWall, 13.1, X_A - 0.3, yFloor, yCeil, 5.95, 6.1);
    addSegmentedWall("z", 10.6, 4.4, Z_1 - 0.3, yFloor, yCeil, 0.14, mats.intWall, [
      { c: 8.1, w: 0.94, door: true, doorLabel: `Bad (${pfx}.2)` }
    ]);
    batch.addBox(mats.bathTile, 10.7, 13, yFloor - 0.01, yFloor + 0.012, 6.2, Z_1 - 0.35);
    addBathFixtures(11.85, 8.2, yFloor, -1);
    addKitchenCounter(7.2, 10.2, Z_1 - 0.95, Z_1 - 0.35, yFloor);
    for (const lx of [-4.5, -1.5, 1.5, 4.5]) {
      batch.addBox(mats.ledGlow, lx - 0.35, lx + 0.35, yCeil - 0.04, yCeil, 0.55, 0.95);
    }
    addStairFlight({
      xStart: floorIdx === 2 ? 0.72 : 0.55,
      xEnd: floorIdx === 2 ? -4.25 : -4.13,
      z0: 2.25,
      z1: 3.7,
      yStart: yFloor,
      yEnd: yNext,
      steps: floorIdx === 2 ? 20 : 18,
      dir: "x",
      wheelchairAllowed: false,
      mat: mats.tile,
      handrailSide: "both"
    });
  };
  buildTypicalOG(1, Y_OG1, Y_OG2);
  buildTypicalOG(2, Y_OG2, Y_DG);
  const dgCeil = Y_ROOF_DG - 0.28;
  batch.addBox(mats.extBand, X_F - 0.1, X_A + 0.1, Y_DG - 0.45, Y_DG + 0.34, Z_1 - 0.28, Z_1 + 0.08);
  batch.addBox(mats.extBand, X_F - 0.1, X_F + 0.28, Y_DG - 0.45, Y_DG + 0.34, Z_7 - 0.08, Z_1 + 0.08);
  batch.addBox(mats.extBand, X_A - 0.28, X_A + 0.1, Y_DG - 0.45, Y_DG + 0.34, Z_7 - 0.08, Z_1 + 0.08);
  batch.addBox(mats.extBand, X_F - 0.1, X_D + 0.08, Y_DG - 0.45, Y_DG + 0.34, Z_7 - 0.08, Z_7 + 0.28);
  batch.addBox(mats.extBand, X_C - 0.08, X_A + 0.1, Y_DG - 0.45, Y_DG + 0.34, Z_7 - 0.08, Z_7 + 0.28);
  batch.addBox(mats.extBand, X_D - 0.04, X_C + 0.04, Y_DG - 0.45, Y_DG + 0.34, Z_4 - 0.08, Z_4 + 0.22);
  batch.addBox(mats.ceiling, X_F, X_A, Y_DG - SLAB_T, Y_DG - 0.04, Z_2, Z_1);
  batch.addBox(mats.gravel, X_F + 0.28, X_A - 0.28, Y_DG - 0.04, Y_DG, Z_2, Z_1 - 0.28);
  regFloor(X_F + 0.3, X_A - 0.3, Z_2, Z_1 - 0.3, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_south_roof");
  batch.addBox(mats.ceiling, X_F, X_D, Y_DG - SLAB_T, Y_DG - 0.04, Z_7, Z_6);
  batch.addBox(mats.gravel, X_F + 0.28, -13.6, Y_DG - 0.04, Y_DG, Z_7 + 0.28, Z_6);
  batch.addBox(mats.tile, -13.6, X_D - 0.15, Y_DG - 0.04, Y_DG, Z_7 + 0.4, Z_6);
  regFloor(X_F + 0.3, X_D - 0.15, Z_7 + 0.35, Z_6, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_terrace_w");
  addSteelRailing("x", Z_7 + 0.42, -13.6, X_D - 0.15, Y_DG, 1.05, true);
  addSteelRailing("z", -13.6, Z_7 + 0.42, Z_6, Y_DG, 1.05, true);
  addSteelRailing("z", X_D - 0.15, Z_7 + 0.42, Z_6, Y_DG, 1.05, true);
  batch.addBox(mats.ceiling, X_C, X_A, Y_DG - SLAB_T, Y_DG - 0.04, Z_7, Z_6);
  batch.addBox(mats.gravel, 13.6, X_A - 0.28, Y_DG - 0.04, Y_DG, Z_7 + 0.28, Z_6);
  batch.addBox(mats.tile, X_C + 0.15, 13.6, Y_DG - 0.04, Y_DG, Z_7 + 0.4, Z_6);
  regFloor(X_C + 0.15, X_A - 0.3, Z_7 + 0.35, Z_6, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_terrace_e");
  addSteelRailing("x", Z_7 + 0.42, X_C + 0.15, 13.6, Y_DG, 1.05, true);
  addSteelRailing("z", 13.6, Z_7 + 0.42, Z_6, Y_DG, 1.05, true);
  addSteelRailing("z", X_C + 0.15, Z_7 + 0.42, Z_6, Y_DG, 1.05, true);
  batch.addBox(mats.ceiling, X_D, X_C, Y_DG - SLAB_T, Y_DG - 0.04, Z_4, -0.45);
  batch.addBox(mats.gravel, X_D, X_C, Y_DG - 0.04, Y_DG, Z_4 + 0.22, -0.45);
  regFloor(X_D, X_C, Z_4 + 0.25, -0.45, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_mid_roof");
  batch.addBox(mats.ceiling, X_F, X_D, Y_DG - SLAB_T, Y_DG - 0.03, Z_6, Z_2);
  batch.addBox(mats.parquet, X_F + 0.28, X_D, Y_DG - 0.03, Y_DG, Z_6 + 0.28, Z_2 - 0.28);
  regFloor(X_F + 0.25, X_D, Z_6 + 0.25, Z_2 - 0.25, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_west");
  batch.addBox(mats.ceiling, X_C, X_A, Y_DG - SLAB_T, Y_DG - 0.03, Z_6, Z_2);
  batch.addBox(mats.parquet, X_C, X_A - 0.28, Y_DG - 0.03, Y_DG, Z_6 + 0.28, Z_2 - 0.28);
  regFloor(X_C, X_A - 0.25, Z_6 + 0.25, Z_2 - 0.25, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_east");
  batch.addBox(mats.tile, X_D, X_C, Y_DG - SLAB_T, Y_DG, -0.45, 2.22);
  regFloor(X_D, X_C, -0.45, 2.22, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_flur");
  batch.addBox(mats.tile, X_D, -4.25, Y_DG - SLAB_T, Y_DG, 2.22, 3.85);
  regFloor(X_D, -4.25, 2.22, 3.85, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_land_w");
  batch.addBox(mats.tile, 0.72, 1.95, Y_DG - SLAB_T, Y_DG, 2.22, 3.85);
  regFloor(0.72, 1.95, 2.22, 3.85, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_land_m");
  batch.addBox(mats.tile, 3.75, X_C, Y_DG - SLAB_T, Y_DG, 2.22, 3.85);
  regFloor(3.75, X_C, 2.22, 3.85, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_land_e");
  addSteelRailing("x", 2.22, -4.25, 0.72, Y_DG, 1.04, true);
  batch.addBox(mats.tile, X_D, X_C, Y_DG - SLAB_T, Y_DG, 3.85, Z_2);
  regFloor(X_D, X_C, 3.85, Z_2, Y_DG, Y_DG, "flat", true, "wohnpalais_dg_loggia");
  addWall(mats.extWall, -0.5, 0.5, Y_DG, dgCeil, 3.85, Z_2);
  addSteelRailing("x", Z_2 - 0.1, X_D, -0.5, Y_DG, 1.05, true);
  addSteelRailing("x", Z_2 - 0.1, 0.5, X_C, Y_DG, 1.05, true);
  addSegmentedWall("z", X_F + 0.16, Z_6, Z_2, Y_DG, dgCeil, 0.32, mats.extWall, [
    { c: -4.2, w: 2.2, h: 2.5, sill: 0.04, isWindow: true, frenchRailing: true },
    { c: -0.2, w: 2.2, h: 2.5, sill: 0.04, isWindow: true, frenchRailing: true },
    { c: 3.8, w: 2.2, h: 2.5, sill: 0.04, isWindow: true, frenchRailing: true }
  ], -1);
  addSegmentedWall("z", X_A - 0.16, Z_6, Z_2, Y_DG, dgCeil, 0.32, mats.extWall, [
    { c: -4.2, w: 2.2, h: 2.5, sill: 0.04, isWindow: true, frenchRailing: true },
    { c: -0.2, w: 2.2, h: 2.5, sill: 0.04, isWindow: true, frenchRailing: true },
    { c: 3.8, w: 2.2, h: 2.5, sill: 0.04, isWindow: true, frenchRailing: true }
  ], 1);
  addSegmentedWall("x", Z_2 - 0.16, X_F, X_D, Y_DG, dgCeil, 0.32, mats.extWall, [
    { c: -14.2, w: 1.15, h: 2.5, sill: 0.04, isWindow: true },
    { c: -9, w: 1.15, h: 2.5, sill: 0.04, isWindow: true }
  ], 1);
  addSegmentedWall("x", Z_2 - 0.16, X_C, X_A, Y_DG, dgCeil, 0.32, mats.extWall, [
    { c: 9, w: 1.15, h: 2.5, sill: 0.04, isWindow: true },
    { c: 14.2, w: 1.15, h: 2.5, sill: 0.04, isWindow: true }
  ], 1);
  addSegmentedWall("x", Z_6 + 0.16, X_F, X_D, Y_DG, dgCeil, 0.32, mats.extWall, [
    { c: -14.2, w: 1.15, h: 2.5, sill: 0.04, isWindow: true },
    { c: -9, w: 2, h: 2.35, door: true, isGlassDoor: true, doubleLeaf: true, doorLabel: "Dachterrasse West (P_W3.2)" }
  ], -1);
  addSegmentedWall("x", Z_6 + 0.16, X_C, X_A, Y_DG, dgCeil, 0.32, mats.extWall, [
    { c: 9.2, w: 2, h: 2.35, door: true, isGlassDoor: true, doubleLeaf: true, doorLabel: "Dachterrasse Ost (P_W3.1)" },
    { c: 14.2, w: 1.2, h: 2.5, sill: 0.04, isWindow: true }
  ], -1);
  addSegmentedWall("z", X_D - 0.14, Z_6, -0.45, Y_DG, dgCeil, 0.28, mats.extWall, [
    { c: -3.2, w: 2.2, h: 2.5, sill: 0.04, isWindow: true }
  ], 1);
  addSegmentedWall("z", X_C + 0.14, Z_6, -0.45, Y_DG, dgCeil, 0.28, mats.extWall, [
    { c: -3.2, w: 2.2, h: 2.5, sill: 0.04, isWindow: true }
  ], -1);
  addSegmentedWall("x", -0.45, X_D, X_C, Y_DG, dgCeil, 0.26, mats.extWall, [
    { c: 0, w: 0.96, h: 2.15, door: true, doorMat: mats.doorFire, doorLabel: "Wartungst\xFCr Flachdach" }
  ], -1);
  addWall(mats.extWall, X_D, X_C, Y_DG, dgCeil, 3.82, 4.02);
  addSegmentedWall("z", X_D, -0.45, Z_2, Y_DG, dgCeil, 0.22, mats.intWall, [
    { c: 0.75, w: 1, door: true, doorMat: mats.doorApt, doorLabel: "Penthouse P_W3.2 (114,0 m\xB2 \xB7 West)" },
    { c: 5, w: 1.2, h: 2.3, door: true, isGlassDoor: true, doorLabel: "S\xFCd-Loggia P_W3.2" }
  ]);
  addSegmentedWall("z", X_C, -0.45, Z_2, Y_DG, dgCeil, 0.22, mats.intWall, [
    { c: 0.75, w: 1, door: true, doorMat: mats.doorApt, doorLabel: "Penthouse P_W3.1 (127,7 m\xB2 \xB7 Ost)" },
    { c: 5, w: 1.2, h: 2.3, door: true, isGlassDoor: true, doorLabel: "S\xFCd-Loggia P_W3.1" }
  ]);
  addSegmentedWall("z", -13, Z_6 + 0.3, Z_2 - 0.3, Y_DG, dgCeil, 0.14, mats.intWall, [
    { c: -4.2, w: 0.96, door: true, doorLabel: "Schlafzimmer (P_W3.2)" },
    { c: -0.2, w: 0.96, door: true, doorLabel: "Zimmer (P_W3.2)" },
    { c: 3.8, w: 0.96, door: true, doorLabel: "Zimmer (P_W3.2)" }
  ]);
  addWall(mats.intWall, X_F + 0.3, -13, Y_DG, dgCeil, -2.2, -2.06);
  addWall(mats.intWall, X_F + 0.3, -13, Y_DG, dgCeil, 1.8, 1.94);
  addSegmentedWall("z", -10.5, 0.6, Z_2 - 0.3, Y_DG, dgCeil, 0.14, mats.intWall, [
    { c: 3.8, w: 0.96, door: true, doorLabel: "Bad (P_W3.2)" }
  ]);
  batch.addBox(mats.bathTile, -12.9, -10.6, Y_DG - 0.01, Y_DG + 0.012, 2, Z_2 - 0.35);
  addBathFixtures(-11.75, 4, Y_DG, 1);
  addKitchenCounter(-10.2, -7.2, Z_2 - 0.95, Z_2 - 0.35, Y_DG);
  addSegmentedWall("z", 13, Z_6 + 0.3, Z_2 - 0.3, Y_DG, dgCeil, 0.14, mats.intWall, [
    { c: -4.2, w: 0.96, door: true, doorLabel: "Schlafzimmer (P_W3.1)" },
    { c: -0.2, w: 0.96, door: true, doorLabel: "Zimmer (P_W3.1)" },
    { c: 3.8, w: 0.96, door: true, doorLabel: "Zimmer (P_W3.1)" }
  ]);
  addWall(mats.intWall, 13, X_A - 0.3, Y_DG, dgCeil, -2.2, -2.06);
  addWall(mats.intWall, 13, X_A - 0.3, Y_DG, dgCeil, 1.8, 1.94);
  addSegmentedWall("z", 10.5, 0.6, Z_2 - 0.3, Y_DG, dgCeil, 0.14, mats.intWall, [
    { c: 3.8, w: 0.96, door: true, doorLabel: "Bad (P_W3.1)" }
  ]);
  batch.addBox(mats.bathTile, 10.6, 12.9, Y_DG - 0.01, Y_DG + 0.012, 2, Z_2 - 0.35);
  addBathFixtures(11.75, 4, Y_DG, -1);
  addKitchenCounter(7.2, 10.2, Z_2 - 0.95, Z_2 - 0.35, Y_DG);
  batch.addBox(mats.ceiling, X_F, X_D, dgCeil, Y_ROOF_DG, Z_6, Z_2);
  batch.addBox(mats.ceiling, X_C, X_A, dgCeil, Y_ROOF_DG, Z_6, Z_2);
  batch.addBox(mats.ceiling, X_D, X_C, dgCeil, Y_ROOF_DG, -0.45, 0.3);
  batch.addBox(mats.ceiling, X_D, X_C, dgCeil, Y_ROOF_DG, 1.3, 4.02);
  batch.addBox(mats.ceiling, X_D, -1.2, dgCeil, Y_ROOF_DG, 0.3, 1.3);
  batch.addBox(mats.ceiling, 0.8, X_C, dgCeil, Y_ROOF_DG, 0.3, 1.3);
  batch.addBox(mats.darkMetal, -1.25, 0.85, Y_ROOF_DG, Y_ROOF_DG + 0.32, 0.25, 0.32);
  batch.addBox(mats.darkMetal, -1.25, 0.85, Y_ROOF_DG, Y_ROOF_DG + 0.32, 1.28, 1.35);
  batch.addBox(mats.darkMetal, -1.25, -1.18, Y_ROOF_DG, Y_ROOF_DG + 0.32, 0.25, 1.35);
  batch.addBox(mats.darkMetal, 0.78, 0.85, Y_ROOF_DG, Y_ROOF_DG + 0.32, 0.25, 1.35);
  batch.addBox(mats.glass, -1.2, 0.8, Y_ROOF_DG + 0.28, Y_ROOF_DG + 0.33, 0.3, 1.3);
  batch.addBox(mats.gravel, X_F + 0.25, X_D - 0.1, Y_ROOF_DG, Y_ROOF_DG + 0.04, Z_6 + 0.25, Z_2 - 0.25);
  batch.addBox(mats.gravel, X_C + 0.1, X_A - 0.25, Y_ROOF_DG, Y_ROOF_DG + 0.04, Z_6 + 0.25, Z_2 - 0.25);
  batch.addBox(mats.extBand, X_F - 0.06, X_A + 0.06, dgCeil, Y_PARAPET_DG, Z_2 - 0.28, Z_2 + 0.06);
  batch.addBox(mats.extBand, X_F - 0.06, X_F + 0.28, dgCeil, Y_PARAPET_DG, Z_6 - 0.06, Z_2 + 0.06);
  batch.addBox(mats.extBand, X_A - 0.28, X_A + 0.06, dgCeil, Y_PARAPET_DG, Z_6 - 0.06, Z_2 + 0.06);
  batch.addBox(mats.extBand, X_F - 0.06, X_D + 0.06, dgCeil, Y_PARAPET_DG, Z_6 - 0.06, Z_6 + 0.28);
  batch.addBox(mats.extBand, X_C - 0.06, X_A + 0.06, dgCeil, Y_PARAPET_DG, Z_6 - 0.06, Z_6 + 0.28);
  batch.addBox(mats.extBand, X_D, X_C, dgCeil, Y_PARAPET_DG, -0.5, -0.22);
  const EL_X0 = 1.95;
  const EL_X1 = 3.75;
  const EL_Z0 = 2.05;
  const EL_Z1 = 3.85;
  const EL_CX = (EL_X0 + EL_X1) * 0.5;
  const EL_CZ = (EL_Z0 + EL_Z1) * 0.5;
  addWall(mats.intWall, EL_X0 - 0.14, EL_X1 + 0.14, Y_TG - 0.4, Y_ROOF_DG, EL_Z0 - 0.14, EL_Z0);
  addWall(mats.intWall, EL_X0 - 0.14, EL_X1 + 0.14, Y_TG - 0.4, Y_ROOF_DG, EL_Z1, EL_Z1 + 0.14);
  const shaftDoors = [];
  const shaftDoorLeafGeo = new THREE.BoxGeometry(0.055, 2.08, 0.54);
  extraDisposables.push(shaftDoorLeafGeo);
  const floorTops = [Y_EG, Y_OG1, Y_OG2, Y_DG, Y_ROOF_DG];
  ELEVATOR_FLOORS.forEach((fl, idx) => {
    const fY = fl.yLocal;
    const fTop = floorTops[idx];
    const doorH = 2.1;
    for (const sx of [EL_X0 - 0.06, EL_X1 + 0.06]) {
      addWall(mats.steel, sx - 0.06, sx + 0.06, fY, fTop, EL_Z0, EL_Z0 + 0.34);
      addWall(mats.steel, sx - 0.06, sx + 0.06, fY, fTop, EL_Z1 - 0.34, EL_Z1);
      addWall(mats.steel, sx - 0.06, sx + 0.06, fY + doorH, fTop, EL_Z0 + 0.34, EL_Z1 - 0.34, false);
      batch.addBox(mats.brass, sx - 0.09, sx + 0.09, fY + 0.96, fY + 1.18, EL_Z0 + 0.12, EL_Z0 + 0.24);
      regWallCollider(sx - 0.08, sx + 0.08, fY, fY + doorH, EL_Z0 + 0.34, EL_Z1 - 0.34, void 0, true, idx);
    }
    for (const side of ["W", "E"]) {
      const sx = side === "W" ? EL_X0 - 0.04 : EL_X1 + 0.04;
      const left = new THREE.Mesh(shaftDoorLeafGeo, mats.steel);
      const right = new THREE.Mesh(shaftDoorLeafGeo, mats.steel);
      left.position.set(sx, fY + 1.04, EL_CZ - 0.275);
      right.position.set(sx, fY + 1.04, EL_CZ + 0.275);
      group.add(left, right);
      shaftDoors.push({ floorIdx: idx, side, left, right });
    }
  });
  const cabinGroup = new THREE.Group();
  cabinGroup.position.set(EL_CX, Y_EG, EL_CZ);
  const cabFloorGeo = new THREE.BoxGeometry(1.68, 0.12, 1.66);
  const cabWallNSGeo = new THREE.BoxGeometry(1.66, 2.26, 0.08);
  const cabRoofGeo = new THREE.BoxGeometry(1.68, 0.1, 1.66);
  const cabLightGeo = new THREE.BoxGeometry(1.1, 0.03, 0.9);
  const cabRailGeo = new THREE.BoxGeometry(1.3, 0.04, 0.05);
  const cabDoorGeo = new THREE.BoxGeometry(0.04, 2.06, 0.54);
  extraDisposables.push(cabFloorGeo, cabWallNSGeo, cabRoofGeo, cabLightGeo, cabRailGeo, cabDoorGeo);
  const cabFloor = new THREE.Mesh(cabFloorGeo, mats.sauberlauf);
  cabFloor.position.set(0, -0.05, 0);
  cabinGroup.add(cabFloor);
  const cabNorth = new THREE.Mesh(cabWallNSGeo, mats.steel);
  cabNorth.position.set(0, 1.13, -0.8);
  const cabSouth = new THREE.Mesh(cabWallNSGeo, mats.steel);
  cabSouth.position.set(0, 1.13, 0.8);
  cabinGroup.add(cabNorth, cabSouth);
  const cabRoof = new THREE.Mesh(cabRoofGeo, mats.darkMetal);
  cabRoof.position.set(0, 2.28, 0);
  const cabLight = new THREE.Mesh(cabLightGeo, mats.ledGlow);
  cabLight.position.set(0, 2.21, 0);
  cabinGroup.add(cabRoof, cabLight);
  const cabRailN = new THREE.Mesh(cabRailGeo, mats.brass);
  cabRailN.position.set(0, 0.92, -0.72);
  const cabRailS = new THREE.Mesh(cabRailGeo, mats.brass);
  cabRailS.position.set(0, 0.92, 0.72);
  cabinGroup.add(cabRailN, cabRailS);
  const floorIndicatorCanvas = document.createElement("canvas");
  floorIndicatorCanvas.width = 128;
  floorIndicatorCanvas.height = 64;
  const floorIndicatorTex = new THREE.CanvasTexture(floorIndicatorCanvas);
  floorIndicatorTex.colorSpace = THREE.SRGBColorSpace;
  const floorIndicatorMat = new THREE.MeshBasicMaterial({ map: floorIndicatorTex });
  extraDisposables.push(floorIndicatorTex, floorIndicatorMat);
  const dispGeo = new THREE.PlaneGeometry(0.42, 0.2);
  extraDisposables.push(dispGeo);
  const dispN = new THREE.Mesh(dispGeo, floorIndicatorMat);
  dispN.position.set(0, 1.88, -0.75);
  const dispS = new THREE.Mesh(dispGeo, floorIndicatorMat);
  dispS.position.set(0, 1.88, 0.75);
  dispS.rotation.y = Math.PI;
  cabinGroup.add(dispN, dispS);
  const doorWestL = new THREE.Mesh(cabDoorGeo, mats.steel);
  const doorWestR = new THREE.Mesh(cabDoorGeo, mats.steel);
  const doorEastL = new THREE.Mesh(cabDoorGeo, mats.steel);
  const doorEastR = new THREE.Mesh(cabDoorGeo, mats.steel);
  doorWestL.position.set(-0.8, 1.04, -0.275);
  doorWestR.position.set(-0.8, 1.04, 0.275);
  doorEastL.position.set(0.8, 1.04, -0.275);
  doorEastR.position.set(0.8, 1.04, 0.275);
  cabinGroup.add(doorWestL, doorWestR, doorEastL, doorEastR);
  group.add(cabinGroup);
  const elWorldPos = toWorld(EL_CX, EL_CZ);
  const elevatorWalkableQuad = {
    cx: elWorldPos.wx,
    cz: elWorldPos.wz,
    ux,
    uz,
    vx,
    vz,
    halfU: 0.88,
    halfV: 0.85,
    y0: baseY + Y_EG,
    y1: baseY + Y_EG,
    slopeAxis: "flat",
    wheelchairAllowed: true,
    kind: "wohnpalais_elevator",
    multiStory: true,
    allowBelowTerrain: true,
    dynamicId: "wohnpalais_elevator"
  };
  registerWalkableQuad(elevatorWalkableQuad);
  const signCanvas = document.createElement("canvas");
  signCanvas.width = 512;
  signCanvas.height = 128;
  const sctx = signCanvas.getContext("2d");
  sctx.fillStyle = "#2d3136";
  sctx.fillRect(0, 0, 512, 128);
  sctx.strokeStyle = "#c9a85c";
  sctx.lineWidth = 4;
  sctx.strokeRect(8, 8, 496, 112);
  sctx.fillStyle = "#f5f2eb";
  sctx.font = "bold 34px sans-serif";
  sctx.textAlign = "center";
  sctx.fillText("WOHNPALAIS RATHENAUPLATZ", 256, 56);
  sctx.fillStyle = "#d4c39a";
  sctx.font = "24px sans-serif";
  sctx.fillText("Rathenauplatz 2 + 2a \xB7 Ernst-Th\xE4lmann-Str. 4\u20136", 256, 98);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  const signGeo = new THREE.PlaneGeometry(3.2, 0.78);
  extraDisposables.push(signTex, signMat, signGeo);
  const signMesh = new THREE.Mesh(signGeo, signMat);
  signMesh.position.set(1.85, Y_OG1 - 0.16, Z_1 + 0.1);
  group.add(signMesh);
  batch.buildInto(group, mats.glass);
  const corners = [
    toWorld(X_F - 3, -16),
    toWorld(X_A + 3, -16),
    toWorld(X_F - 3, Z_1 + 3),
    toWorld(X_A + 3, Z_1 + 3)
  ];
  const worldMinX = Math.min(...corners.map((c) => c.wx));
  const worldMaxX = Math.max(...corners.map((c) => c.wx));
  const worldMinZ = Math.min(...corners.map((c) => c.wz));
  const worldMaxZ = Math.max(...corners.map((c) => c.wz));
  const elevator = {
    cabinGroup,
    doorWestL,
    doorWestR,
    doorEastL,
    doorEastR,
    shaftDoors,
    floors: ELEVATOR_FLOORS,
    currentYLocal: Y_EG,
    targetFloorIdx: 1,
    // Starts at EG
    doorsOpenAmt: 1,
    moving: false,
    localX: EL_CX,
    localZ: EL_CZ,
    halfX: 0.84,
    halfZ: 0.82,
    walkableQuad: elevatorWalkableQuad,
    floorIndicatorMat,
    floorIndicatorCanvas,
    floorIndicatorTex,
    lastDisplayKey: ""
  };
  const drawElevatorDisplay = (code, arrow) => {
    const key = `${code}_${arrow}`;
    if (elevator.lastDisplayKey === key) return;
    elevator.lastDisplayKey = key;
    const ctx = floorIndicatorCanvas.getContext("2d");
    ctx.fillStyle = "#14181e";
    ctx.fillRect(0, 0, 128, 64);
    ctx.strokeStyle = "#505a66";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 124, 60);
    ctx.fillStyle = "#ffd54a";
    ctx.font = "bold 30px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${arrow} ${code}`, 64, 43);
    floorIndicatorTex.needsUpdate = true;
  };
  drawElevatorDisplay("EG", "\u2022");
  const isDoorOpen = (doorId) => !!doorOpenMap.get(doorId);
  const isElevatorDoorOpen = (floorIdx) => {
    if (elevator.moving) return false;
    if (elevator.doorsOpenAmt < 0.55) return false;
    const fl = elevator.floors[floorIdx];
    return !!fl && Math.abs(elevator.currentYLocal - fl.yLocal) < 0.14;
  };
  const callOrToggleElevator = (targetFloorIdx) => {
    if (typeof targetFloorIdx === "number" && targetFloorIdx >= 0 && targetFloorIdx < elevator.floors.length) {
      elevator.targetFloorIdx = targetFloorIdx;
      const fl = elevator.floors[targetFloorIdx];
      return `Aufzug f\xE4hrt nach ${fl.label}`;
    }
    const next = (elevator.targetFloorIdx + 1) % elevator.floors.length;
    elevator.targetFloorIdx = next;
    return `Aufzug f\xE4hrt nach ${elevator.floors[next].label}`;
  };
  const toggleNearestDoor = (px, py, pz) => {
    let best = null;
    let bestDist = 2.4;
    for (const d of doors) {
      if (d.id.endsWith("_r")) continue;
      if (Math.abs(py - d.wy) > 1.8) continue;
      const dist = Math.hypot(px - d.wx, pz - d.wz);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    if (!best) return null;
    best.targetOpen = !best.targetOpen;
    best.manualOverride = true;
    doorOpenMap.set(best.id, best.targetOpen);
    const partner = doors.find((x) => x.id === best.id + "_r");
    if (partner) {
      partner.targetOpen = best.targetOpen;
      partner.manualOverride = true;
    }
    return `${best.label}: ${best.targetOpen ? "ge\xF6ffnet" : "geschlossen"}`;
  };
  const update = (dt, player, _isWheelchair, flying) => {
    const dx = player.x - centerX;
    const dz = player.z - centerZ;
    const lx = dx * ux + dz * uz;
    const lz = dx * vx + dz * vz;
    const ly = player.y - baseY;
    const inBuilding = lx >= X_F - 2.5 && lx <= X_A + 2.5 && lz >= -15.5 && lz <= Z_1 + 2.2;
    const inUnderground = inBuilding && ly < -0.15;
    if (inBuilding) {
      for (const d of doors) {
        if (d.id.endsWith("_r")) continue;
        const dist = Math.hypot(player.x - d.wx, player.z - d.wz);
        const sameFloor = Math.abs(player.y - d.wy) < 1.65;
        if (sameFloor && dist < 1.65) {
          if (!d.manualOverride) d.targetOpen = true;
        } else if (dist > 2.6 || !sameFloor) {
          d.manualOverride = false;
          d.targetOpen = false;
        }
        doorOpenMap.set(d.id, d.currentAngle !== 0 ? Math.abs(d.currentAngle) > 0.55 : d.targetOpen);
        const partner = doors.find((x) => x.id === d.id + "_r");
        if (partner) partner.targetOpen = d.targetOpen;
      }
    }
    const doorLerp = 1 - Math.exp(-8.5 * Math.min(dt, 0.05));
    for (const d of doors) {
      const want = d.targetOpen ? d.openAngle : 0;
      if (Math.abs(d.currentAngle - want) > 2e-3) {
        d.currentAngle += (want - d.currentAngle) * doorLerp;
        d.pivot.rotation.y = d.baseAngle + d.currentAngle;
      }
    }
    const prevElY = elevator.currentYLocal;
    const targetFl = elevator.floors[elevator.targetFloorIdx];
    const distToTarget = targetFl.yLocal - elevator.currentYLocal;
    const inElevator = Math.abs(lx - elevator.localX) < elevator.halfX && Math.abs(lz - elevator.localZ) < elevator.halfZ && Math.abs(ly - elevator.currentYLocal) < 1.5;
    const nearElevator = Math.abs(lx - elevator.localX) < 2.25 && Math.abs(lz - elevator.localZ) < 1.85 && ly >= Y_TG - 0.5 && ly <= Y_ROOF_DG;
    if (Math.abs(distToTarget) > 0.015) {
      if (elevator.doorsOpenAmt > 0.02) {
        elevator.doorsOpenAmt = Math.max(0, elevator.doorsOpenAmt - dt * 1.9);
        elevator.moving = false;
      } else {
        elevator.doorsOpenAmt = 0;
        elevator.moving = true;
        const speed = 1.65;
        const step = Math.sign(distToTarget) * Math.min(Math.abs(distToTarget), speed * Math.min(dt, 0.05));
        elevator.currentYLocal += step;
      }
    } else {
      elevator.currentYLocal = targetFl.yLocal;
      elevator.moving = false;
      elevator.doorsOpenAmt = Math.min(1, elevator.doorsOpenAmt + dt * 1.8);
    }
    cabinGroup.position.y = elevator.currentYLocal;
    elevator.walkableQuad.y0 = baseY + elevator.currentYLocal;
    elevator.walkableQuad.y1 = baseY + elevator.currentYLocal;
    if (inElevator && !flying && Math.abs(elevator.currentYLocal - prevElY) > 1e-4) {
      player.y = baseY + elevator.currentYLocal;
    }
    const slide = elevator.doorsOpenAmt * 0.44;
    doorWestL.position.z = -0.275 - slide;
    doorWestR.position.z = 0.275 + slide;
    doorEastL.position.z = -0.275 - slide;
    doorEastR.position.z = 0.275 + slide;
    for (const sd of shaftDoors) {
      const flY = elevator.floors[sd.floorIdx].yLocal;
      const atThisFloor = !elevator.moving && Math.abs(elevator.currentYLocal - flY) < 0.08;
      const s = atThisFloor ? slide : 0;
      sd.left.position.z = EL_CZ - 0.275 - s;
      sd.right.position.z = EL_CZ + 0.275 + s;
    }
    let closestIdx = 1;
    let closestD = Infinity;
    for (const fl of elevator.floors) {
      const d = Math.abs(elevator.currentYLocal - fl.yLocal);
      if (d < closestD) {
        closestD = d;
        closestIdx = fl.index;
      }
    }
    const arrow = elevator.moving ? distToTarget > 0 ? "\u25B2" : "\u25BC" : "\u2022";
    drawElevatorDisplay(elevator.floors[closestIdx].code, arrow);
    let floorLabel = "Au\xDFenbereich";
    if (inBuilding) {
      if (ly < -0.5) floorLabel = "UG \xB7 Tiefgarage";
      else if (ly < 0.85) floorLabel = "Eingangsfoyer (Stufen)";
      else if (ly < 3.8) floorLabel = "Erdgeschoss (EG)";
      else if (ly < 7.1) floorLabel = "1. Obergeschoss (1. OG)";
      else if (ly < 10.6) floorLabel = "2. Obergeschoss (2. OG)";
      else floorLabel = "Dachgeschoss (Penthouse)";
    }
    let promptText = "";
    if (inElevator) {
      promptText = `Durchlade-Aufzug (${elevator.floors[closestIdx].code}) \xB7 Taste [0] UG \xB7 [1] EG \xB7 [2] 1.OG \xB7 [3] 2.OG \xB7 [4] DG`;
    } else if (nearElevator) {
      let pFloor = 1;
      let pDist = Infinity;
      for (const fl of elevator.floors) {
        const d = Math.abs(ly - fl.yLocal);
        if (d < pDist) {
          pDist = d;
          pFloor = fl.index;
        }
      }
      if (Math.abs(elevator.currentYLocal - elevator.floors[pFloor].yLocal) > 0.15) {
        promptText = `Durchlade-Aufzug rufen [E] (aktuell: ${elevator.floors[closestIdx].code})`;
      } else {
        promptText = `Durchlade-Aufzug ge\xF6ffnet \xB7 Einsteigen \xB7 [0] UG [1] EG [2] 1.OG [3] 2.OG [4] DG`;
      }
    }
    return {
      inBuilding,
      floorLabel,
      nearElevator,
      inElevator,
      promptText,
      elevatorFloorIdx: closestIdx,
      elevatorTargetIdx: elevator.targetFloorIdx,
      elevatorMoving: elevator.moving,
      inUnderground
    };
  };
  const dispose = () => {
    group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
    textures.forEach((t) => t.dispose());
    materials.forEach((m) => m.dispose());
    extraDisposables.forEach((d) => d.dispose());
  };
  return {
    group,
    centerX,
    centerZ,
    baseY,
    rotY,
    ux,
    uz,
    vx,
    vz,
    excavationMinU: X_F - 0.1,
    excavationMaxU: X_A + 0.1,
    excavationMinV: -14.5,
    excavationMaxV: Z_1 + 0.1,
    worldMinX,
    worldMaxX,
    worldMinZ,
    worldMaxZ,
    doors,
    elevator,
    isDoorOpen,
    isElevatorDoorOpen,
    callOrToggleElevator,
    toggleNearestDoor,
    update,
    dispose
  };
}

  global.createWohnpalaisRathenauplatz = createWohnpalaisRathenauplatz;
})(window);
