(() => {
  'use strict';

  const createApexOne = (THREE) => {
    const root = new THREE.Group();
    root.name = 'APEX_ONE_PROCEDURAL_VEHICLE';
    const parts = {};
    const materials = {
      paint: new THREE.MeshPhysicalMaterial({ color: 0xd8dde0, metalness: 0.72, roughness: 0.23, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.6 }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0x152729, metalness: 0.12, roughness: 0.1, transmission: 0.12, transparent: true, opacity: 0.9, clearcoat: 1 }),
      blackGlass: new THREE.MeshPhysicalMaterial({ color: 0x050a0c, metalness: 0.28, roughness: 0.16, clearcoat: 1 }),
      carbon: new THREE.MeshStandardMaterial({ color: 0x101615, metalness: 0.62, roughness: 0.32 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x090d0d, roughness: 0.94 }),
      rubberSide: new THREE.MeshStandardMaterial({ color: 0x171d1c, roughness: 0.82 }),
      alloy: new THREE.MeshStandardMaterial({ color: 0xb9c7c0, metalness: 0.94, roughness: 0.18 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: 0x27312f, metalness: 0.86, roughness: 0.28 }),
      disc: new THREE.MeshStandardMaterial({ color: 0x68716e, metalness: 0.92, roughness: 0.34 }),
      interior: new THREE.MeshStandardMaterial({ color: 0x172321, metalness: 0.12, roughness: 0.68 }),
      leather: new THREE.MeshStandardMaterial({ color: 0x202a27, roughness: 0.78 }),
      accent: new THREE.MeshStandardMaterial({ color: 0xc9f34a, metalness: 0.42, roughness: 0.28 }),
      caliper: new THREE.MeshStandardMaterial({ color: 0xc9f34a, metalness: 0.48, roughness: 0.3 }),
      led: new THREE.MeshStandardMaterial({ color: 0xdfffe9, emissive: 0xc9f34a, emissiveIntensity: 4.5, toneMapped: false }),
      redLed: new THREE.MeshStandardMaterial({ color: 0xff4a3d, emissive: 0xff2418, emissiveIntensity: 3.2, toneMapped: false }),
      screen: new THREE.MeshStandardMaterial({ color: 0x071313, emissive: 0x123b35, emissiveIntensity: 0.65, metalness: 0.15, roughness: 0.2 })
    };
    const register = (key, object, materialKey) => {
      object.name = key;
      object.userData.apexPart = key;
      if (materialKey) object.userData.materialKey = materialKey;
      root.add(object);
      (parts[key] ||= []).push(object);
      return object;
    };
    const mesh = (key, geometry, material, position, rotation, scale) => {
      const object = new THREE.Mesh(geometry, material);
      if (position) object.position.set(...position);
      if (rotation) object.rotation.set(...rotation);
      if (scale) object.scale.set(...scale);
      object.castShadow = true;
      object.receiveShadow = true;
      return register(key, object, Object.keys(materials).find((name) => materials[name] === material));
    };
    const box = (key, size, material, position, rotation = [0, 0, 0], bevel = 0) => {
      let geometry = new THREE.BoxGeometry(...size);
      if (bevel > 0) {
        const shape = new THREE.Shape();
        const w = size[0] / 2, h = size[1] / 2, r = Math.min(bevel, w * 0.45, h * 0.45);
        shape.moveTo(-w + r, -h); shape.lineTo(w - r, -h); shape.quadraticCurveTo(w, -h, w, -h + r);
        shape.lineTo(w, h - r); shape.quadraticCurveTo(w, h, w - r, h); shape.lineTo(-w + r, h);
        shape.quadraticCurveTo(-w, h, -w, h - r); shape.lineTo(-w, -h + r); shape.quadraticCurveTo(-w, -h, -w + r, -h);
        geometry = new THREE.ExtrudeGeometry(shape, { depth: size[2], bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: Math.min(bevel, size[2] * 0.2), bevelThickness: Math.min(bevel, size[2] * 0.2) });
        geometry.translate(0, 0, -size[2] / 2);
      }
      return mesh(key, geometry, material, position, rotation);
    };
    const tube = (key, points, radius, material, closed = false, tubularSegments = 48) => {
      const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)), closed, 'centripetal');
      return mesh(key, new THREE.TubeGeometry(curve, tubularSegments, radius, 8, closed), material);
    };
    const loft = (key, stations, material, radialSegments = 32) => {
      const vertices = [], indices = [];
      stations.forEach((s) => {
        for (let j = 0; j <= radialSegments; j += 1) {
          const a = (j / radialSegments) * Math.PI * 2;
          vertices.push(s.x, s.y + Math.sin(a) * s.h, Math.cos(a) * s.w);
        }
      });
      for (let i = 0; i < stations.length - 1; i += 1) {
        for (let j = 0; j < radialSegments; j += 1) {
          const a = i * (radialSegments + 1) + j, b = a + radialSegments + 1;
          indices.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      geometry.setIndex(indices); geometry.computeVertexNormals();
      return mesh(key, geometry, material);
    };
    const wheelParts = [];
    const wheelRadius = 0.57;
    const wheelX = [-1.52, 1.55];
    const makeWheel = (x, side, index) => {
      const z = side * 0.94, group = new THREE.Group();
      group.position.set(x, 0.69, z);
      group.rotation.y = side < 0 ? Math.PI : 0;
      register('wheel-assembly-' + index, group);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.32, 64, 1, false), materials.rubber);
      tire.rotation.x = Math.PI / 2; tire.castShadow = true; group.add(tire);
      const sidewall = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.075, 12, 64), materials.rubberSide);
      sidewall.position.z = 0.17; group.add(sidewall);
      const innerSidewall = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.045, 10, 64), materials.rubberSide);
      innerSidewall.position.z = -0.17; group.add(innerSidewall);
      // Three shallow circumferential tread channels add readable tire definition without dozens of draw calls.
      [-0.105, 0, 0.105].forEach((offset) => {
        const groove = new THREE.Mesh(new THREE.TorusGeometry(0.558, 0.008, 5, 64), materials.darkMetal);
        groove.position.z = offset;
        group.add(groove);
      });
      const rimBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.405, 0.405, 0.335, 48), materials.darkMetal);
      rimBarrel.rotation.x = Math.PI / 2; group.add(rimBarrel);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.025, 64), materials.disc);
      disc.rotation.x = Math.PI / 2; disc.position.z = 0.19; group.add(disc);
      const rotorRing = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.012, 6, 64), materials.alloy);
      rotorRing.position.z = 0.208; group.add(rotorRing);
      const rotorHoleGeometry = new THREE.CylinderGeometry(0.012, 0.012, 0.028, 8);
      const rotorHoles = new THREE.InstancedMesh(rotorHoleGeometry, materials.carbon, 20);
      const rotorHoleTransform = new THREE.Object3D();
      for (let i = 0; i < 20; i += 1) {
        const a = (i / 20) * Math.PI * 2;
        rotorHoleTransform.position.set(Math.cos(a) * 0.285, Math.sin(a) * 0.285, 0.209);
        rotorHoleTransform.rotation.set(Math.PI / 2, 0, 0);
        rotorHoleTransform.updateMatrix();
        rotorHoles.setMatrixAt(i, rotorHoleTransform.matrix);
      }
      rotorHoles.instanceMatrix.needsUpdate = true;
      rotorHoles.castShadow = false;
      group.add(rotorHoles);
      const spokeMeshes = [];
      const splitSpokeMeshes = [];
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.052, 0.045), materials.alloy);
        spoke.position.set(Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0.235);
        spoke.rotation.z = a + 0.18; group.add(spoke); spokeMeshes.push(spoke);
        const split = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 0.026), materials.darkMetal);
        split.position.set(Math.cos(a + 0.14) * 0.3, Math.sin(a + 0.14) * 0.3, 0.238);
        split.rotation.z = a + 0.14; group.add(split); splitSpokeMeshes.push(split);
      }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 32), materials.darkMetal);
      hub.rotation.x = Math.PI / 2; hub.position.z = 0.25; group.add(hub);
      const boltGeometry = new THREE.CylinderGeometry(0.014, 0.014, 0.018, 10);
      const lugBolts = new THREE.InstancedMesh(boltGeometry, materials.alloy, 5);
      const boltTransform = new THREE.Object3D();
      for (let i = 0; i < 5; i += 1) {
        const angle = (i / 5) * Math.PI * 2;
        boltTransform.position.set(Math.cos(angle) * 0.118, Math.sin(angle) * 0.118, 0.255);
        boltTransform.rotation.set(Math.PI / 2, 0, 0);
        boltTransform.updateMatrix();
        lugBolts.setMatrixAt(i, boltTransform.matrix);
      }
      lugBolts.instanceMatrix.needsUpdate = true;
      lugBolts.castShadow = false;
      group.add(lugBolts);
      const center = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.064, 32), materials.accent);
      center.rotation.x = Math.PI / 2; center.position.z = 0.255; group.add(center);
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.28, 0.11), materials.caliper);
      caliper.position.set(0.28, 0.04, 0.205); group.add(caliper);
      wheelParts.push({ group, tire, disc, spokes: spokeMeshes, splitSpokes: splitSpokeMeshes, x, side });
    };
    // Primary body shell: a smooth, closed loft with changing width and shoulder height.
    loft('body-shell', [
      { x: -2.36, y: 0.91, w: 0.68, h: 0.29 }, { x: -2.15, y: 0.96, w: 0.82, h: 0.38 },
      { x: -1.72, y: 1.0, w: 0.91, h: 0.42 }, { x: -1.15, y: 1.02, w: 0.94, h: 0.43 },
      { x: -0.45, y: 1.04, w: 0.91, h: 0.42 }, { x: 0.45, y: 1.04, w: 0.92, h: 0.4 },
      { x: 1.25, y: 1.02, w: 0.9, h: 0.37 }, { x: 1.9, y: 0.99, w: 0.84, h: 0.34 },
      { x: 2.3, y: 0.95, w: 0.69, h: 0.28 }, { x: 2.43, y: 0.92, w: 0.42, h: 0.19 }
    ], materials.paint, 40);
    const frontNoseCap = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), materials.paint);
    frontNoseCap.scale.set(0.18, 0.2, 0.52); frontNoseCap.position.set(2.36, 0.93, 0);
    register('front-nose-cap', frontNoseCap, 'paint');
    const rearTailCap = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), materials.paint);
    rearTailCap.scale.set(0.16, 0.25, 0.62); rearTailCap.position.set(-2.31, 0.94, 0);
    register('rear-tail-cap', rearTailCap, 'paint');
    // Hood and rear deck highlight surfaces.
    loft('hood-sculpture', [
      { x: 0.72, y: 1.25, w: 0.76, h: 0.13 }, { x: 1.1, y: 1.28, w: 0.77, h: 0.12 },
      { x: 1.58, y: 1.27, w: 0.72, h: 0.11 }, { x: 2.05, y: 1.19, w: 0.58, h: 0.08 }
    ], materials.paint, 24);
    loft('rear-deck-sculpture', [
      { x: -2.18, y: 1.2, w: 0.62, h: 0.08 }, { x: -1.72, y: 1.29, w: 0.74, h: 0.1 },
      { x: -1.2, y: 1.3, w: 0.73, h: 0.1 }, { x: -0.82, y: 1.26, w: 0.67, h: 0.08 }
    ], materials.paint, 24);
    // Glasshouse and roof.
    loft('glasshouse', [
      { x: -1.22, y: 1.55, w: 0.62, h: 0.24 }, { x: -0.83, y: 1.76, w: 0.66, h: 0.34 },
      { x: -0.34, y: 1.91, w: 0.65, h: 0.33 }, { x: 0.35, y: 1.91, w: 0.64, h: 0.33 },
      { x: 0.82, y: 1.73, w: 0.62, h: 0.3 }, { x: 1.08, y: 1.52, w: 0.56, h: 0.2 }
    ], materials.glass, 40);
    loft('floating-roof', [
      { x: -0.78, y: 2.17, w: 0.53, h: 0.055 }, { x: -0.38, y: 2.25, w: 0.57, h: 0.055 },
      { x: 0.28, y: 2.25, w: 0.56, h: 0.055 }, { x: 0.72, y: 2.14, w: 0.51, h: 0.05 }
    ], materials.paint, 24);
    const panoramicPanel = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.018, 0.82), materials.blackGlass);
    panoramicPanel.position.set(-0.02, 2.225, 0);
    register('panoramic-roof-glass', panoramicPanel, 'blackGlass');
    const panoramicHighlight = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.006, 0.76), materials.glass);
    panoramicHighlight.position.set(-0.02, 2.237, 0);
    register('panoramic-roof-highlight', panoramicHighlight, 'glass');
    panoramicPanel.visible = false;
    panoramicHighlight.visible = false;
    // Window surrounds, pillars and glass divisions.
    [-1, 1].forEach((side) => {
      const z = side * 0.65;
      tube('window-beltline-' + side, [[-1.22,1.56,z],[-0.8,1.7,z],[-0.35,1.78,z],[0.35,1.78,z],[0.82,1.68,z],[1.08,1.52,z]], 0.025, materials.darkMetal);
      tube('a-pillar-' + side, [[0.92,1.48,side*0.57],[0.7,1.85,side*0.59],[0.42,2.2,side*0.54]], 0.045, materials.paint);
      tube('c-pillar-' + side, [[-1.15,1.48,side*0.59],[-0.95,1.85,side*0.61],[-0.76,2.15,side*0.54]], 0.055, materials.paint);
      tube('roof-rail-' + side, [[-0.77,2.2,side*0.52],[-0.35,2.25,side*0.55],[0.3,2.25,side*0.54],[0.72,2.16,side*0.5]], 0.025, materials.darkMetal);
      tube('door-outline-' + side, [[-1.32,1.24,side*0.88],[-1.28,0.78,side*0.91],[-0.72,0.68,side*0.93],[0.72,0.68,side*0.93],[1.25,0.82,side*0.88],[1.34,1.27,side*0.83]], 0.012, materials.darkMetal, false, 36);
      tube('side-character-line-' + side, [[-2.0,1.05,side*0.83],[-1.35,1.12,side*0.92],[-0.4,1.14,side*0.94],[0.7,1.12,side*0.91],[1.75,1.08,side*0.79]], 0.018, materials.alloy);
      box('flush-door-handle-' + side, [0.2,0.035,0.025], materials.darkMetal, [-0.45,1.22,side*0.91], [0,0,0], 0.015);
      box('mirror-stem-' + side, [0.16,0.045,0.07], materials.darkMetal, [0.88,1.52,side*0.78], [0,0,side*0.16]);
      const mirror = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12), materials.paint);
      mirror.scale.set(1.15,0.55,0.72); mirror.position.set(0.92,1.57,side*0.88); register('aero-mirror-' + side, mirror, 'paint');
      const mirrorGlass = new THREE.Mesh(new THREE.SphereGeometry(0.105,16,10), materials.glass);
      mirrorGlass.scale.set(1.1,0.42,0.6); mirrorGlass.position.set(0.96,1.58,side*0.98); register('mirror-glass-' + side, mirrorGlass, 'glass');
      // Side intake and carbon sill.
      box('side-intake-' + side, [0.48,0.12,0.035], materials.carbon, [1.32,0.91,side*0.89], [0,0,-0.12], 0.035);
      for (let i=0;i<3;i+=1) box('side-intake-fin-' + side + '-' + i,[0.025,0.1,0.02],materials.alloy,[1.15+i*0.1,0.91,side*0.915],[0,0,-0.12]);
      box('carbon-side-skirt-' + side,[2.45,0.12,0.16],materials.carbon,[0,0.52,side*0.89],[0,0,0],0.035);
      tube('side-skirt-accent-' + side,[[-1.1,0.54,side*0.98],[0,0.52,side*0.98],[1.1,0.54,side*0.98]],0.012,materials.accent);
    });
    // Front fascia, splitter, grille and active aero.
    box('front-fascia', [0.2,0.36,1.34], materials.carbon, [2.28,0.83,0], [0,0,0], 0.07);
    box('front-splitter', [0.55,0.055,1.88], materials.carbon, [2.35,0.58,0], [0,0,-0.025], 0.025);
    box('front-splitter-edge', [0.08,0.035,1.92], materials.accent, [2.58,0.59,0]);
    box('front-intake', [0.12,0.2,0.9], materials.blackGlass, [2.4,0.84,0], [0,0,0], 0.035);
    for(let i=0;i<7;i+=1) box('front-grille-slat-'+i,[0.035,0.17,0.82],materials.darkMetal,[2.47,0.84,-0.36+i*0.12]);
    [-1,1].forEach((side) => {
      box('hood-heat-extractor-' + side, [0.34,0.025,0.105], materials.carbon, [1.42,1.385,side*0.48], [0,0,-0.045], 0.018);
      for (let i = 0; i < 3; i += 1) {
        box('hood-extractor-fin-' + side + '-' + i, [0.025,0.012,0.09], materials.alloy, [1.31+i*0.105,1.402,side*0.48], [0,0,-0.045]);
      }
    });
    [-1,1].forEach((side)=>{
      box('front-corner-vent-'+side,[0.16,0.22,0.24],materials.carbon,[2.26,0.88,side*0.65],[0,0,side*-0.2],0.035);
      for(let i=0;i<3;i+=1) box('front-vent-fin-'+side+'-'+i,[0.1,0.018,0.2],materials.alloy,[2.34,0.86+i*0.055,side*0.65],[0,0,side*-0.2]);
      const head = new THREE.Group(); head.position.set(2.28,1.18,side*0.57); register('headlamp-assembly-'+side,head);
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.25,0.09,0.34),materials.blackGlass); lens.rotation.z=-0.08; head.add(lens);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.27,0.018,0.3),materials.led); blade.position.y=0.025; blade.rotation.z=-0.08; head.add(blade);
      const lowerBlade = new THREE.Mesh(new THREE.BoxGeometry(0.2,0.012,0.22),materials.led); lowerBlade.position.set(0.025,-0.025,0); lowerBlade.rotation.z=-0.08; head.add(lowerBlade);
      for(let i=0;i<3;i+=1){const led=new THREE.Mesh(new THREE.BoxGeometry(0.018,0.024,0.07),materials.led);led.position.set(0.02,0.02,-0.1+i*0.1);head.add(led);}
      box('front-canard-'+side,[0.32,0.045,0.16],materials.carbon,[2.18,0.68,side*0.83],[0,0,side*0.18]);
      tube('hood-crease-'+side,[[0.72,1.37,side*0.18],[1.25,1.38,side*0.34],[1.85,1.28,side*0.52],[2.25,1.12,side*0.56]],0.014,materials.alloy);
    });
    // Rear fascia and continuous light bar.
    box('rear-diffuser', [0.48,0.18,1.72], materials.carbon, [-2.25,0.63,0], [0,0,0], 0.04);
    box('rear-valance', [0.16,0.25,1.42], materials.blackGlass, [-2.34,0.88,0], [0,0,0], 0.045);
    box('rear-lightbar', [0.045,0.055,1.34], materials.redLed, [-2.39,1.18,0]);
    [-1,1].forEach((side)=>{
      box('rear-lamp-end-'+side,[0.06,0.1,0.2],materials.redLed,[-2.34,1.17,side*0.64]);
      for (let i = 0; i < 3; i += 1) {
        box('rear-led-segment-' + side + '-' + i,[0.025,0.035,0.055],materials.redLed,[-2.405,1.18,side*(0.24+i*0.13)]);
      }
      box('diffuser-fin-'+side,[0.42,0.2,0.035],materials.darkMetal,[-2.26,0.56,side*0.52],[0,0,0.08]);
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.09,0.14,24),materials.alloy);
      exhaust.rotation.z=Math.PI/2; exhaust.position.set(-2.39,0.72,side*0.56); register('rear-aero-outlet-'+side,exhaust);
    });
    box('rear-spoiler-blade',[0.38,0.055,1.42],materials.carbon,[-1.98,1.43,0],[0,0,0.02]);
    [-1,1].forEach((side)=>box('rear-spoiler-mount-'+side,[0.08,0.22,0.055],materials.darkMetal,[-1.98,1.31,side*0.48]));
    // Wheel arches and four detailed wheel assemblies.
    wheelX.forEach((x, axle)=>{
      [-1,1].forEach((side)=>{
        const z=side*0.92, idx=axle*2+(side>0?1:0);
        const arch=new THREE.Mesh(new THREE.TorusGeometry(0.64,0.055,10,64,Math.PI),materials.carbon);
        arch.position.set(x,0.72,z); register('wheel-arch-trim-'+idx,arch);
        const lip=new THREE.Mesh(new THREE.TorusGeometry(0.59,0.018,8,64,Math.PI),materials.alloy);
        lip.position.set(x,0.72,z+side*0.015); register('wheel-arch-lip-'+idx,lip);
        makeWheel(x,side,idx);
      });
    });
    // Underbody, battery tray, suspension hints and aero details.
    box('undertray',[3.8,0.12,1.55],materials.carbon,[0,0.48,0]);
    box('battery-case',[2.45,0.18,1.24],materials.darkMetal,[-0.05,0.42,0]);
    [-1,1].forEach((side)=>{
      for(let i=0;i<4;i+=1) box('underfloor-vane-'+side+'-'+i,[0.38,0.035,0.025],materials.carbon,[-1.2+i*0.72,0.34,side*0.48],[0,0,0.03]);
    });
    // Cockpit: visible through the panoramic glazing.
    box('dashboard',[1.18,0.17,1.18],materials.interior,[0.72,1.49,0],[0,0,-0.05],0.04);
    box('dashboard-upper',[1.1,0.055,1.12],materials.leather,[0.72,1.6,0],[0,0,-0.05],0.025);
    box('instrument-bezel',[0.46,0.045,0.5],materials.darkMetal,[0.82,1.68,0]);
    box('instrument-display',[0.38,0.025,0.42],materials.screen,[0.82,1.705,0]);
    box('center-display-bezel',[0.39,0.055,0.32],materials.darkMetal,[0.08,1.58,0]);
    box('center-display',[0.32,0.04,0.25],materials.screen,[0.08,1.612,0]);
    tube('dashboard-ambient-line',[[0.18,1.64,-0.52],[0.72,1.65,-0.55],[1.26,1.64,-0.52]],0.008,materials.accent);
    box('center-console',[1.0,0.18,0.34],materials.leather,[-0.12,1.34,0],[0,0,0.04],0.04);
    for (let i = 0; i < 4; i += 1) {
      box('console-control-' + i,[0.045,0.018,0.045],materials.alloy,[-0.42+i*0.17,1.445,0.02]);
    }
    [-1,1].forEach((side)=>{
      const seatX=-0.62, seatZ=side*0.31;
      box('seat-base-'+side,[0.55,0.13,0.48],materials.leather,[seatX,1.18,seatZ],[0,0,-0.08],0.06);
      box('seat-back-'+side,[0.18,0.62,0.47],materials.leather,[seatX-0.18,1.49,seatZ],[0,0,-0.18],0.07);
      box('seat-headrest-'+side,[0.16,0.2,0.31],materials.interior,[seatX-0.22,1.84,seatZ],[0,0,-0.18],0.05);
      box('seat-center-insert-'+side,[0.025,0.4,0.25],materials.interior,[seatX-0.07,1.48,seatZ],[0,0,-0.18]);
      tube('seat-back-stitch-'+side,[[seatX-0.09,1.31,seatZ-side*0.14],[seatX-0.09,1.48,seatZ-side*0.14],[seatX-0.09,1.67,seatZ-side*0.12]],0.006,materials.alloy);
      tube('seat-bolster-'+side,[[seatX-0.25,1.24,seatZ+side*0.2],[seatX-0.34,1.48,seatZ+side*0.2],[seatX-0.3,1.73,seatZ+side*0.16]],0.012,materials.accent);
      box('door-card-'+side,[0.82,0.13,0.07],materials.interior,[-0.25,1.27,side*0.59],[0,0,-0.04],0.025);
      box('door-armrest-'+side,[0.48,0.045,0.085],materials.leather,[-0.22,1.34,side*0.62],[0,0,-0.04],0.018);
      tube('door-ambient-trim-'+side,[[-0.62,1.37,side*0.65],[-0.2,1.38,side*0.65],[0.14,1.35,side*0.65]],0.007,materials.accent);
    });
    const steering = new THREE.Mesh(new THREE.TorusGeometry(0.19,0.025,10,40),materials.darkMetal);
    steering.position.set(0.47,1.55,0.43); steering.rotation.x=0.22; register('steering-wheel',steering);
    box('steering-hub',[0.08,0.08,0.08],materials.accent,[0.47,1.55,0.43]);
    for(let i=0;i<3;i+=1) box('steering-spoke-'+i,[0.025,0.2,0.025],materials.alloy,[0.47,1.55,0.43],[0,0,i*Math.PI*2/3]);
    // Micro-details: emblems, charging flap, sensors, vents and light signatures.
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.018,48),materials.darkMetal);
    badge.rotation.z=Math.PI/2; badge.position.set(2.44,1.02,0); register('front-apex-emblem',badge);
    const rearBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.065,0.018,48),materials.accent);
    rearBadge.rotation.z=Math.PI/2; rearBadge.position.set(-2.4,1.04,0); register('rear-apex-emblem',rearBadge);
    [-1,1].forEach((side)=>{
      box('fender-gill-'+side,[0.26,0.025,0.025],materials.darkMetal,[1.58,1.34,side*0.72],[0,0,-0.12]);
      box('charging-port-'+side,[0.18,0.12,0.025],materials.darkMetal,[-1.5,1.19,side*0.91],[0,0,0],0.025);
      const sensor=new THREE.Mesh(new THREE.SphereGeometry(0.025,12,8),materials.blackGlass);
      sensor.position.set(2.22,1.03,side*0.73); register('parking-sensor-'+side,sensor);
    });
    root.userData.parts = parts;
    root.userData.materials = materials;
    root.userData.wheels = wheelParts;
    root.userData.paint = materials.paint;
    root.userData.glass = materials.glass;
    root.userData.interior = materials.interior;
    root.userData.caliper = materials.caliper;
    root.userData.light = materials.led;
    root.userData.setConfiguration = (configuration) => {
      if (!configuration) return;
      if (configuration.colorValue) materials.paint.color.set(configuration.colorValue);
      if (configuration.interiorColor) { materials.interior.color.set(configuration.interiorColor); materials.leather.color.set(configuration.interiorColor); }
      if (configuration.caliperValue) materials.caliper.color.set(configuration.caliperValue);
      const lightsOn = configuration.tech?.includes('lighting') !== false;
      materials.led.emissiveIntensity = lightsOn ? 4.5 : 0.08;
      materials.redLed.emissiveIntensity = lightsOn ? 3.2 : 0.08;
      const tint = configuration.detailKey === 'smoked' ? 0x080f11 : configuration.detailKey === 'clear' ? 0x34494a : 0x152729;
      materials.glass.color.set(tint);
      const size = Number(configuration.size) || 21;
      const scale = size === 22 ? 1.055 : size === 20 ? 0.95 : 1;
      wheelParts.forEach(({ group, spokes, splitSpokes }) => {
        group.scale.setScalar(scale);
        spokes.forEach((spoke, index) => { spoke.visible = configuration.wheelKey !== 'c' || index % 2 === 0; });
        splitSpokes.forEach((spoke) => { spoke.visible = configuration.wheelKey === 'a'; });
      });
      const panoramic = configuration.roofKey === 'panoramic';
      (parts['panoramic-roof-glass'] || []).forEach((part) => { part.visible = panoramic; });
      (parts['panoramic-roof-highlight'] || []).forEach((part) => { part.visible = panoramic; });
      const stealth = configuration.detailKey === 'stealth';
      (parts['front-splitter-edge'] || []).forEach((part) => { part.visible = !stealth; });
      const hudEnabled = configuration.tech?.includes('hud') !== false;
      ['instrument-display', 'center-display'].forEach((key) => (parts[key] || []).forEach((part) => { part.visible = hudEnabled; }));
      const parkingEnabled = configuration.tech?.includes('parking') === true;
      Object.keys(parts).filter((key) => key.startsWith('parking-sensor-')).forEach((key) => parts[key].forEach((part) => { part.visible = parkingEnabled; }));
      const trackEnabled = configuration.packageKey === 'track' || configuration.tech?.includes('track') === true;
      Object.keys(parts).filter((key) => key.startsWith('front-canard-') || key.startsWith('rear-spoiler-')).forEach((key) => parts[key].forEach((part) => { part.visible = trackEnabled; }));
    };
    return root;
  };

  window.APEX_ONE_GEOMETRY = Object.freeze({ create: createApexOne });
})();