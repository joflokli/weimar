/*
 * Weimar 3D — additional real-world drivable vehicles
 * -------------------------------------------------------------------------
 * This is an ADD-ON. It does not replace weimar_lambo.js or the main HTML.
 *
 * Model requirements:
 *   - GLB/glTF, Y-up, vehicle front facing local +Z (or set modelYawOffset).
 *   - Model is approximately life-sized; modelScale can correct its scale.
 *   - Separate wheel nodes are recommended. Names can be mapped in wheelNodes.
 *   - For best results, put the model origin near the ground-plane centre.
 *
 * The actual branded meshes are not bundled. Put your legally obtained GLB
 * files in ./models/vehicles/ and adjust DEFAULT_VEHICLES below as necessary.
 */
(function (global) {
  'use strict';

  const DEFAULT_VEHICLES = [
    {
      id: 'golf_mk5',
      name: 'Volkswagen Golf V',
      modelUrl: 'models/vehicles/vw_golf_mk5.glb',
      modelYawOffset: 0,
      modelScale: null,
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
      camera: { x: 0.35, y: 1.16, z: 0.23 }
    },
    {
      id: 'ford_transit_2020',
      name: 'Ford Transit 2020',
      modelUrl: 'models/vehicles/ford_transit_2020.glb',
      modelYawOffset: 0,
      modelScale: null,
      dimensions: { length: 5.531, width: 2.059, height: 2.48, wheelbase: 3.30, track: 1.74 },
      physics: {
        mass: 2250, powerKw: 96, cdA: 1.05, rolling: 0.22,
        tractionAccel: 2.0, brake: 7.0, handbrake: 8.8,
        reverseAccel: 1.35, maxSpeed: 40.3, maxReverse: 5.0,
        lateralGrip: 4.7, maxSteer: 0.46, steerRate: 1.25, steerReturn: 2.0
      },
      wheelNodes: {
        fl: ['wheel_fl', 'Wheel_FL', 'FrontLeftWheel'],
        fr: ['wheel_fr', 'Wheel_FR', 'FrontRightWheel'],
        rl: ['wheel_rl', 'Wheel_RL', 'RearLeftWheel'],
        rr: ['wheel_rr', 'Wheel_RR', 'RearRightWheel']
      },
      camera: { x: 0.42, y: 1.72, z: 0.75 }
    },
    {
      id: 'bmw_x5_e53',
      name: 'BMW X5 (E53)',
      modelUrl: 'models/vehicles/bmw_x5_e53.glb',
      modelYawOffset: 0,
      modelScale: null,
      dimensions: { length: 4.667, width: 1.872, height: 1.707, wheelbase: 2.82, track: 1.576 },
      physics: {
        mass: 2200, powerKw: 170, cdA: 0.88, rolling: 0.19,
        tractionAccel: 2.65, brake: 8.2, handbrake: 10.2,
        reverseAccel: 1.65, maxSpeed: 55.0, maxReverse: 5.5,
        lateralGrip: 5.7, maxSteer: 0.49, steerRate: 1.5, steerReturn: 2.35
      },
      wheelNodes: {
        fl: ['wheel_fl', 'Wheel_FL', 'FrontLeftWheel'],
        fr: ['wheel_fr', 'Wheel_FR', 'FrontRightWheel'],
        rl: ['wheel_rl', 'Wheel_RL', 'RearLeftWheel'],
        rr: ['wheel_rr', 'Wheel_RR', 'RearRightWheel']
      },
      camera: { x: 0.38, y: 1.34, z: 0.30 }
    },
    {
      id: 'mercedes_s_w223',
      name: 'Mercedes-Benz S-Class (W223)',
      modelUrl: 'models/vehicles/mercedes_s_class_w223.glb',
      modelYawOffset: 0,
      modelScale: null,
      dimensions: { length: 5.179, width: 1.954, height: 1.503, wheelbase: 3.106, track: 1.67 },
      physics: {
        mass: 2150, powerKw: 210, cdA: 0.62, rolling: 0.18,
        tractionAccel: 2.45, brake: 8.3, handbrake: 10.0,
        reverseAccel: 1.55, maxSpeed: 58.3, maxReverse: 5.5,
        lateralGrip: 6.1, maxSteer: 0.43, steerRate: 1.35, steerReturn: 2.15
      },
      wheelNodes: {
        fl: ['W223.Wheel.Ft.L'],
        fr: ['W223.Wheel.Ft.R'],
        rl: ['W223.Wheel.Rr.L'],
        rr: ['W223.Wheel.Rr.R']
      },
      camera: { x: 0.38, y: 1.20, z: 0.32 }
    }
  ];

  function createWeimarVehicleFleet(options) {
    if (!options || !options.THREE || !options.GLTFLoader || !options.scene) {
      throw new Error('Vehicle fleet needs THREE, GLTFLoader and scene.');
    }
    const THREE = options.THREE;
    const loader = new options.GLTFLoader();
    const scene = options.scene;
    const defs = options.vehicles || DEFAULT_VEHICLES;
    const cars = [];
    let active = null;
    let lastPromptId = '';

    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const smooth = (a, b, t) => a + (b - a) * (1 - Math.exp(-t));

    function worldPoint(car, lx, ly, lz) {
      const s = Math.sin(car.yaw), c = Math.cos(car.yaw);
      return { x: car.x + lx * c + lz * s, y: car.y + ly, z: car.z - lx * s + lz * c };
    }

    function orientedRectOverlap(a, b) {
      // Conservative circle test is fast and avoids parked vehicles interpenetrating.
      const ar = Math.hypot(a.length * 0.5, a.width * 0.5);
      const br = Math.hypot(b.length * 0.5, b.width * 0.5);
      return Math.hypot(a.x - b.x, a.z - b.z) < (ar + br) * 0.78;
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

    function setPartEmissive(root, regex, color, intensity) {
      root.traverse(node => {
        if (!node.isMesh || !regex.test(`${node.name || ''} ${node.material?.name || ''}`)) return;
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        const clones = mats.map(mat => {
          if (!mat) return mat;
          const m = mat.clone();
          if (m.emissive) {
            m.emissive.set(color);
            m.emissiveIntensity = intensity;
          }
          return m;
        });
        node.material = Array.isArray(node.material) ? clones : clones[0];
      });
    }

    function prepareModel(def, gltf) {
      const root = new THREE.Group();
      root.name = `WeimarVehicle_${def.id}`;
      const body = new THREE.Group();
      const visual = gltf.scene;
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

      // Mark headlamp and tail-lamp materials for night/braking glow when present.
      setPartEmissive(visual, /(head.?light|head.?lamp|scheinwerfer)/i, 0xfff1d0, 0);
      setPartEmissive(visual, /(tail.?light|brake.?light|r[uü]cklicht)/i, 0xff1717, 0.15);

      const wheels = [];
      const wheelDefs = def.wheelNodes || {};
      for (const [corner, names] of Object.entries(wheelDefs)) {
        const node = findNode(visual, names);
        if (node) {
          wheels.push({
            node,
            front: corner === 'fl' || corner === 'fr',
            spinAxis: (def.wheelSpinAxis || 'x'),
            steerAxis: (def.wheelSteerAxis || 'y'),
            baseSpin: node.rotation[def.wheelSpinAxis || 'x'],
            spin: node.rotation[def.wheelSpinAxis || 'x'],
            baseSteer: node.rotation[def.wheelSteerAxis || 'y']
          });
        }
      }

      const d = def.dimensions;
      const p = def.physics;
      const car = {
        id: def.id,
        name: def.name,
        root,
        body,
        visual,
        def,
        dimensions: d,
        physics: p,
        wheels,
        x: 0, y: 0, z: 0, yaw: 0,
        pitch: 0, roll: 0,
        speed: 0, steerAngle: 0,
        braking: false,
        headlightsOn: false,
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
          const wheelRadius = Number(def.wheelRadius || 0.34);
          for (const w of wheels) {
            if (w.front) w.node.rotation[w.steerAxis] = w.baseSteer + car.steerAngle;
            w.spin += car.speed * cdt / wheelRadius;
            w.node.rotation[w.spinAxis] = w.spin;
          }
          const nf = clamp(nightFactor || 0, 0, 1);
          visual.traverse(node => {
            if (!node.isMesh) return;
            const mats = Array.isArray(node.material) ? node.material : [node.material];
            for (const m of mats) {
              if (!m || !m.emissive) continue;
              const n = `${node.name || ''} ${m.name || ''}`;
              if (/(head.?light|head.?lamp|scheinwerfer)/i.test(n)) m.emissiveIntensity = nf > 0.08 ? 1.8 * nf : 0;
              if (/(tail.?light|brake.?light|r[uü]cklicht)/i.test(n)) m.emissiveIntensity = braking ? 3.2 : (nf > 0.08 ? 0.8 * nf : 0.15);
              if (reversing && /(reverse.?light|r[uü]ckfahrlicht)/i.test(n)) m.emissiveIntensity = 2.2;
            }
          });
        }
      };
      return car;
    }

    async function load() {
      const outcomes = await Promise.all(defs.map(async def => {
        try {
          const gltf = await loader.loadAsync(def.modelUrl);
          const car = prepareModel(def, gltf);
          scene.add(car.root);
          cars.push(car);
          return { id: def.id, ok: true };
        } catch (error) {
          console.error(`[Weimar vehicles] Could not load ${def.name} (${def.modelUrl})`, error);
          return { id: def.id, ok: false, error };
        }
      }));
      cars.sort((a, b) => defs.findIndex(d => d.id === a.id) - defs.findIndex(d => d.id === b.id));
      const loaded = outcomes.filter(o => o.ok).length;
      if (!loaded) throw new Error('No additional vehicle models could be loaded. Check the GLB files and paths.');
      return { loaded, failed: outcomes.filter(o => !o.ok).map(o => o.id) };
    }

    function groundAt(x, z, refY) {
      return typeof options.getGroundY === 'function' ? options.getGroundY(x, z, refY) : 0;
    }

    function blockedByWorld(car, x, z, yaw, y) {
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
            options.isExternallyBlocked(wx, wz, y, 0.18, car)) return true;
      }
      for (const other of cars) {
        if (other === car || !other.root.visible) continue;
        if (orientedRectOverlap(
          { x, z, length: car.dimensions.length, width: car.dimensions.width },
          { x: other.x, z: other.z, length: other.dimensions.length, width: other.dimensions.width }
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

    function parkNear(anchorX, anchorZ, anchorYaw, customOffsets) {
      // Hide the current fleet first so a reload/rebuild does not collide with its old positions.
      for (const car of cars) car.root.visible = false;
      const ring = [
        [-7.0, 0], [7.0, 0], [0, 7.0], [0, -7.0],
        [-12.0, 5.0], [12.0, 5.0], [-12.0, -5.0], [12.0, -5.0],
        [-18.0, 0], [18.0, 0], [0, 13.0], [0, -13.0],
        [-5.0, 12.0], [5.0, 12.0], [-5.0, -12.0], [5.0, -12.0]
      ];
      // Optional: explicit side-by-side row (e.g. street parking); ring as fallback.
      const row = Array.isArray(customOffsets) && customOffsets.length ? customOffsets : null;
      const offsets = row || ring;
      let parked = 0;
      const s = Math.sin(anchorYaw), c = Math.cos(anchorYaw);
      for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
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
          console.warn(`[Weimar vehicles] No clear spawn location found for ${car.name}. Adjust spawnOffset in weimar_vehicle_addons.js.`);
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

    function enterNearest(px, pz) {
      if (active || (typeof options.canEnter === 'function' && !options.canEnter())) return false;
      const car = nearest(px, pz, 4.8);
      if (!car) return false;
      active = car;
      car.speed = 0;
      if (typeof options.setPlayerVisible === 'function') options.setPlayerVisible(false);
      if (typeof options.onStatus === 'function') options.onStatus(`${car.name} · WASD fahren · Space bremsen · E aussteigen · V Kamera`);
      if (typeof options.onEnter === 'function') options.onEnter(car);
      return true;
    }

    function exit() {
      if (!active) return true;
      if (Math.abs(active.speed) > 6) {
        if (typeof options.onStatus === 'function') options.onStatus('Zum Aussteigen zuerst anhalten (Space = Bremse).');
        return false;
      }
      const car = active;
      car.speed = 0;
      let p = car.getWorldPoint(car.dimensions.width * 0.5 + 0.75, 0, 0.15);
      if (typeof options.isExternallyBlocked === 'function' && options.isExternallyBlocked(p.x, p.z, car.y, 0.2, car)) {
        p = car.getWorldPoint(-car.dimensions.width * 0.5 - 0.75, 0, 0.15);
      }
      const playerY = groundAt(p.x, p.z, car.y);
      if (typeof options.setPlayer === 'function') {
        options.setPlayer({ x: p.x, y: playerY, z: p.z, yaw: car.yaw + Math.PI, pitch: 0 });
      }
      active = null;
      if (typeof options.setPlayerVisible === 'function') options.setPlayerVisible(true);
      if (typeof options.onStatus === 'function') options.onStatus(`Aus dem ${car.name} ausgestiegen.`);
      if (typeof options.onExit === 'function') options.onExit(car);
      return true;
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
      for (let i = 0; i < steps; i++) {
        const nextYaw = car.yaw + (v / d.wheelbase) * Math.tan(car.steerAngle) * sdt;
        const nx = car.x + Math.sin(nextYaw) * v * sdt;
        const nz = car.z + Math.cos(nextYaw) * v * sdt;
        if (!blockedByWorld(car, nx, nz, nextYaw, car.y)) {
          car.x = nx; car.z = nz; car.yaw = nextYaw;
        } else {
          v *= 0.12;
          crash = true;
          break;
        }
      }
      car.speed = v;
      const surf = sampleSurface(car, car.x, car.z, car.yaw, car.y);
      const damping = 1 - Math.exp(-13 * dt);
      car.y = smooth(car.y, surf.y, 13 * dt);
      car.pitch += (surf.pitch - car.pitch) * damping;
      car.roll += (surf.roll - car.roll) * damping;
      car.setPose(car.x, car.y, car.z, car.yaw, car.pitch, car.roll);
      car.updateVisuals(dt, options.getNightFactor ? options.getNightFactor() : 0, braking, v < -0.15);

      if (typeof options.setPlayer === 'function') {
        options.setPlayer({ x: car.x, y: car.y, z: car.z, yaw: car.yaw + Math.PI, pitch: 0 });
      }
      if (typeof options.updateStreetBar === 'function') options.updateStreetBar(car.x, car.z);
      const kmh = Math.round(Math.abs(v) * 3.6);
      const kph = Math.round(P.maxSpeed * 3.6);
      if (typeof options.setPrompt === 'function') {
        const crashTxt = crash ? ' · Hindernis' : '';
        options.setPrompt(`${car.name} · ${kmh} km/h${crashTxt} · WASD fahren · Space Bremse · E aussteigen`);
      }
    }

    function update(dt, keys) {
      if (active) {
        updateActive(dt, keys || {});
        return;
      }
      for (const car of cars) {
        car.updateVisuals(dt, options.getNightFactor ? options.getNightFactor() : 0, false, false);
      }
      if (typeof options.canEnter === 'function' && !options.canEnter()) return;
      const pl = typeof options.getPlayer === 'function' ? options.getPlayer() : null;
      if (!pl) return;
      const car = nearest(pl.x, pl.z, 4.8);
      if (car && typeof options.setPrompt === 'function') {
        const kmh = Math.round(Math.abs(car.speed) * 3.6);
        const txt = `E · ${car.name} fahren · ${kmh} km/h`;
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
        const dist = Math.max(6.2, car.dimensions.length * 1.28) + speedRatio * 1.0;
        const h = dist * Math.cos(-0.09);
        const x = car.x - Math.sin(car.yaw) * h;
        const z = car.z - Math.cos(car.yaw) * h;
        const y = Math.max(car.y + 1.55 - Math.sin(-0.09) * dist, groundAt(x, z, car.y) + 0.35);
        camera.position.set(x, y, z);
        camera.lookAt(car.x, car.y + car.dimensions.height * 0.48, car.z);
      } else {
        const seat = car.def.camera || { x: 0.35, y: 1.2, z: 0.25 };
        const eye = car.getWorldPoint(seat.x, seat.y, seat.z);
        camera.position.set(eye.x, eye.y, eye.z);
        camera.rotation.y = car.yaw + Math.PI;
        camera.rotation.x = -0.025;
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
      enterNearest,
      exit,
      update,
      syncCamera,
      setPose,
      nearest,
      get cars() { return cars; },
      get activeVehicle() { return active; },
      get inVehicle() { return !!active; }
    };
  }

  global.WEIMAR_VEHICLE_DEFAULTS = DEFAULT_VEHICLES;
  global.createWeimarVehicleFleet = createWeimarVehicleFleet;
})(typeof window !== 'undefined' ? window : globalThis);
