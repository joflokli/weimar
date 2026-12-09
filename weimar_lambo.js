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
