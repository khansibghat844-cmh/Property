/* ==========================================================================
   Multan Luxury Residencia — Interactive 50-House 3D Society Engine (Three.js)
   25 × 3.5 Marla + 25 × 4 Marla Double-Story Houses • Proper Roads & SOLD Signs
   Works 100% offline (file://) and online with zero CORS WebGL errors
   ========================================================================== */

(function () {
  'use strict';

  function makeCanvasTex(w, h, drawFn, rx, ry) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx || 1, ry || 1);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeSkyTex(isEvening) {
    return makeCanvasTex(64, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      if (isEvening) {
        g.addColorStop(0, '#0D1524');
        g.addColorStop(0.5, '#1E304A');
        g.addColorStop(0.8, '#4F526F');
        g.addColorStop(1, '#CC8E64');
      } else {
        g.addColorStop(0, '#6B9BC7');
        g.addColorStop(0.5, '#B6D3EA');
        g.addColorStop(0.82, '#EDE5D7');
        g.addColorStop(1, '#F6EBDD');
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
  }

  function makeRoadTex(withMedian) {
    return makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#2B2F34';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      for (let i = 0; i < 900; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      if (withMedian) {
        ctx.fillStyle = '#E8ECEF';
        ctx.fillRect(0, 12, w, 4);
        ctx.fillRect(0, h - 16, w, 4);
      } else {
        ctx.fillStyle = '#EAEAEA';
        for (let x = 20; x < w; x += 68) ctx.fillRect(x, h / 2 - 3, 36, 6);
      }
    }, 10, 1);
  }

  // Architectural Double-Story Front Facade Texture (3.5M vs 4M Pakistani Villa)
  function makeElevationTex(is4Marla) {
    return makeCanvasTex(512, 384, (ctx, w, h) => {
      // Main travertine plaster base
      ctx.fillStyle = is4Marla ? '#EFEAE1' : '#F3EDE2';
      ctx.fillRect(0, 0, w, h);

      // Charcoal architectural accent mass
      ctx.fillStyle = '#282C30';
      ctx.fillRect(is4Marla ? 260 : 250, 28, is4Marla ? 225 : 230, 170);

      // Vertical cedar louver accent panel
      ctx.fillStyle = '#7D4F2D';
      const lxStart = is4Marla ? 280 : 270;
      for (let x = lxStart; x < lxStart + 180; x += 14) {
        ctx.fillRect(x, 42, 7, 140);
      }

      // Upper floor balcony recessed glazing + warm interior glow
      ctx.fillStyle = '#202428';
      ctx.fillRect(36, 48, 195, 130);
      ctx.fillStyle = '#4B6B7D';
      ctx.fillRect(44, 56, 86, 114);
      ctx.fillRect(138, 56, 86, 114);
      // Warm evening curtain hint
      ctx.fillStyle = 'rgba(255, 200, 120, 0.28)';
      ctx.fillRect(46, 58, 82, 110);

      // Stone pillar strip
      ctx.fillStyle = '#C9B9A3';
      ctx.fillRect(22, 22, 18, 340);

      // Cantilevered horizontal slab line
      ctx.fillStyle = '#DED6C9';
      ctx.fillRect(16, 186, w - 32, 18);
      ctx.fillStyle = '#F7C978';
      ctx.fillRect(20, 202, w - 40, 4);

      // Ground floor: Car Porch opening (left) + Drawing window (right)
      ctx.fillStyle = '#1D2022';
      ctx.fillRect(28, 214, 240, 150);
      // Porch warm ceiling light glow
      ctx.fillStyle = 'rgba(255, 205, 130, 0.35)';
      ctx.fillRect(34, 216, 228, 12);
      // Porch entrance wooden door
      ctx.fillStyle = '#6A3F21';
      ctx.fillRect(212, 238, 48, 122);

      // Ground Drawing Room window
      ctx.fillStyle = '#202428';
      ctx.fillRect(296, 230, 180, 108);
      ctx.fillStyle = '#456475';
      ctx.fillRect(304, 238, 164, 92);
    }, 1, 1);
  }

  function makeBadgeSprite(houseId, marla, isSold) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 112;
    const ctx = c.getContext('2d');

    if (isSold) {
      // Bold red SOLD banner above sold house
      ctx.fillStyle = '#C62828';
      ctx.fillRect(16, 8, 224, 62);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.strokeRect(16, 8, 224, 62);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 40px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SOLD', 128, 40);

      ctx.fillStyle = '#191815';
      ctx.fillRect(58, 76, 140, 30);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px Segoe UI, sans-serif';
      ctx.fillText(`${houseId} • ${marla}M`, 128, 92);
    } else {
      ctx.fillStyle = marla === '4' ? '#1E4A35' : '#9C7338';
      ctx.fillRect(34, 48, 188, 48);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.strokeRect(34, 48, 188, 48);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 25px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${houseId} • ${marla}M`, 128, 73);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(isSold ? 6.4 : 4.8, isSold ? 2.8 : 2.1, 1);
    return sp;
  }

  function makeSoldRoofMat() {
    const tex = makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#8F3131';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#C62828';
      ctx.fillRect(18, 22, w - 36, h - 44);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 22, w - 36, h - 44);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 54px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SOLD', w / 2, h / 2 + 2);
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
  }

  class Society3DView {
    constructor(containerEl, housesData, callbacks) {
      this.container = containerEl;
      this.houses = housesData;
      this.callbacks = callbacks || {};

      this.houseEntries = []; // { house, group, hitMesh, soldSign, badgeSprite, roofCap, origRoofMat }
      this.treeCrowns = [];
      this.isEvening = false;
      this.autoOrbit = false;
      this.hoveredId = null;

      this.camTarget = new THREE.Vector3(0, 46, 68);
      this.lookTarget = new THREE.Vector3(0, 1, 6);
      this.isGliding = false;

      this.init();
    }

    init() {
      const w = this.container.clientWidth || 1000;
      const h = this.container.clientHeight || 560;

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0xDFD9CE, 0.0028);

      this.camera = new THREE.PerspectiveCamera(44, w / h, 0.5, 450);
      this.camera.position.copy(this.camTarget);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.05;
      this.container.appendChild(this.renderer.domElement);

      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.07;
      this.controls.maxPolarAngle = Math.PI * 0.475;
      this.controls.minDistance = 12;
      this.controls.maxDistance = 175;
      this.controls.target.copy(this.lookTarget);

      this.controls.addEventListener('start', () => {
        this.isGliding = false;
      });

      this.buildSkyAndLights();
      this.buildMaterials();
      this.buildSocietyRoadsAndParks();
      this.buildAll50Houses();
      this.bindInteractions();

      this.clock = new THREE.Clock();
      this.animate();
    }

    buildSkyAndLights() {
      this.daySky = makeSkyTex(false);
      this.nightSky = makeSkyTex(true);
      this.skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(280, 24, 16),
        new THREE.MeshBasicMaterial({ map: this.daySky, side: THREE.BackSide, fog: false })
      );
      this.scene.add(this.skyDome);

      this.hemi = new THREE.HemisphereLight(0xFFFDF8, 0x7A7062, 0.78);
      this.scene.add(this.hemi);

      this.sun = new THREE.DirectionalLight(0xFFF3DE, 1.38);
      this.sun.position.set(45, 72, 42);
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.width = 2048;
      this.sun.shadow.mapSize.height = 2048;
      this.sun.shadow.camera.near = 10;
      this.sun.shadow.camera.far = 220;
      const d = 88;
      this.sun.shadow.camera.left = -d;
      this.sun.shadow.camera.right = d;
      this.sun.shadow.camera.top = d;
      this.sun.shadow.camera.bottom = -d;
      this.sun.shadow.bias = -0.0004;
      this.scene.add(this.sun);
    }

    buildMaterials() {
      this.mats = {
        wall35: new THREE.MeshStandardMaterial({ color: 0xF3EDE2, roughness: 0.82 }),
        wall4: new THREE.MeshStandardMaterial({ color: 0xEFEAE1, roughness: 0.82 }),
        charcoal: new THREE.MeshStandardMaterial({ color: 0x24282C, roughness: 0.45, metalness: 0.25 }),
        cedar: new THREE.MeshStandardMaterial({ color: 0x7D4F2D, roughness: 0.65 }),
        glass: new THREE.MeshPhysicalMaterial({ color: 0x8CB5CB, transparent: true, opacity: 0.48, roughness: 0.1 }),
        facade35: new THREE.MeshStandardMaterial({ map: makeElevationTex(false), roughness: 0.72 }),
        facade4: new THREE.MeshStandardMaterial({ map: makeElevationTex(true), roughness: 0.72 }),
        roof35: new THREE.MeshStandardMaterial({ color: 0xE2DACB, roughness: 0.85 }),
        roof4: new THREE.MeshStandardMaterial({ color: 0xD8D1C2, roughness: 0.85 }),
        soldRoof: makeSoldRoofMat(),
        solar: new THREE.MeshStandardMaterial({ color: 0x1A293F, roughness: 0.25, metalness: 0.55 }),
        paver: new THREE.MeshStandardMaterial({ color: 0xB8AE9E, roughness: 0.9 }),
        grass: new THREE.MeshStandardMaterial({ color: 0x4E7A4A, roughness: 0.94 }),
        roadStreet: new THREE.MeshStandardMaterial({ map: makeRoadTex(false), roughness: 0.92 }),
        roadBlvd: new THREE.MeshStandardMaterial({ map: makeRoadTex(true), roughness: 0.92 }),
        sidewalk: new THREE.MeshStandardMaterial({ color: 0xC8C1B4, roughness: 0.88 }),
        led: new THREE.MeshStandardMaterial({ color: 0xFFEBB8, emissive: 0xFFB84D, emissiveIntensity: 0.35 }),
        tree: new THREE.MeshStandardMaterial({ color: 0x39663A, roughness: 0.85 }),
        trunk: new THREE.MeshStandardMaterial({ color: 0x5A3F2B, roughness: 0.9 })
      };
    }

    box(parent, w, h, d, mat, x, y, z, cast, recv) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast !== false;
      m.receiveShadow = recv !== false;
      parent.add(m);
      return m;
    }

    addTree(parent, x, z, s) {
      const g = new THREE.Group();
      const sc = s || 1;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * sc, 0.22 * sc, 1.5 * sc, 7), this.mats.trunk);
      tr.position.y = 0.75 * sc;
      tr.castShadow = true;
      g.add(tr);

      const cr = new THREE.Mesh(new THREE.SphereGeometry(1.1 * sc, 10, 8), this.mats.tree);
      cr.position.y = 2.15 * sc;
      cr.scale.set(1, 1.18, 1);
      cr.castShadow = true;
      g.add(cr);

      g.position.set(x, 0, z);
      parent.add(g);
      this.treeCrowns.push({ mesh: cr, phase: x * 0.25 + z * 0.15 });
    }

    buildSocietyRoadsAndParks() {
      const env = new THREE.Group();
      this.scene.add(env);

      // Infinite horizon earth
      const earth = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.MeshStandardMaterial({ color: 0xD2C8B6, roughness: 0.96 }));
      earth.rotation.x = -Math.PI / 2;
      earth.position.y = -0.06;
      earth.receiveShadow = true;
      env.add(earth);

      // Society Master Pad (156 x 92 units)
      this.box(env, 156, 0.14, 92, new THREE.MeshStandardMaterial({ color: 0xDFD6C7, roughness: 0.92 }), 0, 0, 6, false, true);

      // Perimeter Compound Boundary Walls
      this.box(env, 156, 2.2, 0.6, this.mats.sidewalk, 0, 1.1, -40, true, true);
      this.box(env, 156, 2.2, 0.6, this.mats.sidewalk, 0, 1.1, 52, true, true);
      this.box(env, 0.6, 2.2, 92, this.mats.sidewalk, -78, 1.1, 6, true, true);
      this.box(env, 0.6, 2.2, 39, this.mats.sidewalk, 78, 1.1, -20.5, true, true);
      this.box(env, 0.6, 2.2, 39, this.mats.sidewalk, 78, 1.1, 32.5, true, true);

      // Street 1 (Block A — 25 ft road between H-01..13 & H-14..25) at z=-14.5
      this.box(env, 148, 0.1, 6.2, this.mats.roadStreet, 0, 0.08, -14.5, false, true);
      this.box(env, 148, 0.12, 1.2, this.mats.sidewalk, 0, 0.08, -18.2, false, true);
      this.box(env, 148, 0.12, 1.2, this.mats.sidewalk, 0, 0.08, -10.8, false, true);

      // Main 40 ft Carpeted Boulevard (Dividing Block A & Block B) at z=+6.5
      this.box(env, 154, 0.1, 10.6, this.mats.roadBlvd, 0, 0.08, 6.5, false, true);
      this.box(env, 154, 0.12, 1.5, this.mats.sidewalk, 0, 0.08, 0.5, false, true);
      this.box(env, 154, 0.12, 1.5, this.mats.sidewalk, 0, 0.08, 12.5, false, true);
      // Green center median strip along Main Boulevard
      for (let mx = -64; mx <= 60; mx += 14) {
        this.box(env, 10, 0.24, 1.1, this.mats.grass, mx, 0.16, 6.5, false, true);
        this.addTree(env, mx, 6.5, 0.72);
      }

      // Street 3 (Block B — 30 ft road between H-26..38 & H-39..50) at z=+29.5
      this.box(env, 148, 0.1, 6.8, this.mats.roadStreet, 0, 0.08, 29.5, false, true);
      this.box(env, 148, 0.12, 1.2, this.mats.sidewalk, 0, 0.08, 25.5, false, true);
      this.box(env, 148, 0.12, 1.2, this.mats.sidewalk, 0, 0.08, 33.5, false, true);

      // Cross Connector Road on West side (x=-72)
      this.box(env, 6.4, 0.09, 76, new THREE.MeshStandardMaterial({ color: 0x2B2F34, roughness: 0.9 }), -72, 0.07, 7, false, true);

      // MAIN ENTRANCE MONUMENT GATEHOUSE (East end of Main Boulevard x=+76)
      this.box(env, 1.6, 5.2, 2.0, this.mats.charcoal, 76, 2.6, 0.6, true, true);
      this.box(env, 1.6, 5.2, 2.0, this.mats.charcoal, 76, 2.6, 12.4, true, true);
      this.box(env, 2.8, 1.3, 14.5, this.mats.cedar, 76, 5.6, 6.5, true, true);
      this.box(env, 0.5, 0.18, 13.5, this.mats.led, 74.9, 4.9, 6.5, false, false);
      this.box(env, 3.6, 2.6, 2.6, this.mats.wall35, 72, 1.3, 6.5, true, true);

      // Boulevard Streetlights
      for (let lx = -62; lx <= 66; lx += 16) {
        this.box(env, 0.18, 4.2, 0.18, this.mats.charcoal, lx, 2.1, 0.6, true, false);
        this.box(env, 0.55, 0.14, 0.3, this.mats.led, lx, 4.2, 1.0, false, false);
      }

      // Block A Central Park & Masjid (x=+63, z=-4.5)
      this.box(env, 10.5, 0.18, 9.2, this.mats.grass, 62.5, 0.12, -4.5, false, true);
      this.box(env, 5.0, 2.8, 4.5, this.mats.wall35, 62.5, 1.45, -4.5, true, true);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), this.mats.wall35);
      dome.position.set(62.5, 2.85, -4.5);
      dome.castShadow = true;
      env.add(dome);
      this.addTree(env, 58.2, -7.5, 0.85);
      this.addTree(env, 66.8, -1.5, 0.85);

      // Block B Family Park & Gazebo Plaza (x=+63, z=+39)
      this.box(env, 10.5, 0.18, 10.2, this.mats.grass, 62.5, 0.12, 39.2, false, true);
      const plaza = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 0.2, 20), this.mats.paver);
      plaza.position.set(62.5, 0.16, 39.2);
      env.add(plaza);
      this.box(env, 3.4, 0.22, 3.4, this.mats.cedar, 62.5, 2.9, 39.2, true, true);
      [[61.0, 37.7], [64.0, 37.7], [61.0, 40.7], [64.0, 40.7]].forEach(([gx, gz]) => {
        this.box(env, 0.16, 2.8, 0.16, this.mats.charcoal, gx, 1.4, gz, true, false);
      });
      this.addTree(env, 58.5, 35.5, 0.9);
      this.addTree(env, 66.5, 42.5, 0.95);
    }

    buildSingleDoubleStoryHouse(house, x, z, rotY) {
      const is4 = house.marla === '4';
      const w = is4 ? 9.2 : 8.2;
      const d = is4 ? 11.4 : 10.4;
      const g = new THREE.Group();

      // Plot Plinth + Driveway Apron
      this.box(g, w + 0.4, 0.2, d + 1.2, this.mats.paver, 0, 0.1, 0.4, false, true);

      // Front Boundary Wall + Slatted Gate + Pillar Lights
      this.box(g, w * 0.34, 1.45, 0.28, is4 ? this.mats.wall4 : this.mats.wall35, w * 0.32, 0.8, d * 0.5 + 0.4, true, true);
      this.box(g, w * 0.54, 1.38, 0.16, this.mats.charcoal, -w * 0.16, 0.78, d * 0.5 + 0.4, true, false);
      this.box(g, w * 0.52, 0.08, 0.2, this.mats.cedar, -w * 0.16, 1.1, d * 0.5 + 0.4, false, false);

      // Main Double-Story Architectural Box (with Photoreal Elevation Texture on front face!)
      const sideMat = is4 ? this.mats.wall4 : this.mats.wall35;
      const frontMat = is4 ? this.mats.facade4 : this.mats.facade35;
      const bodyGeo = new THREE.BoxGeometry(w, 6.4, d * 0.74);
      const bodyMats = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];
      const body = new THREE.Mesh(bodyGeo, bodyMats);
      body.position.set(0, 3.35, -d * 0.08);
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData = { houseId: house.id };
      g.add(body);

      // 3D Cantilevered Upper Balcony Slab + Glass Railing
      this.box(g, w * 0.58, 0.22, 1.4, sideMat, -w * 0.18, 3.45, d * 0.34, true, true);
      this.box(g, w * 0.58, 0.82, 0.08, this.mats.glass, -w * 0.18, 3.95, d * 0.40, false, false);

      // Vertical 3D Cedar Louver Feature Box (right side upper facade)
      this.box(g, w * 0.34, 2.7, 0.42, this.mats.charcoal, w * 0.24, 5.0, d * 0.31, true, false);
      for (let lx = -w * 0.12; lx <= w * 0.12; lx += 0.45) {
        this.box(g, 0.12, 2.4, 0.14, this.mats.cedar, w * 0.24 + lx, 5.0, d * 0.34, true, false);
      }

      // Rooftop Slab & Parapet + Solar Panels
      const origRoofMat = is4 ? this.mats.roof4 : this.mats.roof35;
      const roofCap = this.box(g, w + 0.35, 0.28, d * 0.78, house.status === 'sold' ? this.mats.soldRoof : origRoofMat, 0, 6.68, -d * 0.08, true, true);
      roofCap.userData = { houseId: house.id };

      // Rooftop Solar Panel
      const sp = this.box(g, w * 0.42, 0.08, 1.5, this.mats.solar, -w * 0.15, 7.0, -d * 0.18, true, false);
      sp.rotation.x = 0.28;

      // Floating House Number / SOLD Badge Sprite above roof
      const badge = makeBadgeSprite(house.id, house.marla, house.status === 'sold');
      badge.position.set(0, 9.6, 0);
      g.add(badge);

      g.position.set(x, 0.08, z);
      g.rotation.y = rotY;
      this.scene.add(g);

      this.houseEntries.push({
        house: house,
        group: g,
        hitMeshes: [body, roofCap],
        roofCap: roofCap,
        origRoofMat: origRoofMat,
        badgeSprite: badge
      });
    }

    buildAll50Houses() {
      // Block A Row 1: H-01..13 (13 houses of 3.5 Marla) at z=-24.5, facing +z onto Street 1
      for (let i = 0; i < 13; i++) {
        this.buildSingleDoubleStoryHouse(this.houses[i], -60 + i * 10.2, -24.5, 0);
      }
      // Block A Row 2: H-14..25 (12 houses of 3.5 Marla) at z=-4.5, facing -z onto Street 1
      for (let i = 13; i < 25; i++) {
        const col = i - 13;
        this.buildSingleDoubleStoryHouse(this.houses[i], -60 + col * 10.2, -4.5, Math.PI);
      }
      // Block B Row 3: H-26..38 (13 houses of 4 Marla) at z=+19.0, facing -z onto Main Boulevard
      for (let i = 25; i < 38; i++) {
        const col = i - 25;
        this.buildSingleDoubleStoryHouse(this.houses[i], -61 + col * 10.6, 19.0, Math.PI);
      }
      // Block B Row 4: H-39..50 (12 houses of 4 Marla) at z=+40.0, facing -z onto Street 3
      for (let i = 38; i < 50; i++) {
        const col = i - 38;
        this.buildSingleDoubleStoryHouse(this.houses[i], -61 + col * 10.6, 40.0, Math.PI);
      }
    }

    // Refresh SOLD roof stamps & floating badges whenever user toggles Sold/Available
    refreshStatuses() {
      this.houseEntries.forEach((entry) => {
        const isSold = entry.house.status === 'sold';
        entry.roofCap.material = isSold ? this.mats.soldRoof : entry.origRoofMat;

        entry.group.remove(entry.badgeSprite);
        if (entry.badgeSprite.material.map) entry.badgeSprite.material.map.dispose();
        entry.badgeSprite.material.dispose();

        const nextBadge = makeBadgeSprite(entry.house.id, entry.house.marla, isSold);
        nextBadge.position.set(0, 9.6, 0);
        entry.group.add(nextBadge);
        entry.badgeSprite = nextBadge;
      });
    }

    applyFilterVisuals(filterFn) {
      this.houseEntries.forEach((entry) => {
        const match = filterFn(entry.house);
        entry.badgeSprite.material.opacity = match ? 1.0 : 0.22;
        entry.group.scale.y = match ? 1.0 : 0.65;
      });
    }

    setCameraPreset(preset) {
      this.autoOrbit = false;
      this.isGliding = true;
      if (preset === 'aerial') {
        this.camTarget.set(0, 52, 74);
        this.lookTarget.set(0, 1, 6);
      } else if (preset === 'gate') {
        this.camTarget.set(92, 12, 16);
        this.lookTarget.set(42, 3, 6.5);
      } else if (preset === 'blockA') {
        this.camTarget.set(-34, 15, -14.5);
        this.lookTarget.set(16, 3.2, -14.5);
      } else if (preset === 'blockB') {
        this.camTarget.set(-38, 16, 6.5);
        this.lookTarget.set(18, 3.5, 18);
      }
    }

    flyToHouse(houseId) {
      const found = this.houseEntries.find((e) => e.house.id === houseId);
      if (!found) return;
      const p = found.group.position;
      this.autoOrbit = false;
      this.isGliding = true;
      this.camTarget.set(p.x + 12, 14, p.z + 18);
      this.lookTarget.set(p.x, 3.5, p.z);
    }

    setAutoOrbit(on) {
      this.autoOrbit = !!on;
      if (this.autoOrbit) this.isGliding = false;
    }

    setEveningMode(isEvening) {
      this.isEvening = !!isEvening;
      if (this.isEvening) {
        this.skyDome.material.map = this.nightSky;
        this.skyDome.material.needsUpdate = true;
        this.scene.fog.color.setHex(0x131D2E);
        this.sun.intensity = 0.28;
        this.sun.color.setHex(0x88A8D8);
        this.hemi.intensity = 0.34;
        this.mats.led.emissiveIntensity = 1.6;
      } else {
        this.skyDome.material.map = this.daySky;
        this.skyDome.material.needsUpdate = true;
        this.scene.fog.color.setHex(0xDFD9CE);
        this.sun.intensity = 1.38;
        this.sun.color.setHex(0xFFF3DE);
        this.hemi.intensity = 0.78;
        this.mats.led.emissiveIntensity = 0.35;
      }
    }

    bindInteractions() {
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let downPos = { x: 0, y: 0 };

      const allHits = [];
      this.houseEntries.forEach((e) => {
        allHits.push(...e.hitMeshes);
      });

      this.renderer.domElement.addEventListener('pointerdown', (e) => {
        downPos = { x: e.clientX, y: e.clientY };
      });

      this.renderer.domElement.addEventListener('pointermove', (e) => {
        const rect = this.renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, this.camera);
        const hits = raycaster.intersectObjects(allHits, false);
        if (hits.length > 0 && hits[0].object.userData.houseId) {
          const hid = hits[0].object.userData.houseId;
          this.renderer.domElement.style.cursor = 'pointer';
          if (typeof this.callbacks.onHouseHover === 'function') {
            this.callbacks.onHouseHover(hid, e.clientX - rect.left, e.clientY - rect.top);
          }
        } else {
          this.renderer.domElement.style.cursor = 'grab';
          if (typeof this.callbacks.onHouseHover === 'function') {
            this.callbacks.onHouseHover(null);
          }
        }
      });

      this.renderer.domElement.addEventListener('pointerup', (e) => {
        const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        if (dist > 6) return; // Was a drag orbit, not a click

        const rect = this.renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, this.camera);
        const hits = raycaster.intersectObjects(allHits, false);
        if (hits.length > 0 && hits[0].object.userData.houseId) {
          if (typeof this.callbacks.onHouseClick === 'function') {
            this.callbacks.onHouseClick(hits[0].object.userData.houseId);
          }
        }
      });

      window.addEventListener('resize', () => {
        const w = this.container.clientWidth || 1000;
        const h = this.container.clientHeight || 560;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      });
    }

    resize() {
      const w = this.container.clientWidth || 1000;
      const h = this.container.clientHeight || 560;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    animate() {
      requestAnimationFrame(() => this.animate());
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.elapsedTime;

      if (this.isGliding) {
        const alpha = 1 - Math.exp(-4.5 * dt);
        this.camera.position.lerp(this.camTarget, alpha);
        this.controls.target.lerp(this.lookTarget, alpha);
        if (this.camera.position.distanceTo(this.camTarget) < 0.2) {
          this.isGliding = false;
        }
      }

      if (this.autoOrbit) {
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.85;
      } else {
        this.controls.autoRotate = false;
      }

      // Gentle breeze on society trees
      this.treeCrowns.forEach((tc) => {
        tc.mesh.rotation.z = Math.sin(elapsed * 1.1 + tc.phase) * 0.03;
      });

      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    }
  }

  window.Society3DView = Society3DView;
})();
