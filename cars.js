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
  function buildSculptedLoft(stations, smooth, glazing) {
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
      const glassRanges = [];
      const addGlassRange = () => glassRanges.push(indices.length);
      for (let s = 0; s < nS - 1; s++) {
        for (let i = 0; i < ringLen; i++) {
          const a = s * stride + i;
          const b = s * stride + (i + 1);
          const c = (s + 1) * stride + i;
          const d = (s + 1) * stride + (i + 1);
          if (glazing?.side(s, Math.min(i, ringLen - 1 - i))) {
            addGlassRange();
          }
          indices.push(a, b, d, a, d, c);
        }
      }
      // Crisp unshared rear cap (s = 0, normal -Z)
      const rearBase = positions.length / 3;
      {
        const r = rings[0];
        let cy = 0;
        for (const p of r) cy += p[1];
        positions.push(0, glazing?.rear ? r[3][1] : cy / r.length, stations[0].z);
        uvs.push(0.5, 0.5);
        for (let i = 0; i < ringLen; i++) {
          positions.push(r[i][0], r[i][1], r[i][2]);
          uvs.push(r[i][0] * 0.5 + 0.5, r[i][1] * 0.5);
        }
        for (let i = 0; i < ringLen; i++) {
          const ni = (i + 1) % ringLen;
          if (glazing?.rear && Math.min(i, ringLen - 1 - i) >= 3) addGlassRange();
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
      if (glassRanges.length) {
        let start = 0;
        for (const pane of glassRanges) {
          if (pane > start) geo.addGroup(start, pane - start, 0);
          const isRear = pane >= (nS - 1) * ringLen * 6;
          const count = isRear ? 3 : 6;
          geo.addGroup(pane, count, 1);
          start = pane + count;
        }
        if (start < indices.length) geo.addGroup(start, indices.length - start, 0);
      }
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
      opacity: o.glassOpacity == null ? 0.27 : o.glassOpacity,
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
      opacity: 0.33,
      depthWrite: false,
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
    ], true, {
      side: (segment, band) => (band === 3 && segment >= 3 && segment <= 5) || (band === 5 && (segment === 5 || segment === 6)),
      rear: false
    });
    // The thin body shell must also be visible from inside the cabin.
    mats.paint.side = THREE.DoubleSide;
    carMesh(visual, bodyGeo, [mats.paint, mats.glass]);

    for (const s of [-1, 1]) {
      // Hood cowl intake vents
      carMesh(visual, new THREE.BoxGeometry(0.38, 0.025, 0.14), mats.matteBlack, s * 0.42, 1.40, 2.06, 0.14, 0, 0, false);
      // Windshield wipers
      carMesh(visual, new THREE.BoxGeometry(0.58, 0.022, 0.025), mats.matteBlack, s * 0.32, 1.46, 1.98, 0, 0.12, 0, false);
    }

    // Cab door windows (dipped mirror corner) + mid tinted crew window (from reference photo!)
    for (const s of [-1, 1]) {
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
      // Fog lens sits in front of the bumper skin.
      carMesh(visual, new THREE.BoxGeometry(0.18, 0.095, 0.06), mats.matteBlack, s * 0.72, 0.49, 2.765, 0, s * 0.24, 0);
      carMesh(visual, new THREE.BoxGeometry(0.12, 0.055, 0.022), mats.head, s * 0.72, 0.49, 2.803, 0, s * 0.24, 0, false);

      // Mount each assembly on the curved front corner. The reflectors and
      // light guides sit ahead of the opaque housing in lamp-local space.
      const lamp = new THREE.Group();
      lamp.position.set(s * 0.70, 0.98, 2.69);
      lamp.rotation.set(0.10, s * 0.48, -s * 0.08);
      visual.add(lamp);
      carMesh(lamp, buildRoundedRectGeo(0.44, 0.24, 0.17, 0.05, 0.012), mats.satinAlu, 0, 0, 0);
      carMesh(lamp, new THREE.BoxGeometry(0.24, 0.105, 0.025), mats.head, -s * 0.026, 0, 0.104, 0, 0, 0, false);
      for (const y of [-0.079, 0.079]) {
        carMesh(lamp, new THREE.BoxGeometry(0.33, 0.020, 0.018), mats.drl, 0, y, 0.108, 0, 0, 0, false);
      }
      carMesh(lamp, new THREE.BoxGeometry(0.020, 0.145, 0.018), mats.drl, s * 0.157, 0, 0.108, 0, 0, 0, false);
      carMesh(lamp, buildRoundedRectGeo(0.44, 0.24, 0.017, 0.05, 0.004), mats.lensGlass, 0, 0, 0.136, 0, 0, 0, false);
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
    // Solid partition behind the crew area on the panel van.
    carMesh(visual, new THREE.BoxGeometry(1.86, 1.92, 0.045), mats.interior, 0, 1.34, -1.11);
    for (const side of [-1, 1]) {
      carMesh(visual, new THREE.BoxGeometry(0.055, 0.75, 0.105), mats.paint,
        side * 0.997, 1.74, 0.65, 0, 0, side * 0.06);
    }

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
    ], true, {
      side: (segment, band) => (band === 3 && segment >= 1 && segment <= 6) || (band === 5 && segment === 6),
      rear: true
    });
    // The thin body shell must also be visible from inside the cabin.
    mats.paint.side = THREE.DoubleSide;
    carMesh(visual, bodyGeo, [mats.paint, mats.glass]);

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
      // Narrow upright frames between the glazed sections.
      for (const z of [-1.76, -0.51, 0.77, 1.50]) {
        carMesh(visual, new THREE.BoxGeometry(0.038, 0.53, 0.045), mats.matteBlack,
          s * 0.898, 1.45, z, 0, 0, s * 0.10, false);
      }
      // Iconic T3 D-pillar black slatted rear-engine air intake vents!
      carMesh(visual, new THREE.BoxGeometry(0.036, 0.46, 0.22), mats.grille, s * 0.895, 1.52, -1.86, 0, 0, 0, false);
      // Classic rectangular black wing mirrors on angled stalks
      carMesh(visual, new THREE.BoxGeometry(0.18, 0.025, 0.025), mats.matteBlack, s * 0.98, 1.24, 1.62, 0, 0, s * 0.32);
      carMesh(visual, buildRoundedRectGeo(0.08, 0.20, 0.13, 0.02, 0.008), mats.matteBlack, s * 1.07, 1.36, 1.60);
      // Classic black door handle
      carMesh(visual, new THREE.BoxGeometry(0.036, 0.038, 0.15), mats.matteBlack, s * 0.928, 1.15, 0.98, 0, 0, 0, false);
    }

    // Rear tailgate window, VW badge, horizontal rectangular segmented taillights, exhaust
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


  // =========================================================================
  // 6. WEIMARER KUTSCHEN (4 Modelle x 2 Modi: Zweispänner & E-Kutsche)
  //    Direkt in cars.js integriert — kein separates Modul noetig.
  // =========================================================================
  function makeCarriagePhysics(mode, massBase) {
    if (mode === 'motorized') {
      return {
        mass: massBase,
        powerKw: 18,
        cdA: 1.45,
        rolling: 0.24,
        tractionAccel: 2.1,
        brake: 6.4,
        handbrake: 8.6,
        reverseAccel: 1.15,
        maxSpeed: 8.8,
        maxReverse: 3.0,
        lateralGrip: 4.4,
        maxSteer: 0.56,
        steerRate: 1.55,
        steerReturn: 2.35
      };
    }
    return {
      mass: massBase + 920,
      powerKw: 11,
      cdA: 1.65,
      rolling: 0.28,
      tractionAccel: 1.45,
      brake: 5.2,
      handbrake: 7.4,
      reverseAccel: 0.65,
      maxSpeed: 6.4,
      maxReverse: 1.6,
      lateralGrip: 3.8,
      maxSteer: 0.50,
      steerRate: 1.25,
      steerReturn: 1.95
    };
  }

  const CARRIAGE_WHEEL_NODES = {
    fl: ['wheel_fl'],
    fr: ['wheel_fr'],
    rl: ['wheel_rl'],
    rr: ['wheel_rr']
  };

  // Altstadt-Rundfahrt ab Marktplatz.
  const MARKTPLATZ_ALTSTADT_ROUTE = {
    startPosition: {"lat": 50.9795, "lon": 11.32976},
    closedLoop: true,
    stops: [
      {"id": "__carriage_start__", "name": "Marktplatz", "lat": 50.9795, "lon": 11.32976, "dirX": 0.9872, "dirZ": -0.1596, "waypointsToNext": [
        {"lat": 50.97959, "lon": 11.3297865},
        {"lat": 50.9796226, "lon": 11.330161},
        {"lat": 50.9796585, "lon": 11.3305962},
        {"lat": 50.9797202, "lon": 11.3308139},
        {"lat": 50.9798313, "lon": 11.3311475},
        {"lat": 50.979865, "lon": 11.3312687},
        {"lat": 50.979892, "lon": 11.331365}
      ]},
      {"id": "kutschen_halt_1", "name": "Stadtschloss", "lat": 50.9796989, "lon": 11.3316544, "dirX": 0.171, "dirZ": 0.9853, "waypointsToNext": [
        {"lat": 50.9795279, "lon": 11.331675},
        {"lat": 50.9793982, "lon": 11.3316472},
        {"lat": 50.9791142, "lon": 11.3316138},
        {"lat": 50.9790003, "lon": 11.3316333},
        {"lat": 50.9788618, "lon": 11.3317363},
        {"lat": 50.9787536, "lon": 11.3318685},
        {"lat": 50.9786372, "lon": 11.3319667}
      ]},
      {"id": "kutschen_halt_3", "name": "Herzogin Anna Amalia Bibliothek", "lat": 50.9785103, "lon": 11.331982, "dirX": 0.1443, "dirZ": 0.9895, "waypointsToNext": [
        {"lat": 50.978088, "lon": 11.3321217},
        {"lat": 50.9780687, "lon": 11.3315585},
        {"lat": 50.9781783, "lon": 11.3309599},
        {"lat": 50.9782808, "lon": 11.33032}
      ]},
      {"id": "kutschen_halt_4", "name": "Frauenplan", "lat": 50.978444, "lon": 11.3292852, "dirX": -0.9663, "dirZ": -0.2575, "waypointsToNext": [
        {"lat": 50.9784605, "lon": 11.329168},
        {"lat": 50.9785335, "lon": 11.3291965},
        {"lat": 50.9786222, "lon": 11.3292268},
        {"lat": 50.9786649, "lon": 11.328863},
        {"lat": 50.9787379, "lon": 11.3282405},
        {"lat": 50.9787817, "lon": 11.3278999},
        {"lat": 50.9788232, "lon": 11.3275503},
        {"lat": 50.9788659, "lon": 11.3274594},
        {"lat": 50.9790678, "lon": 11.3272287},
        {"lat": 50.9791927, "lon": 11.327112},
        {"lat": 50.9793417, "lon": 11.326984},
        {"lat": 50.9795801, "lon": 11.3267501},
        {"lat": 50.9795752, "lon": 11.3266615},
        {"lat": 50.979537, "lon": 11.3265545},
        {"lat": 50.979546, "lon": 11.3263868},
        {"lat": 50.9796976, "lon": 11.3262299},
        {"lat": 50.9797414, "lon": 11.3261746}
      ]},
      {"id": "kutschen_halt_5", "name": "Theaterplatz", "lat": 50.9797726, "lon": 11.326111, "dirX": 0.8444, "dirZ": -0.5357, "waypointsToNext": [
        {"lat": 50.979837, "lon": 11.3262987},
        {"lat": 50.9798692, "lon": 11.3263771},
        {"lat": 50.979941, "lon": 11.3265283},
        {"lat": 50.9800139, "lon": 11.3266338},
        {"lat": 50.9800409, "lon": 11.3266837},
        {"lat": 50.980057, "lon": 11.326769},
        {"lat": 50.9801256, "lon": 11.3270123},
        {"lat": 50.9802053, "lon": 11.3273262}
      ]},
      {"id": "kutschen_halt_6", "name": "Donndorfbrunnen", "lat": 50.9802669, "lon": 11.3275435, "dirX": 0.8602, "dirZ": -0.51, "waypointsToNext": [
        {"lat": 50.9806512, "lon": 11.328508},
        {"lat": 50.9809119, "lon": 11.329126}
      ]},
      {"id": "kutschen_halt_7", "name": "Herderplatz", "lat": 50.9809222, "lon": 11.329299, "dirX": 0.98, "dirZ": -0.199, "waypointsToNext": [
        {"lat": 50.9809541, "lon": 11.3297862},
        {"lat": 50.9811215, "lon": 11.3299061},
        {"lat": 50.9811923, "lon": 11.3306553},
        {"lat": 50.9812043, "lon": 11.3310701},
        {"lat": 50.9811852, "lon": 11.3312966}
      ]},
      {"id": "kutschen_halt_8", "name": "Marstall", "lat": 50.9811964, "lon": 11.3314437, "dirX": 0.0351, "dirZ": 0.9994, "waypointsToNext": [
        {"lat": 50.9810405, "lon": 11.3313489},
        {"lat": 50.9807865, "lon": 11.3311379},
        {"lat": 50.9804185, "lon": 11.3307948},
        {"lat": 50.9802283, "lon": 11.3304327},
        {"lat": 50.980128, "lon": 11.3301265},
        {"lat": 50.9800589, "lon": 11.3297024},
        {"lat": 50.9799808, "lon": 11.329272},
        {"lat": 50.9798928, "lon": 11.3292963},
        {"lat": 50.9796422, "lon": 11.329307},
        {"lat": 50.979547, "lon": 11.3293694},
        {"lat": 50.9794809, "lon": 11.32938},
        {"lat": 50.979427, "lon": 11.32953},
        {"lat": 50.979418, "lon": 11.329691},
        {"lat": 50.979429, "lon": 11.329747},
        {"lat": 50.979455, "lon": 11.329767}
      ]},
    ]
  };

  // Residenz-Rundfahrt ab Burgplatz.
  const SCHLOSS_RESIDENZ_ROUTE = {
    startPosition: {"lat": 50.9801193, "lon": 11.3321811},
    closedLoop: true,
    stops: [
      {"id": "__carriage_start__", "name": "Burgplatz", "lat": 50.9801193, "lon": 11.3321811, "dirX": 0.1983, "dirZ": 0.9801, "waypointsToNext": [
        {"lat": 50.9797378, "lon": 11.3320158},
        {"lat": 50.9795458, "lon": 11.3319053},
        {"lat": 50.9793627, "lon": 11.3319873},
        {"lat": 50.9790955, "lon": 11.3322084},
        {"lat": 50.9788486, "lon": 11.3324168},
        {"lat": 50.9785302, "lon": 11.3327764},
        {"lat": 50.978075, "lon": 11.3330274},
        {"lat": 50.9775015, "lon": 11.3333228},
        {"lat": 50.9773385, "lon": 11.3333701},
        {"lat": 50.9770966, "lon": 11.3333312},
        {"lat": 50.9768898, "lon": 11.3332727},
        {"lat": 50.9767391, "lon": 11.3332588},
        {"lat": 50.9765831, "lon": 11.3332922}
      ]},
      {"id": "kutschen_halt_1", "name": "Nadelöhr", "lat": 50.9764088, "lon": 11.3333734, "dirX": 0.6034, "dirZ": 0.7974, "waypointsToNext": [
        {"lat": 50.976364, "lon": 11.3334368},
        {"lat": 50.9763797, "lon": 11.3335563},
        {"lat": 50.9764325, "lon": 11.3337543},
        {"lat": 50.9763988, "lon": 11.333872},
        {"lat": 50.9763494, "lon": 11.3339112},
        {"lat": 50.9761455, "lon": 11.3343354},
        {"lat": 50.9760815, "lon": 11.3345155},
        {"lat": 50.9760482, "lon": 11.3346931},
        {"lat": 50.9760549, "lon": 11.3348019},
        {"lat": 50.9760403, "lon": 11.3350249},
        {"lat": 50.9759763, "lon": 11.3353459},
        {"lat": 50.9758904, "lon": 11.3355929},
        {"lat": 50.9758287, "lon": 11.3359732},
        {"lat": 50.9757972, "lon": 11.3364637}
      ]},
      {"id": "kutschen_halt_3", "name": "Goethes Gartenhaus", "lat": 50.9758193, "lon": 11.3365557, "dirX": 0.2531, "dirZ": 0.9674, "waypointsToNext": [
        {"lat": 50.9737835, "lon": 11.3373811}
      ]},
      {"id": "kutschen_halt_4", "name": "Am Horn", "lat": 50.9733035, "lon": 11.337601, "dirX": 0.2603, "dirZ": 0.9655, "waypointsToNext": [
        {"lat": 50.9728178, "lon": 11.3378749},
        {"lat": 50.9722559, "lon": 11.3380696},
        {"lat": 50.9717524, "lon": 11.3382222},
        {"lat": 50.9715127, "lon": 11.3382911},
        {"lat": 50.9712229, "lon": 11.3383928},
        {"lat": 50.9710276, "lon": 11.3384837},
        {"lat": 50.9708119, "lon": 11.3385915}
      ]},
      {"id": "kutschen_halt_5", "name": "Villa Haar", "lat": 50.9706306, "lon": 11.3387454, "dirX": 0.5111, "dirZ": 0.8595, "waypointsToNext": [
        {"lat": 50.970561, "lon": 11.3387836},
        {"lat": 50.970314, "lon": 11.3390119},
        {"lat": 50.9701399, "lon": 11.3391296},
        {"lat": 50.9699007, "lon": 11.3392919},
        {"lat": 50.969737, "lon": 11.3393975},
        {"lat": 50.9695012, "lon": 11.3395498},
        {"lat": 50.969102, "lon": 11.3398627},
        {"lat": 50.9687971, "lon": 11.3402236},
        {"lat": 50.9683738, "lon": 11.3408069}
      ]},
      {"id": "kutschen_halt_6", "name": "Oberweimar", "lat": 50.9681709, "lon": 11.3410684, "dirX": 0.5547, "dirZ": 0.8321, "waypointsToNext": [
        {"lat": 50.9678536, "lon": 11.3413712},
        {"lat": 50.9676219, "lon": 11.3415253},
        {"lat": 50.9672611, "lon": 11.3416929},
        {"lat": 50.9670345, "lon": 11.3417591},
        {"lat": 50.9667583, "lon": 11.3418481},
        {"lat": 50.9665458, "lon": 11.3419119},
        {"lat": 50.9664973, "lon": 11.3419316},
        {"lat": 50.9664614, "lon": 11.3419869},
        {"lat": 50.9663913, "lon": 11.342161},
        {"lat": 50.9661921, "lon": 11.3427098},
        {"lat": 50.966055, "lon": 11.343116}
      ]},
      {"id": "kutschen_halt_7", "name": "Deutsches Bienenmuseum", "lat": 50.9659753, "lon": 11.3433932, "dirX": 0.8906, "dirZ": 0.4547, "waypointsToNext": [
        {"lat": 50.9658437, "lon": 11.3437995},
        {"lat": 50.9656994, "lon": 11.3441724},
        {"lat": 50.9656017, "lon": 11.3443632},
        {"lat": 50.9655141, "lon": 11.3444131}
      ]},
      {"id": "kutschen_halt_8", "name": "Klosterspeicher", "lat": 50.9654879, "lon": 11.3444215, "dirX": 0.2224, "dirZ": 0.975, "waypointsToNext": [
        {"lat": 50.9654405, "lon": 11.3444054},
        {"lat": 50.9654158, "lon": 11.3440594},
        {"lat": 50.9653653, "lon": 11.343758},
        {"lat": 50.9652586, "lon": 11.3435975},
        {"lat": 50.9649519, "lon": 11.3432023},
        {"lat": 50.9647812, "lon": 11.3429527},
        {"lat": 50.9647252, "lon": 11.3424367},
        {"lat": 50.9647464, "lon": 11.3419976},
        {"lat": 50.9647628, "lon": 11.3415898},
        {"lat": 50.9648279, "lon": 11.3410244},
        {"lat": 50.9649784, "lon": 11.3403556},
        {"lat": 50.96517, "lon": 11.339547},
        {"lat": 50.96528, "lon": 11.3390173}
      ]},
      {"id": "kutschen_halt_9", "name": "Falkenburg", "lat": 50.9654734, "lon": 11.3388651, "dirX": -0.5183, "dirZ": -0.8552, "waypointsToNext": [
        {"lat": 50.9659035, "lon": 11.338555},
        {"lat": 50.9666327, "lon": 11.3378931},
        {"lat": 50.967262, "lon": 11.3372795}
      ]},
      {"id": "kutschen_halt_10", "name": "Bauhaus Universität", "lat": 50.9730009, "lon": 11.3316191, "dirX": -0.5051, "dirZ": -0.8631, "waypointsToNext": [
        {"lat": 50.9737255, "lon": 11.3309055},
        {"lat": 50.9746695, "lon": 11.3299778},
        {"lat": 50.9752892, "lon": 11.3294456},
        {"lat": 50.9755593, "lon": 11.3292091},
        {"lat": 50.9764373, "lon": 11.3284829},
        {"lat": 50.9768629, "lon": 11.3281499},
        {"lat": 50.9769696, "lon": 11.3279537},
        {"lat": 50.9770044, "lon": 11.3280161}
      ]},
      {"id": "kutschen_halt_11", "name": "Wielandplatz", "lat": 50.9770504, "lon": 11.3283175, "dirX": 0.9604, "dirZ": -0.2788, "waypointsToNext": [
        {"lat": 50.9772189, "lon": 11.3294487},
        {"lat": 50.9773502, "lon": 11.3304711},
        {"lat": 50.9775103, "lon": 11.331635},
        {"lat": 50.9775677, "lon": 11.331959},
        {"lat": 50.9776705, "lon": 11.3321726}
      ]},
      {"id": "kutschen_halt_12", "name": "Haus der Charlotte von Stein", "lat": 50.9777848, "lon": 11.3322351, "dirX": -0.0145, "dirZ": -0.9999, "waypointsToNext": [
        {"lat": 50.9781024, "lon": 11.332127},
        {"lat": 50.978513, "lon": 11.3320081},
        {"lat": 50.9786601, "lon": 11.3319616},
        {"lat": 50.9788622, "lon": 11.3317476},
        {"lat": 50.9790047, "lon": 11.3316388},
        {"lat": 50.9791113, "lon": 11.3316174},
        {"lat": 50.9792607, "lon": 11.3316423},
        {"lat": 50.9794067, "lon": 11.3316673},
        {"lat": 50.9795133, "lon": 11.3316869},
        {"lat": 50.9795863, "lon": 11.331703},
        {"lat": 50.9796973, "lon": 11.3316472},
        {"lat": 50.9797501, "lon": 11.3318006},
        {"lat": 50.9800871, "lon": 11.3320276}
      ]},
    ]
  };

  // Wettiner Stadtmauer ab Sächsischem Hof.
  const EISFELD_STADTMAUER_ROUTE = {
    startPosition: {"lat": 50.9807922, "lon": 11.3287441},
    closedLoop: true,
    stops: [
      {"id": "__carriage_start__", "name": "Sächsischer Hof", "lat": 50.9807922, "lon": 11.3287441, "dirX": 0.9223, "dirZ": -0.3865, "waypointsToNext": [
        {"lat": 50.9808321, "lon": 11.328954},
        {"lat": 50.9808972, "lon": 11.3290949},
        {"lat": 50.9809107, "lon": 11.329184},
        {"lat": 50.9809197, "lon": 11.3293178},
        {"lat": 50.980923, "lon": 11.3294409},
        {"lat": 50.9809331, "lon": 11.3295621},
        {"lat": 50.980941, "lon": 11.3296906},
        {"lat": 50.9809455, "lon": 11.3297904},
        {"lat": 50.9810089, "lon": 11.3298206},
        {"lat": 50.9810785, "lon": 11.3298777},
        {"lat": 50.9811313, "lon": 11.3299169},
        {"lat": 50.9811641, "lon": 11.3303477},
        {"lat": 50.9812, "lon": 11.3308639},
        {"lat": 50.9812004, "lon": 11.3310904},
        {"lat": 50.9811724, "lon": 11.3314578},
        {"lat": 50.9812527, "lon": 11.3315544},
        {"lat": 50.9813436, "lon": 11.3317863},
        {"lat": 50.9814054, "lon": 11.3320485},
        {"lat": 50.9814784, "lon": 11.3323838},
        {"lat": 50.9815344, "lon": 11.3325228},
        {"lat": 50.9816963, "lon": 11.3326912},
        {"lat": 50.981823, "lon": 11.3328222}
      ]},
      {"id": "kutschen_halt_1", "name": "Marstall", "lat": 50.9818436, "lon": 11.332834, "dirX": 0.4604, "dirZ": -0.8877, "waypointsToNext": [
        {"lat": 50.9819759, "lon": 11.3327876},
        {"lat": 50.9821062, "lon": 11.3326877},
        {"lat": 50.9822918, "lon": 11.3325553},
        {"lat": 50.9825524, "lon": 11.332385},
        {"lat": 50.9826265, "lon": 11.3319248},
        {"lat": 50.98264, "lon": 11.3312275},
        {"lat": 50.982633, "lon": 11.3309208},
        {"lat": 50.9826184, "lon": 11.3307371}
      ]},
      {"id": "kutschen_halt_3", "name": "Graben", "lat": 50.9824018, "lon": 11.3297048, "dirX": -0.9706, "dirZ": 0.2406, "waypointsToNext": [
        {"lat": 50.9823814, "lon": 11.3295942},
        {"lat": 50.9823623, "lon": 11.3293338},
        {"lat": 50.9823511, "lon": 11.3291216},
        {"lat": 50.9823163, "lon": 11.3284278},
        {"lat": 50.9823006, "lon": 11.3278505},
        {"lat": 50.982285, "lon": 11.3271325},
        {"lat": 50.9822704, "lon": 11.3263834}
      ]},
      {"id": "kutschen_halt_4", "name": "Kasseturm", "lat": 50.9822643, "lon": 11.32601, "dirX": -1, "dirZ": -0.001, "waypointsToNext": [
        {"lat": 50.9822764, "lon": 11.3259083},
        {"lat": 50.9821922, "lon": 11.3259048},
        {"lat": 50.9821091, "lon": 11.3259529},
        {"lat": 50.982013, "lon": 11.3259708},
        {"lat": 50.9819871, "lon": 11.3258783},
        {"lat": 50.9819377, "lon": 11.3258248},
        {"lat": 50.9818546, "lon": 11.325814},
        {"lat": 50.9818209, "lon": 11.3258479},
        {"lat": 50.981304, "lon": 11.3256594},
        {"lat": 50.9811578, "lon": 11.3255815},
        {"lat": 50.9809277, "lon": 11.3254538}
      ]},
      {"id": "kutschen_halt_5", "name": "Geleitstraße", "lat": 50.9808866, "lon": 11.3254458, "dirX": 0.999, "dirZ": 0.0454, "waypointsToNext": [
        {"lat": 50.9808408, "lon": 11.3256714},
        {"lat": 50.9808924, "lon": 11.3262956},
        {"lat": 50.9809452, "lon": 11.3266363},
        {"lat": 50.98098, "lon": 11.3269127},
        {"lat": 50.9809845, "lon": 11.3271018},
        {"lat": 50.9809418, "lon": 11.3272766},
        {"lat": 50.9809015, "lon": 11.3273702},
        {"lat": 50.9806646, "lon": 11.3274202},
        {"lat": 50.9802591, "lon": 11.3275495},
        {"lat": 50.9804824, "lon": 11.3281389},
        {"lat": 50.9807032, "lon": 11.3286775}
      ]},
    ]
  };

  const WEIMAR_CARRIAGE_DEFS = [
    {
      id: 'carriage_victoria_eisfeld',
      defaultRoute: EISFELD_STADTMAUER_ROUTE,
      name: 'Sächsischer-Hof Victoria',
      locationName: 'Eisfeld 12 (Sächsischer Hof)',
      isCarriage: true,
      carriageModel: 'victoria_hof',
      carriageMode: 'motorized',
      plate: 'WE MV 63',
      coachmanStyle: 'saechsischer_hof',
      wheelRadius: 0.48,
      frontWheelRadius: 0.42,
      rearWheelRadius: 0.52,
      modelScale: 1,
      dimensions: { length: 3.35, width: 1.58, height: 2.24, wheelbase: 1.98, track: 1.46 },
      physics: makeCarriagePhysics('motorized', 780),
      wheelNodes: CARRIAGE_WHEEL_NODES,
      camera: { x: 0.0, y: 1.96, z: 0.88 },
      passengerCamera: { x: 0.0, y: 1.64, z: -0.62 },
      fixedLocation: { lat: 50.980635, lon: 11.328712, yaw: 0.45 }
    },
    {
      id: 'carriage_kremser_belvedere',
      name: 'Weimarer Kremser',
      locationName: 'Schloss Belvedere',
      isCarriage: true,
      carriageModel: 'kremser',
      carriageMode: 'horse',
      plate: 'WE KR 12',
      coachmanStyle: 'forest_park',
      wheelRadius: 0.56,
      frontWheelRadius: 0.45,
      rearWheelRadius: 0.64,
      modelScale: 1,
      dimensions: { length: 3.95, width: 1.68, height: 2.53, wheelbase: 2.38, track: 1.52 },
      physics: makeCarriagePhysics('horse', 960),
      wheelNodes: CARRIAGE_WHEEL_NODES,
      camera: { x: 0.0, y: 2.04, z: 1.22 },
      passengerCamera: { x: 0.34, y: 1.72, z: -0.35 },
      fixedLocation: { lat: 50.9491, lon: 11.3489, yaw: -0.35 }
    },
    {
      id: 'carriage_landauer_gartenhaus',
      name: 'Weimarer Gala-Landauer',
      locationName: 'Goethes Gartenhaus',
      isCarriage: true,
      carriageModel: 'landauer',
      carriageMode: 'horse',
      plate: 'WE GL 09',
      coachmanStyle: 'weimar_gala',
      wheelRadius: 0.52,
      frontWheelRadius: 0.44,
      rearWheelRadius: 0.58,
      modelScale: 1,
      dimensions: { length: 3.55, width: 1.62, height: 2.12, wheelbase: 2.14, track: 1.48 },
      physics: makeCarriagePhysics('horse', 840),
      wheelNodes: CARRIAGE_WHEEL_NODES,
      camera: { x: 0.0, y: 2.02, z: 0.94 },
      passengerCamera: { x: 0.0, y: 1.58, z: -0.66 },
      fixedLocation: { lat: 50.9761, lon: 11.3369, yaw: -1.10 }
    },
    {
      id: 'carriage_berline_goethehaus',
      name: 'Goethes Reisekutsche (Hof-Berline)',
      locationName: 'Goethes Wohnhaus (Frauenplan)',
      isCarriage: true,
      carriageModel: 'berline',
      carriageMode: 'horse',
      plate: 'WE GW 82',
      coachmanStyle: 'classic_court',
      wheelRadius: 0.54,
      frontWheelRadius: 0.44,
      rearWheelRadius: 0.62,
      modelScale: 1,
      dimensions: { length: 3.72, width: 1.64, height: 2.58, wheelbase: 2.24, track: 1.50 },
      physics: makeCarriagePhysics('horse', 910),
      wheelNodes: CARRIAGE_WHEEL_NODES,
      camera: { x: 0.0, y: 2.04, z: 1.02 },
      passengerCamera: { x: 0.0, y: 1.66, z: -0.58 },
      fixedLocation: { lat: 50.9774, lon: 11.3289, yaw: 0.72 }
    },
    {
      id: 'carriage_landauer_markt',
      defaultRoute: MARKTPLATZ_ALTSTADT_ROUTE,
      name: 'Weimarer Gala-Landauer',
      locationName: 'Markt (Marktplatz)',
      isCarriage: true,
      carriageModel: 'landauer',
      carriageMode: 'motorized',
      plate: 'WE KL 18',
      coachmanStyle: 'weimar_gala',
      wheelRadius: 0.52,
      frontWheelRadius: 0.44,
      rearWheelRadius: 0.58,
      modelScale: 1,
      dimensions: { length: 3.55, width: 1.62, height: 2.12, wheelbase: 2.14, track: 1.48 },
      physics: makeCarriagePhysics('motorized', 840),
      wheelNodes: CARRIAGE_WHEEL_NODES,
      camera: { x: 0.0, y: 2.02, z: 0.94 },
      passengerCamera: { x: 0.0, y: 1.58, z: -0.66 },
      fixedLocation: { lat: 50.9795, lon: 11.3297, yaw: 1.55 }
    },
    {
      id: 'carriage_kremser_theaterplatz',
      name: 'Weimarer Kremser',
      locationName: 'Theaterplatz',
      isCarriage: true,
      carriageModel: 'kremser',
      carriageMode: 'motorized',
      plate: 'WE KR 24',
      coachmanStyle: 'forest_park',
      wheelRadius: 0.56,
      frontWheelRadius: 0.45,
      rearWheelRadius: 0.64,
      modelScale: 1,
      dimensions: { length: 3.95, width: 1.68, height: 2.53, wheelbase: 2.38, track: 1.52 },
      physics: makeCarriagePhysics('motorized', 960),
      wheelNodes: CARRIAGE_WHEEL_NODES,
      camera: { x: 0.0, y: 2.04, z: 1.22 },
      passengerCamera: { x: 0.34, y: 1.72, z: -0.35 },
      fixedLocation: { lat: 50.9795, lon: 11.3250, yaw: 0.25 }
    },
    {
      id: 'carriage_victoria_schloss',
      defaultRoute: SCHLOSS_RESIDENZ_ROUTE,
      name: 'Sächsischer-Hof Victoria',
      locationName: 'Stadtschloss (Burgplatz)',
      isCarriage: true,
      carriageModel: 'victoria_hof',
      carriageMode: 'horse',
      plate: 'WE SH 04',
      coachmanStyle: 'weimar_gala',
      wheelRadius: 0.48,
      frontWheelRadius: 0.42,
      rearWheelRadius: 0.52,
      modelScale: 1,
      dimensions: { length: 3.35, width: 1.58, height: 2.24, wheelbase: 1.98, track: 1.46 },
      physics: makeCarriagePhysics('horse', 780),
      wheelNodes: CARRIAGE_WHEEL_NODES,
      camera: { x: 0.0, y: 1.96, z: 0.88 },
      passengerCamera: { x: 0.0, y: 1.64, z: -0.62 },
      fixedLocation: { lat: 50.9802, lon: 11.3313, yaw: -1.45 }
    },
    {
      id: 'carriage_berline_anna_amalia',
      name: 'Goethes Reisekutsche (Hof-Berline)',
      locationName: 'Anna Amalia Bibliothek',
      isCarriage: true,
      carriageModel: 'berline',
      carriageMode: 'motorized',
      plate: 'WE AA 07',
      coachmanStyle: 'classic_court',
      wheelRadius: 0.54,
      frontWheelRadius: 0.44,
      rearWheelRadius: 0.62,
      modelScale: 1,
      dimensions: { length: 3.72, width: 1.64, height: 2.58, wheelbase: 2.24, track: 1.50 },
      physics: makeCarriagePhysics('motorized', 910),
      wheelNodes: CARRIAGE_WHEEL_NODES,
      camera: { x: 0.0, y: 2.04, z: 1.02 },
      passengerCamera: { x: 0.0, y: 1.66, z: -0.58 },
      fixedLocation: { lat: 50.9788, lon: 11.3320, yaw: -0.62 }
    }
  ];

  const CARRIAGE_ROUTE_STORAGE_KEY = 'weimar_carriage_routes_v2';
  const CARRIAGE_START_ID = '__carriage_start__';

  function cloneStops(stops) {
    return (stops || []).map(s => ({
      id: String(s.id || 'stop'),
      name: String(s.name || 'Halt'),
      lat: Number(s.lat),
      lon: Number(s.lon),
      dirX: Number(s.dirX ?? 0),
      dirZ: Number(s.dirZ ?? 1),
      streetHint: String(s.streetHint || ''),
      waypointsToNext: Array.isArray(s.waypointsToNext)
        ? s.waypointsToNext.map(w => ({ lat: Number(w.lat), lon: Number(w.lon) }))
        : []
    }));
  }

  function validCarriagePoint(point) {
    return point && Number.isFinite(point.lat) && Number.isFinite(point.lon) &&
      Math.abs(point.lat - 50.98) < 0.18 && Math.abs(point.lon - 11.33) < 0.27;
  }

  function validCarriageStops(stops) {
    return Array.isArray(stops) && stops.length >= 2 && stops.every(stop =>
      validCarriagePoint(stop) && (stop.waypointsToNext === undefined ||
        (Array.isArray(stop.waypointsToNext) && stop.waypointsToNext.every(validCarriagePoint))));
  }

  function readCarriageRouteOverrides() {
    try {
      const saved = JSON.parse(localStorage.getItem(CARRIAGE_ROUTE_STORAGE_KEY) || '{}');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
    } catch (_) {}
    return {};
  }

  function loadStoredCarriageRoutes() {
    const saved = readCarriageRouteOverrides();
    return new Map(WEIMAR_CARRIAGE_DEFS.flatMap(({ id, defaultRoute }) => {
      const route = saved[id];
      if (route === null && defaultRoute) return [[id, null]];
      const selected = validCarriageStops(route?.stops) ? route : defaultRoute;
      return selected ? [[id, {
        stops: cloneStops(selected.stops),
        closedLoop: selected.closedLoop !== false,
        startPosition: validCarriagePoint(selected.startPosition) ? { ...selected.startPosition } : undefined
      }]] : [];
    }));
  }

  function routeIndex(index, length, closedLoop) {
    return closedLoop ? ((index % length) + length) % length : Math.max(0, Math.min(index, length - 1));
  }

  function buildCarriagePolyline(stops, projFn, closedLoop) {
    if (!validCarriageStops(stops) || typeof projFn !== 'function') return [];
    const proj = (lat, lon) => {
      const r = projFn(lat, lon);
      return Array.isArray(r) ? { x: r[0], z: r[1] } : r;
    };

    // Step 1: Exakte gerade Linien aus Stops + waypointsToNext (wie Bus Linie 2)
    const rawCenterline = [];
    for (let i = 0; i < stops.length; i++) {
      const s = stops[i];
      const sp = proj(s.lat, s.lon);
      if (!sp || !Number.isFinite(sp.x) || !Number.isFinite(sp.z)) continue;
      const prev = rawCenterline[rawCenterline.length - 1];
      if (!prev || Math.hypot(sp.x - prev.x, sp.z - prev.z) >= 0.35) {
        rawCenterline.push({ x: sp.x, z: sp.z, stop: s });
      } else {
        prev.stop = s;
      }
      const wps = !closedLoop && i === stops.length-1 ? [] : s.waypointsToNext || [];
      for (let j = 0; j < wps.length; j++) {
        const wp = proj(wps[j].lat, wps[j].lon);
        if (!wp || !Number.isFinite(wp.x) || !Number.isFinite(wp.z)) continue;
        const last = rawCenterline[rawCenterline.length - 1];
        if (last && Math.hypot(wp.x - last.x, wp.z - last.z) < 0.5) continue;
        rawCenterline.push({ x: wp.x, z: wp.z, stop: null });
      }
    }
    if (rawCenterline.length < 2) return [];

    // Step 2: Nur scharfe Ecken sanft ausrunden — gerade Abschnitte bleiben 100% schnurgerade!
    const filleted = [];
    const rn = rawCenterline.length;
    for (let i = 0; i < rn; i++) {
      const pPrev = rawCenterline[(i - 1 + rn) % rn];
      const pCur = rawCenterline[i];
      const pNext = rawCenterline[(i + 1) % rn];
      const v1x = pCur.x - pPrev.x, v1z = pCur.z - pPrev.z;
      const v2x = pNext.x - pCur.x, v2z = pNext.z - pCur.z;
      const l1 = Math.hypot(v1x, v1z), l2 = Math.hypot(v2x, v2z);
      if ((closedLoop || (i > 0 && i < rn-1)) && !pCur.stop && l1 > 1.2 && l2 > 1.2) {
        const dot = (v1x * v2x + v1z * v2z) / (l1 * l2);
        if (dot < 0.92 && dot > -0.85) {
          const trim = Math.min(4.2, l1 * 0.34, l2 * 0.34);
          const ax = pCur.x - (v1x / l1) * trim, az = pCur.z - (v1z / l1) * trim;
          const bx = pCur.x + (v2x / l2) * trim, bz = pCur.z + (v2z / l2) * trim;
          const segs = 4;
          for (let k = 0; k <= segs; k++) {
            const t = k / segs, mt = 1 - t;
            filleted.push({
              x: mt * mt * ax + 2 * mt * t * pCur.x + t * t * bx,
              z: mt * mt * az + 2 * mt * t * pCur.z + t * t * bz,
              stop: null
            });
          }
          continue;
        }
      }
      filleted.push(pCur);
    }

    // Step 3: Gleichmaessiges 2.0 m Resampling + exakte Tangenten & Kurvengeschwindigkeiten
    const uniform = closedLoop ? [] : [{ ...filleted[0], yaw: 0, maxSpeed: 5.2 }];
    const fn = filleted.length;
    for (let i = 0; i < (closedLoop ? fn : fn-1); i++) {
      const a = filleted[i], b = filleted[(i + 1) % fn];
      const d = Math.hypot(b.x - a.x, b.z - a.z);
      if (d < 0.05) {
        if (b.stop && uniform.length) uniform[uniform.length - 1].stop = b.stop;
        continue;
      }
      const sub = Math.max(1, Math.round(d / 2.0));
      for (let k = 1; k <= sub; k++) {
        const f = k / sub;
        uniform.push({
          x: a.x + (b.x - a.x) * f,
          z: a.z + (b.z - a.z) * f,
          yaw: 0,
          maxSpeed: 5.2,
          stop: k === sub ? b.stop : null
        });
      }
    }
    const un = uniform.length;
    if (un < 2) return [];
    if (closedLoop) uniform.unshift(uniform.pop());
    for (let i = 0; i < un; i++) {
      const p0 = uniform[routeIndex(i-1, un, closedLoop)];
      const p2 = uniform[routeIndex(i+1, un, closedLoop)];
      let tx = p2.x - p0.x, tz = p2.z - p0.z;
      if (Math.hypot(tx, tz) < 0.01) { tx = p2.x - uniform[i].x; tz = p2.z - uniform[i].z; }
      uniform[i].yaw = Math.atan2(tx, tz);
    }
    for (let i = 0; i < un; i++) {
      const pPrev = uniform[routeIndex(i-2, un, closedLoop)];
      const pNext = uniform[routeIndex(i+2, un, closedLoop)];
      let dYaw = pNext.yaw - pPrev.yaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      const ds = Math.max(1.0, Math.hypot(pNext.x - pPrev.x, pNext.z - pPrev.z));
      const kappa = Math.abs(dYaw) / ds;
      let vMax = kappa > 0.01 ? Math.sqrt(0.95 / kappa) : 5.2;
      vMax = Math.max(2.0, Math.min(5.2, vMax));
      if (uniform[i].stop) vMax = Math.min(vMax, 1.6);
      uniform[i].maxSpeed = vMax;
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = un - 1; i >= 0; i--) {
        const cur = uniform[i], nxt = uniform[routeIndex(i+1, un, closedLoop)];
        const ds = Math.hypot(nxt.x - cur.x, nxt.z - cur.z);
        const allowed = Math.sqrt(nxt.maxSpeed * nxt.maxSpeed + 2 * 1.35 * ds);
        if (allowed < cur.maxSpeed) cur.maxSpeed = allowed;
      }
    }
    return uniform;
  }

  // --- Prozedurale Texturen fuer Kutschen ---
  function cMakeWoodPlankTex(baseColor, grainColor, planks) {
    return vMakeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, w, h);
      const count = planks || 6;
      const ph = h / count;
      for (let i = 0; i < count; i++) {
        const y0 = i * ph;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(0, y0, w, ph);
        ctx.strokeStyle = grainColor;
        ctx.lineWidth = 1.2;
        for (let g = 0; g < 8; g++) {
          const gy = y0 + ((g + 0.5) / 8) * ph;
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(w * 0.33, gy + Math.sin(i * 2.1 + g) * 3, w * 0.66, gy - Math.cos(i + g) * 3, w, gy);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(20,10,4,0.45)';
        ctx.fillRect(0, y0, w, 2);
      }
    }, 2, 1);
  }

  function cMakeTuftedLeatherTex(baseHex, shadowHex) {
    return vMakeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      const step = 32;
      ctx.strokeStyle = shadowHex;
      ctx.lineWidth = 2.2;
      for (let y = -step; y < h + step; y += step) {
        for (let x = -step; x < w + step; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, y + step * 0.5);
          ctx.lineTo(x + step * 0.5, y);
          ctx.lineTo(x + step, y + step * 0.5);
          ctx.lineTo(x + step * 0.5, y + step);
          ctx.closePath();
          ctx.stroke();
          const g = ctx.createRadialGradient(x + step * 0.5, y, 1, x + step * 0.5, y, 7);
          g.addColorStop(0, shadowHex);
          g.addColorStop(0.65, 'rgba(0,0,0,0.22)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x + step * 0.5, y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }, 2, 2);
  }

  function cMakeSheepskinTex() {
    return vMakeTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#e7dcc2';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const x = (i * 47 + 13) % w;
        const y = (i * 89 + 23) % h;
        const r = 2 + (i % 4);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,250,238,0.45)' : 'rgba(182,163,128,0.32)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 2, 2);
  }

  function cMakePlaqueTex(line1, line2) {
    return vMakeTex(256, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#f7f3e8';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.5, w * 0.45, h * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9c7834';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = '#2d1c12';
      ctx.font = 'bold 26px serif';
      ctx.textAlign = 'center';
      ctx.fillText(line1 || 'WEIMAR', w * 0.5, h * 0.47);
      ctx.font = 'italic 18px serif';
      ctx.fillText(line2 || 'Kutschfahrten', w * 0.5, h * 0.72);
    }, 1, 1);
  }

  function cMakeValanceTex() {
    return vMakeTex(256, 64, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#efe8d8';
      ctx.fillRect(0, 0, w, 34);
      const lobes = 8;
      const lw = w / lobes;
      for (let i = 0; i < lobes; i++) {
        ctx.beginPath();
        ctx.arc(i * lw + lw * 0.5, 34, lw * 0.48, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#c4a875';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.strokeStyle = '#cbb383';
      ctx.lineWidth = 1.5;
      for (let x = 3; x < w; x += 6) {
        ctx.beginPath();
        ctx.moveTo(x, 44);
        ctx.lineTo(x, 60);
        ctx.stroke();
      }
    }, 4, 1);
  }

  function createCarriageBuilder() {
    const disposables = [];
    const reg = (item) => {
      if (item && typeof item.dispose === 'function') disposables.push(item);
      return item;
    };
    const addMesh = (parent, geo, mat, x, y, z, rx, ry, rz, castShadow) => {
      reg(geo);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      m.rotation.set(rx || 0, ry || 0, rz || 0);
      m.castShadow = castShadow !== false;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    function buildSideExtrude(ptsZY, thickness, bevel) {
      const shape = new THREE.Shape();
      shape.moveTo(ptsZY[0][0], ptsZY[0][1]);
      for (let i = 1; i < ptsZY.length; i++) shape.lineTo(ptsZY[i][0], ptsZY[i][1]);
      shape.closePath();
      const b = bevel != null ? bevel : 0.012;
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: thickness,
        bevelEnabled: b > 0,
        bevelThickness: b,
        bevelSize: b,
        bevelSegments: 2
      });
      geo.translate(0, 0, -thickness * 0.5);
      geo.rotateY(-Math.PI / 2);
      geo.computeVertexNormals();
      return geo;
    }

    function buildSpokedWheel(corner, x, z, radius, spokeCount, spokeMat, felloeMat, tireMat, hubMat, chromeMat) {
      const pivot = new THREE.Group();
      pivot.name = 'wheel_' + corner;
      pivot.position.set(x, radius, z);
      pivot.userData.wheelRadius = radius;

      const spinGroup = new THREE.Group();
      spinGroup.userData.isWheelSpin = true;
      pivot.add(spinGroup);

      const side = Math.sign(x) || 1;
      const tireTube = 0.024;
      const rimWidth = 0.068;

      const tireGeo = new THREE.TorusGeometry(radius - tireTube, tireTube, 10, 28);
      tireGeo.rotateY(Math.PI / 2);
      addMesh(spinGroup, tireGeo, tireMat, 0, 0, 0);

      const felloeGeo = new THREE.TorusGeometry(radius - tireTube * 2.2, 0.022, 8, 28);
      felloeGeo.rotateY(Math.PI / 2);
      addMesh(spinGroup, felloeGeo, felloeMat, 0, 0, 0);

      addMesh(spinGroup, new THREE.CylinderGeometry(0.068, 0.074, rimWidth * 1.9, 14), hubMat, 0, 0, 0, 0, 0, Math.PI / 2);
      addMesh(spinGroup, new THREE.CylinderGeometry(0.044, 0.056, 0.055, 14), chromeMat, side * (rimWidth * 1.1), 0, 0, 0, 0, Math.PI / 2, false);

      const count = spokeCount || 12;
      const spokeLen = radius - tireTube * 2.4 - 0.05;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const cy = Math.cos(ang) * (spokeLen * 0.5 + 0.04);
        const cz = Math.sin(ang) * (spokeLen * 0.5 + 0.04);
        addMesh(spinGroup, new THREE.CylinderGeometry(0.011, 0.015, spokeLen, 6), spokeMat, side * 0.008, cy, cz, ang, 0, 0, false);
      }
      return pivot;
    }

    function buildEllipticSpring(parent, x, y, z, length, height, mat) {
      const topPts = [];
      const botPts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const zz = (t - 0.5) * length;
        const arch = Math.sin(t * Math.PI) * height * 0.5;
        topPts.push(new THREE.Vector3(0, arch, zz));
        botPts.push(new THREE.Vector3(0, -arch, zz));
      }
      addMesh(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(topPts), 12, 0.014, 6, false), mat, x, y, z, 0, 0, 0, false);
      addMesh(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(botPts), 12, 0.014, 6, false), mat, x, y, z, 0, 0, 0, false);
    }

    function buildCSpring(parent, x, y, z, dirZ, radius, mat, strapMat) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const ang = -Math.PI * 0.32 + t * Math.PI * 1.18;
        pts.push(new THREE.Vector3(0, Math.sin(ang) * radius + radius * 0.42, dirZ * (Math.cos(ang) * radius * 0.72)));
      }
      addMesh(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.022, 8, false), mat, x, y, z);
      const topTip = pts[pts.length - 1];
      addMesh(parent, new THREE.BoxGeometry(0.036, 0.28, 0.018), strapMat, x, y + topTip.y - 0.14, z + topTip.z - dirZ * 0.06, dirZ * 0.22, 0, 0, false);
    }

    function buildCoachLantern(parent, x, y, z, frameMat, glassMat, brassMat) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      parent.add(g);
      addMesh(g, new THREE.CylinderGeometry(0.011, 0.011, 0.14, 6), frameMat, 0, -0.09, 0, 0, 0, 0, false);
      addMesh(g, new THREE.BoxGeometry(0.11, 0.16, 0.11), glassMat, 0, 0.02, 0, 0, 0, 0, false);
      for (const sx of [-0.056, 0.056]) {
        for (const sz of [-0.056, 0.056]) {
          addMesh(g, new THREE.BoxGeometry(0.014, 0.175, 0.014), frameMat, sx, 0.02, sz, 0, 0, 0, false);
        }
      }
      addMesh(g, new THREE.ConeGeometry(0.088, 0.075, 4), frameMat, 0, 0.135, 0, 0, Math.PI * 0.25, 0, false);
      addMesh(g, new THREE.SphereGeometry(0.022, 8, 8), brassMat, 0, 0.185, 0, 0, 0, 0, false);
      addMesh(g, new THREE.ConeGeometry(0.042, 0.065, 8), frameMat, 0, -0.09, 0, Math.PI, 0, 0, false);
      return g;
    }

    return { reg, addMesh, buildSideExtrude, buildSpokedWheel, buildEllipticSpring, buildCSpring, buildCoachLantern, disposables };
  }

  function buildCarriageHorseTeam(B, frontAxleZ, coachmanHandPos, woodMat, ironMat, leatherMat, brassMat) {
    const horsePivot = new THREE.Group();
    horsePivot.name = 'CarriageHorseTeam';
    horsePivot.position.set(0, 0, frontAxleZ);
    const horses = [];

    B.addMesh(horsePivot, new THREE.CylinderGeometry(0.028, 0.040, 2.75, 10), woodMat, 0, 0.62, 1.38, Math.PI / 2, 0, 0);
    B.addMesh(horsePivot, new THREE.CylinderGeometry(0.032, 0.032, 0.14, 10), brassMat, 0, 0.62, 2.72, Math.PI / 2, 0, 0, false);
    B.addMesh(horsePivot, new THREE.CylinderGeometry(0.016, 0.016, 1.06, 8), ironMat, 0, 0.94, 2.52, 0, 0, Math.PI / 2, false);
    B.addMesh(horsePivot, new THREE.BoxGeometry(1.38, 0.042, 0.06), woodMat, 0, 0.56, 0.42);
    for (const sx of [-0.56, 0.56]) {
      B.addMesh(horsePivot, new THREE.BoxGeometry(0.48, 0.032, 0.042), woodMat, sx, 0.56, 0.54);
      for (const tx of [-0.21, 0.21]) {
        B.addMesh(horsePivot, new THREE.BoxGeometry(0.018, 0.024, 1.56), leatherMat, sx + tx, 0.94, 1.36, -0.34, 0, 0, false);
      }
    }

    function buildSingleHorse(sideX, coatHex, sockFlags, hasBlaze) {
      const hRoot = new THREE.Group();
      hRoot.position.set(sideX, 0, 1.62);
      horsePivot.add(hRoot);

      const coatMat = B.reg(new THREE.MeshPhysicalMaterial({ color: coatHex, roughness: 0.42, metalness: 0.05, clearcoat: 0.35, clearcoatRoughness: 0.42 }));
      const darkHairMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x110e0d, roughness: 0.85 }));
      const sockMat = B.reg(new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.65 }));
      const hoofMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.55, metalness: 0.12 }));

      const bodyGrp = new THREE.Group();
      bodyGrp.position.set(0, 1.24, 0);
      hRoot.add(bodyGrp);

      const barrel = B.addMesh(bodyGrp, new THREE.CapsuleGeometry(0.27, 0.78, 8, 14), coatMat, 0, 0.0, 0.0, Math.PI / 2, 0, 0);
      barrel.scale.set(0.92, 1.0, 1.06);
      B.addMesh(bodyGrp, new THREE.SphereGeometry(0.285, 14, 12), coatMat, 0, 0.03, 0.42);
      B.addMesh(bodyGrp, new THREE.SphereGeometry(0.28, 14, 12), coatMat, 0, 0.05, -0.44);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.22, 0.14, 0.28), coatMat, 0, 0.21, 0.38);

      B.addMesh(bodyGrp, new THREE.TorusGeometry(0.275, 0.034, 8, 18), leatherMat, 0, 0.02, 0.08, 0, Math.PI / 2, 0, false);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.56, 0.08, 0.12), leatherMat, 0, 0.04, 0.63, 0.18, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.06, 0.03, 0.94), leatherMat, 0, 0.29, -0.06, 0, 0, 0, false);
      for (const rs of [-0.28, 0.28]) {
        B.addMesh(bodyGrp, new THREE.TorusGeometry(0.028, 0.007, 6, 12), brassMat, rs, 0.16, 0.48, 0, Math.PI / 2, 0, false);
        B.addMesh(bodyGrp, new THREE.TorusGeometry(0.024, 0.006, 6, 12), brassMat, rs, 0.24, 0.08, 0, Math.PI / 2, 0, false);
      }

      const neckPivot = new THREE.Group();
      neckPivot.position.set(0, 0.14, 0.50);
      bodyGrp.add(neckPivot);
      B.addMesh(neckPivot, new THREE.CylinderGeometry(0.115, 0.195, 0.64, 12), coatMat, 0, 0.24, 0.16, 0.54, 0, 0);
      for (let m = 0; m < 5; m++) {
        B.addMesh(neckPivot, new THREE.BoxGeometry(0.065, 0.14, 0.11), darkHairMat, 0.025, 0.14 + m * 0.105, 0.01 + m * 0.055, 0.54, 0, 0.08, false);
      }

      const headGrp = new THREE.Group();
      headGrp.position.set(0, 0.52, 0.34);
      headGrp.rotation.x = 0.44;
      neckPivot.add(headGrp);
      B.addMesh(headGrp, new THREE.BoxGeometry(0.165, 0.19, 0.26), coatMat, 0, 0.0, 0.04);
      B.addMesh(headGrp, new THREE.CylinderGeometry(0.062, 0.092, 0.30, 10), coatMat, 0, -0.05, 0.23, Math.PI / 2 - 0.12, 0, 0);
      B.addMesh(headGrp, new THREE.SphereGeometry(0.066, 10, 8), coatMat, 0, -0.07, 0.37);
      if (hasBlaze) B.addMesh(headGrp, new THREE.BoxGeometry(0.044, 0.015, 0.16), sockMat, 0, 0.095, 0.12, 0.18, 0, 0, false);
      for (const es of [-0.062, 0.062]) {
        B.addMesh(headGrp, new THREE.ConeGeometry(0.028, 0.115, 6), coatMat, es, 0.135, -0.03, -0.18, 0, -es * 1.4, false);
        B.addMesh(headGrp, new THREE.BoxGeometry(0.018, 0.085, 0.085), leatherMat, es * 1.55, 0.035, 0.09, 0, 0, 0, false);
        B.addMesh(headGrp, new THREE.CylinderGeometry(0.016, 0.016, 0.012, 10), brassMat, es * 1.62, 0.08, 0.03, 0, 0, Math.PI / 2, false);
      }
      B.addMesh(headGrp, new THREE.TorusGeometry(0.074, 0.012, 6, 14), leatherMat, 0, -0.055, 0.28, 0, 0, 0, false);
      B.addMesh(headGrp, new THREE.TorusGeometry(0.096, 0.011, 6, 14), leatherMat, 0, 0.02, 0.05, 0, 0, 0, false);
      B.addMesh(headGrp, new THREE.SphereGeometry(0.022, 8, 8), B.reg(new THREE.MeshStandardMaterial({ color: 0xa41c28, roughness: 0.5 })), Math.sign(sideX) * 0.095, 0.09, 0.02, 0, 0, 0, false);

      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.12, -0.68);
      bodyGrp.add(tailPivot);
      B.addMesh(tailPivot, new THREE.CylinderGeometry(0.038, 0.075, 0.68, 8), darkHairMat, 0, -0.32, -0.07, 0.24, 0, 0);
      B.addMesh(tailPivot, new THREE.ConeGeometry(0.072, 0.22, 8), darkHairMat, 0, -0.74, -0.14, Math.PI, 0, 0, false);

      const legConfigs = [
        { x:  0.155, z:  0.46, isFront: true,  phase: 0.0,            sock: sockFlags[0] },
        { x: -0.155, z:  0.46, isFront: true,  phase: Math.PI,        sock: sockFlags[1] },
        { x:  0.160, z: -0.46, isFront: false, phase: Math.PI * 0.95, sock: sockFlags[2] },
        { x: -0.160, z: -0.46, isFront: false, phase: Math.PI * 1.95, sock: sockFlags[3] }
      ];
      const legs = [];
      for (const lc of legConfigs) {
        const hip = new THREE.Group();
        hip.position.set(lc.x, -0.12, lc.z);
        bodyGrp.add(hip);
        B.addMesh(hip, new THREE.CylinderGeometry(lc.isFront ? 0.078 : 0.096, 0.056, 0.56, 10), coatMat, 0, -0.26, 0);
        const knee = new THREE.Group();
        knee.position.set(0, -0.52, 0);
        hip.add(knee);
        B.addMesh(knee, new THREE.SphereGeometry(0.052, 8, 8), coatMat, 0, 0, 0, 0, 0, 0, false);
        B.addMesh(knee, new THREE.CylinderGeometry(0.044, 0.036, 0.44, 8), lc.sock ? sockMat : coatMat, 0, -0.22, 0);
        B.addMesh(knee, new THREE.SphereGeometry(0.042, 8, 8), lc.sock ? sockMat : coatMat, 0, -0.45, 0.015, 0, 0, 0, false);
        B.addMesh(knee, new THREE.CylinderGeometry(0.044, 0.056, 0.11, 10), hoofMat, 0, -0.54, 0.03);
        legs.push({ hip, knee, isFront: lc.isFront, phase: lc.phase });
      }

      const bitWorldZ = 1.62 + 0.50 + 0.34 + 0.22;
      const bitY = 1.24 + 0.14 + 0.42;
      const targetX = coachmanHandPos.x + sideX * 0.12;
      const targetY = coachmanHandPos.y;
      const targetZ = coachmanHandPos.z - frontAxleZ;
      const reinCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sideX, bitY, bitWorldZ),
        new THREE.Vector3(sideX * 0.62, (bitY + targetY) * 0.5 - 0.14, (bitWorldZ + targetZ) * 0.5),
        new THREE.Vector3(targetX, targetY, targetZ)
      ]);
      B.addMesh(horsePivot, new THREE.TubeGeometry(reinCurve, 12, 0.008, 5, false), leatherMat, 0, 0, 0, 0, 0, 0, false);
      horses.push({ root: hRoot, bodyGrp, neckPivot, tailPivot, legs, sideOffset: sideX > 0 ? 0 : 0.38 });
    }

    buildSingleHorse( 0.55, 0x3b2114, [false, false, true, true], false);
    buildSingleHorse(-0.55, 0x161414, [false, true, true, false], true);
    return { horsePivot, horses };
  }

  function buildCarriageCoachman(B, seatPos, style) {
    const grp = new THREE.Group();
    grp.name = 'CarriageCoachman';
    grp.position.set(seatPos.x, seatPos.y, seatPos.z);

    let coatHex = 0x5c1828, hatHex = 0x7c7a74, vestHex = 0x1a1c22, sleeveHex = 0x5c1828;
    if (style === 'saechsischer_hof') {
      coatHex = 0x343c48; sleeveHex = 0xd8e0ec; hatHex = 0x9b8f7e; vestHex = 0x262d38;
    } else if (style === 'forest_park') {
      coatHex = 0x223d2b; sleeveHex = 0x223d2b; hatHex = 0x6f6e68; vestHex = 0x18261d;
    } else if (style === 'classic_court') {
      coatHex = 0x1b202b; sleeveHex = 0x1b202b; hatHex = 0x18191d; vestHex = 0xc5a86b;
    }

    const coatMat = B.reg(new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.72 }));
    const sleeveMat = B.reg(new THREE.MeshStandardMaterial({ color: sleeveHex, roughness: 0.75 }));
    const vestMat = B.reg(new THREE.MeshStandardMaterial({ color: vestHex, roughness: 0.7 }));
    const hatMat = B.reg(new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.65 }));
    const hatBandMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x151518, roughness: 0.5 }));
    const breechesMat = B.reg(new THREE.MeshStandardMaterial({ color: 0xe6decb, roughness: 0.76 }));
    const bootMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x161414, roughness: 0.42 }));
    const skinMat = B.reg(new THREE.MeshStandardMaterial({ color: 0xe1b495, roughness: 0.68 }));
    const cravatMat = B.reg(new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.7 }));
    const brassMat = B.reg(new THREE.MeshStandardMaterial({ color: 0xd9b04c, metalness: 0.85, roughness: 0.25 }));

    B.addMesh(grp, new THREE.BoxGeometry(0.36, 0.44, 0.22), coatMat, 0, 0.24, 0);
    B.addMesh(grp, new THREE.BoxGeometry(0.20, 0.36, 0.232), vestMat, 0, 0.24, 0.006, 0, 0, 0, false);
    B.addMesh(grp, new THREE.BoxGeometry(0.10, 0.09, 0.24), cravatMat, 0, 0.41, 0.01, 0, 0, 0, false);
    for (let b = 0; b < 3; b++) {
      B.addMesh(grp, new THREE.SphereGeometry(0.012, 6, 6), brassMat, 0, 0.16 + b * 0.08, 0.125, 0, 0, 0, false);
    }
    for (const sx of [-0.11, 0.11]) {
      B.addMesh(grp, new THREE.BoxGeometry(0.13, 0.12, 0.38), breechesMat, sx, 0.04, 0.18);
      B.addMesh(grp, new THREE.CylinderGeometry(0.056, 0.052, 0.42, 10), bootMat, sx, -0.17, 0.34, 0.14, 0, 0);
      B.addMesh(grp, new THREE.BoxGeometry(0.10, 0.07, 0.18), bootMat, sx, -0.37, 0.40, 0, 0, 0, false);
    }

    const armsGroup = new THREE.Group();
    armsGroup.position.set(0, 0.38, 0.04);
    grp.add(armsGroup);
    for (const sx of [-0.21, 0.21]) {
      B.addMesh(armsGroup, new THREE.CylinderGeometry(0.052, 0.045, 0.36, 8), sleeveMat, sx, -0.08, 0.14, Math.PI * 0.38, -sx * 0.55, 0);
      B.addMesh(armsGroup, new THREE.SphereGeometry(0.042, 8, 8), skinMat, sx * 0.65, -0.14, 0.32, 0, 0, 0, false);
    }

    const whipGroup = new THREE.Group();
    whipGroup.position.set(-0.14, 0.24, 0.36);
    grp.add(whipGroup);
    B.addMesh(whipGroup, new THREE.CylinderGeometry(0.005, 0.011, 1.45, 6), bootMat, -0.18, 0.58, 0.34, 0.48, 0, 0.28, false);

    B.addMesh(grp, new THREE.SphereGeometry(0.115, 14, 12), skinMat, 0, 0.58, 0.01);
    B.addMesh(grp, new THREE.CylinderGeometry(0.165, 0.165, 0.018, 18), hatMat, 0, 0.675, 0.01, -0.05, 0, 0);
    B.addMesh(grp, new THREE.CylinderGeometry(0.112, 0.108, 0.036, 16), hatBandMat, 0, 0.70, 0.01, -0.05, 0, 0, false);
    B.addMesh(grp, new THREE.CylinderGeometry(0.118, 0.106, 0.175, 16), hatMat, 0, 0.79, 0.005, -0.05, 0, 0);

    return { grp, armsGroup, whipGroup };
  }

  function buildCarriageMotorKit(B, cfg, mats) {
    const motorGroup = new THREE.Group();
    motorGroup.name = 'CarriageMotorKit';

    B.addMesh(motorGroup, new THREE.CylinderGeometry(0.022, 0.022, cfg.frontTrack * 0.92, 8), mats.iron, 0, cfg.frontR, cfg.frontZ + 0.07, 0, 0, Math.PI / 2, false);
    B.addMesh(motorGroup, new THREE.BoxGeometry(0.54, 0.18, 0.44), mats.matteDark, 0, cfg.frontR + 0.06, cfg.frontZ - 0.12);

    const steerCol = new THREE.Group();
    steerCol.position.set(cfg.steerX || 0, cfg.steerY, cfg.steerZ);
    steerCol.rotation.x = -0.58;
    motorGroup.add(steerCol);
    B.addMesh(steerCol, new THREE.CylinderGeometry(0.022, 0.026, 0.56, 10), mats.iron, 0, -0.26, 0, 0, 0, 0, false);

    const steerWheel = new THREE.Group();
    steerWheel.position.set(0, 0.04, 0);
    steerCol.add(steerWheel);
    B.addMesh(steerWheel, new THREE.TorusGeometry(0.185, 0.019, 10, 24), mats.oakWood, 0, 0, 0, Math.PI / 2, 0, 0, false);
    B.addMesh(steerWheel, new THREE.CylinderGeometry(0.038, 0.038, 0.036, 12), mats.brass, 0, 0, 0, 0, 0, 0, false);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      B.addMesh(steerWheel, new THREE.CylinderGeometry(0.009, 0.011, 0.17, 6), mats.brass, Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09, 0, -a, Math.PI / 2, false);
    }

    for (const s of [-1, 1]) {
      const hx = s * (cfg.headX || 0.56);
      const hy = cfg.headY || 0.98;
      const hz = cfg.headZ || (cfg.frontZ + 0.28);
      B.addMesh(motorGroup, new THREE.CylinderGeometry(0.076, 0.056, 0.12, 16), mats.chrome, hx, hy, hz, Math.PI / 2, 0, 0);
      const hl = B.addMesh(motorGroup, new THREE.CircleGeometry(0.068, 16), mats.headLight, hx, hy, hz + 0.063, 0, 0, 0, false);
      hl.name = 'headlight_lens';
      const am = B.addMesh(motorGroup, new THREE.BoxGeometry(0.055, 0.032, 0.028), mats.amberLight, s * (cfg.headX * 0.72), hy - 0.13, hz + 0.03, 0, 0, 0, false);
      am.name = 'amber_light_marker';
    }

    const hornX = -(cfg.headX || 0.56) - 0.06;
    const hornY = (cfg.headY || 0.98) + 0.42;
    const hornZ = (cfg.headZ || cfg.frontZ + 0.26) - 0.08;
    B.addMesh(motorGroup, new THREE.ConeGeometry(0.068, 0.18, 14, 1, true), mats.brass, hornX, hornY, hornZ + 0.08, Math.PI / 2, 0, 0, false);
    B.addMesh(motorGroup, new THREE.TorusGeometry(0.042, 0.012, 8, 14), mats.brass, hornX, hornY - 0.03, hornZ - 0.03, 0, Math.PI / 2, 0, false);
    B.addMesh(motorGroup, new THREE.SphereGeometry(0.038, 10, 8), mats.matteDark, hornX, hornY - 0.01, hornZ - 0.10, 0, 0, 0, false);

    for (const s of [-1, 1]) {
      B.addMesh(motorGroup, new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), mats.iron, s * (cfg.headX + 0.06), cfg.headY + 0.36, cfg.headZ - 0.18, 0, 0, 0, false);
      B.addMesh(motorGroup, new THREE.BoxGeometry(0.08, 0.14, 0.03), mats.matteDark, s * (cfg.headX + 0.09), cfg.headY + 0.48, cfg.headZ - 0.18, 0, 0, 0, false);
    }

    for (const s of [-1, 1]) {
      const rx = s * (cfg.rearLightX || 0.54);
      const ry = cfg.rearLightY || 0.88;
      const rz = cfg.rearLightZ || (-cfg.wheelbase * 0.5 - 0.42);
      B.addMesh(motorGroup, new THREE.CylinderGeometry(0.042, 0.042, 0.04, 12), mats.chrome, rx, ry, rz, Math.PI / 2, 0, 0, false);
      const tl = B.addMesh(motorGroup, new THREE.CircleGeometry(0.036, 12), mats.tailLight, rx, ry, rz - 0.022, 0, Math.PI, 0, false);
      tl.name = 'tail_light';
      const bl = B.addMesh(motorGroup, new THREE.CircleGeometry(0.026, 12), mats.brakeLight, rx, ry + 0.068, rz - 0.022, 0, Math.PI, 0, false);
      bl.name = 'brake_light';
    }

    const plateTex = B.reg(vMakePlateTex(cfg.plate || 'WE MV 63'));
    const plateMat = B.reg(new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.42, metalness: 0.1 }));
    B.addMesh(motorGroup, new THREE.BoxGeometry(0.46, 0.11, 0.016), plateMat, 0, cfg.frontR * 0.92, cfg.frontZ + 0.44, 0, 0, 0, false);
    B.addMesh(motorGroup, new THREE.BoxGeometry(0.46, 0.11, 0.016), plateMat, 0, cfg.rearLightY - 0.16, cfg.rearLightZ - 0.01, 0, Math.PI, 0, false);

    return { motorGroup, steerWheel };
  }

  function createCarriageMaterials(B) {
    const iron = B.reg(new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.42, metalness: 0.72 }));
    const matteDark = B.reg(new THREE.MeshStandardMaterial({ color: 0x191b1f, roughness: 0.78, metalness: 0.12 }));
    const chrome = B.reg(new THREE.MeshStandardMaterial({ color: 0xe6eaef, roughness: 0.16, metalness: 0.94 }));
    const brass = B.reg(new THREE.MeshStandardMaterial({ color: 0xd9ae48, roughness: 0.24, metalness: 0.88 }));
    const tireMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.88, metalness: 0.06 }));
    const oakWood = B.reg(new THREE.MeshStandardMaterial({ map: B.reg(cMakeWoodPlankTex('#b98344', 'rgba(84,48,16,0.34)', 6)), color: 0xffffff, roughness: 0.48, metalness: 0.06 }));
    const darkWood = B.reg(new THREE.MeshStandardMaterial({ color: 0x2d1b12, roughness: 0.36, metalness: 0.08 }));
    const leatherBlack = B.reg(new THREE.MeshStandardMaterial({ map: B.reg(cMakeTuftedLeatherTex('#1c1d22', '#09090b')), roughness: 0.56, metalness: 0.08 }));
    const leatherCrimson = B.reg(new THREE.MeshStandardMaterial({ map: B.reg(cMakeTuftedLeatherTex('#841926', '#3d070e')), roughness: 0.52, metalness: 0.06 }));
    const leatherOchre = B.reg(new THREE.MeshStandardMaterial({ map: B.reg(cMakeTuftedLeatherTex('#c4963c', '#6e4e15')), roughness: 0.62, metalness: 0.04 }));
    const sheepskin = B.reg(new THREE.MeshStandardMaterial({ map: B.reg(cMakeSheepskinTex()), roughness: 0.95, metalness: 0.0 }));
    const glassMat = B.reg(new THREE.MeshPhysicalMaterial({ color: 0xc8dce6, roughness: 0.08, metalness: 0.08, transparent: true, opacity: 0.42, clearcoat: 1.0, side: THREE.DoubleSide }));
    const headLight = B.reg(new THREE.MeshStandardMaterial({ name: 'headlight_mat', color: 0xfff8e6, emissive: 0xffe8b4, emissiveIntensity: 0.25, roughness: 0.14 }));
    const lanternGlass = B.reg(new THREE.MeshStandardMaterial({ name: 'headlight_lantern_mat', color: 0xfff2cc, emissive: 0xffb84d, emissiveIntensity: 0.55, roughness: 0.18, transparent: true, opacity: 0.86 }));
    const tailLight = B.reg(new THREE.MeshStandardMaterial({ name: 'tail_light_mat', color: 0xc21616, emissive: 0xff2218, emissiveIntensity: 0.45, roughness: 0.18 }));
    const brakeLight = B.reg(new THREE.MeshStandardMaterial({ name: 'brake_light_mat', color: 0x8e0e0e, emissive: 0xff2818, emissiveIntensity: 0.0, roughness: 0.18 }));
    const amberLight = B.reg(new THREE.MeshStandardMaterial({ name: 'amber_light_mat', color: 0xe68814, emissive: 0xff9a18, emissiveIntensity: 0.3, roughness: 0.2 }));
    return {
      iron, matteDark, chrome, brass, tireMat, oakWood, darkWood,
      leatherBlack, leatherCrimson, leatherOchre, sheepskin, glassMat,
      headLight, lanternGlass, tailLight, brakeLight, amberLight
    };
  }

  function addCarriageUndercarriage(B, bodyGrp, def, mats, spokeMat, felloeMat, spokeCount) {
    const wb = def.dimensions.wheelbase;
    const fz = wb * 0.5, rz = -wb * 0.5;
    const tr = def.dimensions.track * 0.5, ftr = tr * 0.94;
    const fr = def.frontWheelRadius || 0.44, rr = def.rearWheelRadius || 0.56;

    B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.024, 0.024, ftr * 2.04, 10), mats.iron, 0, fr, fz, 0, 0, Math.PI / 2);
    B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.026, 0.026, tr * 2.04, 10), mats.iron, 0, rr, rz, 0, 0, Math.PI / 2);
    B.addMesh(bodyGrp, new THREE.TorusGeometry(0.32, 0.022, 8, 20), mats.iron, 0, fr + 0.16, fz, Math.PI / 2, 0, 0, false);

    for (const sx of [-0.46, 0.46]) {
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.048, 0.056, wb + 0.36), mats.iron, sx, (fr + rr) * 0.5 + 0.06, 0);
      B.buildEllipticSpring(bodyGrp, sx * 1.18, fr + 0.15, fz, 0.72, 0.18, mats.iron);
      if (def.carriageModel !== 'berline') {
        B.buildEllipticSpring(bodyGrp, sx * 1.24, rr + 0.14, rz, 0.82, 0.20, mats.iron);
      }
    }

    bodyGrp.add(B.buildSpokedWheel('fl',  ftr, fz, fr, spokeCount, spokeMat, felloeMat, mats.tireMat, spokeMat, mats.chrome));
    bodyGrp.add(B.buildSpokedWheel('fr', -ftr, fz, fr, spokeCount, spokeMat, felloeMat, mats.tireMat, spokeMat, mats.chrome));
    bodyGrp.add(B.buildSpokedWheel('rl',  tr,  rz, rr, spokeCount, spokeMat, felloeMat, mats.tireMat, spokeMat, mats.chrome));
    bodyGrp.add(B.buildSpokedWheel('rr', -tr,  rz, rr, spokeCount, spokeMat, felloeMat, mats.tireMat, spokeMat, mats.chrome));
    return { fz, rz, tr, ftr, fr, rr };
  }

  function buildVictoriaHofCarriage(B, bodyGrp, def, mats) {
    const burgundy = B.reg(new THREE.MeshPhysicalMaterial({ color: 0x5c111b, roughness: 0.22, metalness: 0.18, clearcoat: 0.95, clearcoatRoughness: 0.10 }));
    const hoodCanvas = B.reg(new THREE.MeshStandardMaterial({ color: 0x161619, roughness: 0.86, side: THREE.DoubleSide }));
    const hoodLining = B.reg(new THREE.MeshStandardMaterial({ color: 0x480e16, roughness: 0.78, side: THREE.DoubleSide }));
    const u = addCarriageUndercarriage(B, bodyGrp, def, mats, burgundy, burgundy, 12);

    const sidePts = [
      [-1.18, 0.72], [-0.42, 0.64], [0.22, 0.64], [0.58, 0.84],
      [1.28, 0.90], [1.28, 1.38], [0.76, 1.38], [0.46, 1.18],
      [0.14, 0.84], [-0.30, 0.84], [-0.52, 1.24], [-1.22, 1.26]
    ];
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, B.buildSideExtrude(sidePts, 0.065, 0.012), burgundy, s * 0.57, 0, 0);
      const fPts = [];
      for (let i = 0; i <= 12; i++) {
        const a = -0.35 + (i / 12) * 2.15;
        fPts.push(new THREE.Vector3(0, u.rr + Math.sin(a) * (u.rr + 0.11), u.rz - Math.cos(a) * (u.rr + 0.11)));
      }
      B.addMesh(bodyGrp, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fPts), 14, 0.032, 6, false), mats.iron, s * 0.68, 0, 0);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.18, 0.025, 0.24), mats.iron, s * 0.66, 0.42, -0.10, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), mats.iron, s * 0.60, 0.55, -0.10, 0, 0, s * 0.22, false);
    }

    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.16, 0.07, 2.38), mats.iron, 0, 0.66, 0.04);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.18, 0.58, 0.07), burgundy, 0, 0.98, -1.20);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.08, 0.16, 0.56), mats.leatherBlack, 0, 0.96, -0.82);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.08, 0.52, 0.14), mats.leatherBlack, 0, 1.28, -1.08, -0.12, 0, 0);

    // Upright arched Victoria folding half-hood (theta centered at PI/2 -> rotates to +Y after rotateZ(PI/2))
    const hoodGrp = new THREE.Group();
    hoodGrp.name = 'CarriageRoofHood';
    bodyGrp.add(hoodGrp);
    const roofGeo = new THREE.CylinderGeometry(0.60, 0.60, 1.20, 16, 1, true, Math.PI * 0.22, Math.PI * 0.56);
    roofGeo.rotateZ(Math.PI / 2);
    B.addMesh(hoodGrp, roofGeo, hoodCanvas, 0, 1.64, -0.86);
    B.addMesh(hoodGrp, new THREE.BoxGeometry(1.20, 0.82, 0.045), hoodCanvas, 0, 1.62, -1.24, -0.06, 0, 0);
    for (const s of [-1, 1]) {
      B.addMesh(hoodGrp, new THREE.BoxGeometry(0.036, 0.78, 0.74), hoodCanvas, s * 0.60, 1.63, -0.88);
      B.addMesh(hoodGrp, new THREE.BoxGeometry(0.02, 0.72, 0.68), hoodLining, s * 0.575, 1.63, -0.88, 0, 0, 0, false);
      B.addMesh(hoodGrp, new THREE.TorusGeometry(0.085, 0.014, 8, 18), mats.brass, s * 0.62, 1.72, -0.92, 0, Math.PI / 2, 0, false);
      B.addMesh(hoodGrp, new THREE.CircleGeometry(0.078, 16), mats.glassMat, s * 0.622, 1.72, -0.92, 0, s * Math.PI / 2, 0, false);
      B.addMesh(hoodGrp, new THREE.CylinderGeometry(0.010, 0.010, 0.52, 6), mats.brass, s * 0.63, 1.48, -0.62, 0.55, 0, 0, false);
      B.addMesh(hoodGrp, new THREE.CylinderGeometry(0.010, 0.010, 0.76, 6), mats.iron, s * 0.61, 1.62, -0.44, 0.06, 0, 0, false);
    }

    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.12, 0.42, 0.64), burgundy, 0, 1.12, 0.86);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.14, 0.14, 0.54), mats.leatherBlack, 0, 1.38, 0.78);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(0.96, 0.08, 0.46), mats.sheepskin, 0, 1.45, 0.80, 0.04, 0, 0);
    B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.018, 0.018, 1.10, 8), mats.leatherBlack, 0, 1.76, 0.50, 0, 0, Math.PI / 2, false);
    for (const s of [-0.50, 0.50]) {
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), mats.iron, s, 1.58, 0.50, 0, 0, 0, false);
    }
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.06, 0.52, 0.055), mats.matteDark, 0, 1.24, 1.32);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.10, 0.24, 0.26), mats.oakWood, 0, 1.56, 1.24, 0.42, 0, 0);

    return {
      frontAxleZ: u.fz,
      coachmanSeat: { x: 0, y: 1.49, z: 0.74 },
      passengerSeat: { x: 0, y: 1.04, z: -0.78 },
      coachmanHands: { x: 0, y: 1.74, z: 1.06 },
      motorCfg: {
        frontTrack: u.ftr * 2, frontR: u.fr, frontZ: u.fz, wheelbase: def.dimensions.wheelbase,
        steerX: 0, steerY: 1.72, steerZ: 1.10,
        headX: 0.56, headY: 1.04, headZ: 1.36,
        rearLightX: 0.54, rearLightY: 0.92, rearLightZ: -1.24,
        plate: def.plate
      }
    };
  }

  function buildLandauerCarriage(B, bodyGrp, def, mats) {
    const espresso = B.reg(new THREE.MeshPhysicalMaterial({ color: 0x261812, roughness: 0.22, metalness: 0.16, clearcoat: 0.92, clearcoatRoughness: 0.10 }));
    const goldTrim = B.reg(new THREE.MeshStandardMaterial({ color: 0xc9a043, metalness: 0.82, roughness: 0.28 }));
    const plaqueMat = B.reg(new THREE.MeshStandardMaterial({ map: B.reg(cMakePlaqueTex('WEIMAR', 'Gala-Kutsche')), transparent: true, roughness: 0.35 }));
    const foliageMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x285428, roughness: 0.85 }));
    const roseMat = B.reg(new THREE.MeshStandardMaterial({ color: 0xd4385c, roughness: 0.55 }));
    const u = addCarriageUndercarriage(B, bodyGrp, def, mats, espresso, espresso, 12);

    const sidePts = [
      [-1.34, 0.88], [-0.94, 0.64], [0.18, 0.64], [0.56, 0.94],
      [1.24, 0.98], [1.24, 1.38], [0.68, 1.38], [0.42, 1.04],
      [0.12, 0.86], [-0.46, 0.86], [-0.72, 1.24], [-1.36, 1.28]
    ];
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, B.buildSideExtrude(sidePts, 0.068, 0.014), espresso, s * 0.59, 0, 0);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.018, 0.022, 1.18), goldTrim, s * 0.635, 1.06, -0.42, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.PlaneGeometry(0.28, 0.15), plaqueMat, s * 0.638, 0.86, -0.34, 0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0, false);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.18, 0.022, 0.22), mats.iron, s * 0.68, 0.40, -0.18, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.011, 0.011, 0.28, 6), mats.iron, s * 0.62, 0.54, -0.18, 0, 0, s * 0.22, false);
      B.buildCoachLantern(bodyGrp, s * 0.66, 1.54, 0.92, mats.iron, mats.lanternGlass, mats.brass);
    }

    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.20, 0.07, 2.48), mats.iron, 0, 0.66, -0.02);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.22, 0.52, 0.07), espresso, 0, 1.02, -1.34);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.12, 0.18, 0.56), mats.leatherCrimson, 0, 0.98, -0.90);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.12, 0.44, 0.16), mats.leatherCrimson, 0, 1.24, -1.20, -0.18, 0, 0);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.06, 0.12, 0.36), mats.leatherCrimson, 0, 0.92, -0.18);

    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.24, 0.22, 0.46), mats.matteDark, 0, 1.40, -1.36, -0.14, 0, 0);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.18, 0.06, 0.42), mats.leatherCrimson, 0, 1.48, -1.32, -0.12, 0, 0);
    for (const s of [-0.63, 0.63]) {
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.010, 0.010, 0.44, 6), mats.brass, s, 1.36, -1.24, 0.95, 0, 0, false);
    }

    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        const gz = -0.68 - t * 0.78;
        const gy = 1.24 + Math.sin(t * Math.PI) * 0.16 - t * 0.24;
        B.addMesh(bodyGrp, new THREE.DodecahedronGeometry(0.075, 0), foliageMat, s * 0.65, gy, gz, i, i * 0.7, 0, false);
        if (i % 2 === 0) B.addMesh(bodyGrp, new THREE.SphereGeometry(0.042, 7, 7), roseMat, s * 0.69, gy + 0.02, gz, 0, 0, 0, false);
      }
    }

    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.10, 0.46, 0.62), espresso, 0, 1.18, 0.86);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.12, 0.14, 0.54), mats.leatherBlack, 0, 1.46, 0.82);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(0.88, 0.07, 0.44), mats.sheepskin, 0, 1.54, 0.84, 0.04, 0, 0);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.06, 0.44, 0.045), mats.iron, 0, 1.42, 1.34, -0.22, 0, 0);
    B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.015, 0.015, 1.08, 8), mats.brass, 0, 1.64, 1.39, 0, 0, Math.PI / 2, false);

    return {
      frontAxleZ: u.fz,
      coachmanSeat: { x: 0, y: 1.57, z: 0.78 },
      passengerSeat: { x: 0, y: 1.06, z: -0.84 },
      coachmanHands: { x: 0, y: 1.82, z: 1.10 },
      motorCfg: {
        frontTrack: u.ftr * 2, frontR: u.fr, frontZ: u.fz, wheelbase: def.dimensions.wheelbase,
        steerX: 0, steerY: 1.78, steerZ: 1.14,
        headX: 0.56, headY: 1.02, headZ: 1.38,
        rearLightX: 0.56, rearLightY: 0.90, rearLightZ: -1.38,
        plate: def.plate
      }
    };
  }

  function buildKremserCarriage(B, bodyGrp, def, mats) {
    const canopyMat = B.reg(new THREE.MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.86, side: THREE.DoubleSide }));
    const valanceMat = B.reg(new THREE.MeshStandardMaterial({
      map: B.reg(cMakeValanceTex()),
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.88,
      side: THREE.DoubleSide
    }));
    const cushionMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x3b4832, roughness: 0.78 }));
    const u = addCarriageUndercarriage(B, bodyGrp, def, mats, mats.oakWood, mats.oakWood, 14);

    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.42, 0.09, 3.22), mats.oakWood, 0, 0.84, -0.02);
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.065, 0.54, 2.32), mats.oakWood, s * 0.68, 1.14, -0.44);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.06, 0.055, 2.34), mats.oakWood, s * 0.68, 1.54, -0.44);
      for (const bz of [-1.54, -0.78, -0.02, 0.68]) {
        B.addMesh(bodyGrp, new THREE.BoxGeometry(0.08, 0.58, 0.036), mats.iron, s * 0.68, 1.14, bz, 0, 0, 0, false);
      }
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.38, 0.08, 2.22), mats.oakWood, s * 0.46, 1.14, -0.44);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.34, 0.07, 2.16), cushionMat, s * 0.46, 1.21, -0.44, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.07, 0.24, 2.16), cushionMat, s * 0.62, 1.38, -0.44, 0, 0, 0, false);
      for (const pz of [-1.54, -0.22, 1.18]) {
        B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.017, 0.019, 1.24, 8), mats.iron, s * 0.68, 1.76, pz);
      }
      B.buildCoachLantern(bodyGrp, s * 0.72, 1.62, 1.22, mats.iron, mats.lanternGlass, mats.brass);
    }

    B.addMesh(bodyGrp, new THREE.BoxGeometry(0.74, 0.045, 0.26), mats.iron, 0, 0.48, -1.72);
    for (const s of [-0.34, 0.34]) {
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.014, 0.014, 0.40, 6), mats.iron, s, 0.66, -1.64, 0.24, 0, 0, false);
    }

    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.32, 0.56, 0.74), mats.oakWood, 0, 1.16, 1.12);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.30, 0.14, 0.50), cushionMat, 0, 1.48, 1.06);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.34, 0.44, 0.06), mats.oakWood, 0, 1.48, 1.56, -0.14, 0, 0);
    B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.016, 0.016, 1.34, 8), mats.iron, 0, 1.74, 1.59, 0, 0, Math.PI / 2, false);

    // Upright arched cream canvas roof canopy: rotateX(-PI/2) maps +Z arc cleanly to +Y (y = 2.38..2.53 m)!
    const roofGeo = new THREE.CylinderGeometry(1.85, 1.85, 3.04, 18, 1, true, -0.40, 0.80);
    roofGeo.rotateX(-Math.PI / 2);
    const roofMesh = B.addMesh(bodyGrp, roofGeo, canopyMat, 0, 0.68, -0.16);
    roofMesh.name = 'CarriageRoofHood';
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, new THREE.PlaneGeometry(3.04, 0.18), valanceMat, s * 0.725, 2.29, -0.16, 0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0, false);
    }
    B.addMesh(bodyGrp, new THREE.PlaneGeometry(1.45, 0.18), valanceMat, 0, 2.30, 1.36, 0, 0, 0, false);
    B.addMesh(bodyGrp, new THREE.PlaneGeometry(1.45, 0.18), valanceMat, 0, 2.30, -1.68, 0, Math.PI, 0, false);

    return {
      frontAxleZ: u.fz,
      coachmanSeat: { x: 0, y: 1.58, z: 1.06 },
      passengerSeat: { x: 0.42, y: 1.24, z: -0.35 },
      coachmanHands: { x: 0, y: 1.83, z: 1.38 },
      motorCfg: {
        frontTrack: u.ftr * 2, frontR: u.fr, frontZ: u.fz, wheelbase: def.dimensions.wheelbase,
        steerX: 0, steerY: 1.80, steerZ: 1.40,
        headX: 0.62, headY: 1.12, headZ: 1.62,
        rearLightX: 0.58, rearLightY: 0.94, rearLightZ: -1.68,
        plate: def.plate
      }
    };
  }

  function buildBerlineCarriage(B, bodyGrp, def, mats) {
    const ivoryPaint = B.reg(new THREE.MeshPhysicalMaterial({ color: 0xd9cfb7, roughness: 0.26, metalness: 0.08, clearcoat: 0.85, clearcoatRoughness: 0.14 }));
    const glossBlack = B.reg(new THREE.MeshPhysicalMaterial({ color: 0x15171b, roughness: 0.20, metalness: 0.22, clearcoat: 0.92, clearcoatRoughness: 0.10 }));
    const u = addCarriageUndercarriage(B, bodyGrp, def, mats, mats.darkWood, mats.darkWood, 12);

    for (const s of [-0.56, 0.56]) {
      B.buildCSpring(bodyGrp, s, u.rr + 0.14, u.rz - 0.14, -1, 0.36, mats.iron, mats.matteDark);
      B.buildCSpring(bodyGrp, s, u.fr + 0.20, u.fz + 0.06,  1, 0.28, mats.iron, mats.matteDark);
    }

    const hullPts = [[-1.08, 1.02], [-0.82, 0.76], [0.18, 0.76], [0.36, 1.02], [0.36, 1.38], [-1.14, 1.38]];
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, B.buildSideExtrude(hullPts, 0.075, 0.016), ivoryPaint, s * 0.59, 0, 0);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.085, 0.075, 1.52), glossBlack, s * 0.59, 1.38, -0.38);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.03, 0.025, 0.12), mats.brass, s * 0.65, 1.24, -0.22, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.18, 0.025, 0.22), mats.iron, s * 0.66, 0.44, -0.32, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), mats.iron, s * 0.60, 0.60, -0.32, 0, 0, s * 0.18, false);
    }
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.18, 0.09, 1.28), ivoryPaint, 0, 0.79, -0.36);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.20, 0.62, 0.08), ivoryPaint, 0, 1.08, -1.12);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.18, 0.46, 0.08), ivoryPaint, 0, 1.06, 0.34);

    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.08, 0.18, 0.54), mats.leatherOchre, 0, 1.04, -0.78);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.08, 0.56, 0.16), mats.leatherOchre, 0, 1.38, -1.04, -0.10, 0, 0);

    // Upright arched black leather caleche hood (theta centered at PI/2 -> +Y after rotateZ(PI/2))
    const hoodArch = new THREE.CylinderGeometry(0.82, 0.82, 1.22, 18, 1, true, Math.PI * 0.16, Math.PI * 0.68);
    hoodArch.rotateZ(Math.PI / 2);
    const roofMesh = B.addMesh(bodyGrp, hoodArch, glossBlack, 0, 1.76, -0.38);
    roofMesh.name = 'CarriageRoofHood';
    const hoodInner = new THREE.CylinderGeometry(0.78, 0.78, 1.16, 16, 1, true, Math.PI * 0.17, Math.PI * 0.66);
    hoodInner.rotateZ(Math.PI / 2);
    B.addMesh(bodyGrp, hoodInner, mats.leatherOchre, 0, 1.76, -0.38, 0, 0, 0, false);

    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.22, 0.86, 0.06), glossBlack, 0, 1.78, -1.10);
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.045, 0.78, 0.74), glossBlack, s * 0.60, 1.76, -0.74);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.02, 0.72, 0.68), mats.leatherOchre, s * 0.575, 1.76, -0.74, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.012, 0.012, 0.54, 6), mats.brass, s * 0.635, 1.68, -0.46, 0.42, 0, 0, false);
    }

    const winZ = 0.34;
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.16, 0.74, 0.045), mats.glassMat, 0, 1.76, winZ, 0, 0, 0, false);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.22, 0.06, 0.06), mats.darkWood, 0, 2.13, winZ);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.22, 0.06, 0.06), mats.darkWood, 0, 1.40, winZ);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.18, 0.036, 0.056), mats.darkWood, 0, 1.76, winZ, 0, 0, 0, false);
    for (const mx of [-0.58, -0.19, 0.19, 0.58]) {
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.04, 0.74, 0.056), mats.darkWood, mx, 1.76, winZ, 0, 0, 0, false);
    }

    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.06, 0.48, 0.62), glossBlack, 0, 1.18, 0.96);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.08, 0.16, 0.54), mats.leatherBlack, 0, 1.48, 0.92);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.02, 0.42, 0.05), glossBlack, 0, 1.46, 1.44, -0.16, 0, 0);
    for (const s of [-1, 1]) {
      B.buildCoachLantern(bodyGrp, s * 0.68, 1.66, 0.54, mats.iron, mats.lanternGlass, mats.brass);
    }

    return {
      frontAxleZ: u.fz,
      coachmanSeat: { x: 0, y: 1.59, z: 0.88 },
      passengerSeat: { x: 0, y: 1.10, z: -0.74 },
      coachmanHands: { x: 0, y: 1.84, z: 1.20 },
      motorCfg: {
        frontTrack: u.ftr * 2, frontR: u.fr, frontZ: u.fz, wheelbase: def.dimensions.wheelbase,
        steerX: 0, steerY: 1.80, steerZ: 1.22,
        headX: 0.56, headY: 1.06, headZ: 1.46,
        rearLightX: 0.54, rearLightY: 0.94, rearLightZ: -1.16,
        plate: def.plate
      }
    };
  }

  function buildWeimarCarriageModel(def) {
    const B = createCarriageBuilder();
    const mats = createCarriageMaterials(B);
    const visual = new THREE.Group();
    visual.name = 'WeimarCarriageVisual_' + def.id;

    const bodyGrp = new THREE.Group();
    visual.add(bodyGrp);

    let layout;
    if (def.carriageModel === 'victoria_hof') layout = buildVictoriaHofCarriage(B, bodyGrp, def, mats);
    else if (def.carriageModel === 'landauer') layout = buildLandauerCarriage(B, bodyGrp, def, mats);
    else if (def.carriageModel === 'kremser') layout = buildKremserCarriage(B, bodyGrp, def, mats);
    else layout = buildBerlineCarriage(B, bodyGrp, def, mats);

    const horseRig = buildCarriageHorseTeam(B, layout.frontAxleZ, layout.coachmanHands, mats.darkWood, mats.iron, mats.matteDark, mats.brass);
    visual.add(horseRig.horsePivot);

    const motorRig = buildCarriageMotorKit(B, layout.motorCfg, mats);
    visual.add(motorRig.motorGroup);

    const coachman = buildCarriageCoachman(B, layout.coachmanSeat, def.coachmanStyle);
    visual.add(coachman.grp);

    let currentMode = def.carriageMode === 'motorized' ? 'motorized' : 'horse';
    let stridePhase = 0;
    let idleClock = Math.random() * 10;

    function applyMode(mode) {
      currentMode = mode === 'motorized' ? 'motorized' : 'horse';
      horseRig.horsePivot.visible = currentMode === 'horse';
      motorRig.motorGroup.visible = currentMode === 'motorized';
      coachman.whipGroup.visible = currentMode === 'horse';
      return currentMode;
    }
    applyMode(currentMode);

    function setCoachmanVisible(visible) {
      coachman.grp.visible = !!visible;
    }

    function updateCarriageAnim(dt, speed, steerAngle, nightFactor, manualLightsOn) {
      const cdt = Math.min(dt || 0.016, 0.05);
      idleClock += cdt;

      const nf = Math.max(0, Math.min(1, nightFactor || 0));
      const lanternBoost = manualLightsOn ? Math.max(nf, 0.85) : nf;
      mats.lanternGlass.emissiveIntensity = 0.25 + lanternBoost * 2.1;

      if (currentMode === 'motorized') {
        motorRig.steerWheel.rotation.y = (steerAngle || 0) * 2.4;
        coachman.armsGroup.rotation.y = (steerAngle || 0) * 0.28;
        return;
      }

      horseRig.horsePivot.rotation.y = (steerAngle || 0) * 0.58;
      const absV = Math.abs(speed || 0);
      const isMoving = absV > 0.12;
      const cadence = isMoving ? (2.6 + absV * 1.15) : 0;
      stridePhase += cadence * cdt;

      const strideAmp = isMoving ? Math.min(0.56, 0.16 + absV * 0.075) : 0;
      const bobAmp = isMoving ? Math.min(0.055, 0.012 + absV * 0.008) : 0;

      for (const h of horseRig.horses) {
        const ph = stridePhase + h.sideOffset;
        h.bodyGrp.position.y = 1.24 + Math.abs(Math.sin(ph)) * bobAmp;
        h.neckPivot.rotation.x = isMoving
          ? Math.sin(ph * 2) * (0.045 + absV * 0.008)
          : Math.sin(idleClock * 1.15 + h.sideOffset * 4) * 0.045;
        h.neckPivot.rotation.y = isMoving
          ? (steerAngle || 0) * 0.24
          : Math.sin(idleClock * 0.72 + h.sideOffset * 5) * 0.07;
        h.tailPivot.rotation.z = Math.sin(idleClock * 2.4 + h.sideOffset * 3) * (isMoving ? 0.18 : 0.09);

        for (const leg of h.legs) {
          if (!isMoving) {
            leg.hip.rotation.x *= Math.exp(-8 * cdt);
            leg.knee.rotation.x *= Math.exp(-8 * cdt);
            continue;
          }
          const lp = ph + leg.phase;
          const swing = Math.sin(lp);
          const lift = Math.max(0, Math.cos(lp));
          leg.hip.rotation.x = swing * strideAmp;
          leg.knee.rotation.x = leg.isFront ? (-lift * strideAmp * 0.92) : (lift * strideAmp * 0.68);
        }
      }
      coachman.armsGroup.rotation.x = isMoving ? Math.sin(stridePhase * 2) * 0.035 : 0;
    }

    function dispose() {
      for (const d of B.disposables) {
        try { d.dispose(); } catch (_) {}
      }
    }

    visual.userData.carriageRig = {
      getMode: () => currentMode,
      setMode: applyMode,
      setCoachmanVisible,
      isCoachmanVisible: () => !!(coachman && coachman.grp && coachman.grp.visible),
      updateCarriageAnim,
      coachmanSeat: layout.coachmanSeat,
      passengerSeat: layout.passengerSeat,
      getStridePhase: () => stridePhase,
      makePhysicsForMode: (mode) => makeCarriagePhysics(mode, def.physics ? Math.min(960, def.physics.mass) : 840),
      dispose
    };
    return visual;
  }

  function createWeimarCarriageAudio() {
    let ctx = null, motorOsc = null, motorGain = null, lastHoofStep = -1, started = false;
    function ensureCtx() {
      if (typeof window === 'undefined') return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { ctx = new AC(); } catch (_) { return null; }
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (!started && ctx) {
        try {
          motorOsc = ctx.createOscillator();
          motorGain = ctx.createGain();
          motorOsc.type = 'sine';
          motorOsc.frequency.value = 110;
          motorGain.gain.value = 0.0001;
          motorOsc.connect(motorGain);
          motorGain.connect(ctx.destination);
          motorOsc.start();
          started = true;
        } catch (_) {}
      }
      return ctx;
    }
    function triggerHoofClop(volume) {
      const ac = ensureCtx();
      if (!ac) return;
      try {
        const now = ac.currentTime, dur = 0.048;
        const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.24));
        const src = ac.createBufferSource(); src.buffer = buf;
        const filt = ac.createBiquadFilter(); filt.type = 'bandpass'; filt.frequency.value = 620 + Math.random() * 260; filt.Q.value = 3.2;
        const gain = ac.createGain(); gain.gain.value = Math.min(0.18, volume);
        src.connect(filt); filt.connect(gain); gain.connect(ac.destination); src.start(now);
      } catch (_) {}
    }
    function playHorn(mode) {
      const ac = ensureCtx();
      if (!ac) return;
      try {
        const now = ac.currentTime;
        if (mode === 'horse') {
          for (const offset of [0, 0.16]) {
            const osc = ac.createOscillator(), g = ac.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(1180, now + offset);
            osc.frequency.exponentialRampToValueAtTime(1120, now + offset + 0.32);
            g.gain.setValueAtTime(0.001, now + offset);
            g.gain.linearRampToValueAtTime(0.11, now + offset + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.36);
            osc.connect(g); g.connect(ac.destination); osc.start(now + offset); osc.stop(now + offset + 0.38);
          }
        } else {
          for (const [offset, dur, f0] of [[0, 0.18, 370], [0.22, 0.24, 345]]) {
            const osc = ac.createOscillator(), filt = ac.createBiquadFilter(), g = ac.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(f0, now + offset);
            osc.frequency.exponentialRampToValueAtTime(f0 * 0.88, now + offset + dur);
            filt.type = 'bandpass'; filt.frequency.value = 820; filt.Q.value = 2.4;
            g.gain.setValueAtTime(0.001, now + offset);
            g.gain.linearRampToValueAtTime(0.12, now + offset + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0008, now + offset + dur);
            osc.connect(filt); filt.connect(g); g.connect(ac.destination); osc.start(now + offset); osc.stop(now + offset + dur + 0.02);
          }
        }
      } catch (_) {}
    }
    function update(active, mode, speedMs, stridePhase) {
      if (!active) {
        if (motorGain && ctx) { try { motorGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06); } catch (_) {} }
        return;
      }
      const absV = Math.abs(speedMs || 0);
      if (mode === 'motorized') {
        if (absV > 0.15) {
          const ac = ensureCtx();
          if (ac && motorOsc && motorGain) {
            const now = ac.currentTime;
            motorOsc.frequency.setTargetAtTime(115 + absV * 24, now, 0.05);
            motorGain.gain.setTargetAtTime(Math.min(0.035, 0.006 + absV * 0.0035), now, 0.06);
          }
        } else if (motorGain && ctx) { try { motorGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06); } catch (_) {} }
      } else {
        if (motorGain && ctx) { try { motorGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06); } catch (_) {} }
        if (absV > 0.25) {
          const stepIdx = Math.floor((stridePhase || 0) / (Math.PI * 0.5));
          if (stepIdx !== lastHoofStep) { lastHoofStep = stepIdx; triggerHoofClop(0.04 + Math.min(0.10, absV * 0.015)); }
        }
      }
    }
    function stop() {
      if (motorGain && ctx) { try { motorGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); } catch (_) {} }
    }
    function dispose() {
      stop();
      if (ctx) { try { ctx.close(); } catch (_) {} ctx = null; }
      started = false;
    }
    return { update, playHorn, stop, dispose };
  }

  function buildCarModel(def) {
    if (def && def.isCarriage) return buildWeimarCarriageModel(def);
    const modelId = def.modelId || def.id;
    if (modelId === 'mercedes_s_w223') return buildMercedesW223(def);
    if (modelId === 'bmw_x5_e53') return buildBmwX5(def);
    if (modelId === 'ford_transit_2020') return buildFordTransit2025(def);
    if (modelId === 'vw_t3_california') return buildVwT3California(def);
    if (modelId === 'golf_mk5') return buildGolfMk5(def);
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
    const carriageDefs = options.includeCarriages !== false ? WEIMAR_CARRIAGE_DEFS : [];
    const defs = options.vehicles
      ? (options.includeCarriages ? [...options.vehicles, ...carriageDefs] : options.vehicles)
      : [...DEFAULT_VEHICLES, ...carriageDefs];
    const cars = [];
    let active = null;
    let cameraYawOffset = 0;
    let cameraPitchOffset = 0;
    function moveCamera(dx, dy) {
      if (!active) return;
      const sensitivity = active.isCarriage ? 0.00095 : 0.0022;
      cameraYawOffset -= dx * sensitivity;
      cameraPitchOffset = clamp(cameraPitchOffset - dy * sensitivity, -0.65, 0.56);
    }
    let lastPromptId = '';
    let lastLlToXZ = typeof options.llToXZ === 'function' ? options.llToXZ : null;
    const carriageRoutes = loadStoredCarriageRoutes();
    const carriageTracks = new Map();
    for (const [id, route] of carriageRoutes) {
      if (route) carriageTracks.set(id, buildCarriagePolyline(route.stops, lastLlToXZ, route.closedLoop));
    }
    let carriageModalCar = null;
    let carriageModalEl = null;
    const carriageAudio = createWeimarCarriageAudio();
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
        visual.position.set(0, 0, 0);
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
        dwellTimer: 0,
        currentStopName: '',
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
        getDriverSeatPose() {
          const s = (carriageRig && carriageRig.coachmanSeat) || { x: 0, y: 1.50, z: 0.80 };
          // Offset down by ~0.72 m so standing humanoid hip (~0.85 m) sits cleanly on coachman cushion
          const wp = worldPoint(car, s.x, s.y - 0.72, s.z);
          return { x: wp.x, y: wp.y, z: wp.z, yaw: car.yaw, steerAngle: car.steerAngle };
        },
        getPassengerSeatPose() {
          const s = (carriageRig && carriageRig.passengerSeat) || { x: 0, y: 1.04, z: -0.78 };
          const wp = worldPoint(car, s.x, s.y - 0.72, s.z);
          return { x: wp.x, y: wp.y, z: wp.z, yaw: car.yaw, steerAngle: 0 };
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

    function getCarriageRoute(id) {
      const route = carriageRoutes.get(id);
      return route ? { stops: cloneStops(route.stops), closedLoop: route.closedLoop,
        startPosition:route.startPosition && {...route.startPosition} } : { stops: [], closedLoop: true };
    }

    function getCarriagePolyline(id) {
      return carriageTracks.get(id) || [];
    }

    function persistCarriageRoute(id) {
      try {
        const saved = readCarriageRouteOverrides();
        if (carriageRoutes.has(id)) saved[id] = carriageRoutes.get(id);
        else delete saved[id];
        localStorage.setItem(CARRIAGE_ROUTE_STORAGE_KEY, JSON.stringify(saved));
      } catch (_) {}
    }

    function anchorRouteAt(car, route, start) {
      const first = route.stops[0];
      if (first.id === CARRIAGE_START_ID ||
          Math.hypot(first.lat-start.lat,first.lon-start.lon) < 0.000001) {
        Object.assign(first, start, { id:CARRIAGE_START_ID });
      } else {
        route.stops.unshift({ ...start, id:CARRIAGE_START_ID, name:`Start · ${car.def.locationName}`,
          dirX:0, dirZ:1, streetHint:'', waypointsToNext:[] });
      }
      route.startPosition = start;
    }

    function setCarriageRoute(id, stops, closedLoop = true, startPosition) {
      const car = cars.find(item => item.isCarriage && item.id === id);
      if (!car || !validCarriageStops(stops) ||
          (startPosition !== undefined && !validCarriagePoint(startPosition))) return false;
      const loc = car.def.fixedLocation;
      const requested = startPosition ?? carriageRoutes.get(id)?.startPosition ?? {lat:loc.lat,lon:loc.lon};
      const route = { stops:cloneStops(stops), closedLoop };
      anchorRouteAt(car, route, requested);
      const points = buildCarriagePolyline(route.stops, lastLlToXZ, closedLoop);
      if (points.length < 2) return false;
      const heading = Math.atan2(points[1].x-points[0].x,points[1].z-points[0].z);
      const parked = findCarriageParking(car,requested,heading);
      if (!parked) return false;
      anchorRouteAt(car, route, parked.start);
      const track = buildCarriagePolyline(route.stops, lastLlToXZ, closedLoop);
      if (track.length < 2) return false;
      carriageRoutes.set(id, route);
      carriageTracks.set(id, track);
      persistCarriageRoute(id);
      if (active?.id === id && active.occupancy === 'passenger') {
        active.routeIdx = findNearestPolylineIdx(active);
        active.dwellTimer = 0;
      } else if (active?.id !== id) {
        applyCarriageParking(car,parked);
      }
      return true;
    }

    function resetCarriageRoute(id) {
      const car = cars.find(item => item.isCarriage && item.id === id);
      if (car?.def.defaultRoute) carriageRoutes.set(id, null);
      else carriageRoutes.delete(id);
      carriageTracks.delete(id);
      if (active?.id === id && active.occupancy === 'passenger') active.speed = 0;
      persistCarriageRoute(id);
    }

    function findCarriageParking(car, start, yaw) {
      if (!lastLlToXZ) return null;
      const raw = lastLlToXZ(start.lat,start.lon);
      const base = Array.isArray(raw) ? { x:raw[0], z:raw[1] } : raw;
      if (!base || !Number.isFinite(base.x) || !Number.isFinite(base.z)) return null;
      const radii = [0,2.5,5,8,11.5,15.5,20,26];
      for (const radius of radii) {
        if (radius && !options.xzToLL) break;
        const steps = radius === 0 ? 1 : 12;
        for (let k=0;k<steps;k++) {
          const angle = k/steps*Math.PI*2;
          const x = base.x+Math.cos(angle)*radius;
          const z = base.z+Math.sin(angle)*radius;
          const surface = sampleSurface(car,x,z,yaw);
          if (!blockedByWorld(car,x,z,yaw,surface.y)) {
            return {x,z,yaw,surface,start:radius ? options.xzToLL(x,z) : start};
          }
        }
      }
      return null;
    }

    function applyCarriageParking(car, parking) {
      const {x,z,yaw,surface} = parking;
      car.speed = 0;
      car.steerAngle = 0;
      car.occupancy = 'parked';
      car.setPose(x,surface.y,z,yaw,surface.pitch,surface.roll);
      car.root.visible = true;
      car.carriageRig?.setCoachmanVisible(true);
    }

    function parkCarriages(llToXZ) {
      if (typeof llToXZ === 'function') lastLlToXZ = llToXZ;
      if (!lastLlToXZ) return 0;
      let parked = 0;
      for (const car of cars) {
        const loc = car.def.fixedLocation;
        if (!loc) continue;
        const route = carriageRoutes.get(car.id);
        const start = route?.startPosition ?? {lat:loc.lat,lon:loc.lon};
        if (route) anchorRouteAt(car,route,start);
        const track = route ? buildCarriagePolyline(route.stops,lastLlToXZ,route.closedLoop) : [];
        const yaw = track.length >= 2 ? Math.atan2(track[1].x-track[0].x,track[1].z-track[0].z) : loc.yaw || 0;
        const safe = findCarriageParking(car,start,yaw);
        if (safe && route) {
          anchorRouteAt(car,route,safe.start);
          carriageTracks.set(car.id,buildCarriagePolyline(route.stops,lastLlToXZ,route.closedLoop));
        } else if (!safe) {
          carriageTracks.delete(car.id);
        }
        const raw = lastLlToXZ(start.lat,start.lon);
        const {x,z} = Array.isArray(raw) ? {x:raw[0],z:raw[1]} : raw;
        if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
        applyCarriageParking(car,safe ?? {x,z,yaw,surface:sampleSurface(car,x,z,yaw)});
        parked++;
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

    function findNearestPolylineIdx(car) {
      const track = getCarriagePolyline(car.id);
      const n = track.length;
      if (!n) return 0;
      let bestIdx = 0, bestD = Infinity;
      for (let i = 0; i < n; i++) {
        const wp = track[i];
        const d = Math.hypot(wp.x - car.x, wp.z - car.z);
        if (d < bestD) { bestD = d; bestIdx = i; }
      }
      return routeIndex(bestIdx + 1, n, carriageRoutes.get(car.id).closedLoop);
    }

    function boardCarriage(car, role) {
      if (role === 'passenger' && !getCarriagePolyline(car.id).length) {
        options.onStatus?.('Für diese Kutsche ist noch keine Route hinterlegt.');
        return;
      }
      closeCarriageModal();
      active = car;
      cameraYawOffset = 0;
      cameraPitchOffset = 0;
      car.speed = 0;
      car.dwellTimer = 0;
      car.occupancy = role === 'passenger' ? 'passenger' : 'driver';
      if (car.carriageRig) {
        // Generic Weimar coachman is hidden when player takes the reins; visible when riding as passenger!
        car.carriageRig.setCoachmanVisible(car.occupancy === 'passenger');
      }
      if (car.occupancy === 'passenger') {
        car.routeIdx = findNearestPolylineIdx(car);
      }
      if (typeof options.setPlayerVisible === 'function') options.setPlayerVisible(false);
      if (typeof options.onStatus === 'function') {
        if (car.occupancy === 'passenger') {
          options.onStatus(`${car.getDisplayName()} · Kutscher-Rundfahrt (Route per Tab-Editor anpassbar) · V Kamera · H Klingel/Hupe · L Laternen · E aussteigen`);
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
      const hasRoute = getCarriagePolyline(car.id).length > 0;
      const btnPass = mkBtn(hasRoute ? 'Als Fahrgast mitfahren' : 'Mitfahren · keine Route hinterlegt',
        '2', false, () => boardCarriage(car, 'passenger'));
      btnPass.disabled = !hasRoute;
      if (!hasRoute) btnPass.style.opacity = '0.55';
      const btnMode = mkBtn('Antrieb wechseln (Pferde ↔ E-Kutsche)', 'M', false, () => {
        const next = car.carriageMode === 'horse' ? 'motorized' : 'horse';
        car.setCarriageMode(next);
        renderSubtitle();
      });
      const btnClose = mkBtn('Abbrechen', 'Esc', false, () => closeCarriageModal());

      const hint = document.createElement('div');
      hint.style.cssText = 'font-family:system-ui,sans-serif;font-size:12px;color:#9da3b0;padding-top:4px;border-top:1px solid #2b303c;';
      hint.textContent = 'Unterwegs: V Kamera (1./3. Person) · H Klingel/Hupe · L Laternen · Tab Routen-Editor · E Aussteigen';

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
      cameraYawOffset = 0;
      cameraPitchOffset = 0;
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
      // Switch back to generic Weimar coachman when player releases control!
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

    // =========================================================================
    // PURE-PURSUIT GERADEAUS-AUTOPILOT (identische Mathematik wie Bus Linie 2)
    // =========================================================================
    function updatePassengerRide(dt, car) {
      const route = getCarriagePolyline(car.id);
      const n = route.length;
      const closedLoop = carriageRoutes.get(car.id)?.closedLoop;
      if (n < 2 || (!closedLoop && car.routeIdx >= n)) {
        car.speed = 0;
        car.updateVisuals(dt, options.getNightFactor ? options.getNightFactor() : 0, true, false);
        carriageAudio?.stop();
        options.setPrompt?.(n < 2 ? 'Keine Route hinterlegt · E aussteigen' : 'Endhalt erreicht · E aussteigen');
        return;
      }
      const indexAt = offset => routeIndex(car.routeIdx + offset, n, closedLoop);
      const advance = () => { car.routeIdx = closedLoop ? (car.routeIdx+1) % n : car.routeIdx+1; };

      // Kurzer Halt an Kutschen-Stationen
      if (car.dwellTimer > 0) {
        car.speed = Math.max(0, car.speed - 4.5 * dt);
        car.dwellTimer = Math.max(0, car.dwellTimer - dt);
        car.updateVisuals(dt, options.getNightFactor ? options.getNightFactor() : 0, true, false);
        if (carriageAudio) carriageAudio.stop();
        if (typeof options.setPrompt === 'function') {
          options.setPrompt(`${car.getDisplayName()} · Halt: ${car.currentStopName || 'Weimar'} · V Kamera · H Klingel/Hupe · E aussteigen`);
        }
        return;
      }

      // Monoton entlang der 2.0 m-Polyline vorruecken
      let safety = 0;
      while (safety++ < 10 && car.routeIdx < n) {
        const wp = route[indexAt(0)];
        const d = Math.hypot(wp.x - car.x, wp.z - car.z);
        if (d < 2.8 || (d < 6 && routePointPassed(car, wp))) {
          if (wp.stop) {
            car.currentStopName = wp.stop.name;
            car.dwellTimer = 2.0;
            car.speed = 0;
            advance();
            return;
          }
          advance();
        } else break;
      }

      if (car.routeIdx >= n) return;

      // Pure-Pursuit Lookahead (2 bis 4 m)
      const lookaheadDist = clamp(1.6 + car.speed * 0.45, 2, 4);
      let accDist = 0;
      let laIdx = indexAt(0);
      let laPrev = route[laIdx];
      for (let k = 1; k < 20; k++) {
        const idx = indexAt(k);
        const wp = route[idx];
        accDist += Math.hypot(wp.x - laPrev.x, wp.z - laPrev.z);
        laIdx = idx;
        laPrev = wp;
        if (accDist >= lookaheadDist) break;
      }

      const target = route[laIdx];
      const dx = target.x - car.x, dz = target.z - car.z;
      const distToTarget = Math.hypot(dx, dz) || 1;
      const desiredYaw = Math.atan2(dx, dz);
      let alpha = desiredYaw - car.yaw;
      while (alpha > Math.PI) alpha -= Math.PI * 2;
      while (alpha < -Math.PI) alpha += Math.PI * 2;

      // Exakte Fahrrad-Pure-Pursuit-Lenkung: delta = atan2(2 * L * sin(alpha), Ld)
      const rawSteer = Math.atan2(2 * car.dimensions.wheelbase * Math.sin(alpha), Math.max(3.6, distToTarget));
      const targetSteer = clamp(rawSteer, -car.physics.maxSteer, car.physics.maxSteer);
      car.steerAngle += (targetSteer - car.steerAngle) * (1 - Math.exp(-10 * dt));

      const cruiseCap = car.carriageMode === 'motorized' ? 5.2 : 3.7;
      let targetSpeed = Math.min(cruiseCap, route[indexAt(0)].maxSpeed || cruiseCap);
      for (let k = 1; k <= 4; k++) {
        targetSpeed = Math.min(targetSpeed, route[indexAt(k)].maxSpeed || cruiseCap);
      }
      if (Math.abs(alpha) > 0.85) targetSpeed = Math.min(targetSpeed, 1.8);

      if (car.speed < targetSpeed) {
        car.speed = Math.min(targetSpeed, car.speed + 1.8 * dt);
      } else {
        car.speed = Math.max(targetSpeed, car.speed - 3.6 * dt);
      }

      const wheelbase = car.dimensions.wheelbase;
      const {x: nx, z: nz, yaw: candYaw} = advanceVehicle(car, car.speed * dt, wheelbase, -wheelbase / 2);

      if (!blockedByWorld(car, nx, nz, candYaw, car.y)) {
        car.x = nx; car.z = nz; car.yaw = candYaw;
      } else {
        // Keep the coach on the approach side of an obstructed route segment.
        car.speed = 0;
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

      let nextStopName = 'Weimar-Tour';
      for (let k = 0; k < n; k++) {
        const s = route[indexAt(k)].stop;
        if (s) { nextStopName = s.name; break; }
      }
      const kmh = Math.round(Math.abs(car.speed) * 3.6);
      if (typeof options.setPrompt === 'function') {
        options.setPrompt(`${car.getDisplayName()} · Fahrgast · Nächster Halt: ${nextStopName} · ${kmh} km/h · V Kamera · H Klingel/Hupe · L Laternen · E aussteigen`);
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
        if (e.code === 'Digit1' || e.code === 'Numpad1') { boardCarriage(carriageModalCar, 'driver'); return true; }
        if (e.code === 'Digit2' || e.code === 'Numpad2') { boardCarriage(carriageModalCar, 'passenger'); return true; }
        if (e.code === 'KeyM') {
          const c = carriageModalCar;
          c.setCarriageMode(c.carriageMode === 'horse' ? 'motorized' : 'horse');
          openCarriageModal(c);
          return true;
        }
        if (e.code === 'Escape') { closeCarriageModal(); return true; }
        return false;
      }
      if (active) {
        if (e.code === 'KeyH' && active.isCarriage) return soundHorn();
        if (e.code === 'KeyL') { toggleLights(); return true; }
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
        const {x: nx, z: nz, yaw: nextYaw} = advanceVehicle(car, v * sdt, d.wheelbase, -d.wheelbase / 2);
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
        // Player drives -> hide generic coachman so player character takes the box seat!
        car.carriageRig.setCoachmanVisible(false);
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
        if (car.carriageRig) car.carriageRig.setCoachmanVisible(true);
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
        const pitch = cameraPitchOffset - 0.09;
        const yaw = car.yaw + cameraYawOffset;
        const h = dist * Math.cos(pitch);
        const x = car.x - Math.sin(yaw) * h;
        const z = car.z - Math.cos(yaw) * h;
        const y = Math.max(car.y + (car.isCarriage ? 2.15 : 1.55) - Math.sin(pitch) * dist, groundAt(x, z, car.y) + 0.35);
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
        camera.rotation.y = car.yaw + Math.PI + cameraYawOffset;
        camera.rotation.x = cameraPitchOffset + (car.isCarriage ? -0.045 : -0.025);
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
      moveCamera,
      setPose,
      nearest,
      soundHorn,
      toggleLights,
      handleKeyDown,
      getCarriageRoute,
      setCarriageRoute,
      resetCarriageRoute,
      getCarriagePolyline,
      closeModal: closeCarriageModal,
      isModalOpen: () => !!carriageModalCar,
      get cars() { return cars; },
      get carriages() { return cars.filter(c => c.isCarriage); },
      get activeVehicle() { return active; },
      get occupancy() { return active ? (active.occupancy || 'driver') : 'parked'; },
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
    const allDefs = [...DEFAULT_VEHICLES, ...WEIMAR_CARRIAGE_DEFS];
    const def = allDefs.find(d => d.id === id);
    if (!def) return null;
    try {
      return { visual: buildCarModel(def), def };
    } catch (error) {
      console.error('[Weimar vehicles] Could not build model for ' + id, error);
      return null;
    }
  };

  // ===========================================================================
  // WEIMARER LINIENBUS – Solaris Urbino 12 hydrogen (12.00 x 2.55 x 3.30 m)
  // ===========================================================================
  const BUS_LENGTH = 12.0;
  const BUS_WIDTH = 2.55;
  const BUS_HEIGHT = 3.3;
  const BUS_WHEELBASE = 5.9;
  const BUS_FRONT_OVERHANG = 2.7;
  const BUS_REAR_OVERHANG = 3.4;
  const BUS_FRONT_AXLE_Z = BUS_LENGTH / 2 - BUS_FRONT_OVERHANG; // +3.30 m
  const BUS_REAR_AXLE_Z = -BUS_LENGTH / 2 + BUS_REAR_OVERHANG;  // -2.60 m
  const BUS_HALF_W = BUS_WIDTH / 2;
  const BUS_HALF_L = BUS_LENGTH / 2;

  function makeBusCanvasTex(w, h, draw, pixelated = false) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    if (pixelated) ctx.imageSmoothingEnabled = false;
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (pixelated) {
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
    }
    return tex;
  }

  function makeBusSideLiveryTex(frontOnRight) {
    return makeBusCanvasTex(1024, 256, (ctx, W, H) => {
      ctx.save();
      if (!frontOnRight) { ctx.translate(W, 0); ctx.scale(-1, 1); }

      ctx.fillStyle = '#eff2f5';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(40, 52, 66, 0.14)';
      ctx.lineWidth = 2;
      for (const sx of [210, 440, 680, 860]) {
        ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, H); ctx.stroke();
      }

      const grad = ctx.createLinearGradient(0, H, 680, 20);
      grad.addColorStop(0.0, '#0078c8');
      grad.addColorStop(0.35, '#19a9e0');
      grad.addColorStop(0.65, '#43c84a');
      grad.addColorStop(1.0, '#8fe02a');
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, 24);
      ctx.bezierCurveTo(120, 12, 180, 118, 300, 116);
      ctx.bezierCurveTo(420, 114, 480, 165, 620, 175);
      ctx.bezierCurveTo(680, 180, 720, 224, 745, H);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 58);
      ctx.bezierCurveTo(115, 42, 195, 140, 325, 134);
      ctx.bezierCurveTo(435, 130, 515, 196, 650, 212);
      ctx.lineTo(650, H); ctx.lineTo(0, H); ctx.closePath();
      ctx.fillStyle = 'rgba(130, 232, 255, 0.22)';
      ctx.fill();

      for (const [bx, by, br] of [[42,72,14],[84,110,20],[136,86,11],[174,142,16],[230,162,22],[285,140,12],[65,182,18],[150,205,14],[355,180,16],[420,196,12],[495,215,10]]) {
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(225, 250, 255, 0.28)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 2; ctx.stroke();
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.font = 'bold 74px system-ui, sans-serif';
      ctx.fillText('H₂', 330, 208);

      ctx.fillStyle = '#232830';
      ctx.fillRect(0, H - 18, W, 18);
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.textAlign = 'center';
      if (frontOnRight) {
        ctx.fillText('Wir bewegen', 112, 162);
        ctx.fillText('Weimar!', 112, 194);
        ctx.font = 'bold 23px system-ui, sans-serif';
        ctx.fillText('www.sw-weimar.de', 475, 224);
      } else {
        ctx.fillText('Wir bewegen', W - 112, 162);
        ctx.fillText('Weimar!', W - 112, 194);
        ctx.font = 'bold 23px system-ui, sans-serif';
        ctx.fillText('www.sw-weimar.de', W - 475, 224);
      }
    });
  }

  function makeBusRoofPodTex() {
    return makeBusCanvasTex(1024, 128, (ctx, W, H) => {
      ctx.fillStyle = '#e7ecef'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#242b34';
      ctx.font = '600 34px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Friedrich von Schiller  1759 – 1805', W * 0.52, H * 0.56);
      ctx.fillStyle = '#1f252d'; ctx.fillRect(0, H - 10, W, 10);
    });
  }

  function makeBusLedTex(text, w = 512, h = 96, fontSize = 54) {
    return makeBusCanvasTex(w, h, (ctx, W, H) => {
      ctx.fillStyle = '#0a0d11'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ff9d1c';
      ctx.font = `bold ${fontSize}px monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, W / 2, H / 2 + 2);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
      for (let x = 0; x < W; x += 4) ctx.fillRect(x, 0, 1, H);
    });
  }

  function makeBusPlateTex() {
    return makeBusCanvasTex(256, 64, (ctx, W, H) => {
      ctx.fillStyle = '#f5f7fa'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#1d232a'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, W - 4, H - 4);
      ctx.fillStyle = '#003399'; ctx.fillRect(4, 4, 28, H - 8);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18px sans-serif'; ctx.fillText('D', 11, H - 12);
      ctx.fillStyle = '#11151a'; ctx.font = 'bold 38px monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('WE·SW 212', W / 2 + 12, H / 2 + 2);
    });
  }

  function makeBusRearTex() {
    return makeBusCanvasTex(512, 512, (ctx, W, H) => {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#eef2f5'); grad.addColorStop(0.28, '#2cb8e8');
      grad.addColorStop(0.75, '#0078c8'); grad.addColorStop(1, '#08589c');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#14191f'; ctx.fillRect(28, 22, W - 56, 130);
      for (const [bx, by, br] of [[95,250,24],[150,310,16],[410,260,28],[360,340,18]]) {
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(220,248,255,0.25)'; ctx.fill();
      }
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 42px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Wir bewegen Weimar!', W / 2, 260);
      ctx.font = 'bold 28px system-ui, sans-serif'; ctx.fillStyle = '#d7f7ff';
      ctx.fillText('Solaris Urbino 12 hydrogen', W / 2, 312);
      ctx.fillStyle = '#20262e'; ctx.fillRect(0, H - 64, W, 64);
    });
  }

  function makeWheelMesh(tireMat, rimMat, hubMat, side) {
    const wheel = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.28, 22), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wheel.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.08, 18), rimMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.x = side * 0.115;
    wheel.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.06, 12), hubMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.x = side * 0.145;
    wheel.add(hub);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.24), hubMat);
      lug.position.set(side * 0.15, Math.sin(a) * 0.17, Math.cos(a) * 0.17);
      lug.rotation.x = -a;
      wheel.add(lug);
    }
    return wheel;
  }

  function makeArticulatedDriver() {
    const grp = new THREE.Group();
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf2f2f2 });
    const vestMat = new THREE.MeshLambertMaterial({ color: 0x1d4e78 });
    const body = new THREE.Group();
    grp.add(body);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.56, 0.24), vestMat);
    torso.position.set(0, 1.05, 0);
    body.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), whiteMat);
    head.position.set(0, 1.50, 0);
    body.add(head);
    const makeLimb = (px, py, sx, sy, sz, oy) => {
      const piv = new THREE.Group();
      piv.position.set(px, py, 0);
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), whiteMat);
      m.position.set(0, oy, 0);
      piv.add(m);
      body.add(piv);
      return piv;
    };
    const leftArmPivot = makeLimb(0.27, 1.28, 0.11, 0.52, 0.11, -0.23);
    const rightArmPivot = makeLimb(-0.27, 1.28, 0.11, 0.52, 0.11, -0.23);
    const leftLegPivot = makeLimb(0.11, 0.77, 0.14, 0.74, 0.15, -0.37);
    const rightLegPivot = makeLimb(-0.11, 0.77, 0.14, 0.74, 0.15, -0.37);
    return { grp, body, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot };
  }

  function createWeimarLinienbus(threeRef) {
    THREE = threeRef;
    const root = new THREE.Group();
    root.name = 'WeimarerLinienbus';

    const whiteBodyMat = new THREE.MeshLambertMaterial({ color: 0xeef2f5 });
    const roofPodMat = new THREE.MeshLambertMaterial({ color: 0xe4e9ed });
    const darkTrimMat = new THREE.MeshLambertMaterial({ color: 0x1a1f26 });
    const bumperMat = new THREE.MeshLambertMaterial({ color: 0x242a33 });
    const redMirrorMat = new THREE.MeshLambertMaterial({ color: 0xe33a24 });
    const glassMat = new THREE.MeshLambertMaterial({ color: 0x1b2b36, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
    const windshieldMat = new THREE.MeshLambertMaterial({ color: 0x1e303c, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide });
    const floorMat = new THREE.MeshLambertMaterial({ color: 0x3b414a });
    const ceilingMat = new THREE.MeshLambertMaterial({ color: 0xd9dfe5 });
    const seatMat = new THREE.MeshLambertMaterial({ color: 0x19578c });
    const seatBackMat = new THREE.MeshLambertMaterial({ color: 0x2a313a });
    const railMat = new THREE.MeshLambertMaterial({ color: 0xe8c434 });
    const dashMat = new THREE.MeshLambertMaterial({ color: 0x2a3038 });
    const tireMat = new THREE.MeshLambertMaterial({ color: 0x1c1f24 });
    const rimMat = new THREE.MeshLambertMaterial({ color: 0xbac2ca });
    const hubMat = new THREE.MeshLambertMaterial({ color: 0x2f3640 });
    const doorGlowMat = new THREE.MeshBasicMaterial({ color: 0x38d95b });

    const leftFlankMat = new THREE.MeshLambertMaterial({ map: makeBusSideLiveryTex(false) });
    const rightFlankMat = new THREE.MeshLambertMaterial({ map: makeBusSideLiveryTex(true) });
    const roofTextMat = new THREE.MeshLambertMaterial({ map: makeBusRoofPodTex() });
    const rearFlankMat = new THREE.MeshLambertMaterial({ map: makeBusRearTex() });
    const plateMat = new THREE.MeshLambertMaterial({ map: makeBusPlateTex() });

    const frontLedCanvas = document.createElement('canvas');
    frontLedCanvas.width = 512;
    frontLedCanvas.height = 96;
    const frontLedCtx = frontLedCanvas.getContext('2d');
    const drawFrontLedText = (text) => {
      frontLedCtx.fillStyle = '#0a0d11';
      frontLedCtx.fillRect(0, 0, 512, 96);
      frontLedCtx.fillStyle = '#ff9d1c';
      frontLedCtx.font = 'bold 46px monospace';
      frontLedCtx.textAlign = 'center';
      frontLedCtx.textBaseline = 'middle';
      frontLedCtx.fillText(text, 256, 50);
      frontLedCtx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      for (let y = 0; y < 96; y += 4) frontLedCtx.fillRect(0, y, 512, 1);
      for (let x = 0; x < 512; x += 4) frontLedCtx.fillRect(x, 0, 1, 96);
    };
    let currentDestText = '2  Goetheplatz';
    drawFrontLedText(currentDestText);
    const frontLedTex = new THREE.CanvasTexture(frontLedCanvas);
    frontLedTex.colorSpace = THREE.SRGBColorSpace;
    const frontLedMat = new THREE.MeshBasicMaterial({ map: frontLedTex, color: 0xd8d8d8 });
    const sideLedMat = new THREE.MeshBasicMaterial({ map: makeBusLedTex('2', 128, 96, 68), color: 0xd8d8d8 });
    const rearLedMat = new THREE.MeshBasicMaterial({ map: makeBusLedTex('2', 128, 96, 68), color: 0xd8d8d8 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xcfd6de });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0x6b1414 });
    const brakeLightMat = new THREE.MeshBasicMaterial({ color: 0x5c1111 });
    const markerAmberMat = new THREE.MeshBasicMaterial({ color: 0x7a4c14 });
    const interiorStripMat = new THREE.MeshBasicMaterial({ color: 0xc2cbd4 });
    const dashScreenMat = new THREE.MeshBasicMaterial({ color: 0x224466 });
    const headBeamMat = new THREE.MeshBasicMaterial({
      color: 0xfff5d8, transparent: true, opacity: 0.0, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide
    });

    const floorY = 0.36, beltY = 1.18, roofY = 2.74;
    const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH - 0.06, 0.14, BUS_LENGTH - 0.14), floorMat);
    floorDeck.position.set(0, floorY - 0.05, 0);
    floorDeck.castShadow = floorDeck.receiveShadow = true;
    root.add(floorDeck);

    const archTopY = 0.96;
    const wheelHouseMat = new THREE.MeshLambertMaterial({ color: 0x2f353d });
    const rampPlateMat = new THREE.MeshLambertMaterial({ color: 0x626b75 });
    const rampStripMat = new THREE.MeshLambertMaterial({ color: 0xf5c828 });

    const addLowerFlankSegment = (isLeft, z0, z1, y0, y1) => {
      const segLen = z1 - z0, segH = y1 - y0;
      if (segLen <= 0.02 || segH <= 0.02) return;
      const segGeo = new THREE.BoxGeometry(0.08, segH, segLen);
      const uvAttr = segGeo.attributes.uv;
      const vStart = isLeft ? 0 : 4;
      const uA = isLeft ? (5.9 - z1) / 11.8 : (z0 + 5.9) / 11.8;
      const uB = isLeft ? (5.9 - z0) / 11.8 : (z1 + 5.9) / 11.8;
      const vBot = Math.max(0, (y0 - (floorY - 0.03)) / (beltY - floorY + 0.06));
      const vTop = Math.min(1, (y1 - (floorY - 0.03)) / (beltY - floorY + 0.06));
      for (let vi = vStart; vi < vStart + 4; vi++) {
        uvAttr.setX(vi, uvAttr.getX(vi) < 0.5 ? uA : uB);
        uvAttr.setY(vi, uvAttr.getY(vi) < 0.5 ? vBot : vTop);
      }
      uvAttr.needsUpdate = true;
      const mats = isLeft
        ? [leftFlankMat, floorMat, darkTrimMat, darkTrimMat, whiteBodyMat, whiteBodyMat]
        : [floorMat, rightFlankMat, darkTrimMat, darkTrimMat, whiteBodyMat, whiteBodyMat];
      const seg = new THREE.Mesh(segGeo, mats);
      seg.position.set(isLeft ? BUS_HALF_W - 0.04 : -BUS_HALF_W + 0.04, (y0 + y1) / 2, (z0 + z1) / 2);
      seg.castShadow = seg.receiveShadow = true;
      root.add(seg);
    };

    const yLow = floorY - 0.03, yHigh = beltY + 0.03;
    for (const [z0, z1] of [[-5.9, -3.22], [-1.98, 2.68], [3.92, 5.9]]) addLowerFlankSegment(true, z0, z1, yLow, yHigh);
    for (const [z0, z1] of [[-3.22, -1.98], [2.68, 3.92]]) addLowerFlankSegment(true, z0, z1, archTopY, yHigh);
    for (const [z0, z1] of [[-5.9, -4.51], [-1.98, -0.11], [1.21, 2.68], [3.92, 3.99], [5.31, 5.9]]) addLowerFlankSegment(false, z0, z1, yLow, yHigh);
    for (const [z0, z1] of [[-3.19, -1.98], [2.68, 3.92]]) addLowerFlankSegment(false, z0, z1, archTopY, yHigh);

    for (const sx of [-1, 1]) {
      for (const wz of [BUS_FRONT_AXLE_Z, BUS_REAR_AXLE_Z]) {
        const innerHouse = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 1.24), wheelHouseMat);
        innerHouse.position.set(sx * (BUS_HALF_W - 0.34), floorY + 0.28, wz);
        root.add(innerHouse);
        const lip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.28), darkTrimMat);
        lip.position.set(sx * (BUS_HALF_W - 0.01), archTopY + 0.01, wz);
        root.add(lip);
      }
    }

    const frontLower = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH, 0.88, 0.16), whiteBodyMat);
    frontLower.position.set(0, floorY + 0.42, BUS_HALF_L - 0.08); frontLower.castShadow = true; root.add(frontLower);
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH + 0.02, 0.24, 0.18), bumperMat);
    frontBumper.position.set(0, floorY + 0.06, BUS_HALF_L - 0.04); root.add(frontBumper);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.04), rimMat);
    badge.position.set(0, floorY + 0.62, BUS_HALF_L + 0.01); root.add(badge);
    const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.12), plateMat);
    frontPlate.position.set(0, floorY + 0.22, BUS_HALF_L + 0.06); root.add(frontPlate);

    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH, roofY - floorY, 0.16), [
      darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat, rearFlankMat
    ]);
    rearWall.position.set(0, (roofY + floorY) / 2, -BUS_HALF_L + 0.08); rearWall.castShadow = true; root.add(rearWall);
    const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.12), plateMat);
    rearPlate.position.set(0, floorY + 0.32, -BUS_HALF_L - 0.01); rearPlate.rotation.y = Math.PI; root.add(rearPlate);

    const winH = roofY - beltY, winY = (roofY + beltY) / 2;
    for (const sx of [-1, 1]) {
      for (const pz of [-5.88, -4.52, -3.18, -1.65, -0.12, 1.22, 2.65, 3.98, 5.32, 5.9]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, winH, 0.11), darkTrimMat);
        p.position.set(sx * (BUS_HALF_W - 0.045), winY, pz); root.add(p);
      }
      const cant = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, BUS_LENGTH - 0.06), darkTrimMat);
      cant.position.set(sx * (BUS_HALF_W - 0.05), roofY - 0.11, 0); root.add(cant);
    }

    const leftGlass = new THREE.Mesh(new THREE.PlaneGeometry(BUS_LENGTH - 0.24, winH - 0.18), glassMat);
    leftGlass.position.set(BUS_HALF_W - 0.03, winY - 0.05, 0); leftGlass.rotation.y = Math.PI / 2; root.add(leftGlass);
    const rightSpans = [[-5.9, -4.51], [-3.19, -0.11], [1.21, 3.99], [5.31, 5.9]];
    for (const [z0, z1] of rightSpans) {
      const fixedWin = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, winH - 0.18), glassMat);
      fixedWin.position.set(-BUS_HALF_W + 0.03, winY - 0.05, (z0 + z1) / 2);
      fixedWin.rotation.y = -Math.PI / 2;
      root.add(fixedWin);
    }

    const doorCenters = [4.65, 0.55, -3.85];
    const doorLeaves = [];
    const leafH = roofY - floorY - 0.14;
    const leafY = (roofY + floorY) / 2 - 0.02;
    const leafW = 0.62;
    for (const dz of doorCenters) {
      for (const dir of [-1, 1]) {
        const leaf = new THREE.Group();
        const baseZ = dz + dir * (leafW * 0.5 + 0.01);
        leaf.position.set(-BUS_HALF_W + 0.035, leafY, baseZ);

        const pane = new THREE.Mesh(new THREE.PlaneGeometry(leafW - 0.05, leafH - 0.1), glassMat);
        pane.rotation.y = -Math.PI / 2;
        leaf.add(pane);

        const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, leafW), darkTrimMat);
        topBar.position.set(0, leafH / 2 - 0.03, 0);
        leaf.add(topBar);
        const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, leafW), darkTrimMat);
        botBar.position.set(0, -leafH / 2 + 0.045, 0);
        leaf.add(botBar);
        const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, leafW), darkTrimMat);
        midBar.position.set(0, beltY - leafY, 0);
        leaf.add(midBar);
        const seal = new THREE.Mesh(new THREE.BoxGeometry(0.055, leafH, 0.045), darkTrimMat);
        seal.position.set(0, 0, -dir * (leafW / 2 - 0.02));
        leaf.add(seal);

        root.add(leaf);
        doorLeaves.push({ group: leaf, baseZ, dir });
      }
      const doorLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 0.78), doorGlowMat);
      doorLed.position.set(-BUS_HALF_W + 0.01, roofY - 0.15, dz);
      root.add(doorLed);
    }

    const rampPivot = new THREE.Group();
    rampPivot.position.set(-BUS_HALF_W + 0.06, floorY + 0.02, 0.55);
    const rampPlate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.035, 1.08), rampPlateMat);
    rampPlate.position.set(0.56, 0.01, 0);
    rampPivot.add(rampPlate);
    for (const sz of [-0.51, 0.51]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.042, 0.06), rampStripMat);
      strip.position.set(0.56, 0.012, sz);
      rampPivot.add(strip);
    }
    root.add(rampPivot);

    const windshield = new THREE.Mesh(new THREE.PlaneGeometry(BUS_WIDTH - 0.18, roofY - beltY + 0.08), windshieldMat);
    windshield.position.set(0, winY - 0.02, BUS_HALF_L - 0.04); root.add(windshield);
    const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH, 0.42, 0.24), darkTrimMat);
    frontHeader.position.set(0, roofY - 0.06, BUS_HALF_L - 0.1); root.add(frontHeader);

    // Red Solaris front-right mirror arm + left mirror
    const redArmH = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.11, 0.68), redMirrorMat);
    redArmH.position.set(-BUS_HALF_W - 0.08, roofY - 0.22, BUS_HALF_L + 0.26); root.add(redArmH);
    const redArmV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, 0.12), redMirrorMat);
    redArmV.position.set(-BUS_HALF_W - 0.08, roofY - 0.42, BUS_HALF_L + 0.56); root.add(redArmV);
    const leftMirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.12), darkTrimMat);
    leftMirror.position.set(BUS_HALF_W + 0.14, roofY - 0.52, BUS_HALF_L - 0.15); root.add(leftMirror);

    // Roof & H2 tank fairing pod (reaches 3.30 m)
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH - 0.04, 0.12, BUS_LENGTH - 0.06), [
      darkTrimMat, darkTrimMat, roofPodMat, ceilingMat, darkTrimMat, darkTrimMat
    ]);
    roofSlab.position.set(0, roofY + 0.04, 0); roofSlab.castShadow = true; root.add(roofSlab);
    const podH = BUS_HEIGHT - (roofY + 0.06);
    const podMain = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH - 0.16, podH, 9.4), [
      roofTextMat, roofTextMat, roofPodMat, roofPodMat, roofPodMat, roofPodMat
    ]);
    podMain.position.set(0, roofY + 0.06 + podH / 2, -0.35); podMain.castShadow = true; root.add(podMain);
    const podNose = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH - 0.18, podH * 0.72, 1.4), roofPodMat);
    podNose.position.set(0, roofY + 0.06 + podH * 0.34, 4.95); podNose.rotation.x = 0.24; root.add(podNose);
    const podTail = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH - 0.2, podH * 0.76, 0.9), roofPodMat);
    podTail.position.set(0, roofY + 0.06 + podH * 0.35, -5.4); podTail.rotation.x = -0.22; root.add(podTail);

    // Amber LED destination displays
    const frontLed = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.31), frontLedMat);
    frontLed.position.set(0, roofY - 0.05, BUS_HALF_L + 0.03); root.add(frontLed);
    const sideLedL = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), sideLedMat);
    sideLedL.position.set(BUS_HALF_W + 0.01, roofY - 0.22, 3.6); sideLedL.rotation.y = Math.PI / 2; root.add(sideLedL);
    const sideLedR = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), sideLedMat);
    sideLedR.position.set(-BUS_HALF_W - 0.01, roofY - 0.22, 3.6); sideLedR.rotation.y = -Math.PI / 2; root.add(sideLedR);
    const rearLed = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.32), rearLedMat);
    rearLed.position.set(0, roofY - 0.34, -BUS_HALF_L - 0.01); rearLed.rotation.y = Math.PI; root.add(rearLed);

    // Interior cockpit, steering wheel, seats, handrails & ceiling LED strips
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, 0.62), dashMat);
    dash.position.set(0.62, floorY + 0.62, 5.42); root.add(dash);
    const dashScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.16), dashScreenMat);
    dashScreen.position.set(0.75, floorY + 0.96, 5.13); dashScreen.rotation.y = Math.PI; dashScreen.rotation.x = 0.45; root.add(dashScreen);
    const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.56, 8), darkTrimMat);
    steerCol.position.set(0.76, floorY + 0.86, 5.18); steerCol.rotation.x = -0.58; root.add(steerCol);
    const steerPivot = new THREE.Group();
    steerPivot.position.set(0.76, floorY + 1.1, 5.04); steerPivot.rotation.x = -0.58;
    steerPivot.add(new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 8, 18), darkTrimMat));
    steerPivot.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.03), darkTrimMat));
    root.add(steerPivot);

    const drvBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.45, 0.46), seatBackMat);
    drvBase.position.set(0.76, floorY + 0.34, 4.48); root.add(drvBase);
    const drvBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.66, 0.1), seatMat);
    drvBack.position.set(0.76, floorY + 0.82, 4.28); root.add(drvBack);

    const driverRig = typeof global.buildFigurenkammerDriverRig === 'function'
      ? global.buildFigurenkammerDriverRig(THREE)
      : makeArticulatedDriver();
    const driverMesh = driverRig.grp;
    driverMesh.visible = true;
    root.add(driverMesh);

    const applyDriverPose = (lx, ly, lz, lyaw, seated, walkPhase = 0, bending = false) => {
      driverMesh.position.set(lx, ly, lz);
      driverMesh.rotation.y = lyaw;
      const bendTarget = driverRig.torso || driverRig.body;
      if (seated) {
        driverRig.body.position.y = -0.22; driverRig.body.rotation.x = 0;
        if (driverRig.torso) driverRig.torso.rotation.x = 0;
        driverRig.leftLegPivot.rotation.x = -1.35; driverRig.rightLegPivot.rotation.x = -1.35;
        driverRig.leftArmPivot.rotation.x = -1.15; driverRig.rightArmPivot.rotation.x = -1.15;
      } else if (bending) {
        driverRig.body.position.y = -0.05; driverRig.body.rotation.x = 0;
        bendTarget.rotation.x = 0.42;
        driverRig.leftLegPivot.rotation.x = 0; driverRig.rightLegPivot.rotation.x = 0;
        driverRig.leftArmPivot.rotation.x = -0.85; driverRig.rightArmPivot.rotation.x = -0.85;
      } else {
        const sw = Math.sin(walkPhase) * 0.62;
        driverRig.body.position.y = 0; driverRig.body.rotation.x = 0;
        if (driverRig.torso) driverRig.torso.rotation.x = 0;
        driverRig.leftLegPivot.rotation.x = sw; driverRig.rightLegPivot.rotation.x = -sw;
        driverRig.leftArmPivot.rotation.x = -sw * 0.8; driverRig.rightArmPivot.rotation.x = sw * 0.8;
      }
    };
    applyDriverPose(0.76, floorY + 0.04, 4.50, 0, true, 0, false);

    const addSeatPair = (xPos, zPos) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 0.42), seatMat);
      c.position.set(xPos, floorY + 0.46, zPos); root.add(c);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.56, 0.08), seatMat);
      b.position.set(xPos, floorY + 0.74, zPos - 0.18); root.add(b);
    };
    for (const sz of [3.2, 2.2, 1.2, -0.6, -1.6, -2.6, -3.6, -4.6]) addSeatPair(0.76, sz);
    for (const sz of [3.2, 2.2, -1.1, -2.1, -4.9]) addSeatPair(-0.76, sz);
    const rearBench = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH - 0.24, 0.14, 0.48), seatMat);
    rearBench.position.set(0, floorY + 0.62, -5.52); root.add(rearBench);
    const rearBenchBack = new THREE.Mesh(new THREE.BoxGeometry(BUS_WIDTH - 0.24, 0.58, 0.1), seatMat);
    rearBenchBack.position.set(0, floorY + 0.94, -5.74); root.add(rearBenchBack);

    for (const hx of [-0.34, 0.34]) {
      const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 9.6, 6), railMat);
      topRail.rotation.x = Math.PI / 2; topRail.position.set(hx, roofY - 0.46, -0.4); root.add(topRail);
      for (const hz of [3.5, 1.4, -0.8, -3.0, -4.8]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, roofY - floorY - 0.04, 6), railMat);
        pole.position.set(hx, (roofY + floorY) / 2, hz); root.add(pole);
      }
    }
    for (const lx of [-0.55, 0.55]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 9.8), interiorStripMat);
      strip.position.set(lx, roofY - 0.04, -0.25); root.add(strip);
    }

    // Exterior headlights, taillights, markers & interior cabin PointLights
    for (const sx of [-1, 1]) {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.06), headlightMat);
      lens.position.set(sx * 0.92, floorY + 0.34, BUS_HALF_L + 0.01); root.add(lens);
      const beam = new THREE.Mesh(new THREE.ConeGeometry(2.1, 14.5, 12, 1, true), headBeamMat);
      beam.rotation.x = -Math.PI / 2 + 0.08;
      beam.position.set(sx * 0.92, floorY + 0.12, BUS_HALF_L + 7.2); root.add(beam);
    }
    const headSpotL = new THREE.SpotLight(0xfff4d6, 0, 44, Math.PI / 4.2, 0.55, 1.35);
    headSpotL.position.set(0.92, floorY + 0.42, BUS_HALF_L + 0.08);
    const headTargetL = new THREE.Object3D(); headTargetL.position.set(0.6, -0.4, BUS_HALF_L + 22);
    root.add(headTargetL); headSpotL.target = headTargetL; root.add(headSpotL);

    const headSpotR = new THREE.SpotLight(0xfff4d6, 0, 44, Math.PI / 4.2, 0.55, 1.35);
    headSpotR.position.set(-0.92, floorY + 0.42, BUS_HALF_L + 0.08);
    const headTargetR = new THREE.Object3D(); headTargetR.position.set(-0.6, -0.4, BUS_HALF_L + 22);
    root.add(headTargetR); headSpotR.target = headTargetR; root.add(headSpotR);

    for (const sx of [-1, 1]) {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.05), taillightMat);
      tail.position.set(sx * 1.08, floorY + 0.68, -BUS_HALF_L - 0.01); root.add(tail);
      const brake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.055), brakeLightMat);
      brake.position.set(sx * 1.08, floorY + 1.08, -BUS_HALF_L - 0.012); root.add(brake);
      const topRed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.05), taillightMat);
      topRed.position.set(sx * 1.06, roofY - 0.04, -BUS_HALF_L - 0.01); root.add(topRed);
      for (const mz of [-4.9, -1.8, 1.5, 4.6]) {
        const marker = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.14), markerAmberMat);
        marker.position.set(sx * (BUS_HALF_W + 0.005), floorY + 0.18, mz); root.add(marker);
      }
    }
    const centerBrake = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.05), brakeLightMat);
    centerBrake.position.set(0, roofY - 0.04, -BUS_HALF_L - 0.01); root.add(centerBrake);
    const rearRedLight = new THREE.PointLight(0xff2820, 0, 9, 1.8);
    rearRedLight.position.set(0, floorY + 0.72, -BUS_HALF_L - 0.45); root.add(rearRedLight);

    const cabinLightFront = new THREE.PointLight(0xfff1cc, 0, 13, 1.45);
    cabinLightFront.position.set(0, roofY - 0.24, 2.2); root.add(cabinLightFront);
    const cabinLightRear = new THREE.PointLight(0xfff1cc, 0, 13, 1.45);
    cabinLightRear.position.set(0, roofY - 0.24, -2.5); root.add(cabinLightRear);

    // Steering front wheels & driven rear wheels
    const frontSteerPivots = [], spinWheels = [];
    for (const sx of [-1, 1]) {
      const knuckle = new THREE.Group();
      knuckle.position.set(sx * (BUS_HALF_W - 0.12), 0.49, BUS_FRONT_AXLE_Z);
      const w = makeWheelMesh(tireMat, rimMat, hubMat, sx);
      knuckle.add(w); root.add(knuckle);
      frontSteerPivots.push(knuckle); spinWheels.push(w);
    }
    for (const sx of [-1, 1]) {
      const w = makeWheelMesh(tireMat, rimMat, hubMat, sx);
      w.position.set(sx * (BUS_HALF_W - 0.12), 0.49, BUS_REAR_AXLE_Z);
      root.add(w); spinWheels.push(w);
    }

    root.rotation.order = 'YXZ';
    const ctrl = {
      root, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, speed: 0, steerAngle: 0, wheelSpin: 0, driverMesh, doorsOpen: false, doorProgress: 0, rampOpen: false, rampProgress: 0,
      setPose(x, y, z, yaw, pitch = 0, roll = 0) {
        ctrl.x = x; ctrl.y = y; ctrl.z = z; ctrl.yaw = yaw; ctrl.pitch = pitch; ctrl.roll = roll;
        root.position.set(x, y, z); root.rotation.set(pitch, yaw, roll);
      },
      setNightFactor(nightFactor, braking = false) {
        const nf = Math.max(0, Math.min(1, nightFactor));
        const lightsOn = nf > 0.08;
        headlightMat.color.setHex(lightsOn ? 0xfffce8 : 0xcfd6de);
        headSpotL.intensity = 55 * nf;
        headSpotR.intensity = 55 * nf;
        headBeamMat.opacity = 0.12 * nf;
        const brakeGlow = braking ? 1.0 : 0.0;
        taillightMat.color.setHex(lightsOn ? 0xff2c22 : 0x6b1414);
        brakeLightMat.color.setHex(brakeGlow > 0.5 ? 0xff3b24 : (lightsOn ? 0xc81c16 : 0x5c1111));
        rearRedLight.intensity = 5.5 * Math.max(nf * 0.7, brakeGlow);
        markerAmberMat.color.setHex(lightsOn ? 0xffa824 : 0x7a4c14);
        const ledTint = lightsOn ? 0xffffff : 0xd0d0d0;
        frontLedMat.color.setHex(ledTint); sideLedMat.color.setHex(ledTint); rearLedMat.color.setHex(ledTint);
        interiorStripMat.color.setHex(lightsOn ? 0xfff3d1 : 0xc2cbd4);
        dashScreenMat.color.setHex(lightsOn ? 0x44c8ff : 0x224466);
        cabinLightFront.intensity = 12.5 * nf;
        cabinLightRear.intensity = 12.5 * nf;
      },
      setDriverVisible(v) { driverMesh.visible = v; },
      setDoorsOpen(open) { ctrl.doorsOpen = !!open; },
      toggleDoors() { ctrl.doorsOpen = !ctrl.doorsOpen; return ctrl.doorsOpen; },
      setDestination(text) {
        if (text === currentDestText) return;
        currentDestText = text;
        drawFrontLedText(text);
        frontLedTex.needsUpdate = true;
      },
      setDriverPose(lx, ly, lz, lyaw, seated, walkPhase = 0, bending = false) { applyDriverPose(lx, ly, lz, lyaw, seated, walkPhase, bending); },
      resetDriverSeated() { applyDriverPose(0.76, floorY + 0.04, 4.50, 0, true, 0, false); },
      setRampOpen(open) { ctrl.rampOpen = !!open; if (ctrl.rampOpen) ctrl.doorsOpen = true; },
      toggleRamp() { ctrl.rampOpen = !ctrl.rampOpen; if (ctrl.rampOpen) ctrl.doorsOpen = true; return ctrl.rampOpen; },
      updateVisuals(dt) {
        ctrl.wheelSpin += (ctrl.speed / 0.51) * dt;
        for (const w of spinWheels) w.rotation.x = ctrl.wheelSpin;
        for (const p of frontSteerPivots) p.rotation.y = ctrl.steerAngle;
        steerPivot.rotation.z = -ctrl.steerAngle * 5.2;
        const targetDoor = ctrl.doorsOpen ? 1 : 0;
        if (Math.abs(ctrl.doorProgress - targetDoor) > 0.001) {
          const step = Math.min(Math.abs(targetDoor - ctrl.doorProgress), 2.4 * dt);
          ctrl.doorProgress += Math.sign(targetDoor - ctrl.doorProgress) * step;
        } else {
          ctrl.doorProgress = targetDoor;
        }
        const dp = ctrl.doorProgress;
        const plugOut = Math.min(1, dp * 2.6) * 0.09;
        const slideAlong = Math.max(0, (dp - 0.18) / 0.82) * 0.54;
        for (const dl of doorLeaves) {
          dl.group.position.x = -BUS_HALF_W + 0.035 - plugOut;
          dl.group.position.z = dl.baseZ + dl.dir * slideAlong;
        }
        doorGlowMat.color.setHex(dp > 0.15 ? 0x4cff7a : 0x246b38);
        const targetRamp = ctrl.rampOpen ? 1 : 0;
        if (Math.abs(ctrl.rampProgress - targetRamp) > 0.001) {
          const step = Math.min(Math.abs(targetRamp - ctrl.rampProgress), 1.6 * dt);
          ctrl.rampProgress += Math.sign(targetRamp - ctrl.rampProgress) * step;
        } else ctrl.rampProgress = targetRamp;
        rampPivot.rotation.z = ctrl.rampProgress * Math.PI * 0.91;
        root.position.set(ctrl.x, ctrl.y, ctrl.z);
        root.rotation.set(ctrl.pitch, ctrl.yaw, ctrl.roll);
      },
      isNearPlayer(px, pz) {
        const dx = px - ctrl.x, dz = pz - ctrl.z;
        const sy = Math.sin(ctrl.yaw), cy = Math.cos(ctrl.yaw);
        const along = dx * sy + dz * cy, across = dx * cy - dz * sy;
        return Math.abs(along) < BUS_HALF_L + 2.2 && Math.abs(across) < BUS_HALF_W + 2.6;
      },
      getWorldPoint(lx, ly, lz) {
        const sy = Math.sin(ctrl.yaw), cy = Math.cos(ctrl.yaw);
        return { x: ctrl.x + lx * cy + lz * sy, y: ctrl.y + ly, z: ctrl.z - lx * sy + lz * cy };
      }
    };
    return ctrl;
  }

  const DEFAULT_LINIE2_STOPS = [
    { id: "goetheplatz_s", name: "Goetheplatz (W)", lat: 50.9816202, lon: 11.3251929, dirX: -0.2212, dirZ: 0.9752, streetHint: "Goetheplatz", dest: "2  Shakespearestr.", wheelchair: true, npcs: 3, isTerminus: false, stopDbName: "Goetheplatz", leg: 0,
      waypointsToNext: [
        { lat: 50.980657, lon: 11.3248389 },
        { lat: 50.9797798, lon: 11.323865 },
        { lat: 50.9794471, lon: 11.3235065 },
        { lat: 50.979127, lon: 11.324408 },
        { lat: 50.9789895, lon: 11.3244681 },
      ] },
    { id: "gropius_s", name: "Gropiusstr. (S)", lat: 50.9781366, lon: 11.3239132, dirX: -0.3489, dirZ: 0.9372, streetHint: "Gropiusstraße", dest: "2  Shakespearestr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Gropiusstraße", leg: 0,
      waypointsToNext: [
        { lat: 50.978007, lon: 11.3237732 },
        { lat: 50.9779791, lon: 11.3236199 },
        { lat: 50.9783703, lon: 11.3218125 },
        { lat: 50.9786024, lon: 11.3209426 },
      ] },
    { id: "kathkirche_w", name: "Kath. Kirche (W)", lat: 50.9785686, lon: 11.3195578, dirX: -0.9949, dirZ: 0.1005, streetHint: "Abraham-Lincoln-Straße", dest: "2  Shakespearestr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Katholische Kirche", leg: 0,
      waypointsToNext: [
        { lat: 50.9785198, lon: 11.3187248 },
        { lat: 50.9784222, lon: 11.3169754 },
        { lat: 50.9783215, lon: 11.3152278 },
      ] },
    { id: "jahnstr_s", name: "Jahnstr. (S)", lat: 50.978063, lon: 11.3152894, dirX: 0.1203, dirZ: 0.9927, streetHint: "Schwabestraße", dest: "2  Shakespearestr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Jahnstraße", leg: 0,
      waypointsToNext: [
        { lat: 50.9771286, lon: 11.3155046 },
        { lat: 50.9770021, lon: 11.3141539 },
        { lat: 50.9766496, lon: 11.3103388 },
        { lat: 50.9765045, lon: 11.3087846 },
        { lat: 50.9766538, lon: 11.3085777 },
        { lat: 50.976655, lon: 11.308419 },
        { lat: 50.9765966, lon: 11.3083673 },
        { lat: 50.9765079, lon: 11.3084208 },
        { lat: 50.976445, lon: 11.3084618 },
      ] },
    { id: "shakespeare", name: "Shakespearestr.", lat: 50.9764539, lon: 11.3085574, dirX: 0.9894, dirZ: -0.1455, streetHint: "William-Shakespeare", dest: "2  Bodelschwinghstr.", wheelchair: true, npcs: 2, isTerminus: true, stopDbName: "Shakespearestraße", leg: 1,
      waypointsToNext: [
        { lat: 50.9766359, lon: 11.3103346 },
        { lat: 50.9761993, lon: 11.3104796 },
        { lat: 50.9757794, lon: 11.3109588 },
        { lat: 50.9755293, lon: 11.3115515 },
      ] },
    { id: "gutenberg_e", name: "Gutenbergstr. (E)", lat: 50.9750148, lon: 11.3134873, dirX: 0.9207, dirZ: 0.3903, streetHint: "Gutenbergstraße", dest: "2  Bodelschwinghstr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Gutenbergstraße", leg: 1,
      waypointsToNext: [
        { lat: 50.9739892, lon: 11.3174975 },
      ] },
    { id: "muentzer_n", name: "Th.-Müntzer-Str. (N)", lat: 50.9764245, lon: 11.3190158, dirX: 0.3401, dirZ: -0.9404, streetHint: "Zöllnerstraße", dest: "2  Bodelschwinghstr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Thomas-Müntzer-Straße", leg: 1,
      waypointsToNext: [
        { lat: 50.9776243, lon: 11.3197327 },
        { lat: 50.9782533, lon: 11.3200849 },
      ] },
    { id: "kathkirche_e", name: "Kath. Kirche (E)", lat: 50.9784057, lon: 11.3204614, dirX: 0.8995, dirZ: -0.4369, streetHint: "Steubenstraße", dest: "2  Bodelschwinghstr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Katholische Kirche", leg: 1,
      waypointsToNext: [
        { lat: 50.9785815, lon: 11.3208647 },
        { lat: 50.9784949, lon: 11.3212723 },
        { lat: 50.9783137, lon: 11.3220617 },
        { lat: 50.9778989, lon: 11.3238616 },
      ] },
    { id: "gropius_n", name: "Gropiusstr. (N)", lat: 50.9788434, lon: 11.324429, dirX: 0.3489, dirZ: -0.9372, streetHint: "Gropiusstraße", dest: "2  Bodelschwinghstr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Gropiusstraße", leg: 1,
      waypointsToNext: [
        { lat: 50.9789895, lon: 11.3245011 },
        { lat: 50.9790826, lon: 11.3244507 },
        { lat: 50.979214, lon: 11.3241949 },
        { lat: 50.9794186, lon: 11.3235652 },
        { lat: 50.9794765, lon: 11.3235329 },
        { lat: 50.9802388, lon: 11.3244027 },
        { lat: 50.9806142, lon: 11.3248052 },
        { lat: 50.981023, lon: 11.3250396 },
      ] },
    { id: "goetheplatz_n", name: "Goetheplatz (E)", lat: 50.9817889, lon: 11.3252395, dirX: 0.2, dirZ: -0.9798, streetHint: "Goetheplatz", dest: "2  Bodelschwinghstr.", wheelchair: true, npcs: 3, isTerminus: false, stopDbName: "Goetheplatz", leg: 2,
      waypointsToNext: [
        { lat: 50.9834459, lon: 11.325717 },
        { lat: 50.9843015, lon: 11.325885 },
        { lat: 50.9845095, lon: 11.3279843 },
        { lat: 50.9845677, lon: 11.3285951 },
      ] },
    { id: "friedensstr_e", name: "Friedensstr. (E)", lat: 50.9846157, lon: 11.3289341, dirX: 0.9536, dirZ: -0.3011, streetHint: "Friedensstraße", dest: "2  Bodelschwinghstr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Friedensstraße", leg: 2,
      waypointsToNext: [
        { lat: 50.9849939, lon: 11.3306157 },
        { lat: 50.9852986, lon: 11.3311994 },
        { lat: 50.9851846, lon: 11.3314325 },
        { lat: 50.9851846, lon: 11.3314325 },
        { lat: 50.9849089, lon: 11.332153 },
        { lat: 50.9842114, lon: 11.3335943 },
        { lat: 50.9835017, lon: 11.3340512 },
        { lat: 50.9830029, lon: 11.3344746 },
        { lat: 50.9827135, lon: 11.3348364 },
        { lat: 50.9823512, lon: 11.3354889 },
        { lat: 50.9818208, lon: 11.3365448 },
      ] },
    { id: "ejbw_se", name: "EJBW (SE)", lat: 50.9811342, lon: 11.3381274, dirX: 0.829, dirZ: 0.5593, streetHint: "Jenaer Straße", dest: "2  Bodelschwinghstr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "EJBW / Jenaer Straße", leg: 2,
      waypointsToNext: [
        { lat: 50.9801517, lon: 11.340496 },
        { lat: 50.9796576, lon: 11.3425035 },
        { lat: 50.979465, lon: 11.3437096 },
        { lat: 50.979245, lon: 11.3437656 },
      ] },
    { id: "jenaer_se", name: "Jenaer Str. (SE)", lat: 50.9785996, lon: 11.3434904, dirX: -0.113, dirZ: 0.9936, streetHint: "Jenaer Straße", dest: "2  Bodelschwinghstr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Jenaer Straße", leg: 2,
      waypointsToNext: [
        { lat: 50.9775826, lon: 11.3431615 },
        { lat: 50.9772984, lon: 11.3431055 },
      ] },
    { id: "moerike_s", name: "Ed.-Mörike-Str. (S)", lat: 50.9742477, lon: 11.3439926, dirX: 0.1807, dirZ: 0.9835, streetHint: "Bodelschwinghstraße", dest: "2  Bodelschwinghstr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Eduard-Mörike-Straße", leg: 2,
      waypointsToNext: [
        { lat: 50.9720307, lon: 11.3445381 },
        { lat: 50.9712334, lon: 11.3448118 },
        { lat: 50.9706453, lon: 11.345165 },
        { lat: 50.9701476, lon: 11.3455759 },
        { lat: 50.9697613, lon: 11.3459433 },
        { lat: 50.9697194, lon: 11.3458019 },
        { lat: 50.9697365, lon: 11.3456979 },
        { lat: 50.9698229, lon: 11.3455232 },
      ] },
    { id: "bodelschwingh", name: "Bodelschwinghstr.", lat: 50.9698855, lon: 11.3454445, dirX: -0.5327, dirZ: -0.8463, streetHint: "Bodelschwinghstraße", dest: "2  Shakespearestr.", wheelchair: true, npcs: 2, isTerminus: true, stopDbName: "Bodelschwinghstraße", leg: 3,
      waypointsToNext: [
        { lat: 50.9700048, lon: 11.3453319 },
        { lat: 50.9700834, lon: 11.3452841 },
        { lat: 50.9701864, lon: 11.3455402 },
        { lat: 50.9707153, lon: 11.3451161 },
        { lat: 50.9720098, lon: 11.3445816 },
      ] },
    { id: "moerike_n", name: "Ed.-Mörike-Str. (N)", lat: 50.9741888, lon: 11.344126, dirX: -0.1807, dirZ: -0.9835, streetHint: "Bodelschwinghstraße", dest: "2  Shakespearestr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Eduard-Mörike-Straße", leg: 3,
      waypointsToNext: [
        { lat: 50.9772928, lon: 11.3431248 },
      ] },
    { id: "jenaer_nw", name: "Jenaer Str. (NW)", lat: 50.9785926, lon: 11.3435971, dirX: 0.1263, dirZ: -0.992, streetHint: "Jenaer Straße", dest: "2  Shakespearestr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Jenaer Straße", leg: 3,
      waypointsToNext: [
        { lat: 50.9790397, lon: 11.3437054 },
        { lat: 50.9794654, lon: 11.3437525 },
        { lat: 50.9796726, lon: 11.34244 },
        { lat: 50.9801801, lon: 11.3404273 },
      ] },
    { id: "ejbw_nw", name: "EJBW (NW)", lat: 50.9812647, lon: 11.3378574, dirX: -0.829, dirZ: -0.5593, streetHint: "Jenaer Straße", dest: "2  Shakespearestr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "EJBW / Jenaer Straße", leg: 3,
      waypointsToNext: [
        { lat: 50.9817093, lon: 11.3367973 },
        { lat: 50.982222, lon: 11.3357361 },
        { lat: 50.9829287, lon: 11.3345583 },
        { lat: 50.9842229, lon: 11.3335785 },
        { lat: 50.9848002, lon: 11.3324112 },
        { lat: 50.9852751, lon: 11.3311636 },
        { lat: 50.9850823, lon: 11.3308416 },
        { lat: 50.9849262, lon: 11.3303415 },
      ] },
    { id: "friedensstr_w", name: "Friedensstr. (W)", lat: 50.9847011, lon: 11.3291036, dirX: -0.9536, dirZ: 0.3011, streetHint: "Friedensstraße", dest: "2  Shakespearestr.", wheelchair: false, npcs: 2, isTerminus: false, stopDbName: "Friedensstraße", leg: 3,
      waypointsToNext: [
        { lat: 50.9845204, lon: 11.3283912 },
        { lat: 50.9844507, lon: 11.3273333 },
        { lat: 50.9843156, lon: 11.325886 },
        { lat: 50.9838449, lon: 11.3258368 },
      ] },
  ];

  const BUS_SEAT_SLOTS = [
    { x: 0.76, z: 3.20 }, { x: -0.76, z: 3.20 }, { x: 0.76, z: 2.20 }, { x: -0.76, z: 2.20 },
    { x: 0.76, z: -0.70 }, { x: -0.76, z: -1.10 }, { x: 0.76, z: -1.70 }, { x: -0.76, z: -2.10 },
    { x: 0.76, z: -2.70 }, { x: 0.76, z: -3.70 }, { x: 0.76, z: -4.70 }, { x: -0.76, z: -4.90 },
    { x: -0.52, z: -5.45 }, { x: 0.52, z: -5.45 },
  ];
  const BUS_WHEELCHAIR_BAY = { x: 0.48, z: 0.55 };

  function buildLinie2Polyline(stops, llToXZ, isBlocked) {
    if (!stops.length) return [];

    // Step 1: Assemble authoritative closed loop directly from the 19 user-placed stops + exact street waypoints
    // (Applied identically whether OSM roads are loaded or not!)
    const rawCenterline = [];
    for (let i = 0; i < stops.length; i++) {
      const s = stops[i];
      const prev = rawCenterline[rawCenterline.length - 1];
      if (!prev || Math.hypot(s.roadX - prev.x, s.roadZ - prev.z) >= 0.35) {
        rawCenterline.push({ x: s.roadX, z: s.roadZ, width: s.roadWidth || 7.4, oneway: '', stop: s });
      } else {
        prev.stop = s;
      }
      const wps = s.waypointsToNext || [];
      for (let j = 0; j < wps.length; j++) {
        const [wx, wz] = llToXZ(wps[j].lat, wps[j].lon);
        const last = rawCenterline[rawCenterline.length - 1];
        if (last && Math.hypot(wx - last.x, wz - last.z) < 0.5) continue;
        rawCenterline.push({ x: wx, z: wz, width: 7.4, oneway: '', stop: null });
      }
    }
    while (rawCenterline.length > 2) {
      const first = rawCenterline[0], last = rawCenterline[rawCenterline.length - 1];
      if (!last.stop && Math.hypot(last.x - first.x, last.z - first.z) < 0.5) rawCenterline.pop();
      else break;
    }

    if (rawCenterline.length < 2) return [];

    // Step 2: Smoothly fillet sharp non-stop corners & insert clean 180° turnaround arc only at reversal termini (Shakespearestr.)
    const filleted = [];
    const rn = rawCenterline.length;
    for (let i = 0; i < rn; i++) {
      const pPrev = rawCenterline[(i - 1 + rn) % rn];
      const pCur  = rawCenterline[i];
      const pNext = rawCenterline[(i + 1) % rn];
      const v1x = pCur.x - pPrev.x, v1z = pCur.z - pPrev.z;
      const v2x = pNext.x - pCur.x, v2z = pNext.z - pCur.z;
      const l1 = Math.hypot(v1x, v1z), l2 = Math.hypot(v2x, v2z);

      if (l1 > 1.2 && l2 > 1.2) {
        const dot = (v1x * v2x + v1z * v2z) / (l1 * l2);
        if (dot <= -0.78) {
          // 180° terminus reversal (e.g. Shakespearestraße): keep exact stop on arrival, then swing smoothly around open side
          const ux = v1x / l1, uz = v1z / l1;
          const leftX = Math.cos(Math.atan2(ux, uz)), leftZ = -Math.sin(Math.atan2(ux, uz));
          const loopR = 4.2;
          const buildArc = (sideSign) => {
            const pts = [];
            let blocked = 0;
            for (let k = 1; k <= 5; k++) {
              const ang = (k / 6) * Math.PI;
              const lx = pCur.x + ux * (Math.sin(ang) * loopR) + leftX * sideSign * ((1 - Math.cos(ang)) * loopR * 0.65);
              const lz = pCur.z + uz * (Math.sin(ang) * loopR) + leftZ * sideSign * ((1 - Math.cos(ang)) * loopR * 0.65);
              if (isBlocked(lx, lz, BUS_HALF_W)) blocked++;
              else pts.push({ x: lx, z: lz, width: pCur.width, oneway: '', stop: null });
            }
            return { pts, blocked };
          };
          const leftArc = buildArc(1);
          const bestArc = leftArc.blocked === 0 ? leftArc : (() => {
            const rightArc = buildArc(-1);
            return rightArc.blocked < leftArc.blocked ? rightArc : leftArc;
          })();
          filleted.push(pCur);
          for (const ap of bestArc.pts) filleted.push(ap);
          continue;
        }
        if (!pCur.stop && dot < 0.90) {
          const trim = Math.min(5.0, l1 * 0.38, l2 * 0.38);
          const ax = pCur.x - (v1x / l1) * trim, az = pCur.z - (v1z / l1) * trim;
          const bx = pCur.x + (v2x / l2) * trim, bz = pCur.z + (v2z / l2) * trim;
          const segs = 4;
          for (let k = 0; k <= segs; k++) {
            const t = k / segs, mt = 1 - t;
            const qx = mt * mt * ax + 2 * mt * t * pCur.x + t * t * bx;
            const qz = mt * mt * az + 2 * mt * t * pCur.z + t * t * bz;
            filleted.push({ x: qx, z: qz, width: pCur.width, oneway: '', stop: null });
          }
          continue;
        }
      }
      filleted.push(pCur);
    }

    // Step 3: Uniform 2.0 m resampling around the closed loop (guaranteeing each of the 19 stops appears ONCE!)
    const uniform = [];
    const fn = filleted.length;
    for (let i = 0; i < fn; i++) {
      const a = filleted[i], b = filleted[(i + 1) % fn];
      const d = Math.hypot(b.x - a.x, b.z - a.z);
      if (d < 0.05) {
        if (b.stop && uniform.length) uniform[uniform.length - 1].stop = b.stop;
        continue;
      }
      const sub = Math.max(1, Math.round(d / 2.0));
      for (let k = 1; k <= sub; k++) {
        const f = k / sub;
        const stopMeta = (k === sub) ? b.stop : null;
        uniform.push({
          x: a.x + (b.x - a.x) * f,
          z: a.z + (b.z - a.z) * f,
          width: 7.4,
          oneway: '',
          stop: stopMeta,
        });
      }
    }

    // Step 4: Keep exact user-placed path (ZERO artificial lane shift), compute exact tangents & curvature speed profile
    const un = uniform.length;
    const route = new Array(un);
    for (let i = 0; i < un; i++) {
      route[i] = {
        x: uniform[i].x,
        z: uniform[i].z,
        yaw: 0,
        roadWidth: 7.4,
        laneShift: 0,
        maxSpeed: 10.8,
        stop: uniform[i].stop,
      };
    }

    for (let i = 0; i < un; i++) {
      const p0 = route[(i - 1 + un) % un];
      const p1 = route[i];
      const p2 = route[(i + 1) % un];
      let tx = p2.x - p0.x, tz = p2.z - p0.z;
      if (Math.hypot(tx, tz) < 0.01) { tx = p2.x - p1.x; tz = p2.z - p1.z; }
      p1.yaw = Math.atan2(tx, tz);
    }
    for (let i = 0; i < un; i++) {
      const pPrev = route[(i - 2 + un) % un];
      const pNext = route[(i + 2) % un];
      let dYaw = pNext.yaw - pPrev.yaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      const ds = Math.max(1.0, Math.hypot(pNext.x - pPrev.x, pNext.z - pPrev.z));
      const kappa = Math.abs(dYaw) / ds;
      // Lateral acceleration cap ~1.45 m/s² for smooth city-bus cornering
      let vMax = kappa > 0.008 ? Math.sqrt(1.45 / kappa) : 10.8;
      vMax = Math.max(3.4, Math.min(10.8, vMax));
      if (route[i].stop) vMax = Math.min(vMax, 2.2);
      route[i].maxSpeed = vMax;
    }
    // Propagate smooth deceleration ramps backward around the loop (2 passes for wrap-around)
    for (let pass = 0; pass < 2; pass++) {
      for (let i = un - 1; i >= 0; i--) {
        const cur = route[i], nxt = route[(i + 1) % un];
        const ds = Math.hypot(nxt.x - cur.x, nxt.z - cur.z);
        const allowed = Math.sqrt(nxt.maxSpeed * nxt.maxSpeed + 2 * 1.95 * ds);
        if (allowed < cur.maxSpeed) cur.maxSpeed = allowed;
      }
    }

    return route;
  }

  // Integrate the rear axle along a circular arc, then recover the model origin.
  function advanceVehicle(vehicle, distance, wheelbase, rearZ) {
    const turn = distance * Math.tan(vehicle.steerAngle) / wheelbase;
    const half = turn / 2;
    const heading = vehicle.yaw + half;
    const chord = half === 0 ? distance : distance * Math.sin(half) / half;
    const lateral = -2 * rearZ * Math.sin(half);
    return {
      x: vehicle.x + chord * Math.sin(heading) + lateral * Math.cos(heading),
      z: vehicle.z + chord * Math.cos(heading) - lateral * Math.sin(heading),
      yaw: vehicle.yaw + turn
    };
  }
  function routePointPassed(vehicle, point) {
    return (point.x - vehicle.x) * Math.sin(vehicle.yaw) +
      (point.z - vehicle.z) * Math.cos(vehicle.yaw) < 0;
  }
  global.weimarRoutePointPassed = routePointPassed;
  global.advanceWeimarVehicle = advanceVehicle;

  global.WeimarBus = {
    create: createWeimarLinienbus,
    createDefaultStops: () => JSON.parse(JSON.stringify(DEFAULT_LINIE2_STOPS)),
    buildLinie2Polyline,
    BUS_LENGTH, BUS_WIDTH, BUS_HEIGHT, BUS_WHEELBASE, BUS_FRONT_AXLE_Z, BUS_REAR_AXLE_Z,
    BUS_HALF_W, BUS_HALF_L, BUS_SEAT_SLOTS, BUS_WHEELCHAIR_BAY
  };

  global.WEIMAR_VEHICLE_DEFAULTS = DEFAULT_VEHICLES;
  global.WEIMAR_CARRIAGE_DEFS = WEIMAR_CARRIAGE_DEFS;
  global.createWeimarVehicleFleet = createWeimarVehicleFleet;
})(typeof window !== 'undefined' ? window : globalThis);
