// Weimar 3D — Drivable Purple Lamborghini Aventador LP700-4 (Viola Parsifae)
// Standalone browser module (IIFE). Pass { THREE, maxAnisotropy } when Three.js is loaded via ES module.
(function(global) {
  "use strict";
  let THREE = global.THREE;

var LAMBO_LENGTH = 4.78;
var LAMBO_WIDTH = 2.029;
var LAMBO_HEIGHT = 1.136;
var LAMBO_HALF_L = LAMBO_LENGTH * 0.5;
var LAMBO_HALF_W = LAMBO_WIDTH * 0.5;
var LAMBO_WHEELBASE = 2.7;
function makeCanvasTex(w, h, draw, maxAniso = 4, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}
function buildSymmetricLoft(stations) {
  const nS = stations.length;
  const nHalf = stations[0].pts.length;
  const ringLen = nHalf * 2 - 2;
  const rings = [];
  for (let s = 0; s < nS; s++) {
    const st = stations[s];
    const ring = [];
    for (let i = 0; i < nHalf; i++) {
      ring.push([st.pts[i][0], st.pts[i][1], st.z]);
    }
    for (let i = nHalf - 2; i >= 1; i--) {
      ring.push([-st.pts[i][0], st.pts[i][1], st.z]);
    }
    rings.push(ring);
  }
  const positions = [];
  const uvs = [];
  const pushTri = (a, b, c) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    uvs.push(a[2] * 0.35, a[0] * 0.35, b[2] * 0.35, b[0] * 0.35, c[2] * 0.35, c[0] * 0.35);
  };
  for (let s = 0; s < nS - 1; s++) {
    const r0 = rings[s];
    const r1 = rings[s + 1];
    for (let i = 0; i < ringLen; i++) {
      const ni = (i + 1) % ringLen;
      const p00 = r0[i];
      const p01 = r0[ni];
      const p10 = r1[i];
      const p11 = r1[ni];
      pushTri(p00, p01, p11);
      pushTri(p00, p11, p10);
    }
  }
  {
    const r = rings[0];
    let cy = 0;
    for (const p of r) cy += p[1];
    const center = [0, cy / r.length, stations[0].z];
    for (let i = 0; i < ringLen; i++) {
      const ni = (i + 1) % ringLen;
      pushTri(center, r[ni], r[i]);
    }
  }
  {
    const r = rings[nS - 1];
    let cy = 0;
    for (const p of r) cy += p[1];
    const center = [0, cy / r.length, stations[nS - 1].z];
    for (let i = 0; i < ringLen; i++) {
      const ni = (i + 1) % ringLen;
      pushTri(center, r[i], r[ni]);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}
function buildSideProfileExtrude(ptsYZ, width, bevel = 0.025) {
  const shape = new THREE.Shape();
  shape.moveTo(ptsYZ[0][0], ptsYZ[0][1]);
  for (let i = 1; i < ptsYZ.length; i++) {
    shape.lineTo(ptsYZ[i][0], ptsYZ[i][1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2
  });
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}
function createWeimarLamborghini(input) {
  if (input && input.THREE) THREE = input.THREE;
  if (!THREE) throw new Error("createWeimarLamborghini requires { THREE } or global THREE");
  const maxAniso = input?.maxAnisotropy ?? 4;
  const disposables = [];
  const reg = (item) => {
    disposables.push(item);
    return item;
  };
  const flakeTex = reg(
    makeCanvasTex(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#5f1e96";
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 6500; i++) {
          const x = i * 73 % w;
          const y = i * 151 % h;
          const bright = i * 37 % 100;
          if (bright > 82) {
            ctx.fillStyle = "rgba(218, 150, 255, 0.34)";
          } else if (bright < 18) {
            ctx.fillStyle = "rgba(42, 8, 74, 0.32)";
          } else {
            ctx.fillStyle = "rgba(130, 56, 198, 0.22)";
          }
          ctx.fillRect(x, y, 2, 2);
        }
      },
      maxAniso,
      4,
      4
    )
  );
  const carbonTex = reg(
    makeCanvasTex(
      128,
      128,
      (ctx, w, h) => {
        ctx.fillStyle = "#181a1f";
        ctx.fillRect(0, 0, w, h);
        const s = 8;
        for (let y = 0; y < h; y += s) {
          for (let x = 0; x < w; x += s) {
            const odd = (x / s + y / s & 1) === 0;
            ctx.fillStyle = odd ? "#23262e" : "#13151a";
            ctx.fillRect(x, y, s, s);
            ctx.fillStyle = odd ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.18)";
            ctx.fillRect(x + 1, y + 1, s - 2, s * 0.45);
          }
        }
      },
      maxAniso,
      6,
      6
    )
  );
  const honeycombTex = reg(
    makeCanvasTex(
      128,
      128,
      (ctx, w, h) => {
        ctx.fillStyle = "#090a0d";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#2c303a";
        ctx.lineWidth = 2.2;
        const r = 10;
        const dx = r * 1.5;
        const dy = r * Math.sqrt(3);
        for (let row = -1; row < h / dy + 2; row++) {
          for (let col = -1; col < w / dx + 2; col++) {
            const cx = col * dx;
            const cy = row * dy + (col % 2 ? dy * 0.5 : 0);
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = k * Math.PI / 3;
              const px = cx + Math.cos(a) * (r - 1);
              const py = cy + Math.sin(a) * (r - 1);
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
          }
        }
      },
      maxAniso,
      3,
      2
    )
  );
  const plateTex = reg(
    makeCanvasTex(
      256,
      64,
      (ctx, w, h) => {
        ctx.fillStyle = "#f2f4f7";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#181a1e";
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, w - 4, h - 4);
        ctx.fillStyle = "#003399";
        ctx.fillRect(4, 4, 28, h - 8);
        ctx.fillStyle = "#ffcc00";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("\u2605", 18, 24);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText("D", 18, 52);
        ctx.fillStyle = "#111318";
        ctx.font = "bold 34px monospace";
        ctx.textAlign = "center";
        ctx.fillText("WE LP 700", 144, 45);
      },
      maxAniso
    )
  );
  const badgeTex = reg(
    makeCanvasTex(
      128,
      128,
      (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.beginPath();
        ctx.moveTo(64, 10);
        ctx.lineTo(108, 24);
        ctx.lineTo(100, 82);
        ctx.lineTo(64, 118);
        ctx.lineTo(28, 82);
        ctx.lineTo(20, 24);
        ctx.closePath();
        ctx.fillStyle = "#111114";
        ctx.fill();
        ctx.strokeStyle = "#e5be48";
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.fillStyle = "#f0c954";
        ctx.beginPath();
        ctx.ellipse(64, 68, 22, 14, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(76, 56);
        ctx.lineTo(94, 44);
        ctx.lineTo(86, 62);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(46, 74, 6, 20);
        ctx.fillRect(72, 74, 6, 18);
      },
      maxAniso
    )
  );
  const dashCanvas = document.createElement("canvas");
  dashCanvas.width = 256;
  dashCanvas.height = 128;
  const dashCtx = dashCanvas.getContext("2d");
  const dashTex = reg(new THREE.CanvasTexture(dashCanvas));
  dashTex.colorSpace = THREE.SRGBColorSpace;
  let lastDashKey = "";
  const updateDashDisplay = (kmh, rpmNorm, gear) => {
    const k = `${Math.round(kmh)}_${Math.round(rpmNorm * 24)}_${gear}`;
    if (k === lastDashKey) return;
    lastDashKey = k;
    dashCtx.fillStyle = "#09090e";
    dashCtx.fillRect(0, 0, 256, 128);
    dashCtx.strokeStyle = "#2a2238";
    dashCtx.lineWidth = 10;
    dashCtx.beginPath();
    dashCtx.arc(128, 88, 56, Math.PI * 1.05, Math.PI * 1.95);
    dashCtx.stroke();
    const endAng = Math.PI * (1.05 + 0.9 * Math.max(0.05, Math.min(1, rpmNorm)));
    dashCtx.strokeStyle = rpmNorm > 0.85 ? "#ff2c46" : "#c44dff";
    dashCtx.lineWidth = 10;
    dashCtx.beginPath();
    dashCtx.arc(128, 88, 56, Math.PI * 1.05, endAng);
    dashCtx.stroke();
    dashCtx.fillStyle = "#ffffff";
    dashCtx.font = "bold 34px monospace";
    dashCtx.textAlign = "center";
    dashCtx.fillText(String(Math.round(kmh)), 128, 88);
    dashCtx.fillStyle = "#b490e0";
    dashCtx.font = "bold 13px sans-serif";
    dashCtx.fillText("KM/H", 128, 108);
    dashCtx.fillStyle = "#e6b800";
    dashCtx.font = "bold 26px monospace";
    dashCtx.fillText(gear, 214, 72);
    dashCtx.fillStyle = "#8b7da6";
    dashCtx.font = "11px sans-serif";
    dashCtx.fillText("CORSA", 42, 70);
    dashTex.needsUpdate = true;
  };
  updateDashDisplay(0, 0.12, "N");
  const purplePaint = reg(
    new THREE.MeshPhysicalMaterial({
      color: 9257689,
      map: flakeTex,
      metalness: 0.62,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.07,
      reflectivity: 0.95
    })
  );
  const carbonMat = reg(
    new THREE.MeshPhysicalMaterial({
      color: 2500914,
      map: carbonTex,
      metalness: 0.35,
      roughness: 0.36,
      clearcoat: 0.6,
      clearcoatRoughness: 0.18
    })
  );
  const matteTrim = reg(
    new THREE.MeshStandardMaterial({
      color: 1382172,
      roughness: 0.72,
      metalness: 0.12
    })
  );
  const grilleMat = reg(
    new THREE.MeshStandardMaterial({
      map: honeycombTex,
      color: 16777215,
      roughness: 0.68,
      metalness: 0.25
    })
  );
  const glassMat = reg(
    new THREE.MeshPhysicalMaterial({
      color: 1580070,
      roughness: 0.06,
      metalness: 0.1,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  const rimMat = reg(
    new THREE.MeshStandardMaterial({
      color: 3093308,
      metalness: 0.88,
      roughness: 0.22
    })
  );
  const rimLipMat = reg(
    new THREE.MeshStandardMaterial({
      color: 13949154,
      metalness: 0.94,
      roughness: 0.16
    })
  );
  const tireMat = reg(
    new THREE.MeshStandardMaterial({
      color: 1513500,
      roughness: 0.88,
      metalness: 0.04
    })
  );
  const rotorMat = reg(
    new THREE.MeshStandardMaterial({
      color: 6448750,
      metalness: 0.72,
      roughness: 0.4
    })
  );
  const caliperMat = reg(
    new THREE.MeshStandardMaterial({
      color: 16040988,
      metalness: 0.35,
      roughness: 0.28
    })
  );
  const exhaustMat = reg(
    new THREE.MeshStandardMaterial({
      color: 12371150,
      metalness: 0.92,
      roughness: 0.18
    })
  );
  const engineGoldMat = reg(
    new THREE.MeshStandardMaterial({
      color: 14264120,
      metalness: 0.82,
      roughness: 0.28
    })
  );
  const engineMetalMat = reg(
    new THREE.MeshStandardMaterial({
      color: 6054252,
      metalness: 0.78,
      roughness: 0.35
    })
  );
  const alcantaraMat = reg(
    new THREE.MeshStandardMaterial({
      color: 1710626,
      roughness: 0.92,
      metalness: 0.02
    })
  );
  const purpleStitchMat = reg(
    new THREE.MeshStandardMaterial({
      color: 8991446,
      roughness: 0.65,
      metalness: 0.08
    })
  );
  const drlMat = reg(
    new THREE.MeshStandardMaterial({
      color: 16777215,
      emissive: 15135487,
      emissiveIntensity: 1.6,
      roughness: 0.1
    })
  );
  const tailLightMat = reg(
    new THREE.MeshStandardMaterial({
      color: 16719400,
      emissive: 16716320,
      emissiveIntensity: 1.35,
      roughness: 0.12
    })
  );
  const brakeLightMat = reg(
    new THREE.MeshStandardMaterial({
      color: 9371648,
      emissive: 16720852,
      emissiveIntensity: 0,
      roughness: 0.15
    })
  );
  const headLensMat = reg(glassMat.clone());
  headLensMat.emissive = new THREE.Color(0xfff2cf);
  headLensMat.emissiveIntensity = 0;
  const reverseLightMat = reg(
    new THREE.MeshStandardMaterial({
      color: 16777215,
      emissive: 16777215,
      emissiveIntensity: 0,
      roughness: 0.15
    })
  );
  const plateMat = reg(new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45, metalness: 0.1 }));
  const badgeMat = reg(new THREE.MeshStandardMaterial({ map: badgeTex, transparent: true, roughness: 0.25, metalness: 0.5 }));
  const dashScreenMat = reg(new THREE.MeshBasicMaterial({ map: dashTex }));
  const root = new THREE.Group();
  root.name = "Lamborghini_Aventador_LP700_4";
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);
  const addMesh = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, castShadow = true) => {
    reg(geo);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const contactShadowTex = reg(
    makeCanvasTex(
      128,
      256,
      (ctx, w, h) => {
        const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 16, w * 0.5, h * 0.5, h * 0.48);
        g.addColorStop(0, "rgba(0,0,0,0.68)");
        g.addColorStop(0.65, "rgba(0,0,0,0.42)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      },
      2
    )
  );
  const contactShadowMat = reg(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    })
  );
  const shadowPlane = addMesh(
    bodyTilt,
    new THREE.PlaneGeometry(2.38, 5.15),
    contactShadowMat,
    0,
    0.025,
    0,
    -Math.PI / 2,
    0,
    0,
    false
  );
  shadowPlane.receiveShadow = false;
  const mainBodyGeo = buildSymmetricLoft([
    { z: -2.37, pts: [[0, 0.25], [0.76, 0.27], [0.92, 0.44], [0.91, 0.72], [0.74, 0.83], [0, 0.85]] },
    { z: -2.18, pts: [[0, 0.16], [0.88, 0.18], [0.99, 0.45], [0.97, 0.78], [0.76, 0.88], [0, 0.88]] },
    { z: -1.38, pts: [[0, 0.14], [0.91, 0.16], [1.015, 0.48], [0.99, 0.82], [0.74, 0.94], [0, 0.96]] },
    { z: -0.78, pts: [[0, 0.14], [0.89, 0.16], [0.99, 0.46], [0.95, 0.81], [0.68, 0.97], [0, 1.03]] },
    { z: -0.35, pts: [[0, 0.14], [0.86, 0.15], [0.95, 0.44], [0.89, 0.76], [0.64, 0.8], [0, 0.8]] },
    { z: 0.25, pts: [[0, 0.14], [0.86, 0.15], [0.94, 0.43], [0.88, 0.73], [0.68, 0.76], [0, 0.76]] },
    { z: 0.82, pts: [[0, 0.14], [0.87, 0.16], [0.96, 0.44], [0.92, 0.74], [0.72, 0.76], [0, 0.75]] },
    { z: 1.38, pts: [[0, 0.14], [0.87, 0.16], [0.985, 0.44], [0.93, 0.71], [0.7, 0.69], [0, 0.67]] },
    { z: 1.92, pts: [[0, 0.13], [0.82, 0.15], [0.92, 0.37], [0.86, 0.57], [0.58, 0.56], [0, 0.54]] },
    { z: 2.24, pts: [[0, 0.12], [0.68, 0.14], [0.78, 0.31], [0.71, 0.46], [0.4, 0.45], [0, 0.44]] },
    { z: 2.39, pts: [[0, 0.18], [0.24, 0.19], [0.34, 0.28], [0.28, 0.38], [0.14, 0.4], [0, 0.4]] }
  ]);
  addMesh(bodyTilt, mainBodyGeo, purplePaint);
  addMesh(bodyTilt, new THREE.BoxGeometry(1.74, 0.06, 4.32), carbonMat, 0, 0.13, 0.02);
  for (const s of [-1, 1]) {
    addMesh(bodyTilt, new THREE.BoxGeometry(0.12, 0.075, 2.04), carbonMat, s * 0.94, 0.15, 0.03);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.06, 0.08, 1.98), purplePaint, s * 0.96, 0.24, 0.03, 0, 0, s * 0.18);
  }
  addMesh(bodyTilt, new THREE.BoxGeometry(1.78, 0.045, 0.38), carbonMat, 0, 0.135, 2.18);
  addMesh(bodyTilt, new THREE.BoxGeometry(0.82, 0.045, 0.22), carbonMat, 0, 0.14, 2.34);
  for (const s of [-1, 1]) {
    addMesh(bodyTilt, new THREE.BoxGeometry(0.58, 0.24, 0.18), grilleMat, s * 0.54, 0.28, 2.18, 0, s * 0.28, 0);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.62, 0.035, 0.22), purplePaint, s * 0.54, 0.4, 2.2, 0, s * 0.28, -s * 0.12);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.04, 0.26, 0.26), purplePaint, s * 0.25, 0.28, 2.24, 0, s * 0.18, -s * 0.14);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.52, 0.022, 0.16), carbonMat, s * 0.54, 0.27, 2.21, 0, s * 0.28, 0);
  }
  addMesh(bodyTilt, new THREE.BoxGeometry(0.46, 0.14, 0.08), grilleMat, 0, 0.23, 2.31);
  const badge = addMesh(bodyTilt, new THREE.PlaneGeometry(0.11, 0.12), badgeMat, 0, 0.455, 2.26, -1.25, 0, 0, false);
  badge.renderOrder = 2;
  const roofGeo = buildSymmetricLoft([
    { z: -0.62, pts: [[0, 1.05], [0.54, 1.05], [0.56, 1.08], [0.46, 1.095], [0, 1.1]] },
    { z: -0.1, pts: [[0, 1.1], [0.55, 1.095], [0.57, 1.125], [0.47, 1.136], [0, 1.138]] },
    { z: 0.36, pts: [[0, 1.07], [0.54, 1.065], [0.56, 1.095], [0.46, 1.108], [0, 1.112]] }
  ]);
  addMesh(bodyTilt, roofGeo, purplePaint);
  const wsLen = Math.hypot(1.22 - 0.34, 1.1 - 0.73);
  const wsAng = Math.atan2(1.1 - 0.73, 1.22 - 0.34);
  const windshield = addMesh(
    bodyTilt,
    new THREE.BoxGeometry(1.18, 0.025, wsLen),
    glassMat,
    0,
    (0.73 + 1.1) * 0.5,
    (1.22 + 0.34) * 0.5,
    wsAng,
    0,
    0,
    false
  );
  windshield.renderOrder = 3;
  for (const s of [-1, 1]) {
    addMesh(
      bodyTilt,
      new THREE.BoxGeometry(0.085, 0.065, wsLen + 0.06),
      purplePaint,
      s * 0.62,
      (0.73 + 1.1) * 0.5,
      (1.22 + 0.34) * 0.5,
      wsAng,
      -s * 0.08,
      0
    );
    addMesh(
      bodyTilt,
      new THREE.BoxGeometry(0.16, 0.14, 1.56),
      purplePaint,
      s * 0.62,
      0.985,
      -1.32,
      -0.145,
      -s * 0.06,
      s * 0.14
    );
    addMesh(bodyTilt, new THREE.BoxGeometry(0.13, 0.16, 0.38), matteTrim, s * 0.69, 0.94, -0.52, -0.12, -s * 0.12, 0);
    const intakeProfile = buildSideProfileExtrude(
      [
        [-0.92, 0.24],
        [-0.58, 0.24],
        [-0.38, 0.74],
        [-0.74, 0.78]
      ],
      0.16,
      0.015
    );
    addMesh(bodyTilt, intakeProfile, matteTrim, s * 0.93, 0, 0);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.05, 0.54, 0.09), purplePaint, s * 0.99, 0.51, -0.68, 0.38, 0, 0);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.03, 0.44, 0.28), grilleMat, s * 0.9, 0.49, -0.64, 0.35, 0, 0);
  }
  addMesh(bodyTilt, new THREE.BoxGeometry(0.48, 0.018, 0.024), matteTrim, -0.18, 0.745, 1.16, 0, 0.12, 0);
  addMesh(bodyTilt, new THREE.BoxGeometry(0.46, 0.018, 0.024), matteTrim, 0.22, 0.745, 1.13, 0, 0.15, 0);
  addMesh(bodyTilt, new THREE.BoxGeometry(0.96, 0.26, 1.38), matteTrim, 0, 0.66, -1.28);
  addMesh(bodyTilt, new THREE.BoxGeometry(0.42, 0.18, 0.98), engineMetalMat, 0, 0.8, -1.24);
  for (const s of [-1, 1]) {
    addMesh(bodyTilt, new THREE.BoxGeometry(0.18, 0.09, 0.94), engineGoldMat, s * 0.24, 0.84, -1.24, 0, 0, -s * 0.38);
    for (let k = 0; k < 6; k++) {
      addMesh(bodyTilt, new THREE.BoxGeometry(0.12, 0.035, 0.08), exhaustMat, s * 0.14, 0.89, -0.88 - k * 0.14);
    }
  }
  addMesh(bodyTilt, new THREE.BoxGeometry(0.055, 0.035, 1.18), carbonMat, 0, 0.93, -1.26, -0.12, 0.52, 0);
  addMesh(bodyTilt, new THREE.BoxGeometry(0.055, 0.035, 1.18), carbonMat, 0, 0.93, -1.26, -0.12, -0.52, 0);
  for (let i = 0; i < 3; i++) {
    const lz = -0.82 - i * 0.36;
    const ly = 1.03 - i * 0.052;
    const lw = 0.94 - i * 0.08;
    const slat = addMesh(bodyTilt, new THREE.BoxGeometry(lw, 0.022, 0.31), glassMat, 0, ly, lz, -0.18, 0, 0, false);
    slat.renderOrder = 3;
    addMesh(bodyTilt, new THREE.BoxGeometry(lw + 0.04, 0.026, 0.04), carbonMat, 0, ly + 0.015, lz + 0.14, -0.14, 0, 0);
  }
  addMesh(bodyTilt, new THREE.BoxGeometry(0.68, 0.04, 0.26), grilleMat, 0, 0.89, -1.96, -0.14, 0, 0);
  const spoilerGroup = new THREE.Group();
  spoilerGroup.position.set(0, 0.86, -2.22);
  bodyTilt.add(spoilerGroup);
  addMesh(spoilerGroup, new THREE.BoxGeometry(1.48, 0.035, 0.26), purplePaint, 0, 0.02, 0, 0.04, 0, 0);
  addMesh(spoilerGroup, new THREE.BoxGeometry(0.05, 0.16, 0.12), carbonMat, -0.46, -0.07, 0.04);
  addMesh(spoilerGroup, new THREE.BoxGeometry(0.05, 0.16, 0.12), carbonMat, 0.46, -0.07, 0.04);
  addMesh(bodyTilt, new THREE.BoxGeometry(1.76, 0.34, 0.08), matteTrim, 0, 0.56, -2.33);
  for (const s of [-1, 1]) {
    addMesh(bodyTilt, new THREE.BoxGeometry(0.56, 0.22, 0.06), grilleMat, s * 0.58, 0.53, -2.355);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.5, 0.032, 0.05), tailLightMat, s * 0.6, 0.72, -2.35, 0, -s * 0.12, 0, false);
    for (let c = 0; c < 3; c++) {
      const cx = s * (0.44 + c * 0.15);
      addMesh(bodyTilt, new THREE.BoxGeometry(0.08, 0.022, 0.045), tailLightMat, cx, 0.74, -2.355, 0, 0, s * 0.55, false);
      addMesh(bodyTilt, new THREE.BoxGeometry(0.08, 0.022, 0.045), tailLightMat, cx, 0.7, -2.355, 0, 0, -s * 0.55, false);
    }
    addMesh(bodyTilt, new THREE.BoxGeometry(0.14, 0.024, 0.04), reverseLightMat, s * 0.28, 0.67, -2.355, 0, 0, 0, false);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.42, 0.085, 0.05), brakeLightMat, s * 0.6, 0.64, -2.372, 0, -s * 0.12, 0, false);
  }
  const brakeGlows = [];
  for (const bs of [-1, 1]) {
    const bg = reg(new THREE.PointLight(0xff2414, 0, 13, 2));
    bg.position.set(bs * 0.6, 0.68, -2.55);
    bodyTilt.add(bg);
    brakeGlows.push(bg);
  }
  addMesh(bodyTilt, new THREE.BoxGeometry(0.46, 0.115, 0.02), plateMat, 0, 0.57, -2.37, 0, Math.PI, 0, false);
  addMesh(bodyTilt, new THREE.BoxGeometry(1.72, 0.24, 0.24), carbonMat, 0, 0.26, -2.29, 0.18, 0, 0);
  for (const fx of [-0.62, -0.36, 0.36, 0.62]) {
    addMesh(bodyTilt, new THREE.BoxGeometry(0.038, 0.22, 0.32), carbonMat, fx, 0.23, -2.3, 0.16, 0, 0);
  }
  addMesh(bodyTilt, new THREE.BoxGeometry(0.46, 0.14, 0.12), matteTrim, 0, 0.33, -2.37);
  addMesh(bodyTilt, new THREE.BoxGeometry(0.49, 0.16, 0.04), exhaustMat, 0, 0.33, -2.41);
  for (const ex of [-0.15, -0.05, 0.05, 0.15]) {
    const pipe = addMesh(
      bodyTilt,
      new THREE.CylinderGeometry(0.034, 0.034, 0.12, 12),
      exhaustMat,
      ex,
      0.33,
      -2.39,
      Math.PI / 2,
      0,
      0
    );
    pipe.castShadow = false;
  }
  for (const s of [-1, 1]) {
    addMesh(bodyTilt, new THREE.BoxGeometry(0.32, 0.1, 0.52), matteTrim, s * 0.68, 0.55, 1.92, 0.36, s * 0.24, -s * 0.16);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.035, 0.025, 0.32), drlMat, s * 0.64, 0.575, 1.98, 0.36, s * 0.24, 0, false);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.18, 0.024, 0.035), drlMat, s * 0.72, 0.615, 1.82, 0.36, s * 0.58, 0, false);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.16, 0.024, 0.035), drlMat, s * 0.6, 0.55, 2.08, 0.36, -s * 0.32, 0, false);
    const lens = addMesh(bodyTilt, new THREE.BoxGeometry(0.34, 0.02, 0.54), headLensMat, s * 0.68, 0.59, 1.92, 0.36, s * 0.24, -s * 0.16, false);
    lens.renderOrder = 3;
  }
  const headLightL = new THREE.SpotLight(16774628, 0, 95, 0.46, 0.5, 1.25);
  headLightL.position.set(0.66, 0.56, 2.15);
  const headTargetL = new THREE.Object3D();
  headTargetL.position.set(0.5, 0.12, 18);
  bodyTilt.add(headLightL, headTargetL);
  headLightL.target = headTargetL;
  const headLightR = new THREE.SpotLight(16774628, 0, 95, 0.46, 0.5, 1.25);
  headLightR.position.set(-0.66, 0.56, 2.15);
  const headTargetR = new THREE.Object3D();
  headTargetR.position.set(-0.5, 0.12, 18);
  bodyTilt.add(headLightR, headTargetR);
  headLightR.target = headTargetR;
  const headBeamMat = reg(new THREE.MeshBasicMaterial({
    color: 0xfff1cc, transparent: true, opacity: 0, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false
  }));
  const headBeams = [];
  for (const s of [-1, 1]) {
    const bg = new THREE.ConeGeometry(1.7, 17, 18, 1, true);
    bg.translate(0, -8.5, 0);
    bg.rotateX(-Math.PI / 2);
    const beam = addMesh(bodyTilt, bg, headBeamMat, s * 0.66, 0.56, 2.2, 0.03, 0, 0, false);
    beam.visible = false;
    beam.frustumCulled = false;
    beam.renderOrder = 4;
    headBeams.push(beam);
  }
  const buildScissorDoor = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.9, 0.56, 0.76);
    bodyTilt.add(pivot);
    addMesh(pivot, new THREE.BoxGeometry(0.085, 0.42, 1.16), purplePaint, side * 0.04, -0.05, -0.58, 0, 0, -side * 0.12);
    addMesh(pivot, new THREE.BoxGeometry(0.095, 0.08, 1.14), purplePaint, side * 0.01, 0.17, -0.57, -0.03, 0, side * 0.22);
    addMesh(pivot, new THREE.BoxGeometry(0.045, 0.36, 1.06), alcantaraMat, -side * 0.02, -0.04, -0.56);
    addMesh(pivot, new THREE.BoxGeometry(0.05, 0.04, 0.66), purpleStitchMat, -side * 0.025, 0.05, -0.54);
    addMesh(pivot, new THREE.BoxGeometry(0.02, 0.035, 0.15), matteTrim, side * 0.09, 0.12, -0.92);
    const sideGlass = addMesh(
      pivot,
      new THREE.BoxGeometry(0.02, 0.3, 0.96),
      glassMat,
      -side * 0.11,
      0.32,
      -0.62,
      0,
      0,
      side * 0.54,
      false
    );
    sideGlass.renderOrder = 3;
    addMesh(pivot, new THREE.BoxGeometry(0.18, 0.032, 0.07), purplePaint, side * 0.14, 0.24, -0.18, 0, 0, side * 0.22);
    addMesh(pivot, new THREE.BoxGeometry(0.16, 0.09, 0.12), purplePaint, side * 0.24, 0.28, -0.19, 0, -side * 0.18, 0);
    addMesh(pivot, new THREE.BoxGeometry(0.13, 0.068, 0.015), rimLipMat, side * 0.24, 0.28, -0.255, 0, -side * 0.18, 0, false);
    return pivot;
  };
  const doorLeftPivot = buildScissorDoor(1);
  const doorRightPivot = buildScissorDoor(-1);
  addMesh(bodyTilt, new THREE.BoxGeometry(1.42, 0.06, 1.44), alcantaraMat, 0, 0.22, 0.12);
  addMesh(bodyTilt, new THREE.BoxGeometry(1.42, 0.64, 0.1), alcantaraMat, 0, 0.56, -0.54);
  addMesh(bodyTilt, new THREE.BoxGeometry(1.44, 0.24, 0.56), alcantaraMat, 0, 0.65, 0.68);
  addMesh(bodyTilt, new THREE.BoxGeometry(0.28, 0.26, 1.18), alcantaraMat, 0, 0.42, 0.14);
  addMesh(bodyTilt, new THREE.BoxGeometry(0.22, 0.03, 0.52), carbonMat, 0, 0.56, 0.42, -0.45, 0, 0);
  addMesh(bodyTilt, new THREE.BoxGeometry(0.05, 0.025, 0.055), tailLightMat, 0, 0.57, 0.34, -0.45, 0, 0, false);
  addMesh(bodyTilt, new THREE.BoxGeometry(0.32, 0.15, 0.03), matteTrim, 0.39, 0.73, 0.54, -0.25, 0, 0);
  addMesh(bodyTilt, new THREE.PlaneGeometry(0.28, 0.125), dashScreenMat, 0.39, 0.73, 0.522, -0.25, Math.PI, 0, false);
  const steeringPivot = new THREE.Group();
  steeringPivot.position.set(0.39, 0.67, 0.41);
  steeringPivot.rotation.x = -0.32;
  bodyTilt.add(steeringPivot);
  addMesh(steeringPivot, new THREE.TorusGeometry(0.155, 0.022, 10, 24), alcantaraMat, 0, 0, 0, 0, 0, 0, false);
  addMesh(steeringPivot, new THREE.BoxGeometry(0.27, 0.032, 0.025), carbonMat, 0, 0, 0, 0, 0, 0, false);
  addMesh(steeringPivot, new THREE.BoxGeometry(0.045, 0.14, 0.025), carbonMat, 0, -0.07, 0, 0, 0, 0, false);
  addMesh(steeringPivot, new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), matteTrim, 0, 0, 0, Math.PI / 2, 0, 0, false);
  addMesh(steeringPivot, new THREE.BoxGeometry(0.025, 0.046, 0.046), purpleStitchMat, 0, 0.155, 0, 0, 0, 0, false);
  for (const sx of [-0.39, 0.39]) {
    addMesh(bodyTilt, new THREE.BoxGeometry(0.46, 0.1, 0.48), alcantaraMat, sx, 0.3, 0.04);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.44, 0.62, 0.11), alcantaraMat, sx, 0.58, -0.24, -0.32, 0, 0);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.07, 0.56, 0.14), purpleStitchMat, sx - 0.21, 0.55, -0.2, -0.32, 0, 0);
    addMesh(bodyTilt, new THREE.BoxGeometry(0.07, 0.56, 0.14), purpleStitchMat, sx + 0.21, 0.55, -0.2, -0.32, 0, 0);
  }
  const driverGroup = new THREE.Group();
  driverGroup.position.set(0.39, 0.34, -0.06);
  driverGroup.visible = false;
  bodyTilt.add(driverGroup);
  const driverSuitMat = reg(new THREE.MeshStandardMaterial({ color: 2500916, roughness: 0.75 }));
  const driverSkinMat = reg(new THREE.MeshStandardMaterial({ color: 14465178, roughness: 0.7 }));
  addMesh(driverGroup, new THREE.BoxGeometry(0.3, 0.38, 0.2), driverSuitMat, 0, 0.24, -0.06, -0.28, 0, 0);
  addMesh(driverGroup, new THREE.SphereGeometry(0.11, 14, 12), driverSkinMat, 0, 0.52, -0.1);
  addMesh(driverGroup, new THREE.BoxGeometry(0.09, 0.09, 0.34), driverSuitMat, -0.15, 0.31, 0.16, 0.12, 0.15, 0);
  addMesh(driverGroup, new THREE.BoxGeometry(0.09, 0.09, 0.34), driverSuitMat, 0.15, 0.31, 0.16, 0.12, -0.15, 0);
  const wheelRigs = [];
  const createWheel = (x, z, radius, width, isFront) => {
    const side = Math.sign(x);
    const steerPivot = new THREE.Group();
    steerPivot.position.set(x, radius, z);
    bodyTilt.add(steerPivot);
    addMesh(bodyTilt, new THREE.CylinderGeometry(radius + 0.045, radius + 0.045, width + 0.06, 20), matteTrim, x - side * 0.06, radius + 0.02, z, 0, 0, Math.PI / 2, false);
    addMesh(
      steerPivot,
      new THREE.BoxGeometry(0.085, radius * 0.52, radius * 0.28),
      caliperMat,
      -side * 0.02,
      radius * 0.08,
      isFront ? -radius * 0.44 : radius * 0.44,
      0,
      0,
      0,
      false
    );
    const spinGroup = new THREE.Group();
    steerPivot.add(spinGroup);
    addMesh(spinGroup, new THREE.CylinderGeometry(radius, radius, width, 28), tireMat, 0, 0, 0, 0, 0, Math.PI / 2);
    addMesh(
      spinGroup,
      new THREE.TorusGeometry(radius * 0.72, 0.018, 8, 28),
      rimLipMat,
      side * (width * 0.47),
      0,
      0,
      0,
      Math.PI / 2,
      0,
      false
    );
    addMesh(spinGroup, new THREE.CylinderGeometry(radius * 0.71, radius * 0.71, width * 0.88, 22), matteTrim, 0, 0, 0, 0, 0, Math.PI / 2, false);
    addMesh(
      spinGroup,
      new THREE.CylinderGeometry(radius * 0.57, radius * 0.57, 0.032, 22),
      rotorMat,
      -side * 0.02,
      0,
      0,
      0,
      0,
      Math.PI / 2,
      false
    );
    const spokeX = side * (width * 0.44);
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2;
      const stemR = radius * 0.23;
      addMesh(
        spinGroup,
        new THREE.BoxGeometry(0.03, radius * 0.26, 0.038),
        rimMat,
        spokeX,
        Math.cos(a) * stemR,
        Math.sin(a) * stemR,
        a,
        0,
        0,
        false
      );
      for (const branch of [-0.34, 0.34]) {
        const ba = a + branch;
        const armR = radius * 0.5;
        addMesh(
          spinGroup,
          new THREE.BoxGeometry(0.028, radius * 0.36, 0.026),
          rimMat,
          spokeX + side * 4e-3,
          Math.cos(a) * radius * 0.34 + Math.cos(ba) * (armR - radius * 0.32),
          Math.sin(a) * radius * 0.34 + Math.sin(ba) * (armR - radius * 0.32),
          ba,
          0,
          0,
          false
        );
      }
    }
    addMesh(spinGroup, new THREE.CylinderGeometry(0.068, 0.075, 0.05, 16), rimMat, spokeX, 0, 0, 0, 0, Math.PI / 2, false);
    addMesh(spinGroup, new THREE.CylinderGeometry(0.04, 0.04, 0.056, 14), caliperMat, spokeX + side * 5e-3, 0, 0, 0, 0, Math.PI / 2, false);
    wheelRigs.push({ steerPivot, spinGroup, radius, isFront });
  };
  createWheel(0.86, 1.38, 0.345, 0.27, true);
  createWheel(-0.86, 1.38, 0.345, 0.27, true);
  createWheel(0.87, -1.32, 0.365, 0.34, false);
  createWheel(-0.87, -1.32, 0.365, 0.34, false);
  let audioCtx = null;
  let oscFund = null;
  let oscHarm = null;
  let oscSub = null;
  let engineGain = null;
  let engineFilter = null;
  let audioStarted = false;
  const ensureAudio = () => {
    if (audioStarted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      oscFund = audioCtx.createOscillator();
      oscHarm = audioCtx.createOscillator();
      oscSub = audioCtx.createOscillator();
      engineFilter = audioCtx.createBiquadFilter();
      engineGain = audioCtx.createGain();
      oscFund.type = "sawtooth";
      oscHarm.type = "triangle";
      oscSub.type = "sine";
      oscFund.frequency.value = 55;
      oscHarm.frequency.value = 165;
      oscSub.frequency.value = 27.5;
      engineFilter.type = "lowpass";
      engineFilter.frequency.value = 260;
      engineFilter.Q.value = 2.8;
      engineGain.gain.value = 1e-4;
      oscFund.connect(engineFilter);
      oscHarm.connect(engineFilter);
      oscSub.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(audioCtx.destination);
      oscFund.start();
      oscHarm.start();
      oscSub.start();
      audioStarted = true;
    } catch {
    }
  };
  const stopAudio = () => {
    if (engineGain && audioCtx) {
      try {
        engineGain.gain.setTargetAtTime(1e-4, audioCtx.currentTime, 0.08);
      } catch {
      }
    }
  };
  const state = {
    root,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    pitch: 0,
    roll: 0,
    speed: 0,
    steerAngle: 0,
    doorsOpen: false,
    doorProgress: 0,
    spoilerLift: 0,
    rpm: 950,
    gear: "N",
    setPose(x, y, z, yaw, pitch = 0, roll = 0) {
      state.x = x;
      state.y = y;
      state.z = z;
      state.yaw = yaw;
      state.pitch = pitch;
      state.roll = roll;
      root.position.set(x, y, z);
      root.rotation.set(0, yaw, 0);
      bodyTilt.rotation.set(pitch, 0, roll);
    },
    getWorldPoint(lx, ly, lz) {
      const sy = Math.sin(state.yaw);
      const cy = Math.cos(state.yaw);
      return {
        x: state.x + lx * cy + lz * sy,
        y: state.y + ly,
        z: state.z - lx * sy + lz * cy
      };
    },
    isNearPlayer(px, pz, radius = 4.2) {
      return Math.hypot(px - state.x, pz - state.z) <= radius;
    },
    toggleDoors() {
      state.doorsOpen = !state.doorsOpen;
      return state.doorsOpen;
    },
    setDoorsOpen(open) {
      state.doorsOpen = open;
    },
    setDriverVisible(visible) {
      driverGroup.visible = visible;
    },
    setLights(nightFactor, braking, reversing) {
      const nf = Math.max(0, Math.min(1, nightFactor));
      drlMat.emissiveIntensity = 1.4 + nf * 1.4;
      tailLightMat.emissiveIntensity = braking ? 4.2 : 1 + nf * 1.1;
      brakeLightMat.emissiveIntensity = braking ? 5.5 : 0;
      for (const bg of brakeGlows) bg.intensity = braking ? 8.5 : 2.8 * nf;
      reverseLightMat.emissiveIntensity = reversing ? 2.6 : 0;
      const lightsOn = nf > 0.08;
      const beam = lightsOn ? 85 * nf : 0;
      headLightL.intensity = beam;
      headLightR.intensity = beam;
      headLensMat.emissiveIntensity = lightsOn ? 2.2 * nf : 0;
      headLensMat.opacity = 0.42 + 0.45 * nf;
      headBeamMat.opacity = 0.075 * nf;
      for (const b of headBeams) b.visible = lightsOn;
    },
    updateVisuals(dt, braking = false, throttle = 0, activeDriving = false) {
      const cdt = Math.min(dt, 0.05);
      const targetDoor = state.doorsOpen ? 1 : 0;
      state.doorProgress += (targetDoor - state.doorProgress) * (1 - Math.exp(-6.5 * cdt));
      const dAngle = state.doorProgress * 1.08;
      const dOut = state.doorProgress * 0.16;
      doorLeftPivot.rotation.set(dAngle, -dOut, -state.doorProgress * 0.06);
      doorRightPivot.rotation.set(dAngle, dOut, state.doorProgress * 0.06);
      steeringPivot.rotation.z = state.steerAngle * 2.2;
      for (const w of wheelRigs) {
        if (w.isFront) {
          w.steerPivot.rotation.y = state.steerAngle;
        }
        w.spinGroup.rotation.x += state.speed * cdt / w.radius;
      }
      const kmh = Math.abs(state.speed) * 3.6;
      const wantSpoiler = kmh > 65 ? 1 : braking && kmh > 30 ? 0.75 : 0;
      state.spoilerLift += (wantSpoiler - state.spoilerLift) * (1 - Math.exp(-5 * cdt));
      spoilerGroup.position.y = 0.86 + state.spoilerLift * 0.13;
      spoilerGroup.rotation.x = state.spoilerLift * (braking ? 0.34 : 0.14);
      if (!activeDriving && kmh < 1) {
        state.gear = "P";
        state.rpm = 850;
      } else if (state.speed < -0.15) {
        state.gear = "R";
        state.rpm = 1400 + Math.min(4500, kmh * 110);
      } else {
        const gearTops = [75, 120, 165, 210, 255, 305, 355];
        let g = 1;
        for (let i = 0; i < gearTops.length; i++) {
          if (kmh > gearTops[i]) g = i + 2;
        }
        g = Math.min(7, g);
        state.gear = kmh < 1 && throttle <= 0 ? "1" : String(g);
        const low = g === 1 ? 0 : gearTops[g - 2] * 0.78;
        const high = gearTops[g - 1];
        const frac = Math.max(0, Math.min(1, (kmh - low) / Math.max(10, high - low)));
        const targetRpm = 1100 + frac * 6900 + (throttle > 0 ? 550 : 0);
        state.rpm += (targetRpm - state.rpm) * (1 - Math.exp(-8 * cdt));
      }
      updateDashDisplay(kmh, (state.rpm - 850) / 7650, state.gear);
    },
    updateAudio(activeDriving, _speedMs, throttle, braking) {
      if (!activeDriving) {
        stopAudio();
        return;
      }
      ensureAudio();
      if (!audioCtx || !oscFund || !oscHarm || !oscSub || !engineGain || !engineFilter) return;
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {
        });
      }
      const now = audioCtx.currentTime;
      const rpmNorm = Math.max(0, Math.min(1, (state.rpm - 850) / 7650));
      const baseFreq = 46 + rpmNorm * 185;
      oscFund.frequency.setTargetAtTime(baseFreq, now, 0.04);
      oscHarm.frequency.setTargetAtTime(baseFreq * 3.01, now, 0.04);
      oscSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.04);
      engineFilter.frequency.setTargetAtTime(240 + rpmNorm * 1450 + (throttle > 0 ? 320 : 0), now, 0.05);
      const vol = 0.032 + rpmNorm * 0.045 + (throttle > 0 ? 0.02 : 0) - (braking ? 0.01 : 0);
      engineGain.gain.setTargetAtTime(Math.max(0.015, vol), now, 0.06);
    },
    stopAudio,
    dispose() {
      stopAudio();
      if (audioCtx) {
        audioCtx.close().catch(() => {
        });
        audioCtx = null;
      }
      for (const d of disposables) {
        try {
          d.dispose();
        } catch {
        }
      }
    }
  };
  return state;
}

  global.createWeimarLamborghini = createWeimarLamborghini;
  global.LAMBO_HALF_W = LAMBO_HALF_W;
  global.LAMBO_HALF_L = LAMBO_HALF_L;
  global.LAMBO_HEIGHT = LAMBO_HEIGHT;
  global.LAMBO_WHEELBASE = LAMBO_WHEELBASE;
})(typeof window !== "undefined" ? window : globalThis);


/*
 * Weimar 3D — cars.js: alle fahrbaren Fahrzeuge in einer Datei.
 * -------------------------------------------------------------------------
 * Teil 1: Lamborghini Aventador LP700-4 (createWeimarLamborghini) — unveraendert.
 * Teil 2: Hochdetaillierte prozedurale Fahrzeugflotte (createWeimarVehicleFleet):
 *         - Volkswagen Golf V (Reflexsilber Metallic)
 *         - Ford Transit 2025 L2 H2 (Eisblau Metallic, nach 2025er Broschuere)
 *         - BMW X5 40 xDrive (Smaragdgruen Metallic, Neue Klasse Visor & X-DRL)
 *         - Mercedes-Benz S 450 d 4MATIC W223 (Obsidianschwarz Metallic)
 *         - VW T3 California Camper (Pastellweiss, Westfalia Aufstelldach)
 *
 * 100 % prozedural aus Code gebaut (keine externen GLB-/Bild-Assets).
 */
(function (global) {
  'use strict';

  // Three.js kommt als ES-Modul (kein globales THREE): die Factory injiziert es.
  let THREE = global.THREE;

  const DEFAULT_VEHICLES = [
    {
      id: 'golf_mk5',
      name: 'Volkswagen Golf V',
      bodyColor: 0xc8cfd8,
      wheelRadius: 0.32,
      modelScale: 1,
      dimensions: { length: 4.204, width: 1.759, height: 1.485, wheelbase: 2.578, track: 1.54 },
      physics: {
        mass: 1320, powerKw: 85, cdA: 0.66, rolling: 0.17,
        tractionAccel: 3.2, brake: 8.4, handbrake: 11.0,
        reverseAccel: 1.8, maxSpeed: 52.8, maxReverse: 6.0,
        lateralGrip: 6.2, maxSteer: 0.52, steerRate: 1.65, steerReturn: 2.6
      },
      wheelNodes: {
        fl: ['wheel_fl', 'Wheel_FL', 'wheel_front_left', 'FrontLeftWheel'],
        fr: ['wheel_fr', 'Wheel_FR', 'wheel_front_right', 'FrontRightWheel'],
        rl: ['wheel_rl', 'Wheel_RL', 'wheel_rear_left', 'RearLeftWheel'],
        rr: ['wheel_rr', 'Wheel_RR', 'wheel_rear_right', 'RearRightWheel']
      },
      camera: { x: 0.35, y: 1.16, z: 0.18 }
    },
    {
      id: 'ford_transit_2020',
      name: 'Ford Transit 2025 (L2 H2)',
      bodyColor: 0xbdcbd6,
      wheelRadius: 0.365,
      modelScale: 1,
      dimensions: { length: 5.531, width: 2.059, height: 2.533, wheelbase: 3.30, track: 1.74 },
      physics: {
        mass: 2150, powerKw: 121, cdA: 1.05, rolling: 0.21,
        tractionAccel: 2.25, brake: 7.4, handbrake: 9.2,
        reverseAccel: 1.4, maxSpeed: 44.4, maxReverse: 5.2,
        lateralGrip: 4.8, maxSteer: 0.46, steerRate: 1.3, steerReturn: 2.05
      },
      wheelNodes: {
        fl: ['wheel_fl', 'Wheel_FL', 'FrontLeftWheel'],
        fr: ['wheel_fr', 'Wheel_FR', 'FrontRightWheel'],
        rl: ['wheel_rl', 'Wheel_RL', 'RearLeftWheel'],
        rr: ['wheel_rr', 'Wheel_RR', 'RearRightWheel']
      },
      camera: { x: 0.44, y: 1.78, z: 0.92 }
    },
    {
      id: 'bmw_x5_e53',
      name: 'BMW X5 40 xDrive',
      bodyColor: 0x1b4c3e,
      wheelRadius: 0.395,
      modelScale: 1,
      dimensions: { length: 4.994, width: 2.000, height: 1.751, wheelbase: 3.035, track: 1.69 },
      physics: {
        mass: 2365, powerKw: 294, cdA: 0.84, rolling: 0.18,
        tractionAccel: 5.2, brake: 9.4, handbrake: 11.4,
        reverseAccel: 2.0, maxSpeed: 69.4, maxReverse: 6.2,
        lateralGrip: 6.4, maxSteer: 0.48, steerRate: 1.6, steerReturn: 2.45
      },
      wheelNodes: {
        fl: ['wheel_fl', 'Wheel_FL', 'FrontLeftWheel'],
        fr: ['wheel_fr', 'Wheel_FR', 'FrontRightWheel'],
        rl: ['wheel_rl', 'Wheel_RL', 'RearLeftWheel'],
        rr: ['wheel_rr', 'Wheel_RR', 'RearRightWheel']
      },
      camera: { x: 0.40, y: 1.38, z: 0.20 }
    },
    {
      id: 'mercedes_s_w223',
      name: 'Mercedes-Benz S 450 d 4MATIC (W223)',
      bodyColor: 0x0e1117,
      wheelRadius: 0.355,
      modelScale: 1,
      dimensions: { length: 5.194, width: 1.921, height: 1.503, wheelbase: 3.106, track: 1.66 },
      physics: {
        mass: 2235, powerKw: 270, cdA: 0.56, rolling: 0.16,
        tractionAccel: 5.4, brake: 9.6, handbrake: 11.2,
        reverseAccel: 1.9, maxSpeed: 69.4, maxReverse: 6.0,
        lateralGrip: 6.6, maxSteer: 0.44, steerRate: 1.48, steerReturn: 2.35
      },
      wheelNodes: {
        fl: ['W223.Wheel.Ft.L'],
        fr: ['W223.Wheel.Ft.R'],
        rl: ['W223.Wheel.Rr.L'],
        rr: ['W223.Wheel.Rr.R']
      },
      camera: { x: 0.38, y: 1.18, z: 0.18 }
    },
    {
      id: 'vw_t3_california',
      name: 'VW T3 California',
      bodyColor: 0xf2efe5,
      wheelRadius: 0.335,
      modelScale: 1,
      dimensions: { length: 4.570, width: 1.850, height: 2.045, wheelbase: 2.460, track: 1.570 },
      physics: {
        mass: 1780, powerKw: 82, cdA: 0.96, rolling: 0.21,
        tractionAccel: 2.1, brake: 7.3, handbrake: 9.0,
        reverseAccel: 1.35, maxSpeed: 40.3, maxReverse: 5.0,
        lateralGrip: 4.9, maxSteer: 0.50, steerRate: 1.4, steerReturn: 2.2
      },
      wheelNodes: {
        fl: ['wheel_fl', 'Wheel_FL', 'FrontLeftWheel'],
        fr: ['wheel_fr', 'Wheel_FR', 'FrontRightWheel'],
        rl: ['wheel_rl', 'Wheel_RL', 'RearLeftWheel'],
        rr: ['wheel_rr', 'Wheel_RR', 'RearRightWheel']
      },
      camera: { x: 0.42, y: 1.54, z: 1.25 }
    }
  ];

  // =========================================================================
  // Prozedurale Geometrie-, Textur- & Material-Werkzeuge (Null Fremd-Assets)
  // =========================================================================

  function vMakeTex(w, h, draw, repeatX, repeatY) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    if ((repeatX && repeatX !== 1) || (repeatY && repeatY !== 1)) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX || 1, repeatY || 1);
    }
    return tex;
  }

  function vMakeMetallicFlakeTex(baseHex, flakeAlpha) {
    const col = new THREE.Color(baseHex);
    const r = Math.round(col.r * 255);
    const g = Math.round(col.g * 255);
    const b = Math.round(col.b * 255);
    const alpha = flakeAlpha == null ? 0.16 : flakeAlpha;
    return vMakeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(0, 0, w, h);
      if (alpha <= 0) return;
      for (let i = 0; i < 4200; i++) {
        const x = (i * 73 + 17) % w;
        const y = (i * 151 + 29) % h;
        const k = (i * 37) % 100;
        if (k > 74) {
          ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        } else if (k < 24) {
          ctx.fillStyle = `rgba(0,0,0,${alpha * 0.9})`;
        } else {
          continue;
        }
        ctx.fillRect(x, y, 2, 2);
      }
    }, 5, 5);
  }

  function vMakePlateTex(text) {
    return vMakeTex(256, 58, (ctx, w, h) => {
      ctx.fillStyle = '#f5f6f8';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#181a1f';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = '#003399';
      ctx.fillRect(4, 4, 28, h - 8);
      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', 18, 22);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('D', 18, 47);
      ctx.fillStyle = '#101216';
      ctx.font = 'bold 32px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(text, 144, 41);
    });
  }

  function vMakeGrilleTex(mode) {
    return vMakeTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#0a0b0e';
      ctx.fillRect(0, 0, w, h);
      if (mode === 'honeycomb') {
        ctx.strokeStyle = '#2b303a';
        ctx.lineWidth = 2.4;
        const r = 10, dx = r * 1.5, dy = r * Math.sqrt(3);
        for (let row = -1; row < h / dy + 2; row++) {
          for (let col = -1; col < w / dx + 2; col++) {
            const cx = col * dx;
            const cy = row * dy + (col % 2 ? dy * 0.5 : 0);
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = k * Math.PI / 3;
              const px = cx + Math.cos(a) * (r - 1);
              const py = cy + Math.sin(a) * (r - 1);
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
          }
        }
      } else if (mode === 'mercedes') {
        ctx.fillStyle = '#111318';
        ctx.fillRect(0, 0, w, h);
        for (let y = 8; y < h; y += 16) {
          ctx.fillStyle = '#2d323b';
          ctx.fillRect(0, y, w, 4);
          ctx.fillStyle = '#9aa3b2';
          for (let x = 8; x < w; x += 18) {
            ctx.fillRect(x, y + 1, 6, 2);
          }
        }
      } else {
        // Horizontal slats
        for (let y = 6; y < h; y += 14) {
          ctx.fillStyle = '#252830';
          ctx.fillRect(0, y, w, 5);
          ctx.fillStyle = '#383d47';
          ctx.fillRect(0, y, w, 1.5);
        }
      }
    }, 3, 2);
  }

  function vMakeBrandBadgeTex(brand) {
    return vMakeTex(128, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = 64, cy = 64;
      if (brand === 'bmw') {
        ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2);
        ctx.fillStyle = '#d8dde5'; ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2);
        ctx.fillStyle = '#0c0e12'; ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, 35, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.fillStyle = '#0c68b8';
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 33, Math.PI, Math.PI * 1.5); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 33, 0, Math.PI * 0.5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#d8dde5'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 34, cy); ctx.lineTo(cx + 34, cy);
        ctx.moveTo(cx, cy - 34); ctx.lineTo(cx, cy + 34); ctx.stroke();
      } else if (brand === 'mercedes') {
        ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2);
        ctx.fillStyle = '#0e1320'; ctx.fill();
        ctx.strokeStyle = '#e2e6ec'; ctx.lineWidth = 7; ctx.stroke();
        ctx.fillStyle = '#eef2f7';
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + k * (Math.PI * 2 / 3);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a - 0.14) * 12, cy + Math.sin(a - 0.14) * 12);
          ctx.lineTo(cx + Math.cos(a) * 50, cy + Math.sin(a) * 50);
          ctx.lineTo(cx + Math.cos(a + 0.14) * 12, cy + Math.sin(a + 0.14) * 12);
          ctx.closePath();
          ctx.fill();
        }
      } else if (brand === 'ford') {
        ctx.beginPath(); ctx.ellipse(cx, cy, 60, 28, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#d5dbe4'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx, cy, 54, 23, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0d3470'; ctx.fill();
        ctx.strokeStyle = '#e7edf5'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(cx, cy, 48, 18, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'italic bold 26px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Ford', cx, cy + 1);
      } else if (brand === 'vw') {
        ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2);
        ctx.fillStyle = '#15181e'; ctx.fill();
        ctx.strokeStyle = '#e3e7ee'; ctx.lineWidth = 8; ctx.stroke();
        ctx.strokeStyle = '#e3e7ee'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // Upper V
        ctx.beginPath();
        ctx.moveTo(cx - 26, cy - 38);
        ctx.lineTo(cx, cy + 4);
        ctx.lineTo(cx + 26, cy - 38);
        ctx.stroke();
        // Lower W
        ctx.beginPath();
        ctx.moveTo(cx - 38, cy - 12);
        ctx.lineTo(cx - 16, cy + 38);
        ctx.lineTo(cx, cy + 10);
        ctx.lineTo(cx + 16, cy + 38);
        ctx.lineTo(cx + 38, cy - 12);
        ctx.stroke();
      }
    });
  }

  function vMakeCaliforniaDecalTex() {
    return vMakeTex(512, 112, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // Warm orange-gold stylized wave underline
      ctx.strokeStyle = '#f2a922';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(46, 78);
      ctx.quadraticCurveTo(130, 56, 200, 78);
      ctx.quadraticCurveTo(280, 96, 368, 72);
      ctx.lineTo(476, 86);
      ctx.stroke();
      ctx.strokeStyle = '#d9532f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(310, 82);
      ctx.lineTo(445, 72);
      ctx.stroke();
      // Retro turquoise-blue CALIFORNIA lettering with red accent 'A'
      ctx.font = 'italic 700 54px "Outfit", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2d8db8';
      ctx.fillText('CALIFORNI', 38, 48);
      ctx.fillStyle = '#cf3a28';
      ctx.fillText('A', 354, 48);
    });
  }

  function vMakeContactShadowTex() {
    return vMakeTex(128, 256, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 14, w * 0.5, h * 0.5, h * 0.48);
      g.addColorStop(0, 'rgba(0,0,0,0.72)');
      g.addColorStop(0.58, 'rgba(0,0,0,0.44)');
      g.addColorStop(0.84, 'rgba(0,0,0,0.14)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
  }

  /**
   * Glattes, symmetrisches Karosserie-Loft mit sauber getrennten Endkappen
   * und optionalen scharfen Charakterkanten (hardRings).
   * stations: [{ z, pts: [[0, yBot], [x1, y1], ..., [0, yTop]] }, ...] (aufsteigend in z).
   */
  function buildSculptedLoft(stations, smooth) {
    const useSmooth = smooth !== false;
    const nS = stations.length;
    const nHalf = stations[0].pts.length;
    const ringLen = nHalf * 2 - 2;
    const rings = [];
    for (let s = 0; s < nS; s++) {
      const st = stations[s];
      const ring = [];
      for (let i = 0; i < nHalf; i++) {
        ring.push([st.pts[i][0], st.pts[i][1], st.z]);
      }
      for (let i = nHalf - 2; i >= 1; i--) {
        ring.push([-st.pts[i][0], st.pts[i][1], st.z]);
      }
      rings.push(ring);
    }

    const positions = [];
    const uvs = [];
    const indices = [];

    if (useSmooth) {
      // Indexed skin for silky clearcoat reflections across sheet metal
      for (let s = 0; s < nS; s++) {
        const ring = rings[s];
        for (let i = 0; i <= ringLen; i++) {
          const p = ring[i % ringLen];
          positions.push(p[0], p[1], p[2]);
          uvs.push(p[2] * 0.32, (i / ringLen) * 2.0);
        }
      }
      const stride = ringLen + 1;
      for (let s = 0; s < nS - 1; s++) {
        for (let i = 0; i < ringLen; i++) {
          const a = s * stride + i;
          const b = s * stride + (i + 1);
          const c = (s + 1) * stride + i;
          const d = (s + 1) * stride + (i + 1);
          indices.push(a, b, d, a, d, c);
        }
      }
      // Crisp unshared rear cap (s = 0, normal -Z)
      const rearBase = positions.length / 3;
      {
        const r = rings[0];
        let cy = 0;
        for (const p of r) cy += p[1];
        positions.push(0, cy / r.length, stations[0].z);
        uvs.push(0.5, 0.5);
        for (let i = 0; i < ringLen; i++) {
          positions.push(r[i][0], r[i][1], r[i][2]);
          uvs.push(r[i][0] * 0.5 + 0.5, r[i][1] * 0.5);
        }
        for (let i = 0; i < ringLen; i++) {
          const ni = (i + 1) % ringLen;
          indices.push(rearBase, rearBase + 1 + ni, rearBase + 1 + i);
        }
      }
      // Crisp unshared front cap (s = nS - 1, normal +Z)
      const frontBase = positions.length / 3;
      {
        const r = rings[nS - 1];
        let cy = 0;
        for (const p of r) cy += p[1];
        positions.push(0, cy / r.length, stations[nS - 1].z);
        uvs.push(0.5, 0.5);
        for (let i = 0; i < ringLen; i++) {
          positions.push(r[i][0], r[i][1], r[i][2]);
          uvs.push(r[i][0] * 0.5 + 0.5, r[i][1] * 0.5);
        }
        for (let i = 0; i < ringLen; i++) {
          const ni = (i + 1) % ringLen;
          indices.push(frontBase, frontBase + 1 + i, frontBase + 1 + ni);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    // Flat-faceted fallback
    const pushTri = (a, b, c) => {
      positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      uvs.push(a[2] * 0.35, a[0] * 0.35, b[2] * 0.35, b[0] * 0.35, c[2] * 0.35, c[0] * 0.35);
    };
    for (let s = 0; s < nS - 1; s++) {
      const r0 = rings[s], r1 = rings[s + 1];
      for (let i = 0; i < ringLen; i++) {
        const ni = (i + 1) % ringLen;
        pushTri(r0[i], r0[ni], r1[ni]);
        pushTri(r0[i], r1[ni], r1[i]);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  function buildExtrudedProfileSide(ptsYZ, width, bevel) {
    const b = bevel == null ? 0.025 : bevel;
    const shape = new THREE.Shape();
    shape.moveTo(ptsYZ[0][0], ptsYZ[0][1]);
    for (let i = 1; i < ptsYZ.length; i++) shape.lineTo(ptsYZ[i][0], ptsYZ[i][1]);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: width,
      bevelEnabled: b > 0,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2
    });
    geo.translate(0, 0, -width * 0.5);
    geo.rotateY(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }

  function buildRoundedRectGeo(w, h, depth, r, bevel) {
    const shape = new THREE.Shape();
    const hw = w * 0.5, hh = h * 0.5;
    const cr = Math.min(r || 0.04, hw * 0.9, hh * 0.9);
    shape.moveTo(-hw + cr, -hh);
    shape.lineTo(hw - cr, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
    shape.lineTo(hw, hh - cr);
    shape.quadraticCurveTo(hw, hh, hw - cr, hh);
    shape.lineTo(-hw + cr, hh);
    shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
    shape.lineTo(-hw, -hh + cr);
    shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
    const b = bevel == null ? 0.012 : bevel;
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: b > 0,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2
    });
    geo.translate(0, 0, -depth * 0.5);
    geo.computeVertexNormals();
    return geo;
  }

  function buildTireLatheGeo(radius, width) {
    const hw = width * 0.5;
    const rimR = radius * 0.65;
    const shR = radius * 0.96;
    const pts = [
      new THREE.Vector2(rimR, -hw * 0.86),
      new THREE.Vector2(radius * 0.78, -hw * 0.96),
      new THREE.Vector2(shR, -hw * 0.98),
      new THREE.Vector2(radius, -hw * 0.78),
      new THREE.Vector2(radius, hw * 0.78),
      new THREE.Vector2(shR, hw * 0.98),
      new THREE.Vector2(radius * 0.78, hw * 0.96),
      new THREE.Vector2(rimR, hw * 0.86)
    ];
    const geo = new THREE.LatheGeometry(pts, 32);
    geo.rotateZ(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }

  function carMesh(parent, geo, mat, x, y, z, rx, ry, rz, cast) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.castShadow = cast !== false;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function makeLightMat(name, color, emissive, intensity, roughness) {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness: roughness == null ? 0.14 : roughness,
      metalness: 0.12
    });
    m.name = name;
    m.emissive = new THREE.Color(emissive);
    m.emissiveIntensity = intensity;
    return m;
  }

  function createSharedPalette(bodyColor, opts) {
    const o = opts || {};
    const flakeTex = vMakeMetallicFlakeTex(bodyColor, o.flakeAlpha == null ? 0.15 : o.flakeAlpha);
    const paint = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: flakeTex,
      metalness: o.metalness == null ? 0.6 : o.metalness,
      roughness: o.roughness == null ? 0.22 : o.roughness,
      clearcoat: o.clearcoat == null ? 1.0 : o.clearcoat,
      clearcoatRoughness: o.clearcoatRoughness == null ? 0.07 : o.clearcoatRoughness,
      reflectivity: 0.95
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: o.glassTint == null ? 0x151e28 : o.glassTint,
      roughness: 0.06,
      metalness: 0.12,
      transparent: true,
      opacity: o.glassOpacity == null ? 0.56 : o.glassOpacity,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const darkGlass = new THREE.MeshPhysicalMaterial({
      color: 0x0b1017,
      roughness: 0.06,
      metalness: 0.18,
      transparent: true,
      opacity: 0.84,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    });
    const glossBlack = new THREE.MeshPhysicalMaterial({
      color: 0x0e1014,
      metalness: 0.25,
      roughness: 0.14,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08
    });
    const matteBlack = new THREE.MeshStandardMaterial({
      color: 0x1d2026,
      roughness: 0.78,
      metalness: 0.08
    });
    const cladding = new THREE.MeshStandardMaterial({
      color: 0x262a31,
      roughness: 0.82,
      metalness: 0.06
    });
    const chrome = new THREE.MeshPhysicalMaterial({
      color: 0xe6ebf2,
      metalness: 0.95,
      roughness: 0.12,
      clearcoat: 0.4
    });
    const satinAlu = new THREE.MeshStandardMaterial({
      color: 0xc5ccd6,
      metalness: 0.86,
      roughness: 0.26
    });
    const rimSilver = new THREE.MeshStandardMaterial({
      color: 0xd0d6df,
      metalness: 0.88,
      roughness: 0.22
    });
    const rimDark = new THREE.MeshStandardMaterial({
      color: 0x22262e,
      metalness: 0.78,
      roughness: 0.26
    });
    const tire = new THREE.MeshStandardMaterial({
      color: 0x15171c,
      roughness: 0.88,
      metalness: 0.04
    });
    const rotor = new THREE.MeshStandardMaterial({
      color: 0x7a818c,
      metalness: 0.82,
      roughness: 0.34
    });
    const caliper = new THREE.MeshStandardMaterial({
      color: o.caliperColor == null ? 0x3b424d : o.caliperColor,
      metalness: 0.42,
      roughness: 0.32
    });
    const interior = new THREE.MeshStandardMaterial({
      color: o.interiorColor == null ? 0x1b1d22 : o.interiorColor,
      roughness: 0.88,
      metalness: 0.04
    });
    const seatAccent = new THREE.MeshStandardMaterial({
      color: o.seatColor == null ? 0x2a2d34 : o.seatColor,
      roughness: 0.84,
      metalness: 0.04
    });
    const grille = new THREE.MeshStandardMaterial({
      map: vMakeGrilleTex(o.grilleMode || 'slat'),
      color: 0xffffff,
      roughness: 0.58,
      metalness: 0.25
    });
    const head = makeLightMat('headlight', 0xf6f8fc, 0xfff3d4, 0.25);
    const drl = makeLightMat('drllight', 0xffffff, 0xeef5ff, 1.45, 0.08);
    const tail = makeLightMat('taillight', 0x991616, 0xff1e18, 0.75);
    const brake = makeLightMat('brakelight', 0xaa1812, 0xff2214, 0.0);
    const reverse = makeLightMat('reverselight', 0xedf1f7, 0xffffff, 0.0);
    const amber = makeLightMat('amberlight', 0xd87a12, 0xff8c12, 0.35, 0.18);
    const lensGlass = new THREE.MeshPhysicalMaterial({
      color: 0xdce6f2,
      roughness: 0.05,
      metalness: 0.05,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
      depthWrite: false
    });
    return {
      paint, glass, darkGlass, glossBlack, matteBlack, cladding,
      chrome, satinAlu, rimSilver, rimDark, tire, rotor, caliper,
      interior, seatAccent, grille, head, drl, tail, brake, reverse, amber, lensGlass
    };
  }

  function addWheelWell(parent, x, z, radius, width, mats, archMat) {
    const side = Math.sign(x);
    // Dark inner wheelhouse liner tucked inside body
    carMesh(
      parent,
      new THREE.CylinderGeometry(radius + 0.045, radius + 0.045, width + 0.07, 22),
      mats.matteBlack,
      x - side * 0.06,
      radius + 0.025,
      z,
      0, 0, Math.PI / 2,
      false
    );
    // Sculpted wheel arch eyebrow trim
    if (archMat) {
      const archGeo = new THREE.TorusGeometry(radius + 0.055, 0.028, 10, 22, Math.PI * 1.04);
      const arch = carMesh(
        parent,
        archGeo,
        archMat,
        x + side * (width * 0.45),
        radius + 0.02,
        z,
        0, Math.PI / 2, 0,
        false
      );
      arch.rotation.x = -0.02;
    }
  }

  function buildDetailedWheel(def, corner, x, z, style, mats, badgeMat) {
    const r = Number(def.wheelRadius || 0.35);
    const width = style === 'ford_van' ? 0.245
      : style === 'vw_t3_steel' ? 0.215
      : style === 'bmw_turbine' ? 0.29
      : style === 'mercedes_multi' ? 0.265
      : 0.23;
    const side = Math.sign(x);
    const isFront = corner === 'fl' || corner === 'fr';

    const pivot = new THREE.Group();
    pivot.name = (def.wheelNodes[corner] || [])[0] || ('wheel_' + corner);
    pivot.position.set(x, r, z);
    pivot.rotation.order = 'YXZ';

    // Non-spinning brake caliper attached to steering knuckle
    if (style !== 'vw_t3_steel') {
      carMesh(
        pivot,
        new THREE.BoxGeometry(0.075, r * 0.42, r * 0.25),
        mats.caliper,
        -side * 0.015,
        r * 0.05,
        isFront ? -r * 0.42 : r * 0.42,
        0, 0, 0,
        false
      );
    }

    const spinGroup = new THREE.Group();
    spinGroup.userData.isWheelSpin = true;
    pivot.add(spinGroup);

    // Sculpted Lathe tire
    carMesh(spinGroup, buildTireLatheGeo(r, width), mats.tire, 0, 0, 0);

    // Inner dark barrel + brake rotor
    carMesh(
      spinGroup,
      new THREE.CylinderGeometry(r * 0.67, r * 0.67, width * 0.82, 24),
      mats.matteBlack,
      0, 0, 0, 0, 0, Math.PI / 2, false
    );
    carMesh(
      spinGroup,
      new THREE.CylinderGeometry(r * 0.54, r * 0.54, 0.028, 22),
      mats.rotor,
      -side * 0.015, 0, 0, 0, 0, Math.PI / 2, false
    );

    const faceX = side * (width * 0.41);

    // Outer polished lip ring
    carMesh(
      spinGroup,
      new THREE.TorusGeometry(r * 0.67, 0.018, 10, 28),
      style === 'vw_t3_steel' ? mats.satinAlu : mats.rimSilver,
      side * (width * 0.44), 0, 0,
      0, Math.PI / 2, 0, false
    );

    if (style === 'mercedes_multi') {
      // 10-twin-spoke executive turbine alloy
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        for (const off of [-0.075, 0.075]) {
          const sa = a + off;
          const sr = r * 0.36;
          carMesh(
            spinGroup,
            new THREE.BoxGeometry(0.022, r * 0.58, 0.018),
            mats.rimSilver,
            faceX,
            Math.cos(sa) * sr,
            Math.sin(sa) * sr,
            sa, 0, 0, false
          );
        }
      }
      carMesh(spinGroup, new THREE.CylinderGeometry(r * 0.18, r * 0.19, 0.036, 18), mats.chrome, faceX, 0, 0, 0, 0, Math.PI / 2, false);
    } else if (style === 'bmw_turbine') {
      // 5-twin-spoke bi-color gloss-black + machined aero SUV wheels
      carMesh(spinGroup, new THREE.CylinderGeometry(r * 0.64, r * 0.64, 0.018, 24), mats.rimDark, faceX - side * 0.02, 0, 0, 0, 0, Math.PI / 2, false);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        for (const branch of [-0.22, 0.22]) {
          const ba = a + branch;
          const sr = r * 0.37;
          carMesh(
            spinGroup,
            new THREE.BoxGeometry(0.026, r * 0.54, 0.042),
            mats.rimSilver,
            faceX + side * 0.004,
            Math.cos(ba) * sr,
            Math.sin(ba) * sr,
            ba + 0.12, 0, 0, false
          );
        }
        // Dark aero pocket blade
        const sr2 = r * 0.42;
        carMesh(
          spinGroup,
          new THREE.BoxGeometry(0.02, r * 0.42, 0.065),
          mats.glossBlack,
          faceX - side * 0.006,
          Math.cos(a) * sr2,
          Math.sin(a) * sr2,
          a, 0, 0, false
        );
      }
      carMesh(spinGroup, new THREE.CylinderGeometry(r * 0.17, r * 0.18, 0.04, 18), mats.glossBlack, faceX + side * 0.006, 0, 0, 0, 0, Math.PI / 2, false);
    } else if (style === 'ford_van') {
      // Commercial 5-twin-spoke silver Transit wheel cover
      carMesh(spinGroup, new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.022, 22), mats.rimDark, faceX - side * 0.025, 0, 0, 0, 0, Math.PI / 2, false);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        for (const branch of [-0.18, 0.18]) {
          const ba = a + branch;
          const sr = r * 0.38;
          carMesh(
            spinGroup,
            new THREE.BoxGeometry(0.028, r * 0.52, 0.048),
            mats.satinAlu,
            faceX,
            Math.cos(ba) * sr,
            Math.sin(ba) * sr,
            ba, 0, 0, false
          );
        }
      }
      carMesh(spinGroup, new THREE.CylinderGeometry(r * 0.24, r * 0.26, 0.04, 18), mats.satinAlu, faceX + side * 0.004, 0, 0, 0, 0, Math.PI / 2, false);
    } else if (style === 'vw_t3_steel') {
      // Classic stamped steel dish + convex VW silver hubcap
      carMesh(spinGroup, new THREE.CylinderGeometry(r * 0.64, r * 0.56, 0.055, 24), mats.satinAlu, faceX - side * 0.015, 0, 0, 0, 0, Math.PI / 2, false);
      // Ventilation slots around dish
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        carMesh(
          spinGroup,
          new THREE.BoxGeometry(0.03, 0.036, 0.055),
          mats.matteBlack,
          faceX + side * 0.008,
          Math.cos(a) * r * 0.48,
          Math.sin(a) * r * 0.48,
          a, 0, 0, false
        );
      }
      // Classic domed silver hubcap
      const cap = carMesh(
        spinGroup,
        new THREE.SphereGeometry(r * 0.36, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
        mats.chrome,
        faceX + side * 0.002, 0, 0,
        0, 0, side > 0 ? -Math.PI / 2 : Math.PI / 2, false
      );
      cap.scale.set(1, 0.48, 1);
    } else {
      // Volkswagen Golf V crisp 5-split-spoke alloy
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        const sr = r * 0.36;
        carMesh(
          spinGroup,
          new THREE.BoxGeometry(0.026, r * 0.56, 0.058),
          mats.rimSilver,
          faceX,
          Math.cos(a) * sr,
          Math.sin(a) * sr,
          a, 0, 0, false
        );
      }
      carMesh(spinGroup, new THREE.CylinderGeometry(r * 0.18, r * 0.2, 0.04, 18), mats.rimSilver, faceX + side * 0.004, 0, 0, 0, 0, Math.PI / 2, false);
    }

    // Center badge disc
    if (badgeMat && style !== 'vw_t3_steel') {
      carMesh(
        spinGroup,
        new THREE.CircleGeometry(r * 0.13, 18),
        badgeMat,
        faceX + side * 0.028, 0, 0,
        0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0, false
      );
    }

    return pivot;
  }

  function addInteriorCabin(parent, cfg, mats) {
    // Dark cabin tub + seats + dash + steering wheel visible through clear glass
    carMesh(parent, new THREE.BoxGeometry(cfg.w, 0.08, cfg.l), mats.interior, 0, cfg.floorY, cfg.zCenter, 0, 0, 0, false);
    carMesh(parent, new THREE.BoxGeometry(cfg.w, 0.26, 0.44), mats.interior, 0, cfg.dashY, cfg.dashZ, 0, 0, 0, false);
    // Steering wheel on driver side (+X)
    const swX = cfg.seatX;
    carMesh(parent, new THREE.TorusGeometry(0.16, 0.02, 8, 20), mats.matteBlack, swX, cfg.dashY + 0.08, cfg.dashZ - 0.22, -0.35, 0, 0, false);
    carMesh(parent, new THREE.BoxGeometry(0.28, 0.03, 0.025), mats.satinAlu, swX, cfg.dashY + 0.08, cfg.dashZ - 0.22, -0.35, 0, 0, false);
    // Front seats + headrests
    for (const s of [-1, 1]) {
      carMesh(parent, new THREE.BoxGeometry(0.46, 0.12, 0.48), mats.seatAccent, s * cfg.seatX, cfg.floorY + 0.22, cfg.frontSeatZ, 0, 0, 0, false);
      carMesh(parent, new THREE.BoxGeometry(0.44, 0.56, 0.12), mats.seatAccent, s * cfg.seatX, cfg.floorY + 0.54, cfg.frontSeatZ - 0.22, -0.22, 0, 0, false);
      carMesh(parent, new THREE.BoxGeometry(0.22, 0.18, 0.10), mats.interior, s * cfg.seatX, cfg.floorY + 0.90, cfg.frontSeatZ - 0.30, -0.15, 0, 0, false);
    }
    if (cfg.rearSeatZ != null) {
      carMesh(parent, new THREE.BoxGeometry(cfg.w - 0.12, 0.14, 0.48), mats.seatAccent, 0, cfg.floorY + 0.24, cfg.rearSeatZ, 0, 0, 0, false);
      carMesh(parent, new THREE.BoxGeometry(cfg.w - 0.14, 0.54, 0.14), mats.seatAccent, 0, cfg.floorY + 0.55, cfg.rearSeatZ - 0.22, -0.2, 0, 0, false);
      for (const hx of [-cfg.seatX * 0.95, cfg.seatX * 0.95]) {
        carMesh(parent, new THREE.BoxGeometry(0.22, 0.16, 0.10), mats.interior, hx, cfg.floorY + 0.88, cfg.rearSeatZ - 0.30, -0.12, 0, 0, false);
      }
    }
  }

  function addPlate(parent, text, y, z, isFront) {
    const tex = vMakePlateTex(text);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.08 });
    carMesh(parent, new THREE.BoxGeometry(0.50, 0.115, 0.018), mat, 0, y, z, 0, isFront ? 0 : Math.PI, 0, false);
  }

  // =========================================================================
  // 1. MERCEDES-BENZ S 450 d 4MATIC (W223) — 5.194 x 1.921 x 1.503 m
  // =========================================================================
  function buildMercedesW223(def) {
    const visual = new THREE.Group();
    visual.name = 'WeimarVehicleVisual_' + def.id;
    const mats = createSharedPalette(def.bodyColor, {
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      flakeAlpha: 0.14,
      grilleMode: 'mercedes',
      caliperColor: 0x8b93a0,
      interiorColor: 0x1d1b19,
      seatColor: 0x5c4938
    });
    const badgeMat = new THREE.MeshStandardMaterial({
      map: vMakeBrandBadgeTex('mercedes'),
      transparent: true,
      roughness: 0.2,
      metalness: 0.75
    });

    // Sculpted 14-station flagship executive limousine body
    const bodyGeo = buildSculptedLoft([
      { z: -2.597, pts: [[0, 0.26], [0.68, 0.27], [0.85, 0.44], [0.87, 0.76], [0.76, 1.00], [0, 1.03]] },
      { z: -2.42,  pts: [[0, 0.20], [0.82, 0.22], [0.93, 0.46], [0.94, 0.84], [0.81, 1.06], [0, 1.09]] },
      { z: -1.96,  pts: [[0, 0.17], [0.87, 0.18], [0.955, 0.48], [0.96, 0.88], [0.82, 1.09], [0, 1.11]] },
      { z: -1.553, pts: [[0, 0.17], [0.76, 0.18], [0.88, 0.62], [0.96, 0.89], [0.82, 1.11], [0, 1.13]] },
      { z: -1.10,  pts: [[0, 0.16], [0.88, 0.18], [0.955, 0.48], [0.955, 0.88], [0.81, 1.06], [0, 1.08]] },
      { z: -0.25,  pts: [[0, 0.16], [0.89, 0.18], [0.955, 0.48], [0.95, 0.86], [0.81, 1.03], [0, 1.05]] },
      { z:  0.65,  pts: [[0, 0.16], [0.89, 0.18], [0.955, 0.48], [0.95, 0.86], [0.81, 1.02], [0, 1.04]] },
      { z:  1.12,  pts: [[0, 0.16], [0.88, 0.18], [0.955, 0.48], [0.955, 0.88], [0.82, 1.05], [0, 1.08]] },
      { z:  1.553, pts: [[0, 0.17], [0.76, 0.18], [0.88, 0.62], [0.955, 0.86], [0.80, 1.02], [0, 1.05]] },
      { z:  2.05,  pts: [[0, 0.17], [0.84, 0.19], [0.93, 0.45], [0.92, 0.78], [0.76, 0.94], [0, 0.97]] },
      { z:  2.42,  pts: [[0, 0.19], [0.74, 0.21], [0.86, 0.42], [0.84, 0.68], [0.66, 0.83], [0, 0.86]] },
      { z:  2.597, pts: [[0, 0.23], [0.48, 0.24], [0.60, 0.42], [0.58, 0.62], [0.42, 0.74], [0, 0.76]] }
    ], true);
    carMesh(visual, bodyGeo, mats.paint);

    // Sculpted arched coupé-limousine greenhouse + panoramic glass roof
    const roofGeo = buildSculptedLoft([
      { z: -1.78, pts: [[0, 1.06], [0.76, 1.06], [0.74, 1.14], [0.62, 1.24], [0, 1.26]] },
      { z: -1.25, pts: [[0, 1.06], [0.80, 1.06], [0.76, 1.26], [0.62, 1.44], [0, 1.47]] },
      { z: -0.35, pts: [[0, 1.04], [0.80, 1.04], [0.74, 1.28], [0.61, 1.485], [0, 1.503]] },
      { z:  0.42, pts: [[0, 1.03], [0.79, 1.03], [0.73, 1.26], [0.60, 1.465], [0, 1.485]] },
      { z:  0.88, pts: [[0, 1.03], [0.79, 1.03], [0.73, 1.20], [0.62, 1.33], [0, 1.35]] },
      { z:  1.26, pts: [[0, 1.04], [0.78, 1.04], [0.75, 1.08], [0.64, 1.10], [0, 1.11]] }
    ], true);
    carMesh(visual, roofGeo, mats.glass, 0, 0, 0, 0, 0, 0, false);

    // Solid painted roof cant rails + panoramic dark glass roof insert
    const roofCapGeo = buildSculptedLoft([
      { z: -1.22, pts: [[0, 1.44], [0.62, 1.43], [0.63, 1.46], [0, 1.478]] },
      { z: -0.35, pts: [[0, 1.475], [0.61, 1.47], [0.62, 1.495], [0, 1.505]] },
      { z:  0.45, pts: [[0, 1.455], [0.60, 1.45], [0.61, 1.475], [0, 1.488]] }
    ], true);
    carMesh(visual, roofCapGeo, mats.darkGlass);

    // Structural A, B, C pillars + signature full chrome DLO window surround
    for (const s of [-1, 1]) {
      // A-pillar
      carMesh(visual, new THREE.BoxGeometry(0.065, 0.055, 0.94), mats.paint, s * 0.71, 1.27, 0.85, 0.44, -s * 0.10, s * 0.25);
      // Gloss-black B-pillar
      carMesh(visual, new THREE.BoxGeometry(0.045, 0.42, 0.13), mats.glossBlack, s * 0.74, 1.25, -0.05, 0, 0, s * 0.34, false);
      // Painted sweeping C-pillar
      carMesh(visual, new THREE.BoxGeometry(0.095, 0.085, 0.86), mats.paint, s * 0.71, 1.28, -1.26, -0.39, s * 0.09, s * 0.28);
      // Chrome lower window beltline molding
      carMesh(visual, new THREE.BoxGeometry(0.025, 0.024, 2.38), mats.chrome, s * 0.83, 1.045, -0.18, 0, 0, 0, false);
      // Chrome upper roof arch trim
      carMesh(visual, new THREE.BoxGeometry(0.024, 0.024, 1.64), mats.chrome, s * 0.635, 1.465, -0.36, -0.02, 0, 0, false);
      // Chrome lower door rocker spear
      carMesh(visual, new THREE.BoxGeometry(0.025, 0.032, 2.24), mats.chrome, s * 0.948, 0.26, 0.0, 0, 0, 0, false);
      // Flush pop-out door handles with chrome bar
      carMesh(visual, new THREE.BoxGeometry(0.026, 0.028, 0.18), mats.chrome, s * 0.955, 0.88, 0.16, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.026, 0.028, 0.18), mats.chrome, s * 0.955, 0.89, -0.78, 0, 0, 0, false);
      // Sculpted wing mirrors with chrome bottom accent
      carMesh(visual, new THREE.BoxGeometry(0.16, 0.036, 0.06), mats.paint, s * 0.88, 1.06, 0.78, 0, 0, s * 0.18);
      carMesh(visual, buildRoundedRectGeo(0.18, 0.105, 0.13, 0.035, 0.012), mats.paint, s * 0.99, 1.10, 0.74, 0, -s * 0.16, 0);
      carMesh(visual, new THREE.BoxGeometry(0.14, 0.014, 0.02), mats.drl, s * 1.00, 1.10, 0.81, 0, -s * 0.16, 0, false);
    }

    // Iconic W223 Chrome Shield Radiator Grille + Standing Hood Star
    carMesh(visual, buildRoundedRectGeo(0.96, 0.38, 0.12, 0.11, 0.02), mats.chrome, 0, 0.61, 2.535);
    carMesh(visual, buildRoundedRectGeo(0.87, 0.31, 0.13, 0.09, 0.01), mats.grille, 0, 0.61, 2.545);
    for (const ly of [0.52, 0.61, 0.70]) {
      carMesh(visual, new THREE.BoxGeometry(0.86, 0.018, 0.03), mats.chrome, 0, ly, 2.605, 0, 0, 0, false);
    }
    carMesh(visual, new THREE.BoxGeometry(0.022, 0.31, 0.035), mats.chrome, 0, 0.61, 2.608, 0, 0, 0, false);

    // Standing 3-pointed Mercedes hood ornament on nose crest
    carMesh(visual, new THREE.CylinderGeometry(0.014, 0.02, 0.028, 12), mats.chrome, 0, 0.825, 2.48, 0, 0, 0, false);
    carMesh(visual, new THREE.TorusGeometry(0.042, 0.007, 8, 20), mats.chrome, 0, 0.875, 2.48, 0, 0, 0, false);
    for (let k = 0; k < 3; k++) {
      const a = k * (Math.PI * 2 / 3);
      carMesh(visual, new THREE.BoxGeometry(0.008, 0.038, 0.008), mats.chrome, Math.sin(a) * 0.018, 0.875 + Math.cos(a) * 0.018, 2.48, 0, 0, -a, false);
    }

    // Lower front bumper gloss-black intake & chrome wing blades
    carMesh(visual, new THREE.BoxGeometry(1.54, 0.16, 0.12), mats.glossBlack, 0, 0.31, 2.52);
    carMesh(visual, new THREE.BoxGeometry(1.58, 0.022, 0.06), mats.chrome, 0, 0.24, 2.565, 0, 0, 0, false);
    for (const s of [-1, 1]) {
      carMesh(visual, new THREE.BoxGeometry(0.42, 0.15, 0.14), mats.grille, s * 0.60, 0.34, 2.44, 0, s * 0.28, 0);
      carMesh(visual, new THREE.BoxGeometry(0.38, 0.022, 0.06), mats.chrome, s * 0.61, 0.34, 2.50, 0, s * 0.28, 0, false);
      // DIGITAL LIGHT swept headlights
      carMesh(visual, buildRoundedRectGeo(0.42, 0.135, 0.18, 0.04, 0.01), mats.glossBlack, s * 0.66, 0.72, 2.38, 0.06, s * 0.32, -s * 0.06);
      carMesh(visual, new THREE.BoxGeometry(0.36, 0.024, 0.05), mats.drl, s * 0.66, 0.765, 2.44, 0.06, s * 0.32, -s * 0.06, false);
      carMesh(visual, new THREE.BoxGeometry(0.28, 0.055, 0.06), mats.head, s * 0.65, 0.71, 2.43, 0.06, s * 0.32, -s * 0.06, false);
      carMesh(visual, buildRoundedRectGeo(0.43, 0.14, 0.03, 0.04, 0.006), mats.lensGlass, s * 0.67, 0.72, 2.46, 0.06, s * 0.32, -s * 0.06, false);
    }

    // Iconic W223 Rear Fascia: triangular wrap-around crystal LED taillights + chrome trunk bar
    carMesh(visual, new THREE.BoxGeometry(1.48, 0.028, 0.04), mats.chrome, 0, 0.91, -2.58, 0, 0, 0, false);
    carMesh(visual, new THREE.CircleGeometry(0.052, 20), badgeMat, 0, 0.99, -2.57, 0, Math.PI, 0, false);
    for (const s of [-1, 1]) {
      carMesh(visual, buildRoundedRectGeo(0.56, 0.115, 0.10, 0.03, 0.008), mats.tail, s * 0.56, 0.87, -2.54, 0, -s * 0.14, s * 0.04, false);
      carMesh(visual, new THREE.BoxGeometry(0.38, 0.042, 0.05), mats.brake, s * 0.60, 0.86, -2.575, 0, -s * 0.14, s * 0.04, false);
      carMesh(visual, new THREE.BoxGeometry(0.18, 0.024, 0.04), mats.reverse, s * 0.32, 0.84, -2.575, 0, -s * 0.08, 0, false);
      // Dual integrated chrome trapezoidal exhaust finishers
      carMesh(visual, buildRoundedRectGeo(0.24, 0.085, 0.08, 0.02, 0.01), mats.chrome, s * 0.58, 0.31, -2.56, 0, 0, 0, false);
      carMesh(visual, buildRoundedRectGeo(0.19, 0.055, 0.09, 0.015, 0.005), mats.matteBlack, s * 0.58, 0.31, -2.568, 0, 0, 0, false);
    }
    carMesh(visual, new THREE.BoxGeometry(1.56, 0.14, 0.08), mats.glossBlack, 0, 0.30, -2.54);
    carMesh(visual, new THREE.BoxGeometry(1.52, 0.022, 0.05), mats.chrome, 0, 0.37, -2.56, 0, 0, 0, false);

    // Plates & Cabin
    addPlate(visual, 'WE S 450', 0.39, 2.59, true);
    addPlate(visual, 'WE S 450', 0.72, -2.58, false);
    addInteriorCabin(visual, { w: 1.48, l: 2.25, floorY: 0.34, dashY: 0.90, dashZ: 0.88, seatX: 0.38, frontSeatZ: 0.14, rearSeatZ: -0.78 }, mats);

    // Wheel wells & 10-twin-spoke wheels
    const tx = def.dimensions.track * 0.5;
    const fz = def.dimensions.wheelbase * 0.5;
    for (const [corner, wx, wz] of [['fl', tx, fz], ['fr', -tx, fz], ['rl', tx, -fz], ['rr', -tx, -fz]]) {
      addWheelWell(visual, wx, wz, def.wheelRadius, 0.265, mats, null);
      visual.add(buildDetailedWheel(def, corner, wx, wz, 'mercedes_multi', mats, badgeMat));
    }
    return visual;
  }

  // =========================================================================
  // 2. BMW X5 40 xDrive (Neue Klasse Green Metallic) — 4.994 x 2.000 x 1.751 m
  // =========================================================================
  function buildBmwX5(def) {
    const visual = new THREE.Group();
    visual.name = 'WeimarVehicleVisual_' + def.id;
    const mats = createSharedPalette(def.bodyColor, {
      metalness: 0.68,
      roughness: 0.20,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      flakeAlpha: 0.18,
      grilleMode: 'slat',
      caliperColor: 0x1d4f91,
      interiorColor: 0x181a1f,
      seatColor: 0x262930
    });
    const badgeMat = new THREE.MeshStandardMaterial({
      map: vMakeBrandBadgeTex('bmw'),
      transparent: true,
      roughness: 0.2,
      metalness: 0.5
    });

    // Muscular sculpted Neue Klasse SUV body (exact 4.994 x 2.000 x 1.751 m)
    const bodyGeo = buildSculptedLoft([
      { z: -2.497, pts: [[0, 0.34], [0.76, 0.36], [0.94, 0.62], [0.96, 1.04], [0.85, 1.24], [0, 1.26]] },
      { z: -2.26,  pts: [[0, 0.26], [0.88, 0.28], [0.985, 0.62], [0.995, 1.08], [0.88, 1.26], [0, 1.28]] },
      { z: -1.92,  pts: [[0, 0.24], [0.92, 0.26], [0.995, 0.62], [1.00, 1.08], [0.88, 1.26], [0, 1.28]] },
      { z: -1.518, pts: [[0, 0.24], [0.78, 0.26], [0.90, 0.72], [1.00, 1.08], [0.88, 1.26], [0, 1.28]] },
      { z: -1.04,  pts: [[0, 0.23], [0.92, 0.25], [0.99, 0.60], [0.99, 1.06], [0.87, 1.22], [0, 1.24]] },
      { z:  0.00,  pts: [[0, 0.23], [0.92, 0.25], [0.985, 0.58], [0.985, 1.05], [0.87, 1.20], [0, 1.22]] },
      { z:  1.00,  pts: [[0, 0.23], [0.92, 0.25], [0.99, 0.58], [0.99, 1.06], [0.87, 1.22], [0, 1.24]] },
      { z:  1.518, pts: [[0, 0.24], [0.78, 0.26], [0.90, 0.72], [0.995, 1.06], [0.86, 1.22], [0, 1.25]] },
      { z:  1.96,  pts: [[0, 0.24], [0.88, 0.26], [0.97, 0.58], [0.96, 0.99], [0.82, 1.18], [0, 1.21]] },
      { z:  2.34,  pts: [[0, 0.25], [0.80, 0.27], [0.91, 0.56], [0.90, 0.94], [0.75, 1.10], [0, 1.13]] },
      { z:  2.497, pts: [[0, 0.28], [0.56, 0.30], [0.68, 0.56], [0.68, 0.88], [0.54, 1.02], [0, 1.05]] }
    ], true);
    carMesh(visual, bodyGeo, mats.paint);

    // Sculpted SUV greenhouse + tapered rear tailgate
    const cabinGeo = buildSculptedLoft([
      { z: -2.28, pts: [[0, 1.23], [0.84, 1.23], [0.78, 1.46], [0.68, 1.66], [0, 1.69]] },
      { z: -1.78, pts: [[0, 1.24], [0.86, 1.24], [0.79, 1.50], [0.70, 1.71], [0, 1.735]] },
      { z: -0.40, pts: [[0, 1.20], [0.86, 1.20], [0.78, 1.52], [0.70, 1.73], [0, 1.751]] },
      { z:  0.55, pts: [[0, 1.20], [0.85, 1.20], [0.78, 1.50], [0.69, 1.71], [0, 1.73]] },
      { z:  1.22, pts: [[0, 1.22], [0.84, 1.22], [0.81, 1.28], [0.72, 1.30], [0, 1.32]] }
    ], true);
    carMesh(visual, cabinGeo, mats.glass, 0, 0, 0, 0, 0, 0, false);

    // Panoramic black glass roof + brushed aluminum roof rails + rear roof spoiler
    const roofPanel = buildSculptedLoft([
      { z: -1.88, pts: [[0, 1.69], [0.69, 1.685], [0.70, 1.715], [0, 1.725]] },
      { z: -0.40, pts: [[0, 1.725], [0.70, 1.72], [0.71, 1.745], [0, 1.754]] },
      { z:  0.56, pts: [[0, 1.70], [0.69, 1.695], [0.70, 1.72], [0, 1.732]] }
    ], true);
    carMesh(visual, roofPanel, mats.darkGlass);
    // Rear roof spoiler lip
    carMesh(visual, new THREE.BoxGeometry(1.42, 0.065, 0.28), mats.paint, 0, 1.70, -2.06, -0.08, 0, 0);

    // Pillars, roof rails, signature stepped black lower sill cladding, mirrors
    for (const s of [-1, 1]) {
      // A-pillar
      carMesh(visual, new THREE.BoxGeometry(0.075, 0.065, 0.86), mats.paint, s * 0.76, 1.47, 0.90, 0.56, -s * 0.10, s * 0.22);
      // Gloss-black B & C pillars
      carMesh(visual, new THREE.BoxGeometry(0.045, 0.50, 0.13), mats.glossBlack, s * 0.81, 1.46, 0.06, 0, 0, s * 0.22, false);
      carMesh(visual, new THREE.BoxGeometry(0.045, 0.48, 0.11), mats.glossBlack, s * 0.81, 1.47, -1.02, 0, 0, s * 0.22, false);
      // Sculpted body-color D-pillar with Hofmeister kink sweep
      carMesh(visual, new THREE.BoxGeometry(0.11, 0.48, 0.42), mats.paint, s * 0.78, 1.47, -1.94, -0.42, s * 0.08, s * 0.22);
      // Brushed silver roof rails
      carMesh(visual, new THREE.BoxGeometry(0.048, 0.048, 2.28), mats.satinAlu, s * 0.68, 1.755, -0.66);
      // Matte dark lower rocker sill cladding with iconic Neue Klasse rear upward kick
      carMesh(visual, new THREE.BoxGeometry(0.06, 0.16, 2.02), mats.cladding, s * 0.975, 0.30, 0.0, 0, 0, 0);
      carMesh(visual, new THREE.BoxGeometry(0.06, 0.19, 0.55), mats.cladding, s * 0.98, 0.36, -0.78, -0.22, 0, 0);
      // Gloss-black sculpted mirrors
      carMesh(visual, new THREE.BoxGeometry(0.16, 0.036, 0.065), mats.glossBlack, s * 0.92, 1.24, 0.84, 0, 0, s * 0.14);
      carMesh(visual, buildRoundedRectGeo(0.20, 0.115, 0.14, 0.035, 0.012), mats.glossBlack, s * 1.03, 1.28, 0.80, 0, -s * 0.15, 0);
      carMesh(visual, new THREE.BoxGeometry(0.14, 0.016, 0.02), mats.drl, s * 1.04, 1.28, 0.87, 0, -s * 0.15, 0, false);
    }

    // ICONIC NEUE KLASSE FRONT VISOR: Vertical illuminated twin kidneys + full-width dark visor + twin "X" LED DRLs!
    // Full-width dark glass front visor housing
    carMesh(visual, buildRoundedRectGeo(1.74, 0.20, 0.14, 0.04, 0.01), mats.glossBlack, 0, 0.92, 2.41);
    for (const s of [-1, 1]) {
      // Swept visor side wings wrapping to fenders
      carMesh(visual, buildRoundedRectGeo(0.46, 0.18, 0.18, 0.04, 0.008), mats.glossBlack, s * 0.72, 0.92, 2.34, 0, s * 0.32, 0);
      // Iconic vertical upright BMW double kidney grille with illuminated chrome/DRL contour!
      const kx = s * 0.145;
      carMesh(visual, buildRoundedRectGeo(0.23, 0.42, 0.10, 0.075, 0.012), mats.chrome, kx, 0.82, 2.495);
      carMesh(visual, buildRoundedRectGeo(0.205, 0.395, 0.105, 0.065, 0.006), mats.drl, kx, 0.82, 2.498, 0, 0, 0, false);
      carMesh(visual, buildRoundedRectGeo(0.175, 0.36, 0.115, 0.055, 0.005), mats.glossBlack, kx, 0.82, 2.502);
      // Horizontal chrome pinstripe lines inside the visor leading from kidney to lights
      carMesh(visual, new THREE.BoxGeometry(0.32, 0.012, 0.02), mats.satinAlu, s * 0.44, 0.95, 2.47, 0, s * 0.12, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.32, 0.012, 0.02), mats.satinAlu, s * 0.44, 0.89, 2.47, 0, s * 0.12, 0, false);

      // Iconic Twin "X" / Slash LED DRL signature on each headlight wing (exact match to photo!)
      for (const lxOff of [0.64, 0.82]) {
        const lx = s * lxOff;
        const lz = lxOff > 0.7 ? 2.37 : 2.44;
        const lry = s * (lxOff > 0.7 ? 0.34 : 0.22);
        carMesh(visual, new THREE.BoxGeometry(0.024, 0.15, 0.026), mats.drl, lx, 0.92, lz, 0, lry, 0.48, false);
        carMesh(visual, new THREE.BoxGeometry(0.024, 0.15, 0.026), mats.drl, lx, 0.92, lz, 0, lry, -0.48, false);
      }
      // Main projector beam behind visor
      carMesh(visual, new THREE.BoxGeometry(0.18, 0.07, 0.04), mats.head, s * 0.72, 0.92, 2.41, 0, s * 0.26, 0, false);
      // Aggressive vertical front bumper air curtains
      carMesh(visual, new THREE.BoxGeometry(0.09, 0.34, 0.12), mats.glossBlack, s * 0.82, 0.54, 2.34, 0.08, s * 0.35, -s * 0.12);
    }

    // Lower trapezoidal gloss-black front intake & radiator grille
    carMesh(visual, buildRoundedRectGeo(1.38, 0.36, 0.14, 0.05, 0.01), mats.glossBlack, 0, 0.46, 2.44);
    carMesh(visual, new THREE.BoxGeometry(1.22, 0.24, 0.10), mats.grille, 0, 0.42, 2.48);
    carMesh(visual, new THREE.BoxGeometry(1.34, 0.032, 0.08), mats.cladding, 0, 0.28, 2.49);

    // BMW Roundel on bonnet nose ridge + rear tailgate
    carMesh(visual, new THREE.CircleGeometry(0.055, 22), badgeMat, 0, 1.115, 2.35, -1.18, 0, 0, false);
    carMesh(visual, new THREE.CircleGeometry(0.058, 22), badgeMat, 0, 1.15, -2.47, 0, Math.PI, 0, false);

    // Sleek sculpted wide horizontal 3D LED rear taillights + diffuser
    for (const s of [-1, 1]) {
      carMesh(visual, buildRoundedRectGeo(0.76, 0.11, 0.10, 0.03, 0.008), mats.glossBlack, s * 0.56, 1.12, -2.45, 0, -s * 0.10, 0);
      carMesh(visual, new THREE.BoxGeometry(0.70, 0.028, 0.05), mats.tail, s * 0.56, 1.145, -2.485, 0, -s * 0.10, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.66, 0.026, 0.05), mats.tail, s * 0.56, 1.095, -2.485, 0, -s * 0.10, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.40, 0.055, 0.05), mats.brake, s * 0.62, 1.12, -2.49, 0, -s * 0.10, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.20, 0.026, 0.04), mats.reverse, s * 0.26, 1.12, -2.485, 0, 0, 0, false);
      // Lower rear reflector & exhaust finishers
      carMesh(visual, new THREE.BoxGeometry(0.26, 0.09, 0.08), mats.glossBlack, s * 0.62, 0.39, -2.47);
      carMesh(visual, new THREE.BoxGeometry(0.21, 0.06, 0.09), mats.satinAlu, s * 0.62, 0.39, -2.48, 0, 0, 0, false);
    }
    carMesh(visual, new THREE.BoxGeometry(1.66, 0.22, 0.10), mats.cladding, 0, 0.40, -2.44);

    // License plates (`M MX 6001` matching photo) + Cabin
    addPlate(visual, 'M MX 6001', 0.54, 2.515, true);
    addPlate(visual, 'M MX 6001', 0.88, -2.485, false);
    addInteriorCabin(visual, { w: 1.56, l: 2.30, floorY: 0.46, dashY: 1.08, dashZ: 0.90, seatX: 0.40, frontSeatZ: 0.16, rearSeatZ: -0.78 }, mats);

    // Wheel wells with dark SUV arch flares + 21" bi-color turbine alloys
    const tx = def.dimensions.track * 0.5;
    const fz = def.dimensions.wheelbase * 0.5;
    for (const [corner, wx, wz] of [['fl', tx, fz], ['fr', -tx, fz], ['rl', tx, -fz], ['rr', -tx, -fz]]) {
      addWheelWell(visual, wx, wz, def.wheelRadius, 0.29, mats, mats.cladding);
      visual.add(buildDetailedWheel(def, corner, wx, wz, 'bmw_turbine', mats, badgeMat));
    }
    return visual;
  }

  // =========================================================================
  // 3. FORD TRANSIT 2025 (L2 H2 High-Roof Van) — 5.531 x 2.059 x 2.533 m
  // =========================================================================
  function buildFordTransit2025(def) {
    const visual = new THREE.Group();
    visual.name = 'WeimarVehicleVisual_' + def.id;
    const mats = createSharedPalette(def.bodyColor, {
      metalness: 0.42,
      roughness: 0.28,
      clearcoat: 0.85,
      clearcoatRoughness: 0.10,
      flakeAlpha: 0.10,
      grilleMode: 'slat',
      caliperColor: 0x454a52,
      interiorColor: 0x1e2024,
      seatColor: 0x2c3037
    });
    const badgeMat = new THREE.MeshStandardMaterial({
      map: vMakeBrandBadgeTex('ford'),
      transparent: true,
      roughness: 0.2,
      metalness: 0.45
    });

    // Authentic sculpted L2 H2 Ford Transit commercial high-roof van loft
    const bodyGeo = buildSculptedLoft([
      { z: -2.765, pts: [[0, 0.34], [0.90, 0.35], [1.01, 0.62], [1.02, 1.35], [0.98, 2.08], [0.85, 2.44], [0, 2.49]] },
      { z: -2.56,  pts: [[0, 0.28], [0.94, 0.29], [1.025, 0.62], [1.029, 1.38], [0.99, 2.12], [0.86, 2.48], [0, 2.533]] },
      { z: -1.65,  pts: [[0, 0.28], [0.80, 0.29], [0.90, 0.72], [1.029, 1.38], [0.99, 2.12], [0.86, 2.48], [0, 2.533]] },
      { z: -1.10,  pts: [[0, 0.27], [0.94, 0.28], [1.025, 0.62], [1.029, 1.38], [0.99, 2.12], [0.86, 2.48], [0, 2.533]] },
      { z:  0.65,  pts: [[0, 0.27], [0.94, 0.28], [1.025, 0.62], [1.025, 1.38], [0.98, 2.12], [0.84, 2.46], [0, 2.51]] },
      { z:  1.15,  pts: [[0, 0.27], [0.94, 0.28], [1.015, 0.62], [1.01, 1.32], [0.91, 2.02], [0.78, 2.26], [0, 2.31]] },
      { z:  1.65,  pts: [[0, 0.28], [0.80, 0.29], [0.90, 0.72], [0.99, 1.24], [0.86, 1.66], [0.76, 1.88], [0, 1.92]] },
      { z:  2.02,  pts: [[0, 0.28], [0.92, 0.29], [0.99, 0.62], [0.98, 1.18], [0.88, 1.38], [0.76, 1.42], [0, 1.44]] },
      { z:  2.54,  pts: [[0, 0.29], [0.86, 0.30], [0.95, 0.58], [0.93, 1.06], [0.80, 1.24], [0.64, 1.27], [0, 1.29]] },
      { z:  2.765, pts: [[0, 0.32], [0.64, 0.33], [0.76, 0.56], [0.75, 0.94], [0.60, 1.10], [0.42, 1.14], [0, 1.16]] }
    ], true);
    carMesh(visual, bodyGeo, mats.paint);

    // Large sloped windshield + black wiper cowl vents (matching reference photo!)
    const wsLen = Math.hypot(2.04 - 1.24, 2.14 - 1.40);
    const wsAng = Math.atan2(2.14 - 1.40, 2.04 - 1.24);
    carMesh(visual, new THREE.BoxGeometry(1.66, 0.03, wsLen), mats.glass, 0, 1.77, 1.64, wsAng, 0, 0, false);
    // Windshield outer black seal frame
    for (const s of [-1, 1]) {
      carMesh(visual, new THREE.BoxGeometry(0.075, 0.055, wsLen + 0.04), mats.matteBlack, s * 0.84, 1.77, 1.64, wsAng, -s * 0.05, 0);
      // Hood cowl intake vents
      carMesh(visual, new THREE.BoxGeometry(0.38, 0.025, 0.14), mats.matteBlack, s * 0.42, 1.40, 2.06, 0.14, 0, 0, false);
      // Windshield wipers
      carMesh(visual, new THREE.BoxGeometry(0.58, 0.022, 0.025), mats.matteBlack, s * 0.32, 1.46, 1.98, 0, 0.12, 0, false);
    }

    // Cab door windows (dipped mirror corner) + mid tinted crew window (from reference photo!)
    for (const s of [-1, 1]) {
      const cabWin = buildExtrudedProfileSide([
        [0.90, 1.32],
        [1.92, 1.22],
        [1.82, 1.56],
        [1.30, 2.06],
        [0.90, 2.08]
      ], 0.03, 0.005);
      carMesh(visual, cabWin, mats.darkGlass, s * 0.975, 0, 0, 0, 0, 0, false);
      // Crew side window (dark tinted flush rectangle like image_931de56b.png)
      carMesh(visual, buildRoundedRectGeo(0.035, 0.68, 1.24, 0.04, 0.005), mats.darkGlass, s * 1.018, 1.72, 0.12, 0, 0, 0, false);
      // Side stamping crease rib along cargo wall
      carMesh(visual, new THREE.BoxGeometry(0.025, 0.045, 3.62), mats.paint, s * 1.028, 1.26, -0.88, 0, 0, 0, false);
      // Heavy-duty matte-black lower side body cladding (wraparound)
      carMesh(visual, new THREE.BoxGeometry(0.055, 0.34, 4.95), mats.cladding, s * 1.012, 0.46, -0.22);
      // 3 iconic amber rectangular side marker lights per side (matching photo!)
      for (const mz of [0.85, -0.78, -2.28]) {
        carMesh(visual, new THREE.BoxGeometry(0.03, 0.048, 0.11), mats.amber, s * 1.038, 0.44, mz, 0, 0, 0, false);
      }
      // Commercial door handle
      carMesh(visual, new THREE.BoxGeometry(0.04, 0.045, 0.18), mats.matteBlack, s * 1.025, 1.14, 1.00, 0, 0, 0, false);
      // Heavy-duty dual-element commercial wing mirrors with integrated turn signal
      carMesh(visual, new THREE.BoxGeometry(0.20, 0.04, 0.05), mats.matteBlack, s * 1.04, 1.38, 1.62);
      carMesh(visual, new THREE.BoxGeometry(0.20, 0.04, 0.05), mats.matteBlack, s * 1.04, 1.58, 1.62);
      carMesh(visual, buildRoundedRectGeo(0.14, 0.34, 0.11, 0.035, 0.012), mats.matteBlack, s * 1.17, 1.48, 1.60, 0, -s * 0.10, 0);
      carMesh(visual, new THREE.BoxGeometry(0.05, 0.08, 0.03), mats.drl, s * 1.19, 1.44, 1.655, 0, 0, 0, false);
    }

    // Right-side (-X) metallic sliding cargo door rail (Schiebetuer rechts)
    carMesh(visual, new THREE.BoxGeometry(0.035, 0.06, 1.68), mats.satinAlu, -1.032, 1.24, -1.48, 0, 0, 0, false);
    carMesh(visual, new THREE.BoxGeometry(0.04, 0.045, 0.18), mats.matteBlack, -1.028, 1.18, -0.58, 0, 0, 0, false);

    // Roof longitudinal stiffening ribs + radio antenna + rear camera pod + high brake light
    for (const rx of [-0.45, -0.15, 0.15, 0.45]) {
      carMesh(visual, new THREE.BoxGeometry(0.05, 0.025, 3.15), mats.paint, rx, 2.532, -0.85, 0, 0, 0, false);
    }
    carMesh(visual, new THREE.CylinderGeometry(0.008, 0.012, 0.44, 8), mats.matteBlack, -0.32, 2.48, 1.36, -0.45, 0, 0, false);
    carMesh(visual, new THREE.BoxGeometry(0.26, 0.06, 0.12), mats.matteBlack, 0, 2.52, -2.52);
    carMesh(visual, new THREE.BoxGeometry(0.20, 0.032, 0.03), mats.brake, 0, 2.51, -2.58, 0, 0, 0, false);

    // ICONIC 2025 FORD TRANSIT FRONT FASCIA: Big octagonal 3-bar grille + blue oval + C-DRL headlamps
    carMesh(visual, buildRoundedRectGeo(0.96, 0.44, 0.14, 0.10, 0.018), mats.cladding, 0, 0.90, 2.71);
    carMesh(visual, buildRoundedRectGeo(0.86, 0.36, 0.15, 0.07, 0.008), mats.grille, 0, 0.90, 2.718);
    for (const gy of [0.80, 0.90, 1.00]) {
      carMesh(visual, new THREE.BoxGeometry(0.84, 0.034, 0.045), mats.cladding, 0, gy, 2.78);
    }
    // Ford Blue Oval center emblem
    carMesh(visual, new THREE.PlaneGeometry(0.22, 0.105), badgeMat, 0, 0.90, 2.806, 0, 0, 0, false);

    // Rugged molded matte-black front bumper with lower step & fog lights
    carMesh(visual, buildRoundedRectGeo(1.94, 0.34, 0.24, 0.06, 0.02), mats.cladding, 0, 0.48, 2.66);
    carMesh(visual, new THREE.BoxGeometry(0.96, 0.14, 0.14), mats.matteBlack, 0, 0.40, 2.74);
    for (const s of [-1, 1]) {
      // Recessed corner fog lamps
      carMesh(visual, new THREE.BoxGeometry(0.18, 0.095, 0.06), mats.matteBlack, s * 0.72, 0.49, 2.74, 0, s * 0.24, 0);
      carMesh(visual, new THREE.BoxGeometry(0.12, 0.055, 0.04), mats.head, s * 0.72, 0.49, 2.76, 0, s * 0.24, 0, false);
      // Swept wrap-around Transit headlights with crisp C-shaped LED DRLs
      carMesh(visual, buildRoundedRectGeo(0.42, 0.24, 0.20, 0.05, 0.012), mats.satinAlu, s * 0.70, 0.98, 2.56, 0.10, s * 0.34, -s * 0.08);
      carMesh(visual, new THREE.BoxGeometry(0.24, 0.11, 0.06), mats.head, s * 0.69, 0.98, 2.64, 0.10, s * 0.34, -s * 0.08, false);
      // C-DRL upper & outer light guide
      carMesh(visual, new THREE.BoxGeometry(0.36, 0.028, 0.04), mats.drl, s * 0.70, 1.07, 2.63, 0.10, s * 0.34, -s * 0.08, false);
      carMesh(visual, new THREE.BoxGeometry(0.34, 0.028, 0.04), mats.drl, s * 0.68, 0.89, 2.64, 0.10, s * 0.34, -s * 0.08, false);
      carMesh(visual, buildRoundedRectGeo(0.44, 0.25, 0.03, 0.05, 0.008), mats.lensGlass, s * 0.71, 0.98, 2.66, 0.10, s * 0.34, -s * 0.08, false);
    }

    // Rear split barn doors, vertical tall taillight stacks, rear bumper step
    carMesh(visual, new THREE.BoxGeometry(0.022, 1.88, 0.03), mats.matteBlack, 0, 1.50, -2.76, 0, 0, 0, false);
    carMesh(visual, new THREE.BoxGeometry(0.06, 0.18, 0.04), mats.matteBlack, 0.10, 1.24, -2.765, 0, 0, 0, false);
    carMesh(visual, new THREE.PlaneGeometry(0.18, 0.085), badgeMat, 0.38, 1.38, -2.768, 0, Math.PI, 0, false);
    carMesh(visual, buildRoundedRectGeo(2.02, 0.30, 0.22, 0.05, 0.018), mats.cladding, 0, 0.45, -2.70);
    // Integrated rear bumper center step
    carMesh(visual, new THREE.BoxGeometry(1.10, 0.06, 0.16), mats.matteBlack, 0, 0.56, -2.78);
    for (const s of [-1, 1]) {
      // Iconic tall vertical Transit rear taillights
      carMesh(visual, buildRoundedRectGeo(0.15, 0.68, 0.12, 0.03, 0.008), mats.matteBlack, s * 0.91, 1.02, -2.72, 0, -s * 0.16, 0);
      carMesh(visual, new THREE.BoxGeometry(0.11, 0.28, 0.05), mats.tail, s * 0.91, 1.18, -2.765, 0, -s * 0.16, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.11, 0.22, 0.05), mats.brake, s * 0.91, 0.96, -2.765, 0, -s * 0.16, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.10, 0.10, 0.05), mats.amber, s * 0.91, 0.81, -2.765, 0, -s * 0.16, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.09, 0.08, 0.05), mats.reverse, s * 0.91, 0.72, -2.765, 0, -s * 0.16, 0, false);
    }

    // License plates & Cab Interior (with 12" SYNC 4 center display!)
    addPlate(visual, 'WE FT 2025', 0.58, 2.79, true);
    addPlate(visual, 'WE FT 2025', 0.78, -2.77, false);
    addInteriorCabin(visual, { w: 1.72, l: 1.25, floorY: 0.72, dashY: 1.38, dashZ: 1.66, seatX: 0.45, frontSeatZ: 1.02 }, mats);
    // 12" SYNC 4 infotainment tablet screen on dashboard
    carMesh(visual, new THREE.BoxGeometry(0.32, 0.20, 0.03), mats.glossBlack, 0, 1.50, 1.62, -0.18, 0, 0, false);

    // Wheel wells + rugged commercial wheels
    const tx = def.dimensions.track * 0.5;
    const fz = def.dimensions.wheelbase * 0.5;
    for (const [corner, wx, wz] of [['fl', tx, fz], ['fr', -tx, fz], ['rl', tx, -fz], ['rr', -tx, -fz]]) {
      addWheelWell(visual, wx, wz, def.wheelRadius, 0.245, mats, mats.cladding);
      visual.add(buildDetailedWheel(def, corner, wx, wz, 'ford_van', mats, badgeMat));
    }
    return visual;
  }

  // =========================================================================
  // 4. VW T3 CALIFORNIA CAMPER (1989) — 4.570 x 1.850 x 2.045 m
  // =========================================================================
  function buildVwT3California(def) {
    const visual = new THREE.Group();
    visual.name = 'WeimarVehicleVisual_' + def.id;
    const mats = createSharedPalette(def.bodyColor, {
      metalness: 0.12,
      roughness: 0.28,
      clearcoat: 0.85,
      clearcoatRoughness: 0.10,
      flakeAlpha: 0.0,
      grilleMode: 'slat',
      caliperColor: 0x3b3f47,
      interiorColor: 0x2b2926,
      seatColor: 0x6b6256
    });
    const badgeMat = new THREE.MeshStandardMaterial({
      map: vMakeBrandBadgeTex('vw'),
      transparent: true,
      roughness: 0.22,
      metalness: 0.6
    });
    const caliDecalMat = new THREE.MeshStandardMaterial({
      map: vMakeCaliforniaDecalTex(),
      transparent: true,
      roughness: 0.4,
      metalness: 0.05
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xe3962e,
      roughness: 0.45,
      metalness: 0.05
    });

    // Iconic boxy cab-over VW T3 body with gentle vintage bevels (4.570 x 1.850 m)
    const bodyGeo = buildSculptedLoft([
      { z: -2.235, pts: [[0, 0.34], [0.80, 0.35], [0.90, 0.56], [0.91, 1.18], [0.86, 1.66], [0.76, 1.88], [0, 1.92]] },
      { z: -2.08,  pts: [[0, 0.30], [0.84, 0.31], [0.92, 0.56], [0.925, 1.18], [0.87, 1.72], [0.78, 1.92], [0, 1.96]] },
      { z: -1.23,  pts: [[0, 0.30], [0.72, 0.31], [0.82, 0.72], [0.925, 1.18], [0.87, 1.72], [0.78, 1.92], [0, 1.96]] },
      { z: -0.75,  pts: [[0, 0.30], [0.84, 0.31], [0.92, 0.56], [0.925, 1.18], [0.87, 1.72], [0.78, 1.92], [0, 1.96]] },
      { z:  0.80,  pts: [[0, 0.30], [0.84, 0.31], [0.92, 0.56], [0.925, 1.18], [0.87, 1.72], [0.78, 1.92], [0, 1.96]] },
      { z:  1.23,  pts: [[0, 0.30], [0.72, 0.31], [0.82, 0.72], [0.925, 1.18], [0.87, 1.72], [0.78, 1.92], [0, 1.96]] },
      { z:  1.72,  pts: [[0, 0.30], [0.84, 0.31], [0.92, 0.56], [0.92, 1.18], [0.84, 1.70], [0.76, 1.88], [0, 1.92]] },
      { z:  2.08,  pts: [[0, 0.32], [0.84, 0.33], [0.91, 0.56], [0.91, 1.16], [0.84, 1.32], [0.76, 1.35], [0, 1.36]] },
      { z:  2.22,  pts: [[0, 0.34], [0.76, 0.35], [0.86, 0.56], [0.86, 1.08], [0.80, 1.18], [0.70, 1.20], [0, 1.21]] }
    ], true);
    carMesh(visual, bodyGeo, mats.paint);

    // SIGNATURE WESTFALIA POP-UP CAMPER ROOF (front luggage pod + main hinged camper roof shell!)
    const popRoofGeo = buildSculptedLoft([
      { z: -2.06, pts: [[0, 1.91], [0.78, 1.91], [0.76, 2.02], [0.64, 2.055], [0, 2.065]] },
      { z: -1.85, pts: [[0, 1.92], [0.80, 1.92], [0.78, 2.04], [0.66, 2.08], [0, 2.09]] },
      { z:  0.86, pts: [[0, 1.92], [0.80, 1.92], [0.78, 2.04], [0.66, 2.08], [0, 2.09]] },
      { z:  1.02, pts: [[0, 1.91], [0.78, 1.91], [0.74, 2.00], [0.62, 2.02], [0, 2.03]] }
    ], true);
    carMesh(visual, popRoofGeo, mats.paint);
    // Front Westfalia aerodynamic luggage pod above cab
    const frontPodGeo = buildSculptedLoft([
      { z: 1.05, pts: [[0, 1.91], [0.77, 1.91], [0.74, 2.01], [0.62, 2.03], [0, 2.04]] },
      { z: 1.58, pts: [[0, 1.90], [0.76, 1.90], [0.70, 1.98], [0.58, 2.00], [0, 2.01]] },
      { z: 1.76, pts: [[0, 1.88], [0.70, 1.88], [0.64, 1.92], [0.52, 1.93], [0, 1.94]] }
    ], true);
    carMesh(visual, frontPodGeo, mats.paint);
    // Black rubber gasket seal line under pop-up roof
    carMesh(visual, new THREE.BoxGeometry(1.62, 0.024, 3.82), mats.matteBlack, 0, 1.915, -0.16, 0, 0, 0, false);

    // Upright big panoramic T3 front windshield + rubber seal + dual wipers
    const wsLen = Math.hypot(2.14 - 1.72, 1.86 - 1.24);
    const wsAng = Math.atan2(1.86 - 1.24, 2.14 - 1.72);
    carMesh(visual, buildRoundedRectGeo(1.56, 0.035, wsLen, 0.06, 0.005), mats.matteBlack, 0, 1.55, 1.93, wsAng, 0, 0, false);
    carMesh(visual, new THREE.BoxGeometry(1.48, 0.04, wsLen - 0.08), mats.glass, 0, 1.55, 1.935, wsAng, 0, 0, false);
    // Dual black wipers
    carMesh(visual, new THREE.BoxGeometry(0.52, 0.022, 0.024), mats.matteBlack, 0.34, 1.28, 2.12, 0, 0.08, 0, false);
    carMesh(visual, new THREE.BoxGeometry(0.52, 0.022, 0.024), mats.matteBlack, -0.34, 1.28, 2.12, 0, 0.08, 0, false);

    // Retro "CALIFORNIA" decal below windshield (matching image_b881c451.png!)
    carMesh(visual, new THREE.PlaneGeometry(0.68, 0.15), caliDecalMat, -0.18, 1.14, 2.212, -0.12, 0, 0, false);

    // ICONIC T3 FRONT FACE: Wide black upper grille + twin square headlamps + VW emblem + lower radiator grille
    carMesh(visual, buildRoundedRectGeo(1.68, 0.22, 0.08, 0.025, 0.008), mats.matteBlack, 0, 0.91, 2.21);
    carMesh(visual, new THREE.BoxGeometry(1.62, 0.18, 0.09), mats.grille, 0, 0.91, 2.215);
    // Silver VW center roundel
    carMesh(visual, new THREE.CircleGeometry(0.085, 22), badgeMat, 0, 0.91, 2.264, 0, 0, 0, false);
    // Twin rectangular headlamps per side (outer warm-white main + inner square spot)
    for (const s of [-1, 1]) {
      carMesh(visual, new THREE.BoxGeometry(0.20, 0.135, 0.04), mats.head, s * 0.68, 0.91, 2.248, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.11, 0.115, 0.04), mats.drl, s * 0.49, 0.91, 2.248, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.36, 0.15, 0.02), mats.lensGlass, s * 0.61, 0.91, 2.265, 0, 0, 0, false);
      // Iconic amber rectangular front corner turn signals
      carMesh(visual, new THREE.BoxGeometry(0.11, 0.09, 0.06), mats.amber, s * 0.82, 0.68, 2.215, 0, s * 0.22, 0, false);
    }
    // Lower black radiator vent grille
    carMesh(visual, buildRoundedRectGeo(1.12, 0.14, 0.06, 0.015, 0.006), mats.grille, 0, 0.68, 2.22);

    // Chunky wrap-around matte-black front & rear bumpers + lower spoiler lip
    carMesh(visual, buildRoundedRectGeo(1.88, 0.16, 0.18, 0.03, 0.015), mats.cladding, 0, 0.50, 2.215);
    carMesh(visual, new THREE.BoxGeometry(1.70, 0.08, 0.12), mats.matteBlack, 0, 0.36, 2.18);
    carMesh(visual, buildRoundedRectGeo(1.88, 0.16, 0.18, 0.03, 0.015), mats.cladding, 0, 0.50, -2.215);

    // Side windows, sliding camper window, D-pillar engine air vents, pinstripe, rocker cladding, mirrors
    for (const s of [-1, 1]) {
      // Dark charcoal lower rocker cladding plank
      carMesh(visual, new THREE.BoxGeometry(0.04, 0.24, 3.92), mats.cladding, s * 0.915, 0.44, 0.0);
      // Warm orange/gold California side pinstripe along waist crease
      carMesh(visual, new THREE.BoxGeometry(0.016, 0.022, 3.85), stripeMat, s * 0.928, 1.07, -0.08, 0, 0, 0, false);
      // Cab front door window (with vertical quarter-glass divider)
      carMesh(visual, new THREE.BoxGeometry(0.03, 0.52, 0.80), mats.matteBlack, s * 0.905, 1.52, 1.30, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.036, 0.46, 0.72), mats.glass, s * 0.906, 1.52, 1.30, 0, 0, 0, false);
      // Middle sliding camper window
      carMesh(visual, new THREE.BoxGeometry(0.03, 0.52, 1.12), mats.matteBlack, s * 0.905, 1.52, 0.18, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.036, 0.46, 1.04), mats.glass, s * 0.906, 1.52, 0.18, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.04, 0.48, 0.035), mats.matteBlack, s * 0.91, 1.52, 0.18, 0, 0, 0, false);
      // Rear camper quarter window
      carMesh(visual, new THREE.BoxGeometry(0.03, 0.52, 1.08), mats.matteBlack, s * 0.905, 1.52, -1.06, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.036, 0.46, 1.00), mats.glass, s * 0.906, 1.52, -1.06, 0, 0, 0, false);
      // Iconic T3 D-pillar black slatted rear-engine air intake vents!
      carMesh(visual, new THREE.BoxGeometry(0.036, 0.46, 0.22), mats.grille, s * 0.895, 1.52, -1.86, 0, 0, 0, false);
      // Classic rectangular black wing mirrors on angled stalks
      carMesh(visual, new THREE.BoxGeometry(0.18, 0.025, 0.025), mats.matteBlack, s * 0.98, 1.24, 1.62, 0, 0, s * 0.32);
      carMesh(visual, buildRoundedRectGeo(0.08, 0.20, 0.13, 0.02, 0.008), mats.matteBlack, s * 1.07, 1.36, 1.60);
      // Classic black door handle
      carMesh(visual, new THREE.BoxGeometry(0.036, 0.038, 0.15), mats.matteBlack, s * 0.928, 1.15, 0.98, 0, 0, 0, false);
    }

    // Rear tailgate window, VW badge, horizontal rectangular segmented taillights, exhaust
    carMesh(visual, buildRoundedRectGeo(1.42, 0.48, 0.04, 0.04, 0.006), mats.matteBlack, 0, 1.52, -2.205, -0.06, 0, 0, false);
    carMesh(visual, new THREE.BoxGeometry(1.34, 0.42, 0.046), mats.glass, 0, 1.52, -2.21, -0.06, 0, 0, false);
    carMesh(visual, new THREE.CircleGeometry(0.068, 20), badgeMat, 0, 1.12, -2.24, 0, Math.PI, 0, false);
    for (const s of [-1, 1]) {
      carMesh(visual, new THREE.BoxGeometry(0.36, 0.14, 0.05), mats.matteBlack, s * 0.68, 0.78, -2.235);
      carMesh(visual, new THREE.BoxGeometry(0.32, 0.04, 0.055), mats.amber, s * 0.68, 0.82, -2.24, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.22, 0.05, 0.055), mats.tail, s * 0.72, 0.76, -2.24, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.18, 0.045, 0.055), mats.brake, s * 0.72, 0.75, -2.245, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.10, 0.05, 0.055), mats.reverse, s * 0.56, 0.76, -2.24, 0, 0, 0, false);
    }
    // Tailpipe on left rear
    carMesh(visual, new THREE.CylinderGeometry(0.028, 0.028, 0.22, 10), mats.satinAlu, 0.52, 0.30, -2.24, Math.PI / 2, 0, 0, false);

    // Plates (`H NV 435` matching classic California photo) & Cab + Camper Interior
    addPlate(visual, 'H NV 435', 0.44, 2.312, true);
    addPlate(visual, 'H NV 435', 0.76, -2.245, false);
    addInteriorCabin(visual, { w: 1.54, l: 1.30, floorY: 0.62, dashY: 1.18, dashZ: 1.84, seatX: 0.44, frontSeatZ: 1.24, rearSeatZ: -0.62 }, mats);
    // Retro camper kitchenette cabinet silhouette on left wall behind driver
    carMesh(visual, new THREE.BoxGeometry(0.42, 0.72, 1.85), mats.seatAccent, 0.58, 0.92, -0.35, 0, 0, 0, false);

    // Wheel wells + classic steel wheels with domed hubcaps
    const tx = def.dimensions.track * 0.5;
    const fz = def.dimensions.wheelbase * 0.5;
    for (const [corner, wx, wz] of [['fl', tx, fz], ['fr', -tx, fz], ['rl', tx, -fz], ['rr', -tx, -fz]]) {
      addWheelWell(visual, wx, wz, def.wheelRadius, 0.215, mats, null);
      visual.add(buildDetailedWheel(def, corner, wx, wz, 'vw_t3_steel', mats, badgeMat));
    }
    return visual;
  }

  // =========================================================================
  // 5. VOLKSWAGEN GOLF V — 4.204 x 1.759 x 1.485 m
  // =========================================================================
  function buildGolfMk5(def) {
    const visual = new THREE.Group();
    visual.name = 'WeimarVehicleVisual_' + def.id;
    const mats = createSharedPalette(def.bodyColor, {
      metalness: 0.66,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      flakeAlpha: 0.16,
      grilleMode: 'honeycomb',
      caliperColor: 0xb82424,
      interiorColor: 0x1c1e24,
      seatColor: 0x2a2e36
    });
    const badgeMat = new THREE.MeshStandardMaterial({
      map: vMakeBrandBadgeTex('vw'),
      transparent: true,
      roughness: 0.2,
      metalness: 0.6
    });

    // Sculpted 5-door Mk5 hatchback body (4.204 x 1.759 x 1.485 m)
    const bodyGeo = buildSculptedLoft([
      { z: -2.102, pts: [[0, 0.24], [0.66, 0.25], [0.80, 0.44], [0.82, 0.82], [0.74, 1.04], [0, 1.06]] },
      { z: -1.92,  pts: [[0, 0.19], [0.76, 0.20], [0.86, 0.46], [0.875, 0.88], [0.77, 1.08], [0, 1.10]] },
      { z: -1.289, pts: [[0, 0.18], [0.68, 0.19], [0.80, 0.60], [0.879, 0.88], [0.77, 1.08], [0, 1.10]] },
      { z: -0.75,  pts: [[0, 0.17], [0.78, 0.18], [0.87, 0.46], [0.875, 0.86], [0.76, 1.04], [0, 1.06]] },
      { z:  0.40,  pts: [[0, 0.17], [0.78, 0.18], [0.87, 0.46], [0.87, 0.84], [0.76, 1.01], [0, 1.03]] },
      { z:  0.90,  pts: [[0, 0.17], [0.78, 0.18], [0.87, 0.46], [0.875, 0.84], [0.76, 1.01], [0, 1.03]] },
      { z:  1.289, pts: [[0, 0.18], [0.68, 0.19], [0.80, 0.60], [0.875, 0.82], [0.74, 0.98], [0, 1.00]] },
      { z:  1.72,  pts: [[0, 0.18], [0.74, 0.19], [0.84, 0.42], [0.83, 0.74], [0.68, 0.88], [0, 0.90]] },
      { z:  1.98,  pts: [[0, 0.20], [0.66, 0.21], [0.76, 0.40], [0.74, 0.64], [0.58, 0.76], [0, 0.78]] },
      { z:  2.102, pts: [[0, 0.22], [0.44, 0.23], [0.56, 0.38], [0.54, 0.56], [0.40, 0.67], [0, 0.69]] }
    ], true);
    carMesh(visual, bodyGeo, mats.paint);

    // Classic Golf V curved hatchback greenhouse
    const cabinGeo = buildSculptedLoft([
      { z: -1.94, pts: [[0, 1.05], [0.74, 1.05], [0.68, 1.24], [0.58, 1.40], [0, 1.43]] },
      { z: -1.42, pts: [[0, 1.06], [0.76, 1.06], [0.69, 1.28], [0.59, 1.45], [0, 1.475]] },
      { z: -0.35, pts: [[0, 1.03], [0.75, 1.03], [0.68, 1.28], [0.58, 1.46], [0, 1.485]] },
      { z:  0.48, pts: [[0, 1.01], [0.75, 1.01], [0.68, 1.24], [0.58, 1.42], [0, 1.445]] },
      { z:  1.12, pts: [[0, 1.01], [0.74, 1.01], [0.71, 1.05], [0.60, 1.07], [0, 1.08]] }
    ], true);
    carMesh(visual, cabinGeo, mats.glass, 0, 0, 0, 0, 0, 0, false);

    // Painted roof skin + subtle hatchback roof spoiler
    const roofCap = buildSculptedLoft([
      { z: -1.55, pts: [[0, 1.44], [0.58, 1.435], [0.59, 1.46], [0, 1.475]] },
      { z: -0.35, pts: [[0, 1.46], [0.58, 1.455], [0.59, 1.475], [0, 1.488]] },
      { z:  0.48, pts: [[0, 1.42], [0.58, 1.415], [0.59, 1.438], [0, 1.45]] }
    ], true);
    carMesh(visual, roofCap, mats.paint);
    carMesh(visual, new THREE.BoxGeometry(1.18, 0.055, 0.24), mats.paint, 0, 1.45, -1.70, -0.06, 0, 0);

    // Pillars, signature thick Golf C-pillar, door handles, mirrors
    for (const s of [-1, 1]) {
      carMesh(visual, new THREE.BoxGeometry(0.06, 0.05, 0.78), mats.paint, s * 0.67, 1.24, 0.80, 0.50, -s * 0.09, s * 0.24);
      carMesh(visual, new THREE.BoxGeometry(0.04, 0.42, 0.12), mats.glossBlack, s * 0.71, 1.24, -0.02, 0, 0, s * 0.26, false);
      // Iconic thick painted Golf V C-pillar
      carMesh(visual, new THREE.BoxGeometry(0.10, 0.42, 0.40), mats.paint, s * 0.68, 1.25, -1.52, -0.35, s * 0.06, s * 0.24);
      carMesh(visual, new THREE.BoxGeometry(0.024, 0.028, 0.16), mats.paint, s * 0.875, 0.86, 0.20, 0, 0, 0, false);
      carMesh(visual, new THREE.BoxGeometry(0.024, 0.028, 0.16), mats.paint, s * 0.875, 0.87, -0.66, 0, 0, 0, false);
      // Side mirrors with slim turn signal
      carMesh(visual, new THREE.BoxGeometry(0.14, 0.032, 0.055), mats.paint, s * 0.82, 1.03, 0.68, 0, 0, s * 0.16);
      carMesh(visual, buildRoundedRectGeo(0.16, 0.10, 0.12, 0.035, 0.012), mats.paint, s * 0.92, 1.07, 0.65, 0, -s * 0.16, 0);
      carMesh(visual, new THREE.BoxGeometry(0.12, 0.014, 0.02), mats.amber, s * 0.93, 1.07, 0.71, 0, -s * 0.16, 0, false);
    }

    // Iconic Golf V black-out shield front grille + VW roundel + teardrop dual-projector headlights
    carMesh(visual, buildRoundedRectGeo(0.76, 0.42, 0.12, 0.07, 0.014), mats.glossBlack, 0, 0.50, 2.045);
    carMesh(visual, buildRoundedRectGeo(0.68, 0.36, 0.13, 0.05, 0.008), mats.grille, 0, 0.50, 2.055);
    carMesh(visual, new THREE.CircleGeometry(0.072, 22), badgeMat, 0, 0.64, 2.12, 0, 0, 0, false);
    for (const s of [-1, 1]) {
      carMesh(visual, buildRoundedRectGeo(0.36, 0.16, 0.16, 0.05, 0.012), mats.glossBlack, s * 0.58, 0.66, 1.94, 0.08, s * 0.34, -s * 0.06);
      carMesh(visual, new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), mats.head, s * 0.52, 0.66, 2.01, Math.PI / 2, 0, -s * 0.34, false);
      carMesh(visual, new THREE.CylinderGeometry(0.042, 0.042, 0.04, 16), mats.drl, s * 0.66, 0.67, 1.97, Math.PI / 2, 0, -s * 0.34, false);
      carMesh(visual, buildRoundedRectGeo(0.38, 0.17, 0.03, 0.05, 0.008), mats.lensGlass, s * 0.59, 0.66, 2.02, 0.08, s * 0.34, -s * 0.06, false);
      // Lower bumper intake grilles + round fog lamps
      carMesh(visual, new THREE.BoxGeometry(0.36, 0.12, 0.10), mats.grille, s * 0.56, 0.34, 1.99, 0, s * 0.28, 0);
      carMesh(visual, new THREE.CylinderGeometry(0.036, 0.036, 0.04, 14), mats.head, s * 0.62, 0.34, 2.03, Math.PI / 2, 0, -s * 0.28, false);
    }

    // Iconic Golf V twin-ring circular taillights + VW tailgate emblem + twin left exhaust tips
    carMesh(visual, new THREE.CircleGeometry(0.062, 20), badgeMat, 0, 0.88, -2.095, 0, Math.PI, 0, false);
    carMesh(visual, new THREE.BoxGeometry(1.42, 0.14, 0.08), mats.cladding, 0, 0.28, -2.06);
    for (const ex of [0.46, 0.56]) {
      carMesh(visual, new THREE.CylinderGeometry(0.032, 0.032, 0.14, 12), mats.chrome, ex, 0.26, -2.10, Math.PI / 2, 0, 0, false);
    }
    for (const s of [-1, 1]) {
      carMesh(visual, buildRoundedRectGeo(0.46, 0.16, 0.10, 0.045, 0.008), mats.tail, s * 0.56, 0.86, -2.055, 0, -s * 0.14, 0, false);
      carMesh(visual, new THREE.TorusGeometry(0.044, 0.014, 8, 18), mats.brake, s * 0.64, 0.86, -2.102, 0, -s * 0.14, 0, false);
      carMesh(visual, new THREE.TorusGeometry(0.038, 0.012, 8, 18), mats.brake, s * 0.48, 0.86, -2.102, 0, -s * 0.10, 0, false);
      carMesh(visual, new THREE.CircleGeometry(0.024, 14), mats.reverse, s * 0.48, 0.86, -2.105, 0, Math.PI - s * 0.10, 0, false);
    }

    // Plates & Cabin
    addPlate(visual, 'WE VW 500', 0.36, 2.11, true);
    addPlate(visual, 'WE VW 500', 0.46, -2.10, false);
    addInteriorCabin(visual, { w: 1.38, l: 1.95, floorY: 0.34, dashY: 0.88, dashZ: 0.72, seatX: 0.35, frontSeatZ: 0.06, rearSeatZ: -0.72 }, mats);

    // Wheel wells + 5-spoke alloys
    const tx = def.dimensions.track * 0.5;
    const fz = def.dimensions.wheelbase * 0.5;
    for (const [corner, wx, wz] of [['fl', tx, fz], ['fr', -tx, fz], ['rl', tx, -fz], ['rr', -tx, -fz]]) {
      addWheelWell(visual, wx, wz, def.wheelRadius, 0.23, mats, null);
      visual.add(buildDetailedWheel(def, corner, wx, wz, 'vw_golf_5spoke', mats, badgeMat));
    }
    return visual;
  }

  function buildCarModel(def) {
    if (def && def.isCarriage && typeof global.buildWeimarCarriageModel === 'function') {
      return global.buildWeimarCarriageModel(THREE, def);
    }
    if (def.id === 'mercedes_s_w223') return buildMercedesW223(def);
    if (def.id === 'bmw_x5_e53') return buildBmwX5(def);
    if (def.id === 'ford_transit_2020') return buildFordTransit2025(def);
    if (def.id === 'vw_t3_california') return buildVwT3California(def);
    if (def.id === 'golf_mk5') return buildGolfMk5(def);
    // Fallback for custom vehicles
    return buildGolfMk5(def);
  }

  // =========================================================================
  // Fleet Controller (100 % kompatible API fuer Weimar 3D)
  // =========================================================================
  function createWeimarVehicleFleet(options) {
    if (!options || !options.THREE || !options.scene) {
      throw new Error('Vehicle fleet needs THREE and scene.');
    }
    if (options.THREE) THREE = options.THREE;
    const scene = options.scene;
    const carriageDefs = (options.includeCarriages !== false && Array.isArray(global.WEIMAR_CARRIAGE_DEFS))
      ? global.WEIMAR_CARRIAGE_DEFS
      : [];
    const defs = options.vehicles
      ? (options.includeCarriages ? [...options.vehicles, ...carriageDefs] : options.vehicles)
      : [...DEFAULT_VEHICLES, ...carriageDefs];
    const cars = [];
    let active = null;
    let lastPromptId = '';
    let lastLlToXZ = typeof options.llToXZ === 'function' ? options.llToXZ : null;
    let carriageModalCar = null;
    let carriageModalEl = null;
    const carriageAudio = typeof global.createWeimarCarriageAudio === 'function'
      ? global.createWeimarCarriageAudio()
      : null;
    const sharedContactShadowTex = vMakeContactShadowTex();

    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const smooth = (a, b, t) => a + (b - a) * (1 - Math.exp(-t));

    function worldPoint(car, lx, ly, lz) {
      const s = Math.sin(car.yaw), c = Math.cos(car.yaw);
      return { x: car.x + lx * c + lz * s, y: car.y + ly, z: car.z - lx * s + lz * c };
    }

    function orientedRectOverlap(a, b) {
      // Echter OBB-Test (Separating Axis Theorem) statt der alten radialen
      // Kreis-Naeherung: Zwei Wagen blockierten sich vorher schon im
      // Kreis-Abstand (ar+br)*0.78 (~4.4 m bei Transit+X5) - daher das
      // klebrige Gefühl. Leicht deflationiert (je 0.12/0.10 je Seite),
      // damit man eng an geparkten Autos vorbeifahren kann, ohne dass
      // die Karosserien sichtbar ineinander clippen.
      // Fahrphysik-Konvention: forward = (sin yaw, cos yaw)!
      const ax = Math.sin(a.yaw || 0), az = Math.cos(a.yaw || 0);
      const bx = Math.sin(b.yaw || 0), bz = Math.cos(b.yaw || 0);
      const dx = b.x - a.x, dz = b.z - a.z;
      const aL = a.length * 0.5 - 0.12, aW = a.width * 0.5 - 0.10;
      const bL = b.length * 0.5 - 0.12, bW = b.width * 0.5 - 0.10;
      // Achsen: forward + seitlich von a und b
      const axes = [[ax, az], [az, -ax], [bx, bz], [bz, -bx]];
      for (let i = 0; i < 4; i++) {
        const ux = axes[i][0], uz = axes[i][1];
        const ra = aL * Math.abs(ux * ax + uz * az) + aW * Math.abs(ux * az - uz * ax);
        const rb = bL * Math.abs(ux * bx + uz * bz) + bW * Math.abs(ux * bz - uz * bx);
        if (Math.abs(dx * ux + dz * uz) > ra + rb) return false;
      }
      return true;
    }

    // Eindringtiefe zweier OBBs (0 = getrennt): minimale Schiebe-Distanz
    // entlang der Achse mit dem geringsten Overlap. Konsistent zum
    // OBB-Block-Test oben - sonst Zonen, in denen blockiert wird, aber
    // keine stuck-Erkennung greift (Deadlock ohne Notausstieg).
    function obbPenetration(a, b) {
      const ax = Math.sin(a.yaw || 0), az = Math.cos(a.yaw || 0);
      const bx = Math.sin(b.yaw || 0), bz = Math.cos(b.yaw || 0);
      const dx = b.x - a.x, dz = b.z - a.z;
      const aL = a.length * 0.5 - 0.12, aW = a.width * 0.5 - 0.10;
      const bL = b.length * 0.5 - 0.12, bW = b.width * 0.5 - 0.10;
      const axes = [[ax, az], [az, -ax], [bx, bz], [bz, -bx]];
      let pen = Infinity;
      for (let i = 0; i < 4; i++) {
        const ux = axes[i][0], uz = axes[i][1];
        const ra = aL * Math.abs(ux * ax + uz * az) + aW * Math.abs(ux * az - uz * ax);
        const rb = bL * Math.abs(ux * bx + uz * bz) + bW * Math.abs(ux * bz - uz * bx);
        const gap = Math.abs(dx * ux + dz * uz);
        if (gap > ra + rb) return 0;
        pen = Math.min(pen, ra + rb - gap);
      }
      return pen;
    }

    function findNode(root, names) {
      if (!Array.isArray(names) || !names.length) return null;
      const wanted = new Set(names.map(s => String(s).toLowerCase()));
      let found = null;
      root.traverse(node => {
        if (!found && node.name && wanted.has(node.name.toLowerCase())) found = node;
      });
      return found;
    }

    function prepareModel(def, visual) {
      const root = new THREE.Group();
      root.name = `WeimarVehicle_${def.id}`;
      const body = new THREE.Group();
      body.add(visual);
      root.add(body);
      visual.rotation.y = Number(def.modelYawOffset || 0);
      root.visible = false;
      visual.updateMatrixWorld(true);

      const before = new THREE.Box3().setFromObject(visual);
      const beforeSize = before.getSize(new THREE.Vector3());
      if (beforeSize.z < 0.1 || beforeSize.x < 0.1 || beforeSize.y < 0.1) {
        throw new Error(`${def.name}: model has invalid dimensions. Check its orientation/export.`);
      }
      if (!def.isCarriage) {
        const scale = Number.isFinite(def.modelScale) && def.modelScale > 0
          ? def.modelScale
          : def.dimensions.length / beforeSize.z;
        visual.scale.setScalar(scale);
        visual.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(visual);
        const centre = box.getCenter(new THREE.Vector3());
        visual.position.x -= centre.x;
        visual.position.y -= box.min.y;
        visual.position.z -= centre.z;
        visual.updateMatrixWorld(true);
      } else {
        visual.position.y -= Math.min(0, before.min.y);
        visual.updateMatrixWorld(true);
      }

      // Soft contact shadow grounded under each vehicle
      const d = def.dimensions;
      const shadowMat = new THREE.MeshBasicMaterial({
        map: sharedContactShadowTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1
      });
      const shadowMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(d.width * 1.24, d.length * 1.08),
        shadowMat
      );
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = 0.022;
      shadowMesh.receiveShadow = false;
      shadowMesh.castShadow = false;
      body.add(shadowMesh);

      // Night headlight SpotLights (activated only when nightFactor > 0.08)
      const headLightY = Math.min(d.height * 0.48, 0.96);
      const headLightZ = d.length * 0.47;
      const headLightX = d.width * 0.34;
      const headSpotL = new THREE.SpotLight(0xfff4dc, 0, 55, 0.52, 0.55, 1.4);
      headSpotL.position.set(headLightX, headLightY, headLightZ);
      const headTargetL = new THREE.Object3D();
      headTargetL.position.set(headLightX * 0.8, 0.15, headLightZ + 16);
      body.add(headSpotL, headTargetL);
      headSpotL.target = headTargetL;

      const headSpotR = new THREE.SpotLight(0xfff4dc, 0, 55, 0.52, 0.55, 1.4);
      headSpotR.position.set(-headLightX, headLightY, headLightZ);
      const headTargetR = new THREE.Object3D();
      headTargetR.position.set(-headLightX * 0.8, 0.15, headLightZ + 16);
      body.add(headSpotR, headTargetR);
      headSpotR.target = headTargetR;

      // Pre-cache emissive lighting materials for zero-allocation per-frame updates
      const lightRefs = { head: [], drl: [], tail: [], brake: [], reverse: [], amber: [] };
      const seenMats = new Set();
      visual.traverse(node => {
        if (!node.isMesh) return;
        const mList = Array.isArray(node.material) ? node.material : [node.material];
        for (const m of mList) {
          if (!m || !m.emissive || seenMats.has(m)) continue;
          seenMats.add(m);
          const n = `${node.name || ''} ${m.name || ''}`;
          if (/(head.?light|head.?lamp|scheinwerfer)/i.test(n)) lightRefs.head.push(m);
          else if (/(drl.?light)/i.test(n)) lightRefs.drl.push(m);
          else if (/(brake.?light)/i.test(n)) lightRefs.brake.push(m);
          else if (/(tail.?light|r[uü]cklicht)/i.test(n)) lightRefs.tail.push(m);
          else if (/(reverse.?light|r[uü]ckfahrlicht)/i.test(n)) lightRefs.reverse.push(m);
          else if (/(amber.?light)/i.test(n)) lightRefs.amber.push(m);
        }
      });

      const wheels = [];
      const wheelDefs = def.wheelNodes || {};
      for (const [corner, names] of Object.entries(wheelDefs)) {
        const node = findNode(visual, names);
        if (node) {
          let spinNode = node;
          for (const ch of node.children) {
            if (ch.userData && ch.userData.isWheelSpin) {
              spinNode = ch;
              break;
            }
          }
          wheels.push({
            node,
            spinNode,
            front: corner === 'fl' || corner === 'fr',
            wheelRadius: Number(node.userData && node.userData.wheelRadius) || Number(def.wheelRadius || 0.34),
            spinAxis: (def.wheelSpinAxis || 'x'),
            steerAxis: (def.wheelSteerAxis || 'y'),
            baseSpin: spinNode.rotation[def.wheelSpinAxis || 'x'],
            spin: spinNode.rotation[def.wheelSpinAxis || 'x'],
            baseSteer: node.rotation[def.wheelSteerAxis || 'y']
          });
        }
      }

      const carriageRig = (visual.userData && visual.userData.carriageRig) || null;
      const p = def.physics;
      const car = {
        id: def.id,
        name: def.name,
        root,
        body,
        visual,
        def,
        isCarriage: !!def.isCarriage,
        carriageRig,
        carriageMode: def.carriageMode || 'horse',
        occupancy: 'parked',
        manualLights: false,
        routeIdx: 0,
        stuckTimer: 0,
        dimensions: d,
        physics: p,
        wheels,
        x: 0, y: 0, z: 0, yaw: 0,
        pitch: 0, roll: 0,
        speed: 0, steerAngle: 0,
        braking: false,
        headlightsOn: false,
        setCarriageMode(mode) {
          if (!carriageRig) return car.carriageMode;
          const nextMode = carriageRig.setMode(mode);
          car.carriageMode = nextMode;
          if (typeof carriageRig.makePhysicsForMode === 'function') {
            car.physics = carriageRig.makePhysicsForMode(nextMode);
          }
          return nextMode;
        },
        getDisplayName() {
          if (!car.isCarriage) return car.name;
          return car.carriageMode === 'motorized'
            ? `${car.name} (E-Kutsche · ${def.plate || 'WE'})`
            : `${car.name} (Zweispänner)`;
        },
        setPose(x, y, z, yaw, pitch = 0, roll = 0) {
          car.x = x; car.y = y; car.z = z; car.yaw = yaw;
          car.pitch = pitch; car.roll = roll;
          root.position.set(x, y, z);
          root.rotation.set(0, yaw, 0);
          body.rotation.set(pitch, 0, roll);
        },
        getWorldPoint(lx, ly, lz) { return worldPoint(car, lx, ly, lz); },
        isNearPlayer(px, pz, radius = 4.5) {
          return Math.hypot(px - car.x, pz - car.z) <= radius;
        },
        updateVisuals(dt, nightFactor, braking, reversing) {
          const cdt = Math.min(dt, 0.05);
          for (const w of wheels) {
            if (w.front) w.node.rotation[w.steerAxis] = w.baseSteer + car.steerAngle;
            const wr = w.wheelRadius || Number(def.wheelRadius || 0.34);
            w.spin += car.speed * cdt / wr;
            w.spinNode.rotation[w.spinAxis] = w.spin;
          }
          const nf = clamp(nightFactor || 0, 0, 1);
          const effectiveLight = car.manualLights ? Math.max(nf, 0.85) : nf;
          const lightsOn = effectiveLight > 0.08;
          car.headlightsOn = lightsOn;
          const beamScale = car.isCarriage && car.carriageMode === 'horse' ? 20 : 42;
          const beamIntensity = lightsOn ? beamScale * effectiveLight : 0;
          headSpotL.intensity = beamIntensity;
          headSpotR.intensity = beamIntensity;

          for (const m of lightRefs.head) m.emissiveIntensity = lightsOn ? 2.6 * effectiveLight : 0.18;
          for (const m of lightRefs.drl) m.emissiveIntensity = 1.35 + effectiveLight * 1.45;
          for (const m of lightRefs.tail) m.emissiveIntensity = braking ? 3.2 : (lightsOn ? 1.45 * effectiveLight : 0.45);
          for (const m of lightRefs.brake) m.emissiveIntensity = braking ? 4.8 : (lightsOn ? 0.35 * effectiveLight : 0);
          for (const m of lightRefs.reverse) m.emissiveIntensity = reversing ? 2.8 : 0;
          for (const m of lightRefs.amber) m.emissiveIntensity = lightsOn ? 1.1 * effectiveLight : 0.28;

          if (carriageRig) {
            carriageRig.updateCarriageAnim(cdt, car.speed, car.steerAngle, nf, car.manualLights);
          }
        }
      };
      return car;
    }

    async function load() {
      const outcomes = defs.map(def => {
        try {
          const car = prepareModel(def, buildCarModel(def));
          scene.add(car.root);
          cars.push(car);
          return { id: def.id, ok: true };
        } catch (error) {
          console.error(`[Weimar vehicles] Could not build ${def.name}`, error);
          return { id: def.id, ok: false, error };
        }
      });
      cars.sort((a, b) => defs.findIndex(d => d.id === a.id) - defs.findIndex(d => d.id === b.id));
      const loaded = outcomes.filter(o => o.ok).length;
      if (!loaded) throw new Error('No additional vehicles could be built.');
      return { loaded, failed: outcomes.filter(o => !o.ok).map(o => o.id) };
    }

    function groundAt(x, z, refY) {
      return typeof options.getGroundY === 'function' ? options.getGroundY(x, z, refY) : 0;
    }

    function overlapsOtherCar(car, x, z) {
      for (const other of cars) {
        if (other === car || !other.root.visible) continue;
        if (orientedRectOverlap(
          { x, z, length: car.dimensions.length, width: car.dimensions.width },
          { x: other.x, z: other.z, length: other.dimensions.length, width: other.dimensions.width }
        )) return true;
      }
      return false;
    }

    // Fahrzeug-Fahrzeug-Penetrationstiefe (OBB-SAT), 0 = getrennt.
    function otherCarPen(car, x, z, yaw) {
      let pen = 0;
      for (const other of cars) {
        if (other === car || !other.root.visible) continue;
        pen = Math.max(pen, obbPenetration(
          { x, z, yaw, length: car.dimensions.length, width: car.dimensions.width },
          { x: other.x, z: other.z, yaw: other.yaw, length: other.dimensions.length, width: other.dimensions.width }
        ));
      }
      return pen;
    }

    // Maximale Eindringtiefe der Karosserie-Sonden in Kollisionsboxen
    // (0 = frei). Die Hauptdatei kann optional probePenetration (Zahl in m)
    // liefern; ohne sie faellt alles auf die harte Bool-Pruefung (1.0)
    // zurueck. Wird fuer den Verklemmungs-Notausstieg gebraucht: sobald
    // eine Sonde IN einer Box steckt, waere jede Bewegung strikt blockiert
    // (klassischer Deadlock an schmalen Hindernissen wie TG-Saeulen).
    function blockedDepth(car, x, z, yaw, y) {
      // Kasten-Penetrationstiefe (SAT) - konsistent zum boxBlocked-Test,
      // sonst gibt es Zonen mit Blockade ohne stuck-Erkennung.
      if (typeof options.boxPenetrationM === 'function') {
        const boxPen = Number(options.boxPenetrationM(x, z, yaw,
          car.dimensions.length * 0.5 - 0.12,
          car.dimensions.width * 0.5 - 0.08, y, car)) || 0;
        if (boxPen > 0) return boxPen + otherCarPen(car, x, z, yaw);
      }
      const halfW = car.dimensions.width * 0.5 - 0.10;
      const halfL = car.dimensions.length * 0.5 - 0.16;
      const probes = [
        [halfW, halfL], [-halfW, halfL], [0, halfL],
        [halfW, 0], [-halfW, 0],
        [halfW, -halfL], [-halfW, -halfL], [0, -halfL]
      ];
      const s = Math.sin(yaw), c = Math.cos(yaw);
      let depth = 0;
      for (const [lx, lz] of probes) {
        const wx = x + lx * c + lz * s;
        const wz = z - lx * s + lz * c;
        if (typeof options.probePenetration === 'function') {
          depth = Math.max(depth, Number(options.probePenetration(wx, wz, y, 0.05, car)) || 0);
        } else if (typeof options.isExternallyBlocked === 'function' &&
                   options.isExternallyBlocked(wx, wz, y, 0.05, car)) {
          depth = Math.max(depth, 1.0);
        }
      }
      // Fahrzeug-Fahrzeug-Overlap ALS GRADIENT (OBB-Penetrationstiefe): sonst
      // klemmt ein Wagen zwischen Hindernis und geparktem Nachbarauto ohne
      // Fluchtrichtung fest. Konsistent zum OBB-Block-Test in blockedByWorld.
      depth = Math.max(depth, otherCarPen(car, x, z, yaw));
      return depth;
    }

    function blockedByWorld(car, x, z, yaw, y) {
      // Lueckenloser Kasten-Test gegen Innen-Kollider (Saeulen/Waende):
      // das Sondenraster darunter hat Abstaende von ~0.9 m quer und
      // ~2.8 m laengs - schmale Kollider konnten zwischen den Sonden
      // durchrutschen (Saeulen waren durchfahrbar). Falls die Hauptdatei
      // boxBlocked liefert, ist das hier die massgebliche Pruefung.
      if (typeof options.boxBlocked === 'function' &&
          options.boxBlocked(x, z, yaw,
            car.dimensions.length * 0.5 - 0.12,
            car.dimensions.width * 0.5 - 0.08, y, car)) return true;
      const halfW = car.dimensions.width * 0.5 - 0.10;
      const halfL = car.dimensions.length * 0.5 - 0.16;
      const probes = [
        [halfW, halfL], [-halfW, halfL], [0, halfL],
        [halfW, 0], [-halfW, 0],
        [halfW, -halfL], [-halfW, -halfL], [0, -halfL]
      ];
      const s = Math.sin(yaw), c = Math.cos(yaw);
      for (const [lx, lz] of probes) {
        const wx = x + lx * c + lz * s;
        const wz = z - lx * s + lz * c;
        if (typeof options.isExternallyBlocked === 'function' &&
            options.isExternallyBlocked(wx, wz, y, 0.05, car)) return true;
      }
      for (const other of cars) {
        if (other === car || !other.root.visible) continue;
        if (orientedRectOverlap(
          { x, z, yaw, length: car.dimensions.length, width: car.dimensions.width },
          { x: other.x, z: other.z, yaw: other.yaw, length: other.dimensions.length, width: other.dimensions.width }
        )) return true;
      }
      return false;
    }

    function sampleSurface(car, x, z, yaw, refY) {
      const d = car.dimensions;
      const fx = d.track * 0.5, fz = d.wheelbase * 0.5;
      const s = Math.sin(yaw), c = Math.cos(yaw);
      const h = (lx, lz) => groundAt(x + lx * c + lz * s, z - lx * s + lz * c, refY);
      const fl = h(fx, fz), fr = h(-fx, fz), rl = h(fx, -fz), rr = h(-fx, -fz);
      const y = (fl + fr + rl + rr) * 0.25;
      const pitch = clamp(Math.atan2(((rl + rr) - (fl + fr)) * 0.5, d.wheelbase), -0.22, 0.22);
      const roll = clamp(Math.atan2(((fl + rl) - (fr + rr)) * 0.5, d.track), -0.16, 0.16);
      return { y, pitch, roll };
    }

    function parkCarriages(llToXZ) {
      if (typeof llToXZ === 'function') lastLlToXZ = llToXZ;
      const proj = lastLlToXZ;
      if (typeof proj !== 'function') return 0;
      let parked = 0;
      const radii = [0, 2.5, 5.0, 8.0, 11.5, 15.5, 20.0, 26.0];
      for (const car of cars) {
        if (!car.def || !car.def.fixedLocation) continue;
        const loc = car.def.fixedLocation;
        const raw = proj(loc.lat, loc.lon);
        const base = Array.isArray(raw) ? { x: raw[0], z: raw[1] } : raw;
        if (!base || !Number.isFinite(base.x) || !Number.isFinite(base.z)) continue;
        const yaw = Number(loc.yaw || 0);
        let placed = false;
        for (const r of radii) {
          const steps = r === 0 ? 1 : 12;
          for (let k = 0; k < steps; k++) {
            const ang = (k / steps) * Math.PI * 2;
            const x = base.x + Math.cos(ang) * r;
            const z = base.z + Math.sin(ang) * r;
            const surf = sampleSurface(car, x, z, yaw, undefined);
            if (blockedByWorld(car, x, z, yaw, surf.y)) continue;
            car.speed = 0;
            car.steerAngle = 0;
            car.occupancy = 'parked';
            car.setPose(x, surf.y, z, yaw, surf.pitch, surf.roll);
            car.root.visible = true;
            if (car.carriageRig) car.carriageRig.setCoachmanVisible(true);
            parked++;
            placed = true;
            break;
          }
          if (placed) break;
        }
        if (!placed) {
          const surf = sampleSurface(car, base.x, base.z, yaw, undefined);
          car.speed = 0;
          car.steerAngle = 0;
          car.occupancy = 'parked';
          car.setPose(base.x, surf.y, base.z, yaw, surf.pitch, surf.roll);
          car.root.visible = true;
          if (car.carriageRig) car.carriageRig.setCoachmanVisible(true);
          parked++;
        }
      }
      return parked;
    }

    function parkNear(anchorX, anchorZ, anchorYaw, customOffsets) {
      for (const car of cars) {
        if (!car.def || !car.def.fixedLocation) car.root.visible = false;
      }
      const ring = [
        [-7.0, 0], [7.0, 0], [0, 7.0], [0, -7.0],
        [-12.0, 5.0], [12.0, 5.0], [-12.0, -5.0], [12.0, -5.0],
        [-18.0, 0], [18.0, 0], [0, 13.0], [0, -13.0],
        [-5.0, 12.0], [5.0, 12.0], [-5.0, -12.0], [5.0, -12.0]
      ];
      const row = Array.isArray(customOffsets) && customOffsets.length ? customOffsets : null;
      const offsets = row || ring;
      let parked = 0;
      const s = Math.sin(anchorYaw), c = Math.cos(anchorYaw);
      for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        if (car.def && car.def.fixedLocation) continue;
        const preferred = car.def.spawnOffset || offsets[i % offsets.length];
        const tries = [preferred, ...offsets.filter(o => o !== preferred),
          ...(row ? ring.filter(o => o !== preferred) : [])];
        let placed = false;
        for (const [dx, dz] of tries) {
          const x = anchorX + dx * c + dz * s;
          const z = anchorZ - dx * s + dz * c;
          const surf = sampleSurface(car, x, z, anchorYaw, undefined);
          if (blockedByWorld(car, x, z, anchorYaw, surf.y)) continue;
          car.speed = 0;
          car.steerAngle = 0;
          car.setPose(x, surf.y, z, anchorYaw, surf.pitch, surf.roll);
          car.root.visible = true;
          parked++;
          placed = true;
          break;
        }
        if (!placed) {
          car.root.visible = false;
          console.warn(`[Weimar vehicles] No clear spawn location found for ${car.name}.`);
        }
      }
      return parked;
    }

    function nearest(px, pz, radius = 5.0) {
      let best = null, bestD = radius;
      for (const car of cars) {
        if (!car.root.visible) continue;
        const d = Math.hypot(px - car.x, pz - car.z);
        if (d < bestD) { bestD = d; best = car; }
      }
      return best;
    }

    function closeCarriageModal() {
      carriageModalCar = null;
      if (carriageModalEl && carriageModalEl.parentNode) {
        carriageModalEl.parentNode.removeChild(carriageModalEl);
      }
      carriageModalEl = null;
    }

    function boardCarriage(car, role) {
      closeCarriageModal();
      active = car;
      car.speed = 0;
      car.stuckTimer = 0;
      car.occupancy = role === 'passenger' ? 'passenger' : 'driver';
      if (car.occupancy === 'passenger') {
        car.routeIdx = findInitialRouteIdx(car);
      }
      if (typeof options.setPlayerVisible === 'function') options.setPlayerVisible(false);
      if (typeof options.onStatus === 'function') {
        if (car.occupancy === 'passenger') {
          options.onStatus(`${car.getDisplayName()} · Kutscher-Rundfahrt · V Kamera · H Klingel/Hupe · L Laternen · E aussteigen`);
        } else {
          options.onStatus(`${car.getDisplayName()} · WASD fahren · Space bremsen · H Klingel/Hupe · L Laternen · V Kamera · E aussteigen`);
        }
      }
      if (typeof options.onEnter === 'function') options.onEnter(car);
    }

    function openCarriageModal(car) {
      closeCarriageModal();
      carriageModalCar = car;
      if (typeof document === 'undefined' || !document.body) {
        boardCarriage(car, 'driver');
        return;
      }
      if (document.pointerLockElement && document.exitPointerLock) {
        try { document.exitPointerLock(); } catch (_) {}
      }
      const overlay = document.createElement('div');
      overlay.id = 'weimar-carriage-modal';
      overlay.style.cssText = [
        'position:fixed', 'inset:0', 'z-index:9500', 'display:flex',
        'align-items:center', 'justify-content:center',
        'background:rgba(12,14,18,0.62)', 'backdrop-filter:blur(6px)',
        'font-family:Georgia, "Times New Roman", serif', 'color:#f3eee3'
      ].join(';');

      const panel = document.createElement('div');
      panel.style.cssText = [
        'width:min(440px, 92vw)', 'background:#16181e',
        'border:1px solid #b5924c', 'box-shadow:0 24px 60px rgba(0,0,0,0.65)',
        'padding:24px 26px', 'display:flex', 'flex-direction:column', 'gap:14px'
      ].join(';');

      const title = document.createElement('div');
      title.style.cssText = 'font-size:21px;font-weight:700;color:#f5ebd6;letter-spacing:0.2px;';
      title.textContent = car.name;

      const sub = document.createElement('div');
      sub.style.cssText = 'font-family:system-ui,sans-serif;font-size:13px;color:#c9b896;line-height:1.45;';
      const renderSubtitle = () => {
        const modeTxt = car.carriageMode === 'motorized'
          ? `Motorisierte E-Kutsche (${car.def.plate || 'WE'})`
          : 'Zweispänner · Pferdekutsche';
        const locTxt = car.def.locationName ? `Standort: ${car.def.locationName} · ` : '';
        sub.textContent = `${locTxt}${modeTxt}`;
      };
      renderSubtitle();

      const mkBtn = (label, hotkey, accent, onClick) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.style.cssText = [
          'display:flex', 'justify-content:space-between', 'align-items:center',
          'padding:11px 14px', 'cursor:pointer', 'text-align:left',
          'font-family:system-ui,sans-serif', 'font-size:14px', 'font-weight:600',
          accent ? 'background:#8e6d2f;color:#fff8e8;border:1px solid #d4b064;'
                 : 'background:#20242d;color:#ece6d8;border:1px solid #3c4252;'
        ].join(';');
        b.innerHTML = `<span>${label}</span><span style="opacity:0.75;font-size:12px;font-family:monospace;">${hotkey}</span>`;
        b.addEventListener('click', onClick);
        return b;
      };

      const btnDrive = mkBtn('Als Kutscher selbst fahren', '1', true, () => boardCarriage(car, 'driver'));
      const btnPass = mkBtn('Als Fahrgast mitfahren (Weimar-Tour)', '2', false, () => boardCarriage(car, 'passenger'));
      const btnMode = mkBtn('Antrieb wechseln (Pferde ↔ E-Kutsche)', 'M', false, () => {
        const next = car.carriageMode === 'horse' ? 'motorized' : 'horse';
        car.setCarriageMode(next);
        renderSubtitle();
      });
      const btnClose = mkBtn('Abbrechen', 'Esc', false, () => closeCarriageModal());

      const hint = document.createElement('div');
      hint.style.cssText = 'font-family:system-ui,sans-serif;font-size:12px;color:#9da3b0;padding-top:4px;border-top:1px solid #2b303c;';
      hint.textContent = 'Unterwegs: V Kamera (1./3. Person) · H Klingel/Hupe · L Laternen · E Aussteigen';

      panel.append(title, sub, btnDrive, btnPass, btnMode, btnClose, hint);
      overlay.appendChild(panel);
      overlay.addEventListener('click', (ev) => {
        if (ev.target === overlay) closeCarriageModal();
      });
      document.body.appendChild(overlay);
      carriageModalEl = overlay;
    }

    function enterNearest(px, pz) {
      if (carriageModalCar) {
        closeCarriageModal();
        return true;
      }
      if (active || (typeof options.canEnter === 'function' && !options.canEnter())) return false;
      const car = nearest(px, pz, 5.2);
      if (!car) return false;
      if (car.isCarriage) {
        openCarriageModal(car);
        return true;
      }
      active = car;
      car.speed = 0;
      car.occupancy = 'driver';
      if (typeof options.setPlayerVisible === 'function') options.setPlayerVisible(false);
      if (typeof options.onStatus === 'function') options.onStatus(`${car.name} · WASD fahren · Space bremsen · E aussteigen · V Kamera`);
      if (typeof options.onEnter === 'function') options.onEnter(car);
      return true;
    }

    function exit() {
      if (carriageModalCar) {
        closeCarriageModal();
        return true;
      }
      if (!active) return true;
      if (active.occupancy !== 'passenger' && Math.abs(active.speed) > 6) {
        if (typeof options.onStatus === 'function') options.onStatus('Zum Aussteigen zuerst anhalten (Space = Bremse).');
        return false;
      }
      const car = active;
      car.speed = 0;
      car.occupancy = 'parked';
      if (car.carriageRig) car.carriageRig.setCoachmanVisible(true);
      if (carriageAudio) carriageAudio.stop();
      let p = car.getWorldPoint(car.dimensions.width * 0.5 + 0.85, 0, -0.15);
      if (typeof options.isExternallyBlocked === 'function' && options.isExternallyBlocked(p.x, p.z, car.y, 0.2, car)) {
        p = car.getWorldPoint(-car.dimensions.width * 0.5 - 0.85, 0, -0.15);
      }
      const playerY = groundAt(p.x, p.z, car.y);
      if (typeof options.setPlayer === 'function') {
        options.setPlayer({ x: p.x, y: playerY, z: p.z, yaw: car.yaw + Math.PI, pitch: 0 });
      }
      active = null;
      if (typeof options.setPlayerVisible === 'function') options.setPlayerVisible(true);
      if (typeof options.onStatus === 'function') options.onStatus(`Aus dem ${car.getDisplayName()} ausgestiegen.`);
      if (typeof options.onExit === 'function') options.onExit(car);
      return true;
    }

    function getSightseeingWaypoints(car) {
      if (lastLlToXZ && Array.isArray(global.WEIMAR_SIGHTSEEING_ROUTE) && global.WEIMAR_SIGHTSEEING_ROUTE.length) {
        const pts = [];
        for (const wp of global.WEIMAR_SIGHTSEEING_ROUTE) {
          const raw = lastLlToXZ(wp.lat, wp.lon);
          const p = Array.isArray(raw) ? { x: raw[0], z: raw[1] } : raw;
          if (p && Number.isFinite(p.x) && Number.isFinite(p.z)) {
            pts.push({ name: wp.name, x: p.x, z: p.z });
          }
        }
        if (pts.length >= 3) return pts;
      }
      // Fallback local scenic loop around start pose
      const cx = car.x, cz = car.z;
      return [
        { name: 'Runde Nord', x: cx + 18, z: cz + 18 },
        { name: 'Runde Ost',  x: cx - 18, z: cz + 26 },
        { name: 'Runde Süd',  x: cx - 24, z: cz - 14 },
        { name: 'Runde West', x: cx + 12, z: cz - 22 }
      ];
    }

    function findInitialRouteIdx(car) {
      const pts = getSightseeingWaypoints(car);
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < pts.length; i++) {
        const d = Math.hypot(pts[i].x - car.x, pts[i].z - car.z);
        if (d > 14 && d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    }

    function updatePassengerRide(dt, car) {
      const pts = getSightseeingWaypoints(car);
      if (!pts.length) return;
      const wp = pts[car.routeIdx % pts.length];
      const dx = wp.x - car.x;
      const dz = wp.z - car.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 11.0) {
        car.routeIdx = (car.routeIdx + 1) % pts.length;
      }

      const targetYaw = Math.atan2(dx, dz);
      let yawErr = targetYaw - car.yaw;
      while (yawErr > Math.PI) yawErr -= Math.PI * 2;
      while (yawErr < -Math.PI) yawErr += Math.PI * 2;

      // Gentle look-ahead obstacle avoidance for coachman autopilot
      const probeDist = car.carriageMode === 'horse' ? 5.2 : 4.2;
      let steerTarget = clamp(yawErr * 0.9, -car.physics.maxSteer, car.physics.maxSteer);
      const aheadBlocked = blockedByWorld(
        car,
        car.x + Math.sin(car.yaw) * probeDist,
        car.z + Math.cos(car.yaw) * probeDist,
        car.yaw,
        car.y
      );
      if (aheadBlocked) {
        const leftBlocked = blockedByWorld(
          car,
          car.x + Math.sin(car.yaw + 0.55) * probeDist,
          car.z + Math.cos(car.yaw + 0.55) * probeDist,
          car.yaw + 0.55,
          car.y
        );
        const rightBlocked = blockedByWorld(
          car,
          car.x + Math.sin(car.yaw - 0.55) * probeDist,
          car.z + Math.cos(car.yaw - 0.55) * probeDist,
          car.yaw - 0.55,
          car.y
        );
        if (!leftBlocked) steerTarget = car.physics.maxSteer;
        else if (!rightBlocked) steerTarget = -car.physics.maxSteer;
        else steerTarget = yawErr >= 0 ? car.physics.maxSteer : -car.physics.maxSteer;
      }

      const cruise = car.carriageMode === 'motorized' ? 4.8 : 3.5;
      const turnSlow = 1 - Math.min(0.45, Math.abs(steerTarget) * 0.7);
      const targetSpeed = aheadBlocked ? cruise * 0.55 : cruise * turnSlow;
      car.steerAngle += clamp(steerTarget - car.steerAngle, -car.physics.steerRate * dt, car.physics.steerRate * dt);
      car.speed += clamp(targetSpeed - car.speed, -2.5 * dt, 1.4 * dt);

      const steps = clamp(Math.ceil(Math.abs(car.speed) * dt / 0.38), 1, 10);
      const sdt = dt / steps;
      let blockedStep = false;
      for (let i = 0; i < steps; i++) {
        const nextYaw = car.yaw + (car.speed / car.dimensions.wheelbase) * Math.tan(car.steerAngle) * sdt;
        const nx = car.x + Math.sin(nextYaw) * car.speed * sdt;
        const nz = car.z + Math.cos(nextYaw) * car.speed * sdt;
        if (!blockedByWorld(car, nx, nz, nextYaw, car.y)) {
          car.x = nx; car.z = nz; car.yaw = nextYaw;
        } else {
          // Gently pivot towards waypoint so coachman clears tight Weimar corners
          car.yaw += (steerTarget >= 0 ? 1 : -1) * 0.85 * sdt;
          car.speed *= 0.45;
          blockedStep = true;
          break;
        }
      }

      if (blockedStep) {
        car.stuckTimer += dt;
        if (car.stuckTimer > 2.2) {
          car.routeIdx = (car.routeIdx + 1) % pts.length;
          car.stuckTimer = 0;
        }
      } else {
        car.stuckTimer = Math.max(0, car.stuckTimer - dt);
      }

      const surf = sampleSurface(car, car.x, car.z, car.yaw, car.y);
      const damping = 1 - Math.exp(-13 * dt);
      car.y = smooth(car.y, surf.y, 13 * dt);
      car.pitch += (surf.pitch - car.pitch) * damping;
      car.roll += (surf.roll - car.roll) * damping;
      car.setPose(car.x, car.y, car.z, car.yaw, car.pitch, car.roll);
      if (car.carriageRig) car.carriageRig.setCoachmanVisible(true);
      car.updateVisuals(dt, options.getNightFactor ? options.getNightFactor() : 0, false, false);
      if (carriageAudio && car.carriageRig) {
        carriageAudio.update(true, car.carriageMode, car.speed, car.carriageRig.getStridePhase());
      }
      if (typeof options.setPlayer === 'function') {
        options.setPlayer({ x: car.x, y: car.y, z: car.z, yaw: car.yaw + Math.PI, pitch: 0 });
      }
      if (typeof options.updateStreetBar === 'function') options.updateStreetBar(car.x, car.z);
      const kmh = Math.round(Math.abs(car.speed) * 3.6);
      if (typeof options.setPrompt === 'function') {
        options.setPrompt(`${car.getDisplayName()} · Fahrgast · Ziel: ${wp.name} · ${kmh} km/h · V Kamera · H Klingel/Hupe · L Laternen · E aussteigen`);
      }
    }

    function soundHorn() {
      const car = active;
      if (!car || !car.isCarriage || !carriageAudio) return false;
      carriageAudio.playHorn(car.carriageMode);
      return true;
    }

    function toggleLights() {
      const car = active;
      if (!car) return false;
      car.manualLights = !car.manualLights;
      if (typeof options.onStatus === 'function') {
        options.onStatus(`${car.getDisplayName()} · Laternen/Licht ${car.manualLights ? 'AN' : 'AUTO'}`);
      }
      return car.manualLights;
    }

    function handleKeyDown(e) {
      if (!e) return false;
      if (carriageModalCar) {
        if (e.code === 'Digit1' || e.code === 'Numpad1') {
          boardCarriage(carriageModalCar, 'driver');
          return true;
        }
        if (e.code === 'Digit2' || e.code === 'Numpad2') {
          boardCarriage(carriageModalCar, 'passenger');
          return true;
        }
        if (e.code === 'KeyM') {
          const c = carriageModalCar;
          c.setCarriageMode(c.carriageMode === 'horse' ? 'motorized' : 'horse');
          openCarriageModal(c);
          return true;
        }
        if (e.code === 'Escape') {
          closeCarriageModal();
          return true;
        }
        return false;
      }
      if (active) {
        if (e.code === 'KeyH' && active.isCarriage) {
          return soundHorn();
        }
        if (e.code === 'KeyL') {
          toggleLights();
          return true;
        }
      }
      return false;
    }

    function updateActive(dt, keys) {
      const car = active;
      const P = car.physics;
      const d = car.dimensions;
      const accelIn = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
      const steerIn = (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0);
      const handbrake = !!keys.Space;
      let v = car.speed;
      const av = Math.abs(v);
      const drag = (0.5 * 1.225 * P.cdA * av * av) / P.mass + (av > 0.02 ? P.rolling : 0) + (accelIn === 0 ? 0.55 : 0);
      let acc = 0;
      let braking = handbrake;

      if (handbrake) {
        acc = v === 0 ? 0 : -Math.sign(v) * P.handbrake;
      } else if (accelIn > 0) {
        if (v < -0.25) { acc = P.brake; braking = true; }
        else acc = Math.min(P.tractionAccel, (P.powerKw * 1000) / (P.mass * Math.max(av, 1.5)));
      } else if (accelIn < 0) {
        if (v > 0.25) { acc = -P.brake; braking = true; }
        else acc = -P.reverseAccel;
      }

      let nv = v + acc * dt - (Math.sign(v) ? Math.sign(v) * drag * dt : 0);
      if ((braking || accelIn === 0) && v !== 0 && Math.sign(nv) !== Math.sign(v)) nv = 0;
      if (accelIn === 0 && !handbrake && Math.abs(nv) < 0.12) nv = 0;
      v = clamp(nv, -P.maxReverse, P.maxSpeed);
      car.braking = braking;

      const maxSteerAtSpeed = Math.atan(Math.min(Math.tan(P.maxSteer), P.lateralGrip * d.wheelbase / Math.max(v * v, 1)));
      const wantedSteer = steerIn * maxSteerAtSpeed;
      const steerSpeed = steerIn ? P.steerRate : P.steerReturn;
      const step = steerSpeed * dt;
      car.steerAngle += clamp(wantedSteer - car.steerAngle, -step, step);

      const steps = clamp(Math.ceil(Math.abs(v) * dt / 0.42), 1, 14);
      const sdt = dt / steps;
      let crash = false;
      // Verklemmungs-Notausstieg: startet die Karosserie bereits UEBERLAPPT
      // (Sonde in einer Kollisionsbox, z. B. an einer TG-Saeule), sind alle
      // strikten Bewegungen blockiert und der Wagen waere fuer immer fest.
      // Erlaubt ist dann nur, was die Eindringtiefe wirklich verringert.
      const startDepth = blockedDepth(car, car.x, car.z, car.yaw, car.y);
      const stuck = startDepth > 0;
      for (let i = 0; i < steps; i++) {
        const nextYaw = car.yaw + (v / d.wheelbase) * Math.tan(car.steerAngle) * sdt;
        const nx = car.x + Math.sin(nextYaw) * v * sdt;
        const nz = car.z + Math.cos(nextYaw) * v * sdt;
        if (!blockedByWorld(car, nx, nz, nextYaw, car.y)) {
          car.x = nx; car.z = nz; car.yaw = nextYaw;
        } else if (stuck &&
                   blockedDepth(car, nx, nz, nextYaw, car.y) <= startDepth) {
          // <= statt <: auch GLEITEN erlaubt (Tiefe konstant). Steht der Wagen
          // parallel in einer Wand/Saeule, aendert sich die Tiefe nicht - mit
          // striktem < waere er fuer immer eingefroren. Tiefes Hineindruecken
          // (nd > startDepth) bleibt blockiert, Durchphasen daher ausgeschlossen.
          // Kollisionen mit anderen Fahrzeugen stecken im Gradienten von
          // blockedDepth (radial) - hier bewusst KEINE zusaetzliche harte
          // Overlap-Pruefung, sonst friert die Flucht wieder ein.
          car.x = nx; car.z = nz; car.yaw = nextYaw;
        } else {
          v *= 0.12;
          crash = true;
          break;
        }
      }
      car.speed = v;
      if (crash && stuck) {
        // Depenetration-Notausstieg Stufe 2: Steckt der Wagen PARALLEL in einem
        // Hindernis (Bug/Heck in der Box), ist jede Rotation blockiert - das
        // gedrehte Ende grabt sich immer tiefer (nd > startDepth), Translation
        // laeuft nur laengs der Wand. Klassischer Totpunkt, den weder der
        // strikte Zweig noch das Gleiten (<=) aufloesen koennen. Ausweg:
        // Suchschritt in die Richtung mit der geringsten Eindringtiefe
        // (8 Translationen + 2 Mikro-Rotationen). Monoton fallend, daher
        // kein Durchphasen durch Waende; sobald frei (startDepth=0), greift
        // wieder die normale Physik.
        const r = 0.07;
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [0.7, -0.7], [-0.7, 0.7], [-0.7, -0.7]];
        let bestD = startDepth, bx = null, bz = null, byaw = car.yaw;
        for (const [dx, dz] of dirs) {
          const d2 = blockedDepth(car, car.x + dx * r, car.z + dz * r, car.yaw, car.y);
          if (d2 < bestD) { bestD = d2; bx = car.x + dx * r; bz = car.z + dz * r; }
        }
        for (const dyaw of [0.03, -0.03]) {
          const d2 = blockedDepth(car, car.x, car.z, car.yaw + dyaw, car.y);
          if (d2 < bestD) { bestD = d2; bx = car.x; bz = car.z; byaw = car.yaw + dyaw; }
        }
        if (bx !== null) { car.x = bx; car.z = bz; car.yaw = byaw; }
      }
      const surf = sampleSurface(car, car.x, car.z, car.yaw, car.y);
      const damping = 1 - Math.exp(-13 * dt);
      car.y = smooth(car.y, surf.y, 13 * dt);
      car.pitch += (surf.pitch - car.pitch) * damping;
      car.roll += (surf.roll - car.roll) * damping;
      car.setPose(car.x, car.y, car.z, car.yaw, car.pitch, car.roll);
      if (car.carriageRig) {
        const isThird = typeof options.isThirdPerson === 'function' ? options.isThirdPerson() : true;
        car.carriageRig.setCoachmanVisible(isThird);
      }
      car.updateVisuals(dt, options.getNightFactor ? options.getNightFactor() : 0, braking, v < -0.15);
      if (car.isCarriage && carriageAudio && car.carriageRig) {
        carriageAudio.update(true, car.carriageMode, car.speed, car.carriageRig.getStridePhase());
      }

      if (typeof options.setPlayer === 'function') {
        options.setPlayer({ x: car.x, y: car.y, z: car.z, yaw: car.yaw + Math.PI, pitch: 0 });
      }
      if (typeof options.updateStreetBar === 'function') options.updateStreetBar(car.x, car.z);
      const kmh = Math.round(Math.abs(v) * 3.6);
      if (typeof options.setPrompt === 'function') {
        const crashTxt = crash ? ' · Hindernis' : '';
        if (car.isCarriage) {
          options.setPrompt(`${car.getDisplayName()} · ${kmh} km/h${crashTxt} · WASD · Space Bremse · H Klingel/Hupe · L Laternen · E aussteigen`);
        } else {
          options.setPrompt(`${car.name} · ${kmh} km/h${crashTxt} · WASD fahren · Space Bremse · E aussteigen`);
        }
      }
    }

    function update(dt, keys) {
      if (active) {
        if (active.isCarriage && active.occupancy === 'passenger') {
          updatePassengerRide(dt, active);
        } else {
          updateActive(dt, keys || {});
        }
        return;
      }
      if (carriageAudio) carriageAudio.stop();
      for (const car of cars) {
        car.updateVisuals(dt, options.getNightFactor ? options.getNightFactor() : 0, false, false);
      }
      if (carriageModalCar) return;
      if (typeof options.canEnter === 'function' && !options.canEnter()) return;
      const pl = typeof options.getPlayer === 'function' ? options.getPlayer() : null;
      if (!pl) return;
      const car = nearest(pl.x, pl.z, 5.2);
      if (car && typeof options.setPrompt === 'function') {
        const kmh = Math.round(Math.abs(car.speed) * 3.6);
        const txt = car.isCarriage
          ? `E · ${car.getDisplayName()} (Kutscher / Fahrgast / Modus)`
          : `E · ${car.name} fahren · ${kmh} km/h`;
        options.setPrompt(txt);
        lastPromptId = car.id;
      } else if (lastPromptId && typeof options.clearPrompt === 'function') {
        options.clearPrompt();
        lastPromptId = '';
      }
    }

    function syncCamera() {
      if (!active || !options.camera) return;
      const camera = options.camera;
      const car = active;
      const third = typeof options.isThirdPerson === 'function' ? options.isThirdPerson() : true;
      const speedRatio = clamp(Math.abs(car.speed) / 45, 0, 1);
      const targetFov = third ? 66 + speedRatio * 8 : 68 + speedRatio * 5;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov += (targetFov - camera.fov) * 0.12;
        camera.updateProjectionMatrix();
      }
      if (third) {
        const horseExtra = (car.isCarriage && car.carriageMode === 'horse') ? 1.8 : 0;
        const dist = Math.max(6.2, car.dimensions.length * 1.28) + horseExtra + speedRatio * 1.0;
        const h = dist * Math.cos(-0.09);
        const x = car.x - Math.sin(car.yaw) * h;
        const z = car.z - Math.cos(car.yaw) * h;
        const y = Math.max(car.y + (car.isCarriage ? 2.15 : 1.55) - Math.sin(-0.09) * dist, groundAt(x, z, car.y) + 0.35);
        camera.position.set(x, y, z);
        const lookZ = (car.isCarriage && car.carriageMode === 'horse') ? 0.9 : 0;
        const lookPt = car.getWorldPoint(0, car.dimensions.height * 0.56, lookZ);
        camera.lookAt(lookPt.x, lookPt.y, lookPt.z);
      } else {
        const seat = (car.isCarriage && car.occupancy === 'passenger' && car.def.passengerCamera)
          ? car.def.passengerCamera
          : (car.def.camera || { x: 0.35, y: 1.2, z: 0.25 });
        const eye = car.getWorldPoint(seat.x, seat.y, seat.z);
        camera.position.set(eye.x, eye.y, eye.z);
        camera.rotation.y = car.yaw + Math.PI;
        camera.rotation.x = car.isCarriage ? -0.045 : -0.025;
      }
      if (typeof options.updateCelestialTargets === 'function') {
        options.updateCelestialTargets(car.x, car.y, car.z);
      }
    }

    function setPose(id, x, y, z, yaw) {
      const car = cars.find(c => c.id === id);
      if (!car) return false;
      const surf = sampleSurface(car, x, z, yaw, y);
      car.speed = 0;
      car.steerAngle = 0;
      car.setPose(x, surf.y, z, yaw, surf.pitch, surf.roll);
      return true;
    }

    return {
      load,
      parkNear,
      parkCarriages,
      enterNearest,
      exit,
      update,
      syncCamera,
      setPose,
      nearest,
      soundHorn,
      toggleLights,
      handleKeyDown,
      closeModal: closeCarriageModal,
      isModalOpen: () => !!carriageModalCar,
      get cars() { return cars; },
      get carriages() { return cars.filter(c => c.isCarriage); },
      get activeVehicle() { return active; },
      get inVehicle() { return !!active; }
    };
  }

  // Standalone-Modellbau fuer statisch geparkte Fahrzeuge (z. B. Tiefgarage
  // im Wohnpalais): liefert { visual, def }; visual = THREE.Group, Front +Z,
  // Ursprung auf Bodenmitte. threeRef erlaubt Injektion bevor die Flotte
  // erstellt wird (Three kommt als ES-Modul, kein globales THREE).
  global.createWeimarVehicleModel = function (id, threeRef) {
    if (threeRef) THREE = threeRef;
    if (!THREE) return null;
    const allDefs = Array.isArray(global.WEIMAR_CARRIAGE_DEFS)
      ? [...DEFAULT_VEHICLES, ...global.WEIMAR_CARRIAGE_DEFS]
      : DEFAULT_VEHICLES;
    const def = allDefs.find(d => d.id === id);
    if (!def) return null;
    try {
      return { visual: buildCarModel(def), def };
    } catch (error) {
      console.error('[Weimar vehicles] Could not build model for ' + id, error);
      return null;
    }
  };

  global.WEIMAR_VEHICLE_DEFAULTS = DEFAULT_VEHICLES;
  global.createWeimarVehicleFleet = createWeimarVehicleFleet;
})(typeof window !== 'undefined' ? window : globalThis);
