/*
 * Weimar 3D — Historische & Motorisierte Kutschen (weimar_carriages.js)
 * ---------------------------------------------------------------------------
 * 4 fotorealistisch nachempfundene Weimarer Kutschen-Modelle, jeweils in
 * ZWEI umschaltbaren Modi (Zweispänner-Pferdekutsche & E-Kutsche motorisiert),
 * platziert an 8 historischen Weimarer Standorten (4x Pferd, 4x Motorisiert):
 *
 *   1. Eisfeld 12 (Sächsischer Hof)    — Sächsischer-Hof Victoria   [Motorisiert · WE MV 63]
 *   2. Schloss Belvedere               — Weimarer Kremser           [Pferdekutsche]
 *   3. Goethes Gartenhaus (Ilmpark)    — Weimarer Gala-Landauer     [Pferdekutsche]
 *   4. Goethes Wohnhaus (Frauenplan)   — Goethes Reisekutsche       [Pferdekutsche]
 *   5. Markt (Marktplatz)              — Weimarer Gala-Landauer     [Motorisiert · WE KL 18]
 *   6. Theaterplatz                    — Weimarer Kremser           [Motorisiert · WE KR 24]
 *   7. Stadtschloss (Burgplatz)        — Sächsischer-Hof Victoria   [Pferdekutsche]
 *   8. Anna Amalia Bibliothek          — Goethes Reisekutsche       [Motorisiert · WE AA 07]
 *
 * 100 % prozedural in Three.js gebaut (keine externen Assets).
 */
(function (global) {
  'use strict';

  // ===========================================================================
  // 1. 8 Weimarer Standorte & Fahrzeug-Definitionen (kompatibel zu cars.js)
  // ===========================================================================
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
        maxSpeed: 8.8,      // ~31 km/h (E-Kutsche)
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
      maxSpeed: 6.4,        // ~23 km/h (Trab)
      maxReverse: 1.6,
      lateralGrip: 3.8,
      maxSteer: 0.50,
      steerRate: 1.25,
      steerReturn: 1.95
    };
  }

  const WHEEL_NODES = {
    fl: ['wheel_fl'],
    fr: ['wheel_fr'],
    rl: ['wheel_rl'],
    rr: ['wheel_rr']
  };

  const WEIMAR_CARRIAGE_DEFS = [
    {
      id: 'carriage_victoria_eisfeld',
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
      dimensions: { length: 3.35, width: 1.58, height: 2.15, wheelbase: 1.98, track: 1.46 },
      physics: makeCarriagePhysics('motorized', 780),
      wheelNodes: WHEEL_NODES,
      camera: { x: 0.0, y: 1.94, z: 0.92 },
      passengerCamera: { x: 0.0, y: 1.68, z: -0.58 },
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
      dimensions: { length: 3.95, width: 1.68, height: 2.48, wheelbase: 2.38, track: 1.52 },
      physics: makeCarriagePhysics('horse', 960),
      wheelNodes: WHEEL_NODES,
      camera: { x: 0.0, y: 2.04, z: 1.24 },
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
      wheelNodes: WHEEL_NODES,
      camera: { x: 0.0, y: 2.02, z: 0.96 },
      passengerCamera: { x: 0.0, y: 1.58, z: -0.62 },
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
      dimensions: { length: 3.72, width: 1.64, height: 2.28, wheelbase: 2.24, track: 1.50 },
      physics: makeCarriagePhysics('horse', 910),
      wheelNodes: WHEEL_NODES,
      camera: { x: 0.0, y: 2.04, z: 1.05 },
      passengerCamera: { x: 0.0, y: 1.66, z: -0.54 },
      fixedLocation: { lat: 50.9774, lon: 11.3289, yaw: 0.72 }
    },
    {
      id: 'carriage_landauer_markt',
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
      wheelNodes: WHEEL_NODES,
      camera: { x: 0.0, y: 2.02, z: 0.96 },
      passengerCamera: { x: 0.0, y: 1.58, z: -0.62 },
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
      dimensions: { length: 3.95, width: 1.68, height: 2.48, wheelbase: 2.38, track: 1.52 },
      physics: makeCarriagePhysics('motorized', 960),
      wheelNodes: WHEEL_NODES,
      camera: { x: 0.0, y: 2.04, z: 1.24 },
      passengerCamera: { x: 0.34, y: 1.72, z: -0.35 },
      fixedLocation: { lat: 50.9795, lon: 11.3250, yaw: 0.25 }
    },
    {
      id: 'carriage_victoria_schloss',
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
      dimensions: { length: 3.35, width: 1.58, height: 2.15, wheelbase: 1.98, track: 1.46 },
      physics: makeCarriagePhysics('horse', 780),
      wheelNodes: WHEEL_NODES,
      camera: { x: 0.0, y: 1.94, z: 0.92 },
      passengerCamera: { x: 0.0, y: 1.68, z: -0.58 },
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
      dimensions: { length: 3.72, width: 1.64, height: 2.28, wheelbase: 2.24, track: 1.50 },
      physics: makeCarriagePhysics('motorized', 910),
      wheelNodes: WHEEL_NODES,
      camera: { x: 0.0, y: 2.04, z: 1.05 },
      passengerCamera: { x: 0.0, y: 1.66, z: -0.54 },
      fixedLocation: { lat: 50.9788, lon: 11.3320, yaw: -0.62 }
    }
  ];

  // Kuratierte Weimarer Stadtrundfahrt-Route fuer den Fahrgast-Modus
  const WEIMAR_SIGHTSEEING_ROUTE = [
    { name: 'Marktplatz', lat: 50.9795, lon: 11.3297 },
    { name: 'Eisfeld / Sächsischer Hof', lat: 50.980635, lon: 11.328712 },
    { name: 'Herderplatz', lat: 50.9808, lon: 11.3296 },
    { name: 'Stadtschloss / Burgplatz', lat: 50.9802, lon: 11.3313 },
    { name: 'Platz der Demokratie (Anna Amalia)', lat: 50.9788, lon: 11.3320 },
    { name: 'Ilmpark / Sternbrücke', lat: 50.9776, lon: 11.3346 },
    { name: 'Goethes Gartenhaus', lat: 50.9761, lon: 11.3369 },
    { name: 'Ackerwand / Parkrand', lat: 50.9765, lon: 11.3318 },
    { name: 'Frauenplan (Goethes Wohnhaus)', lat: 50.9774, lon: 11.3289 },
    { name: 'Schillerstraße', lat: 50.9785, lon: 11.3270 },
    { name: 'Theaterplatz', lat: 50.9795, lon: 11.3250 },
    { name: 'Goetheplatz', lat: 50.9804, lon: 11.3266 }
  ];

  // ===========================================================================
  // 2. Prozedurale Canvas-Texturen (Holz, Leder, Fell, Fransen, Wappen, Schilder)
  // ===========================================================================
  function makeCanvasTex(THREE, w, h, draw, repeatX, repeatY, alpha) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (ctx) draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    if ((repeatX && repeatX !== 1) || (repeatY && repeatY !== 1)) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX || 1, repeatY || 1);
    }
    if (alpha) tex.needsUpdate = true;
    return tex;
  }

  function makeWoodPlankTex(THREE, baseColor, grainColor, planks) {
    return makeCanvasTex(THREE, 256, 256, (ctx, w, h) => {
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

  function makeTuftedLeatherTex(THREE, baseHex, shadowHex) {
    return makeCanvasTex(THREE, 256, 256, (ctx, w, h) => {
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
          // Button dimple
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

  function makeSheepskinTex(THREE) {
    return makeCanvasTex(THREE, 128, 128, (ctx, w, h) => {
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

  function makePlateTex(THREE, text) {
    return makeCanvasTex(THREE, 256, 58, (ctx, w, h) => {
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
      ctx.font = 'bold 31px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(text || 'WE MV 63', 144, 41);
    });
  }

  function makePlaqueTex(THREE, line1, line2) {
    return makeCanvasTex(THREE, 256, 128, (ctx, w, h) => {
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
    }, 1, 1, true);
  }

  function makeValanceTex(THREE) {
    return makeCanvasTex(THREE, 256, 64, (ctx, w, h) => {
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
    }, 4, 1, true);
  }

  // ===========================================================================
  // 3. Geometrie-Hilfsfunktionen (Speichenräder, Bögen, Extrusions-Seiten)
  // ===========================================================================
  function createBuilder(THREE) {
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
      const tireThick = 0.036;
      const rimWidth = 0.068;

      // Rubber / iron outer tire ring
      const tireGeo = new THREE.TorusGeometry(radius - tireThick * 0.5, tireThick * 0.65, 10, 28);
      tireGeo.rotateY(Math.PI / 2);
      addMesh(spinGroup, tireGeo, tireMat, 0, 0, 0);

      // Wooden felloe inner rim
      const felloeGeo = new THREE.TorusGeometry(radius - tireThick * 1.35, 0.024, 8, 28);
      felloeGeo.rotateY(Math.PI / 2);
      addMesh(spinGroup, felloeGeo, felloeMat, 0, 0, 0);

      // Central wooden nave hub + brass/chrome end cap
      addMesh(spinGroup, new THREE.CylinderGeometry(0.068, 0.074, rimWidth * 1.9, 14), hubMat, 0, 0, 0, 0, 0, Math.PI / 2);
      addMesh(spinGroup, new THREE.CylinderGeometry(0.044, 0.056, 0.055, 14), chromeMat, side * (rimWidth * 1.1), 0, 0, 0, 0, Math.PI / 2, false);

      // Radial wooden spokes (slightly dished outward toward hub for authenticity)
      const count = spokeCount || 12;
      const spokeLen = radius - tireThick * 1.5 - 0.05;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const cy = Math.cos(ang) * (spokeLen * 0.5 + 0.04);
        const cz = Math.sin(ang) * (spokeLen * 0.5 + 0.04);
        addMesh(
          spinGroup,
          new THREE.CylinderGeometry(0.011, 0.015, spokeLen, 6),
          spokeMat,
          side * 0.008,
          cy,
          cz,
          ang,
          0,
          0,
          false
        );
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
      const g1 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(topPts), 12, 0.014, 6, false);
      const g2 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(botPts), 12, 0.014, 6, false);
      addMesh(parent, g1, mat, x, y, z, 0, 0, 0, false);
      addMesh(parent, g2, mat, x, y, z, 0, 0, 0, false);
    }

    function buildCSpring(parent, x, y, z, dirZ, radius, mat, strapMat) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const ang = -Math.PI * 0.32 + t * Math.PI * 1.18;
        pts.push(new THREE.Vector3(
          0,
          Math.sin(ang) * radius + radius * 0.42,
          dirZ * (Math.cos(ang) * radius * 0.72)
        ));
      }
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.022, 8, false);
      addMesh(parent, geo, mat, x, y, z);
      // Leather suspension strap connecting C-spring tip down to body bracket
      const topTip = pts[pts.length - 1];
      addMesh(parent, new THREE.BoxGeometry(0.036, 0.28, 0.018), strapMat, x, y + topTip.y - 0.14, z + topTip.z - dirZ * 0.06, dirZ * 0.22, 0, 0, false);
    }

    function buildCoachLantern(parent, x, y, z, frameMat, glassMat, brassMat) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      parent.add(g);
      // Bracket arm
      addMesh(g, new THREE.CylinderGeometry(0.011, 0.011, 0.14, 6), frameMat, 0, -0.09, 0, 0, 0, 0, false);
      // Lantern body glass + 4 brass/iron corner posts
      addMesh(g, new THREE.BoxGeometry(0.11, 0.16, 0.11), glassMat, 0, 0.02, 0, 0, 0, 0, false);
      for (const sx of [-0.056, 0.056]) {
        for (const sz of [-0.056, 0.056]) {
          addMesh(g, new THREE.BoxGeometry(0.014, 0.175, 0.014), frameMat, sx, 0.02, sz, 0, 0, 0, false);
        }
      }
      // Tiered Victorian hood + finial
      addMesh(g, new THREE.ConeGeometry(0.088, 0.075, 4), frameMat, 0, 0.135, 0, 0, Math.PI * 0.25, 0, false);
      addMesh(g, new THREE.SphereGeometry(0.022, 8, 8), brassMat, 0, 0.185, 0, 0, 0, 0, false);
      // Bottom drop finial
      addMesh(g, new THREE.ConeGeometry(0.042, 0.065, 8), frameMat, 0, -0.09, 0, Math.PI, 0, 0, false);
      return g;
    }

    return { reg, addMesh, buildSideExtrude, buildSpokedWheel, buildEllipticSpring, buildCSpring, buildCoachLantern, disposables };
  }

  // ===========================================================================
  // 4. Zweispänner Pferdegespann (2 artikulierte Warmblüter + Deichsel + Geschirr)
  // ===========================================================================
  function buildHorseTeam(THREE, B, frontAxleZ, coachmanHandPos, woodMat, ironMat, leatherMat, brassMat) {
    const horsePivot = new THREE.Group();
    horsePivot.name = 'CarriageHorseTeam';
    horsePivot.position.set(0, 0, frontAxleZ);

    const horses = [];

    // Central wooden Deichsel (pole) extending forward from front axle
    B.addMesh(horsePivot, new THREE.CylinderGeometry(0.028, 0.040, 2.75, 10), woodMat, 0, 0.62, 1.38, Math.PI / 2, 0, 0);
    // Brass pole tip + neck-yoke crossbar
    B.addMesh(horsePivot, new THREE.CylinderGeometry(0.032, 0.032, 0.14, 10), brassMat, 0, 0.62, 2.72, Math.PI / 2, 0, 0, false);
    B.addMesh(horsePivot, new THREE.CylinderGeometry(0.016, 0.016, 1.06, 8), ironMat, 0, 0.94, 2.52, 0, 0, Math.PI / 2, false);
    // Spielwaage (main evener bar) + two Ortscheite (whiffletrees)
    B.addMesh(horsePivot, new THREE.BoxGeometry(1.38, 0.042, 0.06), woodMat, 0, 0.56, 0.42);
    for (const sx of [-0.56, 0.56]) {
      B.addMesh(horsePivot, new THREE.BoxGeometry(0.48, 0.032, 0.042), woodMat, sx, 0.56, 0.54);
      // Leather trace straps from whiffletree to horse collar
      for (const tx of [-0.21, 0.21]) {
        B.addMesh(horsePivot, new THREE.BoxGeometry(0.018, 0.024, 1.56), leatherMat, sx + tx, 0.94, 1.36, -0.34, 0, 0, false);
      }
    }

    function buildSingleHorse(sideX, coatHex, sockFlags, hasBlaze) {
      const hRoot = new THREE.Group();
      hRoot.position.set(sideX, 0, 1.62);
      horsePivot.add(hRoot);

      const coatMat = B.reg(new THREE.MeshPhysicalMaterial({
        color: coatHex,
        roughness: 0.42,
        metalness: 0.05,
        clearcoat: 0.35,
        clearcoatRoughness: 0.42
      }));
      const darkHairMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x110e0d, roughness: 0.85 }));
      const sockMat = B.reg(new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.65 }));
      const hoofMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.55, metalness: 0.12 }));

      // Body group (bobs gently with stride)
      const bodyGrp = new THREE.Group();
      bodyGrp.position.set(0, 1.24, 0);
      hRoot.add(bodyGrp);

      // Sculpted barrel torso + muscular chest + rounded haunches
      const barrel = B.addMesh(bodyGrp, new THREE.CapsuleGeometry(0.27, 0.78, 8, 14), coatMat, 0, 0.0, 0.0, Math.PI / 2, 0, 0);
      barrel.scale.set(0.92, 1.0, 1.06);
      B.addMesh(bodyGrp, new THREE.SphereGeometry(0.285, 14, 12), coatMat, 0, 0.03, 0.42);  // chest/withers
      B.addMesh(bodyGrp, new THREE.SphereGeometry(0.28, 14, 12), coatMat, 0, 0.05, -0.44);  // croup/rump
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.22, 0.14, 0.28), coatMat, 0, 0.21, 0.38);  // withers ridge

      // Full black leather harness: breast-collar, saddle pad/girth, crupper & brass rings
      B.addMesh(bodyGrp, new THREE.TorusGeometry(0.275, 0.034, 8, 18), leatherMat, 0, 0.02, 0.08, 0, Math.PI / 2, 0, false); // girth
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.56, 0.08, 0.12), leatherMat, 0, 0.04, 0.63, 0.18, 0, 0, false); // breast-collar
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.06, 0.03, 0.94), leatherMat, 0, 0.29, -0.06, 0, 0, 0, false); // back strap
      for (const rs of [-0.28, 0.28]) {
        B.addMesh(bodyGrp, new THREE.TorusGeometry(0.028, 0.007, 6, 12), brassMat, rs, 0.16, 0.48, 0, Math.PI / 2, 0, false);
        B.addMesh(bodyGrp, new THREE.TorusGeometry(0.024, 0.006, 6, 12), brassMat, rs, 0.24, 0.08, 0, Math.PI / 2, 0, false);
      }

      // Arched neck + sculpted head + ears + mane + blinkered bridle
      const neckPivot = new THREE.Group();
      neckPivot.position.set(0, 0.14, 0.50);
      bodyGrp.add(neckPivot);

      B.addMesh(neckPivot, new THREE.CylinderGeometry(0.115, 0.195, 0.64, 12), coatMat, 0, 0.24, 0.16, 0.54, 0, 0);
      // Flowing dark crest mane
      for (let m = 0; m < 5; m++) {
        B.addMesh(
          neckPivot,
          new THREE.BoxGeometry(0.065, 0.14, 0.11),
          darkHairMat,
          0.025,
          0.14 + m * 0.105,
          0.01 + m * 0.055,
          0.54,
          0,
          0.08,
          false
        );
      }
      // Head group
      const headGrp = new THREE.Group();
      headGrp.position.set(0, 0.52, 0.34);
      headGrp.rotation.x = 0.44;
      neckPivot.add(headGrp);

      B.addMesh(headGrp, new THREE.BoxGeometry(0.165, 0.19, 0.26), coatMat, 0, 0.0, 0.04); // skull/jaw
      B.addMesh(headGrp, new THREE.CylinderGeometry(0.062, 0.092, 0.30, 10), coatMat, 0, -0.05, 0.23, Math.PI / 2 - 0.12, 0, 0); // muzzle
      B.addMesh(headGrp, new THREE.SphereGeometry(0.066, 10, 8), coatMat, 0, -0.07, 0.37); // nose
      if (hasBlaze) {
        B.addMesh(headGrp, new THREE.BoxGeometry(0.044, 0.015, 0.16), sockMat, 0, 0.095, 0.12, 0.18, 0, 0, false);
      }
      // Alert triangular ears
      for (const es of [-0.062, 0.062]) {
        B.addMesh(headGrp, new THREE.ConeGeometry(0.028, 0.115, 6), coatMat, es, 0.135, -0.03, -0.18, 0, -es * 1.4, false);
        // Blinkers (Scheuklappen) + brass rosette
        B.addMesh(headGrp, new THREE.BoxGeometry(0.018, 0.085, 0.085), leatherMat, es * 1.55, 0.035, 0.09, 0, 0, 0, false);
        B.addMesh(headGrp, new THREE.CylinderGeometry(0.016, 0.016, 0.012, 10), brassMat, es * 1.62, 0.08, 0.03, 0, 0, Math.PI / 2, false);
      }
      // Noseband & cheek straps
      B.addMesh(headGrp, new THREE.TorusGeometry(0.074, 0.012, 6, 14), leatherMat, 0, -0.055, 0.28, 0, 0, 0, false);
      B.addMesh(headGrp, new THREE.TorusGeometry(0.096, 0.011, 6, 14), leatherMat, 0, 0.02, 0.05, 0, 0, 0, false);
      // Small crimson festive rosette on browband (matching Weimar Gala photo!)
      B.addMesh(headGrp, new THREE.SphereGeometry(0.022, 8, 8), B.reg(new THREE.MeshStandardMaterial({ color: 0xa41c28, roughness: 0.5 })), Math.sign(sideX) * 0.095, 0.09, 0.02, 0, 0, 0, false);

      // Flowing tail
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.12, -0.68);
      bodyGrp.add(tailPivot);
      B.addMesh(tailPivot, new THREE.CylinderGeometry(0.038, 0.075, 0.68, 8), darkHairMat, 0, -0.32, -0.07, 0.24, 0, 0);
      B.addMesh(tailPivot, new THREE.ConeGeometry(0.072, 0.22, 8), darkHairMat, 0, -0.74, -0.14, Math.PI, 0, 0, false);

      // 4 Two-segment articulated legs (front L/R, rear L/R)
      const legConfigs = [
        { name: 'fl', x:  0.155, z:  0.46, isFront: true,  phase: 0.0,            sock: sockFlags[0] },
        { name: 'fr', x: -0.155, z:  0.46, isFront: true,  phase: Math.PI,        sock: sockFlags[1] },
        { name: 'rl', x:  0.160, z: -0.46, isFront: false, phase: Math.PI * 0.95, sock: sockFlags[2] },
        { name: 'rr', x: -0.160, z: -0.46, isFront: false, phase: Math.PI * 1.95, sock: sockFlags[3] }
      ];
      const legs = [];
      for (const lc of legConfigs) {
        const hip = new THREE.Group();
        hip.position.set(lc.x, -0.12, lc.z);
        bodyGrp.add(hip);

        // Upper thigh / shoulder
        B.addMesh(
          hip,
          new THREE.CylinderGeometry(lc.isFront ? 0.078 : 0.096, 0.056, 0.56, 10),
          coatMat,
          0,
          -0.26,
          0
        );

        // Knee / hock joint -> lower cannon + fetlock + hoof
        const knee = new THREE.Group();
        knee.position.set(0, -0.52, 0);
        hip.add(knee);

        B.addMesh(knee, new THREE.SphereGeometry(0.052, 8, 8), coatMat, 0, 0, 0, 0, 0, 0, false);
        B.addMesh(knee, new THREE.CylinderGeometry(0.044, 0.036, 0.44, 8), lc.sock ? sockMat : coatMat, 0, -0.22, 0);
        // Fetlock + sloped pastern + hoof touching ground (total leg height ~1.12m from hip at y=1.12 -> y=0)
        B.addMesh(knee, new THREE.SphereGeometry(0.042, 8, 8), lc.sock ? sockMat : coatMat, 0, -0.45, 0.015, 0, 0, 0, false);
        B.addMesh(knee, new THREE.CylinderGeometry(0.044, 0.056, 0.11, 10), hoofMat, 0, -0.54, 0.03);

        legs.push({ hip, knee, isFront: lc.isFront, phase: lc.phase });
      }

      // Leather reins stretching from horse bit back to coachman's hands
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

    // Left: Rich dark bay warmblood; Right: Glossy black warmblood with star blaze
    buildSingleHorse( 0.55, 0x3b2114, [false, false, true, true], false);
    buildSingleHorse(-0.55, 0x161414, [false, true, true, false], true);

    return { horsePivot, horses };
  }

  // ===========================================================================
  // 5. Uniformierter Weimarer Kutscher (Zylinder, Gehrock/Weste, Zügel/Lenkrad)
  // ===========================================================================
  function buildCoachman(THREE, B, seatPos, style) {
    const grp = new THREE.Group();
    grp.name = 'CarriageCoachman';
    grp.position.set(seatPos.x, seatPos.y, seatPos.z);

    let coatHex = 0x5c1828;    // Weimar gala burgundy
    let hatHex = 0x7c7a74;     // Classic grey Weimar top hat
    let vestHex = 0x1a1c22;
    let sleeveHex = 0x5c1828;
    if (style === 'saechsischer_hof') {
      coatHex = 0x343c48;      // Dark grey waistcoat (matching Photo 1!)
      sleeveHex = 0xd8e0ec;    // Light plaid/collared shirt sleeves
      hatHex = 0x9b8f7e;       // Warm taupe-grey top hat
      vestHex = 0x262d38;
    } else if (style === 'forest_park') {
      coatHex = 0x223d2b;
      sleeveHex = 0x223d2b;
      hatHex = 0x6f6e68;
      vestHex = 0x18261d;
    } else if (style === 'classic_court') {
      coatHex = 0x1b202b;
      sleeveHex = 0x1b202b;
      hatHex = 0x18191d;
      vestHex = 0xc5a86b;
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

    // Seated torso + vest front + brass buttons + white cravat
    B.addMesh(grp, new THREE.BoxGeometry(0.36, 0.44, 0.22), coatMat, 0, 0.24, 0);
    B.addMesh(grp, new THREE.BoxGeometry(0.20, 0.36, 0.232), vestMat, 0, 0.24, 0.006, 0, 0, 0, false);
    B.addMesh(grp, new THREE.BoxGeometry(0.10, 0.09, 0.24), cravatMat, 0, 0.41, 0.01, 0, 0, 0, false);
    for (let b = 0; b < 3; b++) {
      B.addMesh(grp, new THREE.SphereGeometry(0.012, 6, 6), brassMat, 0, 0.16 + b * 0.08, 0.125, 0, 0, 0, false);
    }

    // Thighs, shins & tall riding boots resting on footboard
    for (const sx of [-0.11, 0.11]) {
      B.addMesh(grp, new THREE.BoxGeometry(0.13, 0.12, 0.38), breechesMat, sx, 0.04, 0.18);
      B.addMesh(grp, new THREE.CylinderGeometry(0.056, 0.052, 0.42, 10), bootMat, sx, -0.17, 0.34, 0.14, 0, 0);
      B.addMesh(grp, new THREE.BoxGeometry(0.10, 0.07, 0.18), bootMat, sx, -0.37, 0.40, 0, 0, 0, false);
    }

    // Arms reaching forward to reins / steering wheel
    const armsGroup = new THREE.Group();
    armsGroup.position.set(0, 0.38, 0.04);
    grp.add(armsGroup);
    for (const sx of [-0.21, 0.21]) {
      B.addMesh(armsGroup, new THREE.CylinderGeometry(0.052, 0.045, 0.36, 8), sleeveMat, sx, -0.08, 0.14, Math.PI * 0.38, -sx * 0.55, 0);
      B.addMesh(armsGroup, new THREE.SphereGeometry(0.042, 8, 8), skinMat, sx * 0.65, -0.14, 0.32, 0, 0, 0, false);
    }

    // Coachman whip (visible in horse mode only)
    const whipGroup = new THREE.Group();
    whipGroup.position.set(-0.14, 0.24, 0.36);
    grp.add(whipGroup);
    B.addMesh(whipGroup, new THREE.CylinderGeometry(0.005, 0.011, 1.45, 6), bootMat, -0.18, 0.58, 0.34, 0.48, 0, 0.28, false);

    // Head + Weimar top hat (Zylinder)
    B.addMesh(grp, new THREE.SphereGeometry(0.115, 14, 12), skinMat, 0, 0.58, 0.01);
    // Brim + ribbon + tall cylinder crown
    B.addMesh(grp, new THREE.CylinderGeometry(0.165, 0.165, 0.018, 18), hatMat, 0, 0.675, 0.01, -0.05, 0, 0);
    B.addMesh(grp, new THREE.CylinderGeometry(0.112, 0.108, 0.036, 16), hatBandMat, 0, 0.70, 0.01, -0.05, 0, 0, false);
    B.addMesh(grp, new THREE.CylinderGeometry(0.118, 0.106, 0.175, 16), hatMat, 0, 0.79, 0.005, -0.05, 0, 0);

    return { grp, armsGroup, whipGroup };
  }

  // ===========================================================================
  // 6. Gemeinsamer E-Kutsche-Motorisierungs-Bausatz (Lenkrad, Scheinwerfer, Hupe, Kennzeichen)
  // ===========================================================================
  function buildMotorizedKit(THREE, B, cfg, mats) {
    const motorGroup = new THREE.Group();
    motorGroup.name = 'CarriageMotorKit';

    // Front steering tie-rod + electric under-chassis drive unit
    B.addMesh(motorGroup, new THREE.CylinderGeometry(0.022, 0.022, cfg.frontTrack * 0.92, 8), mats.iron, 0, cfg.frontR, cfg.frontZ + 0.07, 0, 0, Math.PI / 2, false);
    B.addMesh(motorGroup, new THREE.BoxGeometry(0.54, 0.18, 0.44), mats.matteDark, 0, cfg.frontR + 0.06, cfg.frontZ - 0.12);

    // Steering column + wooden spoked steering wheel on coachman box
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

    // Twin round chrome vintage headlights + amber front corner markers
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

    // Brass coiled squeeze-bulb horn mounted on right dash side (matching Photo 1!)
    const hornX = -(cfg.headX || 0.56) - 0.06;
    const hornY = (cfg.headY || 0.98) + 0.42;
    const hornZ = (cfg.headZ || cfg.frontZ + 0.26) - 0.08;
    B.addMesh(motorGroup, new THREE.ConeGeometry(0.068, 0.18, 14, 1, true), mats.brass, hornX, hornY, hornZ + 0.08, Math.PI / 2, 0, 0, false);
    B.addMesh(motorGroup, new THREE.TorusGeometry(0.042, 0.012, 8, 14), mats.brass, hornX, hornY - 0.03, hornZ - 0.03, 0, Math.PI / 2, 0, false);
    B.addMesh(motorGroup, new THREE.SphereGeometry(0.038, 10, 8), mats.matteDark, hornX, hornY - 0.01, hornZ - 0.10, 0, 0, 0, false);

    // Side mirrors on tall black stalks (Photo 1 detail)
    for (const s of [-1, 1]) {
      B.addMesh(motorGroup, new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), mats.iron, s * (cfg.headX + 0.06), cfg.headY + 0.36, cfg.headZ - 0.18, 0, 0, 0, false);
      B.addMesh(motorGroup, new THREE.BoxGeometry(0.08, 0.14, 0.03), mats.matteDark, s * (cfg.headX + 0.09), cfg.headY + 0.48, cfg.headZ - 0.18, 0, 0, 0, false);
    }

    // Rear red tail & brake lights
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

    // Front & rear German Weimar license plates
    const plateTex = B.reg(makePlateTex(THREE, cfg.plate || 'WE MV 63'));
    const plateMat = B.reg(new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.42, metalness: 0.1 }));
    B.addMesh(motorGroup, new THREE.BoxGeometry(0.46, 0.11, 0.016), plateMat, 0, cfg.frontR * 0.92, cfg.frontZ + 0.44, 0, 0, 0, false);
    B.addMesh(motorGroup, new THREE.BoxGeometry(0.46, 0.11, 0.016), plateMat, 0, cfg.rearLightY - 0.16, cfg.rearLightZ - 0.01, 0, Math.PI, 0, false);

    return { motorGroup, steerWheel };
  }

  // ===========================================================================
  // 7. Gemeinsame Materialien & 4 Foto-Modelle
  // ===========================================================================
  function createCarriageMaterials(THREE, B) {
    const iron = B.reg(new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.42, metalness: 0.72 }));
    const matteDark = B.reg(new THREE.MeshStandardMaterial({ color: 0x191b1f, roughness: 0.78, metalness: 0.12 }));
    const chrome = B.reg(new THREE.MeshStandardMaterial({ color: 0xe6eaef, roughness: 0.16, metalness: 0.94 }));
    const brass = B.reg(new THREE.MeshStandardMaterial({ color: 0xd9ae48, roughness: 0.24, metalness: 0.88 }));
    const tireMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.88, metalness: 0.06 }));
    const oakTex = B.reg(makeWoodPlankTex(THREE, '#b98344', 'rgba(84,48,16,0.34)', 6));
    const oakWood = B.reg(new THREE.MeshStandardMaterial({ map: oakTex, color: 0xffffff, roughness: 0.48, metalness: 0.06 }));
    const darkWood = B.reg(new THREE.MeshStandardMaterial({ color: 0x2d1b12, roughness: 0.36, metalness: 0.08 }));
    const leatherBlack = B.reg(new THREE.MeshStandardMaterial({
      map: B.reg(makeTuftedLeatherTex(THREE, '#1c1d22', '#09090b')),
      roughness: 0.56,
      metalness: 0.08
    }));
    const leatherCrimson = B.reg(new THREE.MeshStandardMaterial({
      map: B.reg(makeTuftedLeatherTex(THREE, '#841926', '#3d070e')),
      roughness: 0.52,
      metalness: 0.06
    }));
    const leatherOchre = B.reg(new THREE.MeshStandardMaterial({
      map: B.reg(makeTuftedLeatherTex(THREE, '#c4963c', '#6e4e15')),
      roughness: 0.62,
      metalness: 0.04
    }));
    const sheepskin = B.reg(new THREE.MeshStandardMaterial({
      map: B.reg(makeSheepskinTex(THREE)),
      roughness: 0.95,
      metalness: 0.0
    }));
    const glassMat = B.reg(new THREE.MeshPhysicalMaterial({
      color: 0xc8dce6,
      roughness: 0.08,
      metalness: 0.08,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
      side: THREE.DoubleSide
    }));
    const headLight = B.reg(new THREE.MeshStandardMaterial({
      name: 'headlight_mat',
      color: 0xfff8e6,
      emissive: 0xffe8b4,
      emissiveIntensity: 0.25,
      roughness: 0.14
    }));
    const lanternGlass = B.reg(new THREE.MeshStandardMaterial({
      name: 'headlight_lantern_mat',
      color: 0xfff2cc,
      emissive: 0xffb84d,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      transparent: true,
      opacity: 0.86
    }));
    const tailLight = B.reg(new THREE.MeshStandardMaterial({
      name: 'tail_light_mat',
      color: 0xc21616,
      emissive: 0xff2218,
      emissiveIntensity: 0.45,
      roughness: 0.18
    }));
    const brakeLight = B.reg(new THREE.MeshStandardMaterial({
      name: 'brake_light_mat',
      color: 0x8e0e0e,
      emissive: 0xff2818,
      emissiveIntensity: 0.0,
      roughness: 0.18
    }));
    const amberLight = B.reg(new THREE.MeshStandardMaterial({
      name: 'amber_light_mat',
      color: 0xe68814,
      emissive: 0xff9a18,
      emissiveIntensity: 0.3,
      roughness: 0.2
    }));

    return {
      iron, matteDark, chrome, brass, tireMat, oakWood, darkWood,
      leatherBlack, leatherCrimson, leatherOchre, sheepskin, glassMat,
      headLight, lanternGlass, tailLight, brakeLight, amberLight
    };
  }

  function addCommonUndercarriage(THREE, B, bodyGrp, def, mats, spokeMat, felloeMat, spokeCount) {
    const wb = def.dimensions.wheelbase;
    const fz = wb * 0.5;
    const rz = -wb * 0.5;
    const tr = def.dimensions.track * 0.5;
    const ftr = tr * 0.94;
    const fr = def.frontWheelRadius || 0.44;
    const rr = def.rearWheelRadius || 0.56;

    // Front & rear steel axles
    B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.024, 0.024, ftr * 2.04, 10), mats.iron, 0, fr, fz, 0, 0, Math.PI / 2);
    B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.026, 0.026, tr * 2.04, 10), mats.iron, 0, rr, rz, 0, 0, Math.PI / 2);

    // Fifth-wheel steering turntable ring over front axle
    B.addMesh(bodyGrp, new THREE.TorusGeometry(0.32, 0.022, 8, 20), mats.iron, 0, fr + 0.16, fz, Math.PI / 2, 0, 0, false);

    // Twin longitudinal steel/wood undercarriage reach bars
    for (const sx of [-0.46, 0.46]) {
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.048, 0.056, wb + 0.36), mats.iron, sx, (fr + rr) * 0.5 + 0.06, 0);
      B.buildEllipticSpring(bodyGrp, sx * 1.18, fr + 0.15, fz, 0.72, 0.18, mats.iron);
      if (def.carriageModel !== 'berline') {
        B.buildEllipticSpring(bodyGrp, sx * 1.24, rr + 0.14, rz, 0.82, 0.20, mats.iron);
      }
    }

    // 4 spoked carriage wheels
    bodyGrp.add(B.buildSpokedWheel('fl',  ftr, fz, fr, spokeCount, spokeMat, felloeMat, mats.tireMat, spokeMat, mats.chrome));
    bodyGrp.add(B.buildSpokedWheel('fr', -ftr, fz, fr, spokeCount, spokeMat, felloeMat, mats.tireMat, spokeMat, mats.chrome));
    bodyGrp.add(B.buildSpokedWheel('rl',  tr,  rz, rr, spokeCount, spokeMat, felloeMat, mats.tireMat, spokeMat, mats.chrome));
    bodyGrp.add(B.buildSpokedWheel('rr', -tr,  rz, rr, spokeCount, spokeMat, felloeMat, mats.tireMat, spokeMat, mats.chrome));

    return { fz, rz, tr, ftr, fr, rr };
  }

  // --- MODEL 1: Sächsischer-Hof Victoria (Photo 1 — Deep Burgundy + Peephole Hood + Oak Dash) ---
  function buildVictoriaHof(THREE, B, bodyGrp, def, mats) {
    const burgundy = B.reg(new THREE.MeshPhysicalMaterial({
      color: 0x5c111b,
      roughness: 0.22,
      metalness: 0.18,
      clearcoat: 0.95,
      clearcoatRoughness: 0.10
    }));
    const hoodCanvas = B.reg(new THREE.MeshStandardMaterial({ color: 0x161619, roughness: 0.86, side: THREE.DoubleSide }));
    const hoodLining = B.reg(new THREE.MeshStandardMaterial({ color: 0x480e16, roughness: 0.78, side: THREE.DoubleSide }));

    const u = addCommonUndercarriage(THREE, B, bodyGrp, def, mats, burgundy, burgundy, 12);

    // Curved Victoria scalloped tub profile (low central step-through + high rear seat + raised front box)
    const sidePts = [
      [-1.18, 0.72], [-0.42, 0.64], [0.22, 0.64], [0.58, 0.84],
      [1.28, 0.90], [1.28, 1.38], [0.76, 1.38], [0.46, 1.18],
      [0.14, 0.84], [-0.30, 0.84], [-0.52, 1.24], [-1.22, 1.26]
    ];
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, B.buildSideExtrude(sidePts, 0.065, 0.012), burgundy, s * 0.57, 0, 0);
      // Curved black mudguard fenders over rear wheels with chrome rim strip
      const fPts = [];
      for (let i = 0; i <= 12; i++) {
        const a = -0.35 + (i / 12) * 2.15;
        fPts.push(new THREE.Vector3(0, u.rr + Math.sin(a) * (u.rr + 0.11), u.rz - Math.cos(a) * (u.rr + 0.11)));
      }
      B.addMesh(bodyGrp, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fPts), 14, 0.032, 6, false), mats.iron, s * 0.68, 0, 0);
      // Curved wrought-iron boarding stirrup step in waist
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.18, 0.025, 0.24), mats.iron, s * 0.66, 0.42, -0.10, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), mats.iron, s * 0.60, 0.55, -0.10, 0, 0, s * 0.22, false);
    }

    // Floor pan + rear seat deck + burgundy rear panel
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.16, 0.07, 2.38), mats.iron, 0, 0.66, 0.04);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.18, 0.58, 0.07), burgundy, 0, 0.98, -1.20);
    // Tufted black leather rear bench + backrest
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.08, 0.16, 0.56), mats.leatherBlack, 0, 0.96, -0.82);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.08, 0.52, 0.14), mats.leatherBlack, 0, 1.28, -1.08, -0.12, 0, 0);

    // Signature Victoria raised folding black canvas half-hood with burgundy inner lining & round brass peepholes!
    const hoodGrp = new THREE.Group();
    bodyGrp.add(hoodGrp);
    // Roof arch
    const roofGeo = new THREE.CylinderGeometry(0.62, 0.62, 1.18, 16, 1, true, -Math.PI * 0.36, Math.PI * 0.72);
    roofGeo.rotateZ(Math.PI / 2);
    B.addMesh(hoodGrp, roofGeo, hoodCanvas, 0, 1.56, -0.78);
    // Back curtain & side quarter curtains
    B.addMesh(hoodGrp, new THREE.BoxGeometry(1.20, 0.86, 0.045), hoodCanvas, 0, 1.62, -1.22, -0.08, 0, 0);
    for (const s of [-1, 1]) {
      B.addMesh(hoodGrp, new THREE.BoxGeometry(0.036, 0.80, 0.68), hoodCanvas, s * 0.60, 1.62, -0.88);
      B.addMesh(hoodGrp, new THREE.BoxGeometry(0.02, 0.74, 0.64), hoodLining, s * 0.575, 1.62, -0.88, 0, 0, 0, false);
      // Iconic round brass-rimmed side peephole window (Photo 1!)
      B.addMesh(hoodGrp, new THREE.TorusGeometry(0.085, 0.014, 8, 18), mats.brass, s * 0.62, 1.72, -0.92, 0, Math.PI / 2, 0, false);
      B.addMesh(hoodGrp, new THREE.CircleGeometry(0.078, 16), mats.glassMat, s * 0.622, 1.72, -0.92, 0, s * Math.PI / 2, 0, false);
      // Folding brass Landau/Victoria side stretchers
      B.addMesh(hoodGrp, new THREE.CylinderGeometry(0.010, 0.010, 0.52, 6), mats.brass, s * 0.63, 1.48, -0.62, 0.55, 0, 0, false);
      B.addMesh(hoodGrp, new THREE.CylinderGeometry(0.010, 0.010, 0.76, 6), mats.iron, s * 0.61, 1.62, -0.44, 0.06, 0, 0, false);
    }

    // Elevated coachman box + sheepskin throw + warm oak sloped front dashboard (exact Photo 1 detail!)
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.12, 0.42, 0.64), burgundy, 0, 1.12, 0.86);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.14, 0.14, 0.54), mats.leatherBlack, 0, 1.38, 0.78);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(0.96, 0.08, 0.46), mats.sheepskin, 0, 1.45, 0.80, 0.04, 0, 0);
    // Iron backrest rail for coachman
    B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.018, 0.018, 1.10, 8), mats.leatherBlack, 0, 1.76, 0.50, 0, 0, Math.PI / 2, false);
    for (const s of [-0.50, 0.50]) {
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), mats.iron, s, 1.58, 0.50, 0, 0, 0, false);
    }
    // Front matte leather kickboard + angled honey-oak wooden top dash
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.06, 0.52, 0.055), mats.matteDark, 0, 1.24, 1.32);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.10, 0.24, 0.26), mats.oakWood, 0, 1.56, 1.24, 0.42, 0, 0);

    return {
      frontAxleZ: u.fz,
      coachmanSeat: { x: 0, y: 1.49, z: 0.74 },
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

  // --- MODEL 2: Weimarer Gala-Landauer / Open Viktoria (Photos 2-4 — Espresso + Crimson Tufted + Rose Garland) ---
  function buildLandauer(THREE, B, bodyGrp, def, mats) {
    const espresso = B.reg(new THREE.MeshPhysicalMaterial({
      color: 0x261812,
      roughness: 0.22,
      metalness: 0.16,
      clearcoat: 0.92,
      clearcoatRoughness: 0.10
    }));
    const goldTrim = B.reg(new THREE.MeshStandardMaterial({ color: 0xc9a043, metalness: 0.82, roughness: 0.28 }));
    const plaqueTex = B.reg(makePlaqueTex(THREE, 'WEIMAR', 'Gala-Kutsche'));
    const plaqueMat = B.reg(new THREE.MeshStandardMaterial({ map: plaqueTex, transparent: true, roughness: 0.35 }));
    const foliageMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x285428, roughness: 0.85 }));
    const roseMat = B.reg(new THREE.MeshStandardMaterial({ color: 0xd4385c, roughness: 0.55 }));

    const u = addCommonUndercarriage(THREE, B, bodyGrp, def, mats, espresso, espresso, 12);

    // Classic boat-profile curved Landauer tub
    const sidePts = [
      [-1.34, 0.88], [-0.94, 0.64], [0.18, 0.64], [0.56, 0.94],
      [1.24, 0.98], [1.24, 1.38], [0.68, 1.38], [0.42, 1.04],
      [0.12, 0.86], [-0.46, 0.86], [-0.72, 1.24], [-1.36, 1.28]
    ];
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, B.buildSideExtrude(sidePts, 0.068, 0.014), espresso, s * 0.59, 0, 0);
      // Thin gold coachline waist moulding
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.018, 0.022, 1.18), goldTrim, s * 0.635, 1.06, -0.42, 0, 0, 0, false);
      // White oval Weimar heraldic door plaque (Photos 2 & 3!)
      B.addMesh(bodyGrp, new THREE.PlaneGeometry(0.28, 0.15), plaqueMat, s * 0.638, 0.86, -0.34, 0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0, false);
      // Stirrup boarding step
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.18, 0.022, 0.22), mats.iron, s * 0.68, 0.40, -0.18, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.011, 0.011, 0.28, 6), mats.iron, s * 0.62, 0.54, -0.18, 0, 0, s * 0.22, false);
      // Brass square coach lanterns beside driver's box
      B.buildCoachLantern(bodyGrp, s * 0.66, 1.54, 0.92, mats.iron, mats.lanternGlass, mats.brass);
    }

    // Floor, rear panel & plush crimson tufted seats (vis-a-vis + deep rear sofa)
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.20, 0.07, 2.48), mats.iron, 0, 0.66, -0.02);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.22, 0.52, 0.07), espresso, 0, 1.02, -1.34);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.12, 0.18, 0.56), mats.leatherCrimson, 0, 0.98, -0.90);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.12, 0.44, 0.16), mats.leatherCrimson, 0, 1.24, -1.20, -0.18, 0, 0);
    // Forward-facing jump bench
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.06, 0.12, 0.36), mats.leatherCrimson, 0, 0.92, -0.18);

    // Folded accordion black leather rear hood bellows + crimson trim + brass landau bars (Photo 2!)
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.24, 0.22, 0.46), mats.matteDark, 0, 1.40, -1.36, -0.14, 0, 0);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.18, 0.06, 0.42), mats.leatherCrimson, 0, 1.48, -1.32, -0.12, 0, 0);
    for (const s of [-0.63, 0.63]) {
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.010, 0.010, 0.44, 6), mats.brass, s, 1.36, -1.24, 0.95, 0, 0, false);
    }

    // Festive floral greenery & pink rose garland draped along rear quarter-panels (Photo 3!)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        const gz = -0.68 - t * 0.78;
        const gy = 1.24 + Math.sin(t * Math.PI) * 0.16 - t * 0.24;
        B.addMesh(bodyGrp, new THREE.DodecahedronGeometry(0.075, 0), foliageMat, s * 0.65, gy, gz, i, i * 0.7, 0, false);
        if (i % 2 === 0) {
          B.addMesh(bodyGrp, new THREE.SphereGeometry(0.042, 7, 7), roseMat, s * 0.69, gy + 0.02, gz, 0, 0, 0, false);
        }
      }
    }

    // Elevated coachman's box + sheepskin cushion + curved iron splash-dashboard
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.10, 0.46, 0.62), espresso, 0, 1.18, 0.86);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.12, 0.14, 0.54), mats.leatherBlack, 0, 1.46, 0.82);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(0.88, 0.07, 0.44), mats.sheepskin, 0, 1.54, 0.84, 0.04, 0, 0);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.06, 0.44, 0.045), mats.iron, 0, 1.42, 1.34, -0.22, 0, 0);
    B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.015, 0.015, 1.08, 8), mats.brass, 0, 1.64, 1.39, 0, 0, Math.PI / 2, false);

    return {
      frontAxleZ: u.fz,
      coachmanSeat: { x: 0, y: 1.57, z: 0.78 },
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

  // --- MODEL 3: Weimarer Kremser / Gesellschaftswagen (Photo 5 — Honey Oak + Cream Fringed Sun Canopy) ---
  function buildKremser(THREE, B, bodyGrp, def, mats) {
    const canopyMat = B.reg(new THREE.MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.86, side: THREE.DoubleSide }));
    const valanceTex = B.reg(makeValanceTex(THREE));
    const valanceMat = B.reg(new THREE.MeshStandardMaterial({
      map: valanceTex,
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.88,
      side: THREE.DoubleSide
    }));
    const cushionMat = B.reg(new THREE.MeshStandardMaterial({ color: 0x3b4832, roughness: 0.78 })); // Weimar park loden-green bench pads

    const u = addCommonUndercarriage(THREE, B, bodyGrp, def, mats, mats.oakWood, mats.oakWood, 14);

    // Long wooden wagon deck
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.42, 0.09, 3.22), mats.oakWood, 0, 0.84, -0.02);

    // Natural honey-oak plank side walls with wrought-iron vertical straps & upper guard rail
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.065, 0.54, 2.32), mats.oakWood, s * 0.68, 1.14, -0.44);
      // Slatted upper wood armrest rail
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.06, 0.055, 2.34), mats.oakWood, s * 0.68, 1.54, -0.44);
      // Wrought-iron vertical corner & middle braces
      for (const bz of [-1.54, -0.78, -0.02, 0.68]) {
        B.addMesh(bodyGrp, new THREE.BoxGeometry(0.08, 0.58, 0.036), mats.iron, s * 0.68, 1.14, bz, 0, 0, 0, false);
      }
      // Longitudinal passenger wooden benches with padded loden-green seat & back cushions (seats 6-8)
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.38, 0.08, 2.22), mats.oakWood, s * 0.46, 1.14, -0.44);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.34, 0.07, 2.16), cushionMat, s * 0.46, 1.21, -0.44, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.07, 0.24, 2.16), cushionMat, s * 0.62, 1.38, -0.44, 0, 0, 0, false);

      // 3 slender wrought-iron roof stanchions per side supporting the arched canopy
      for (const pz of [-1.54, -0.22, 1.18]) {
        B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.017, 0.019, 1.24, 8), mats.iron, s * 0.68, 1.76, pz);
      }
      // Side lanterns near driver box
      B.buildCoachLantern(bodyGrp, s * 0.72, 1.62, 1.22, mats.iron, mats.lanternGlass, mats.brass);
    }

    // Rear open boarding step & twin rear oak gate posts
    B.addMesh(bodyGrp, new THREE.BoxGeometry(0.74, 0.045, 0.26), mats.iron, 0, 0.48, -1.72);
    for (const s of [-0.34, 0.34]) {
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.014, 0.014, 0.40, 6), mats.iron, s, 0.66, -1.64, 0.24, 0, 0, false);
    }

    // Elevated oak coachman's box + front wooden dash + curved iron footrail
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.32, 0.56, 0.74), mats.oakWood, 0, 1.16, 1.12);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.30, 0.14, 0.50), cushionMat, 0, 1.48, 1.06);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.34, 0.44, 0.06), mats.oakWood, 0, 1.48, 1.56, -0.14, 0, 0);
    B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.016, 0.016, 1.34, 8), mats.iron, 0, 1.74, 1.59, 0, 0, Math.PI / 2, false);

    // Signature arched cream canvas sun-canopy with scalloped fringed valance all around (Photo 5!)
    const roofGeo = new THREE.CylinderGeometry(1.85, 1.85, 3.04, 18, 1, true, -0.40, 0.80);
    roofGeo.rotateX(Math.PI / 2);
    B.addMesh(bodyGrp, roofGeo, canopyMat, 0, 0.68, -0.16);
    // Scalloped fringed valance skirts around all 4 edges
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, new THREE.PlaneGeometry(3.04, 0.18), valanceMat, s * 0.73, 2.28, -0.16, 0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0, false);
    }
    B.addMesh(bodyGrp, new THREE.PlaneGeometry(1.46, 0.18), valanceMat, 0, 2.34, 1.36, 0, 0, 0, false);
    B.addMesh(bodyGrp, new THREE.PlaneGeometry(1.46, 0.18), valanceMat, 0, 2.34, -1.68, 0, Math.PI, 0, false);

    return {
      frontAxleZ: u.fz,
      coachmanSeat: { x: 0, y: 1.58, z: 1.06 },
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

  // --- MODEL 4: Goethes Reisekutsche / Hof-Berline (Photo 6 — Ivory Hull, C-Springs, 6-Pane Window, Ochre Tufted Hood) ---
  function buildBerline(THREE, B, bodyGrp, def, mats) {
    const ivoryPaint = B.reg(new THREE.MeshPhysicalMaterial({
      color: 0xd9cfb7,
      roughness: 0.26,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14
    }));
    const glossBlack = B.reg(new THREE.MeshPhysicalMaterial({
      color: 0x15171b,
      roughness: 0.20,
      metalness: 0.22,
      clearcoat: 0.92,
      clearcoatRoughness: 0.10
    }));

    const u = addCommonUndercarriage(THREE, B, bodyGrp, def, mats, mats.darkWood, mats.darkWood, 12);

    // Sweeping dramatic twin black-iron C-springs at front and rear (signature detail of Photo 6!)
    for (const s of [-0.56, 0.56]) {
      B.buildCSpring(bodyGrp, s, u.rr + 0.14, u.rz - 0.14, -1, 0.36, mats.iron, mats.matteDark);
      B.buildCSpring(bodyGrp, s, u.fr + 0.20, u.fz + 0.06,  1, 0.28, mats.iron, mats.matteDark);
    }

    // Classicist egg/boat-shaped Berline passenger cabin (warm ivory lower hull + black upper sill)
    const hullPts = [
      [-1.08, 1.02], [-0.82, 0.76], [0.18, 0.76], [0.36, 1.02],
      [0.36, 1.38], [-1.14, 1.38]
    ];
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, B.buildSideExtrude(hullPts, 0.075, 0.016), ivoryPaint, s * 0.59, 0, 0);
      // Black upper waist trim rail & door outline moulding
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.085, 0.075, 1.52), glossBlack, s * 0.59, 1.38, -0.38);
      // Brass door handle
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.03, 0.025, 0.12), mats.brass, s * 0.65, 1.24, -0.22, 0, 0, 0, false);
      // Folding side boarding step
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.18, 0.025, 0.22), mats.iron, s * 0.66, 0.44, -0.32, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), mats.iron, s * 0.60, 0.60, -0.32, 0, 0, s * 0.18, false);
    }
    // Lower ivory belly floor + curved back panel
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.18, 0.09, 1.28), ivoryPaint, 0, 0.79, -0.36);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.20, 0.62, 0.08), ivoryPaint, 0, 1.08, -1.12);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.18, 0.46, 0.08), ivoryPaint, 0, 1.06, 0.34);

    // Plush ochre-gold tufted Berline interior sofa + back cushion (Photo 6!)
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.08, 0.18, 0.54), mats.leatherOchre, 0, 1.04, -0.78);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.08, 0.56, 0.16), mats.leatherOchre, 0, 1.38, -1.04, -0.10, 0, 0);

    // Signature glossy black leather arched caleche hood with warm ochre-gold inner lining (Photo 6!)
    const hoodArch = new THREE.CylinderGeometry(0.64, 0.64, 1.22, 18, 1, true, -Math.PI * 0.42, Math.PI * 0.84);
    hoodArch.rotateZ(Math.PI / 2);
    B.addMesh(bodyGrp, hoodArch, glossBlack, 0, 1.62, -0.44);
    const hoodInner = new THREE.CylinderGeometry(0.60, 0.60, 1.16, 16, 1, true, -Math.PI * 0.40, Math.PI * 0.80);
    hoodInner.rotateZ(Math.PI / 2);
    B.addMesh(bodyGrp, hoodInner, mats.leatherOchre, 0, 1.62, -0.44, 0, 0, 0, false);

    // Rear & side hood walls + curved brass side bars
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.22, 0.88, 0.06), glossBlack, 0, 1.78, -1.10);
    for (const s of [-1, 1]) {
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.045, 0.78, 0.74), glossBlack, s * 0.60, 1.76, -0.74);
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.02, 0.72, 0.68), mats.leatherOchre, s * 0.575, 1.76, -0.74, 0, 0, 0, false);
      B.addMesh(bodyGrp, new THREE.CylinderGeometry(0.012, 0.012, 0.54, 6), mats.brass, s * 0.635, 1.68, -0.46, 0.42, 0, 0, false);
    }

    // Iconic 6-pane dark-wood mullioned front coach window separating cabin & coachman box (Photo 6!)
    const winZ = 0.34;
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.16, 0.74, 0.045), mats.glassMat, 0, 1.76, winZ, 0, 0, 0, false);
    // Outer frame + 2 vertical mullions + 1 horizontal transom = 6 crisp panes!
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.22, 0.06, 0.06), mats.darkWood, 0, 2.13, winZ);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.22, 0.06, 0.06), mats.darkWood, 0, 1.40, winZ);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.18, 0.036, 0.056), mats.darkWood, 0, 1.76, winZ, 0, 0, 0, false);
    for (const mx of [-0.58, -0.19, 0.19, 0.58]) {
      B.addMesh(bodyGrp, new THREE.BoxGeometry(0.04, 0.74, 0.056), mats.darkWood, mx, 1.76, winZ, 0, 0, 0, false);
    }

    // Ornate elevated classicist coachman's box + twin tall iron coach lanterns (Photo 6!)
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.06, 0.48, 0.62), glossBlack, 0, 1.18, 0.96);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.08, 0.16, 0.54), mats.leatherBlack, 0, 1.48, 0.92);
    B.addMesh(bodyGrp, new THREE.BoxGeometry(1.02, 0.42, 0.05), glossBlack, 0, 1.46, 1.44, -0.16, 0, 0);
    for (const s of [-1, 1]) {
      B.buildCoachLantern(bodyGrp, s * 0.68, 1.66, 0.54, mats.iron, mats.lanternGlass, mats.brass);
    }

    return {
      frontAxleZ: u.fz,
      coachmanSeat: { x: 0, y: 1.59, z: 0.88 },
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

  // ===========================================================================
  // 8. Haupt-Factory: buildWeimarCarriageModel(THREE, def)
  // ===========================================================================
  function buildWeimarCarriageModel(THREE, def) {
    if (!THREE) throw new Error('buildWeimarCarriageModel requires THREE');
    const B = createBuilder(THREE);
    const mats = createCarriageMaterials(THREE, B);

    const visual = new THREE.Group();
    visual.name = 'WeimarCarriageVisual_' + def.id;

    const bodyGrp = new THREE.Group();
    visual.add(bodyGrp);

    let layout;
    if (def.carriageModel === 'victoria_hof') {
      layout = buildVictoriaHof(THREE, B, bodyGrp, def, mats);
    } else if (def.carriageModel === 'landauer') {
      layout = buildLandauer(THREE, B, bodyGrp, def, mats);
    } else if (def.carriageModel === 'kremser') {
      layout = buildKremser(THREE, B, bodyGrp, def, mats);
    } else {
      layout = buildBerline(THREE, B, bodyGrp, def, mats);
    }

    // Horse team assembly (Zweispänner)
    const horseRig = buildHorseTeam(
      THREE, B, layout.frontAxleZ, layout.coachmanHands,
      mats.darkWood, mats.iron, mats.matteDark, mats.brass
    );
    visual.add(horseRig.horsePivot);

    // Motorized E-Kutsche assembly
    const motorRig = buildMotorizedKit(THREE, B, layout.motorCfg, mats);
    visual.add(motorRig.motorGroup);

    // Uniformed Weimar Coachman
    const coachman = buildCoachman(THREE, B, layout.coachmanSeat, def.coachmanStyle);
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

      // Coach lanterns glow warmly at dusk/night or when manually toggled with L
      const nf = Math.max(0, Math.min(1, nightFactor || 0));
      const lanternBoost = manualLightsOn ? Math.max(nf, 0.85) : nf;
      mats.lanternGlass.emissiveIntensity = 0.25 + lanternBoost * 2.1;

      if (currentMode === 'motorized') {
        motorRig.steerWheel.rotation.y = (steerAngle || 0) * 2.4;
        coachman.armsGroup.rotation.y = (steerAngle || 0) * 0.28;
        return;
      }

      // Horse-drawn animation: turn team into steer angle + realistic walk/trot leg gait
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

      // Coachman gentle rein bounce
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
      updateCarriageAnim,
      getStridePhase: () => stridePhase,
      makePhysicsForMode: (mode) => makeCarriagePhysics(mode, def.physics ? Math.min(960, def.physics.mass) : 840),
      dispose
    };

    return visual;
  }

  // ===========================================================================
  // 9. Prozedurales Web Audio (Hufschlag, Räderrollen, E-Antrieb, Klingel & Hupe)
  // ===========================================================================
  function createWeimarCarriageAudio() {
    let ctx = null;
    let motorOsc = null;
    let motorGain = null;
    let lastHoofStep = -1;
    let started = false;

    function ensureCtx() {
      if (typeof window === 'undefined') return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { ctx = new AC(); } catch (_) { return null; }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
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
        const now = ac.currentTime;
        const dur = 0.048;
        const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          const env = Math.exp(-i / (data.length * 0.24));
          data[i] = (Math.random() * 2 - 1) * env;
        }
        const src = ac.createBufferSource();
        src.buffer = buf;
        const filt = ac.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 620 + Math.random() * 260;
        filt.Q.value = 3.2;
        const gain = ac.createGain();
        gain.gain.value = Math.min(0.18, volume);
        src.connect(filt);
        filt.connect(gain);
        gain.connect(ac.destination);
        src.start(now);
      } catch (_) {}
    }

    function playHorn(mode) {
      const ac = ensureCtx();
      if (!ac) return;
      try {
        const now = ac.currentTime;
        if (mode === 'horse') {
          // Warm brass coach bell (double ring)
          for (const offset of [0, 0.16]) {
            const osc = ac.createOscillator();
            const g = ac.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(1180, now + offset);
            osc.frequency.exponentialRampToValueAtTime(1120, now + offset + 0.32);
            g.gain.setValueAtTime(0.001, now + offset);
            g.gain.linearRampToValueAtTime(0.11, now + offset + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.36);
            osc.connect(g);
            g.connect(ac.destination);
            osc.start(now + offset);
            osc.stop(now + offset + 0.38);
          }
        } else {
          // Vintage brass bulb squeeze-horn ("Hoooonk-honk!")
          for (const [offset, dur, f0] of [[0, 0.18, 370], [0.22, 0.24, 345]]) {
            const osc = ac.createOscillator();
            const filt = ac.createBiquadFilter();
            const g = ac.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(f0, now + offset);
            osc.frequency.exponentialRampToValueAtTime(f0 * 0.88, now + offset + dur);
            filt.type = 'bandpass';
            filt.frequency.value = 820;
            filt.Q.value = 2.4;
            g.gain.setValueAtTime(0.001, now + offset);
            g.gain.linearRampToValueAtTime(0.12, now + offset + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0008, now + offset + dur);
            osc.connect(filt);
            filt.connect(g);
            g.connect(ac.destination);
            osc.start(now + offset);
            osc.stop(now + offset + dur + 0.02);
          }
        }
      } catch (_) {}
    }

    function update(active, mode, speedMs, stridePhase) {
      if (!active) {
        if (motorGain && ctx) {
          try { motorGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06); } catch (_) {}
        }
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
        } else if (motorGain && ctx) {
          try { motorGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06); } catch (_) {}
        }
      } else {
        if (motorGain && ctx) {
          try { motorGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06); } catch (_) {}
        }
        if (absV > 0.25) {
          const stepIdx = Math.floor((stridePhase || 0) / (Math.PI * 0.5));
          if (stepIdx !== lastHoofStep) {
            lastHoofStep = stepIdx;
            triggerHoofClop(0.04 + Math.min(0.10, absV * 0.015));
          }
        }
      }
    }

    function stop() {
      if (motorGain && ctx) {
        try { motorGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); } catch (_) {}
      }
    }

    function dispose() {
      stop();
      if (ctx) {
        try { ctx.close(); } catch (_) {}
        ctx = null;
      }
      started = false;
    }

    return { update, playHorn, stop, dispose };
  }

  global.WEIMAR_CARRIAGE_DEFS = WEIMAR_CARRIAGE_DEFS;
  global.WEIMAR_SIGHTSEEING_ROUTE = WEIMAR_SIGHTSEEING_ROUTE;
  global.buildWeimarCarriageModel = buildWeimarCarriageModel;
  global.createWeimarCarriageAudio = createWeimarCarriageAudio;
})(typeof window !== 'undefined' ? window : globalThis);
