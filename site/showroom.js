(() => {
  'use strict';

  const root = document.querySelector('#showroom');
  const canvas = document.querySelector('#showroom-canvas');
  if (!root || !canvas) return;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const sceneButtons = Array.from(root.querySelectorAll('[data-scene]'));
  const sceneLabel = document.querySelector('#showroom-scene-label');
  const sceneNumber = document.querySelector('#showroom-scene-number');
  const status = document.querySelector('#showroom-status');
  const cameraLabel = document.querySelector('#showroom-camera-label');
  const meter = document.querySelector('#showroom-meter-fill');
  const qualitySelect = document.querySelector('#showroom-quality-select');
  const debugPanel = document.querySelector('#showroom-debug');
  const debugFields = {
    fps: document.querySelector('#showroom-debug-fps'), frame: document.querySelector('#showroom-debug-frame'),
    calls: document.querySelector('#showroom-debug-calls'), triangles: document.querySelector('#showroom-debug-triangles'),
    pixelRatio: document.querySelector('#showroom-debug-pixel-ratio'), quality: document.querySelector('#showroom-debug-quality')
  };
  let activeScene = 'daylight';
  let renderer;
  let animationFrame;
  let scene;
  let camera;
  let car;
  let headlamps = [];
  let stageLights = [];
  let shadowLight = null;
  let wheelMeshes = [];
  let gsap;
  let ScrollTrigger;
  let pageVisible = !document.hidden;
  let inViewport = false;
  let booted = false;
  let startRenderLoop;
  let configuredPaint = null;
  let configuredAccent = null;
  let configuredInterior = null;
  let configuredLighting = true;
  let grid;
  let debugFrames = 0;
  let debugWindowStart = performance.now();
  let debugLastFrame = 0;
  const debugEnabled = new URLSearchParams(window.location.search).get('debug') === '1';
  // Future production asset: place the optimized APEX ONE GLB at this path and
  // connect GLTFLoader here without changing the scene, camera or fallback API.
  const optimizedModelUrl = 'assets/apex-one.glb';
  const qualityProfiles = {
    low: { pixelRatio: 1, exposure: 0.98, grid: false, shadows: false, shadowMapSize: 512 },
    medium: { pixelRatio: Math.min(window.devicePixelRatio || 1, (navigator.hardwareConcurrency || 4) <= 4 ? 1.25 : 1.5), exposure: 1.04, grid: true, shadows: true, shadowMapSize: 1024 },
    ultra: { pixelRatio: Math.min(window.devicePixelRatio || 1, 1.85), exposure: 1.08, grid: true, shadows: true, shadowMapSize: 2048 }
  };
  let qualityPreset = qualitySelect?.value || 'medium';
  let quality = { ...qualityProfiles[qualityPreset] };

  const scenes = {
    daylight: { label: 'DAYLIGHT / 01', camera: 'EXTERIOR / 01', background: 0x14211f, fog: 0x14211f, key: 0xd8f2e4, fill: 0xc9f34a, accent: 0xc9f34a, cameraPosition: [5.4, 2.5, 7.8], rotation: 0.04, meter: '33%' },
    night: { label: 'NIGHT DRIVE / 02', camera: 'LOW ANGLE / 02', background: 0x070f18, fog: 0x070f18, key: 0x8bb7ff, fill: 0x2f6cff, accent: 0xc9f34a, cameraPosition: [6.2, 1.65, 6.2], rotation: -0.08, meter: '66%' },
    track: { label: 'TRACK / 03', camera: 'FRONT THREE-QUARTER / 03', background: 0x1a0c0c, fog: 0x1a0c0c, key: 0xffb49a, fill: 0xff5c4c, accent: 0xff6b57, cameraPosition: [4.4, 2.0, 5.6], rotation: 0.16, meter: '100%' }
  };

  const setFallback = (message = '2D / SVG FALLBACK') => {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    root.dataset.showroomState = 'fallback';
    if (status) status.textContent = message;
  };

  const withTimeout = (promise, milliseconds) => Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('3D CDN timeout')), milliseconds))
  ]);

  const updateDebug = () => {
    if (!debugEnabled || !renderer) return;
    debugFrames += 1;
    const now = performance.now();
    if (now - debugWindowStart < 500) return;
    const fps = (debugFrames * 1000) / (now - debugWindowStart);
    const frameTime = debugFrames ? (now - debugWindowStart) / debugFrames : 0;
    if (debugFields.fps) debugFields.fps.textContent = fps.toFixed(1);
    if (debugFields.frame) debugFields.frame.textContent = `${frameTime.toFixed(1)} ms`;
    if (debugFields.calls) debugFields.calls.textContent = String(renderer.info.render.calls);
    if (debugFields.triangles) debugFields.triangles.textContent = String(renderer.info.render.triangles);
    if (debugFields.pixelRatio) debugFields.pixelRatio.textContent = renderer.getPixelRatio().toFixed(2);
    if (debugFields.quality) debugFields.quality.textContent = qualityPreset.toUpperCase();
    debugFrames = 0;
    debugWindowStart = now;
  };
  const applyQualityPreset = (preset) => {
    if (!qualityProfiles[preset]) return;
    qualityPreset = preset;
    quality = { ...qualityProfiles[preset] };
    if (renderer) {
      renderer.setPixelRatio(quality.pixelRatio);
      renderer.toneMappingExposure = quality.exposure;
      renderer.shadowMap.enabled = quality.shadows;
    }
    if (shadowLight) {
      shadowLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
      shadowLight.shadow.map?.dispose();
      shadowLight.shadow.map = null;
      shadowLight.shadow.needsUpdate = true;
    }
    if (grid) grid.visible = quality.grid;
    if (debugFields.quality) debugFields.quality.textContent = qualityPreset.toUpperCase();
    if (status) status.textContent = `QUALITY ${qualityPreset.toUpperCase()} / PIXEL + SHADOWS`;
  };

  const createCar = (THREE) => {
    if (!window.APEX_ONE_GEOMETRY?.create) throw new Error('APEX ONE procedural geometry unavailable');
    const vehicle = window.APEX_ONE_GEOMETRY.create(THREE);
    wheelMeshes = vehicle.userData.wheels.map((wheel) => wheel.group);
    headlamps = [];
    vehicle.traverse((node) => {
      if (node.name.startsWith('headlamp-assembly-')) headlamps.push(node);
    });
    return vehicle;
  };

  const applyConfiguration = (THREE, configuration) => {
    if (!car || !configuration) return;
    configuredPaint = configuration.colorValue || null;
    configuredAccent = configuration.caliperValue || null;
    configuredInterior = configuration.interiorColor || null;
    configuredLighting = configuration.tech?.includes('lighting') !== false;
    car.userData.setConfiguration?.(configuration);
    if (configuredPaint && car.userData.paint?.color) car.userData.paint.color.set(configuredPaint);
    if (configuredAccent && car.userData.caliper?.color) car.userData.caliper.color.set(configuredAccent);
    if (configuredInterior && car.userData.interior?.color) car.userData.interior.color.set(configuredInterior);
    if (car.userData.light && 'emissiveIntensity' in car.userData.light) {
      car.userData.light.emissiveIntensity = configuredLighting ? (activeScene === 'night' ? 8 : 3.8) : 0.35;
    }
    headlamps.forEach((lamp) => { if (lamp.material?.emissiveIntensity !== undefined) lamp.material.emissiveIntensity = configuredLighting ? (activeScene === 'night' ? 8 : 3.8) : 0.35; });
  };

  const loadOptimizedModel = async () => {
    const response = await fetch(optimizedModelUrl, { method: 'HEAD', cache: 'no-store' });
    if (!response.ok) return null;
    const { GLTFLoader } = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
    return new Promise((resolve, reject) => {
      const loader = new GLTFLoader();
      loader.load(optimizedModelUrl, (gltf) => resolve(gltf.scene), undefined, reject);
    });
  };

  const adoptOptimizedModel = (THREE, model) => {
    model.position.y = 0.08;
    model.scale.setScalar(1);
    const meshes = [];
    model.traverse((node) => {
      if (!node.isMesh) return;
      node.castShadow = true;
      node.receiveShadow = true;
      meshes.push(node);
    });

    const findNamedMesh = (pattern) => meshes.find((mesh) => pattern.test(mesh.name)) || null;
    const cloneColorMaterial = (mesh) => {
      if (!mesh) return null;
      const materials = Array.isArray(mesh.material) ? [...mesh.material] : [mesh.material];
      const index = materials.findIndex((material) => material?.color);
      if (index < 0) return null;
      const material = materials[index].clone();
      if (Array.isArray(mesh.material)) {
        materials[index] = material;
        mesh.material = materials;
      } else {
        mesh.material = material;
      }
      return material;
    };

    const paintMesh = findNamedMesh(/body|paint|exterior/i);
    const interiorMesh = findNamedMesh(/interior|seat|dashboard/i);
    const caliperMesh = findNamedMesh(/caliper/i);
    const lightMesh = findNamedMesh(/headlight|headlamp|light|lamp|led/i);
    model.userData.paint = cloneColorMaterial(paintMesh);
    model.userData.interior = cloneColorMaterial(interiorMesh);
    model.userData.caliper = cloneColorMaterial(caliperMesh);
    model.userData.light = cloneColorMaterial(lightMesh);
    model.userData.materialSupport = {
      paint: Boolean(model.userData.paint),
      interior: Boolean(model.userData.interior),
      calipers: Boolean(model.userData.caliper),
      lighting: Boolean(model.userData.light)
    };
    model.userData.optimizedModelUrl = optimizedModelUrl;
    return model;
  };

  const createStudioEnvironment = (THREE) => {
    const source = document.createElement('canvas');
    source.width = 1024;
    source.height = 512;
    const context = source.getContext('2d');
    if (!context) return null;
    const gradient = context.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, '#9aa9a2');
    gradient.addColorStop(0.42, '#35443f');
    gradient.addColorStop(1, '#080d0c');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1024, 512);
    const softbox = (x, y, w, h, alpha = 1) => {
      context.save();
      context.globalAlpha = alpha;
      context.shadowColor = '#ffffff';
      context.shadowBlur = 34;
      context.fillStyle = '#e8f0e9';
      context.fillRect(x, y, w, h);
      context.restore();
    };
    softbox(105, 72, 92, 250, 0.9);
    softbox(420, 30, 190, 62, 0.85);
    softbox(760, 92, 72, 300, 0.8);
    context.fillStyle = 'rgba(201,243,74,.72)';
    context.fillRect(248, 180, 8, 170);
    context.fillStyle = 'rgba(220,235,226,.25)';
    context.fillRect(0, 390, 1024, 4);
    const texture = new THREE.CanvasTexture(source);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  };

  const applyProfile = (THREE, profile, immediate = false) => {
    if (!scene || !camera || !car) return;
    const duration = immediate || reducedMotion ? 0 : 1.15;
    const target = { x: profile.cameraPosition[0], y: profile.cameraPosition[1], z: profile.cameraPosition[2] };
    const animate = (object, values) => gsap ? gsap.to(object, { ...values, duration, ease: 'power3.inOut', overwrite: true }) : Object.assign(object, values);
    animate(camera.position, target);
    animate(car.rotation, { y: profile.rotation, x: profile.rotation * 0.35 });
    scene.background.set(profile.background);
    if (scene.fog) scene.fog.color.set(profile.fog);
    const night = activeScene === 'night';
    const track = activeScene === 'track';
    const lightTargets = [
      { light: stageLights[0], color: profile.key, intensity: night ? 2.8 : 3.8 },
      { light: stageLights[1], color: profile.fill, intensity: night ? 0.9 : 1.45 },
      { light: stageLights[2], color: 0xe4eee8, intensity: track ? 0.72 : 1.05 },
      { light: stageLights[3], color: profile.fill, intensity: night ? 2.8 : 1.6 }
    ];
    lightTargets.forEach(({ light, color, intensity }) => {
      light.color.set(color);
      animate(light, { intensity });
    });
    if (car.userData.paint?.color) car.userData.paint.color.set(configuredPaint || (profile.accent === 0xc9f34a ? 0xd8dde0 : profile.accent));
    if (car.userData.light?.color) car.userData.light.color.set(profile.accent);
    if (car.userData.light?.emissive) car.userData.light.emissive.set(profile.accent);
    if (car.userData.light && 'emissiveIntensity' in car.userData.light) {
      car.userData.light.emissiveIntensity = configuredLighting ? (activeScene === 'night' ? 7 : 3.8) : 0.35;
    }
    headlamps.forEach((lamp) => { if (lamp.material?.emissiveIntensity !== undefined) lamp.material.emissiveIntensity = configuredLighting ? (activeScene === 'night' ? 8 : 3.8) : 0.35; });
    if (meter) meter.style.width = profile.meter;
    if (sceneLabel) sceneLabel.textContent = profile.label;
    if (cameraLabel) cameraLabel.textContent = profile.camera;
    if (sceneNumber) sceneNumber.textContent = profile.label.slice(-2, -1);
  };

  const setScene = (THREE, name) => {
    const profile = scenes[name] || scenes.daylight;
    activeScene = name;
    sceneButtons.forEach((button) => {
      const selected = button.dataset.scene === name;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    applyProfile(THREE, profile);
  };

  const start = async () => {
    if (!window.WebGLRenderingContext || reducedMotion) {
      if (reducedMotion) setFallback('REDUCED MOTION / SVG FALLBACK');
      else setFallback('WEBGL UNAVAILABLE / SVG FALLBACK');
      return;
    }
    try {
      const [threeModule, gsapModule, scrollModule] = await withTimeout(Promise.all([
        import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'),
        import('https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js'),
        import('https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js')
      ]), 6500);
      const THREE = threeModule;
      gsap = gsapModule.gsap || gsapModule.default || gsapModule;
      ScrollTrigger = scrollModule.ScrollTrigger || scrollModule.default;
      if (!THREE || !gsap || !ScrollTrigger) throw new Error('3D libraries unavailable');
      gsap.registerPlugin(ScrollTrigger);

      scene = new THREE.Scene();
      scene.background = new THREE.Color(scenes.daylight.background);
      scene.fog = new THREE.Fog(scenes.daylight.fog, 7, 18);
      camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.set(...scenes.daylight.cameraPosition);
      camera.lookAt(0, 1.05, 0);
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        setFallback('WEBGL CONTEXT LOST / SVG FALLBACK');
      }, { once: true });
      renderer.setPixelRatio(quality.pixelRatio);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = quality.exposure;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const studioEnvironment = createStudioEnvironment(THREE);
      if (studioEnvironment) scene.environment = studioEnvironment;

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x0a1110, roughness: 0.72, metalness: 0.18 }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.05;
      floor.receiveShadow = true;
      scene.add(floor);
      const contactShadow = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false }));
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.set(0, 0.061, 0);
      contactShadow.scale.set(2.85, 1.18, 1);
      scene.add(contactShadow);
      grid = new THREE.GridHelper(30, 30, 0x33483f, 0x17261f);
      grid.position.y = 0.06;
      grid.material.transparent = true;
      grid.material.opacity = 0.36;
      grid.visible = quality.grid;
      scene.add(grid);

      const ambient = new THREE.HemisphereLight(0xb8d4c3, 0x07100f, 1.5);
      scene.add(ambient);
      const key = new THREE.DirectionalLight(0xd8f2e4, 4.4);
      key.position.set(4, 7, 5);
      key.castShadow = true;
      key.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 18;
      key.shadow.camera.left = -5;
      key.shadow.camera.right = 5;
      key.shadow.camera.top = 3.5;
      key.shadow.camera.bottom = -3.5;
      key.shadow.camera.updateProjectionMatrix();
      key.shadow.bias = -0.00015;
      shadowLight = key;
      scene.add(key);
      // Fixed soft fill and overhead strip keep body volumes readable in every studio profile.
      const fill = new THREE.DirectionalLight(0xa9c5b8, 1.55);
      fill.position.set(-3.5, 3.8, 5.5);
      scene.add(fill);
      const topStrip = new THREE.DirectionalLight(0xe4eee8, 1.15);
      topStrip.position.set(0, 7, -1.5);
      scene.add(topStrip);
      const rim = new THREE.PointLight(0xc9f34a, 2.2, 8);
      rim.position.set(-4, 3, -2);
      scene.add(rim);
      stageLights = [key, fill, topStrip, rim];
      applyQualityPreset(qualityPreset);
      car = createCar(THREE);
      car.userData.optimizedModelUrl = optimizedModelUrl;
      car.position.y = 0.08;
      car.rotation.y = 0.04;
      scene.add(car);

      const resize = () => {
        const rect = root.querySelector('.showroom-stage').getBoundingClientRect();
        const width = Math.max(1, rect.width);
        const height = Math.max(1, rect.height);
        camera.aspect = width / height;
        camera.fov = width < 600 ? 39 : 35;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });
      root.dataset.showroomState = 'ready';
      if (status) status.textContent = 'APEX ONE / PROCEDURAL 3D ONLINE';
      setScene(THREE, 'daylight');
      applyConfiguration(THREE, window.__APEX_CONFIGURATION__);

      loadOptimizedModel().then((optimizedModel) => {
        if (!optimizedModel || !scene || !car) return;
        scene.remove(car);
        wheelMeshes = [];
        headlamps = [];
        car = adoptOptimizedModel(THREE, optimizedModel);
        scene.add(car);
        applyConfiguration(THREE, window.__APEX_CONFIGURATION__);
        if (status) status.textContent = 'GLB ASSET / ADAPTIVE RENDER';
      }).catch(() => {
        // The procedural prototype remains the intentional default until a GLB is supplied.
      });

      let dragPointerId = null;
      let dragX = 0;
      let dragY = 0;
      canvas.tabIndex = 0;
      canvas.style.cursor = 'grab';
      canvas.addEventListener('keydown', (event) => {
        if (!car || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        car.rotation.y += event.key === 'ArrowLeft' ? -0.12 : 0.12;
      });
      canvas.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 || !car) return;
        dragPointerId = event.pointerId;
        dragX = event.clientX;
        dragY = event.clientY;
        canvas.style.cursor = 'grabbing';
        canvas.setPointerCapture?.(event.pointerId);
      });
      canvas.addEventListener('pointermove', (event) => {
        if (event.pointerId !== dragPointerId || !car) return;
        const deltaX = event.clientX - dragX;
        const deltaY = event.clientY - dragY;
        dragX = event.clientX;
        dragY = event.clientY;
        car.rotation.y += deltaX * 0.008;
        car.rotation.x = Math.max(-0.12, Math.min(0.12, car.rotation.x + deltaY * 0.002));
      });
      const stopDragging = (event) => {
        if (event.pointerId !== dragPointerId) return;
        dragPointerId = null;
        canvas.style.cursor = 'grab';
      };
      canvas.addEventListener('pointerup', stopDragging);
      canvas.addEventListener('pointercancel', stopDragging);
      canvas.addEventListener('lostpointercapture', stopDragging);

      sceneButtons.forEach((button) => button.addEventListener('click', () => setScene(THREE, button.dataset.scene)));
      const updateScroll = (progress) => {
        if (!car || !camera) return;
        car.rotation.y = scenes[activeScene].rotation + progress * 0.55;
        camera.position.x = scenes[activeScene].cameraPosition[0] - progress * 1.25;
        camera.position.z = scenes[activeScene].cameraPosition[2] - progress * 0.7;
        wheelMeshes.forEach((wheel) => { wheel.rotation.z = progress * 0.8; });
      };
      if (ScrollTrigger) {
        ScrollTrigger.create({ trigger: root, start: 'top 70%', end: 'bottom 35%', scrub: true, onUpdate: (self) => updateScroll(self.progress) });
      }

      const clock = new THREE.Clock();
      const render = () => {
        if (!pageVisible || !inViewport) {
          animationFrame = null;
          return;
        }
        const elapsed = clock.getElapsedTime();
        headlamps.forEach((lamp, index) => { lamp.position.y = 1.18 + Math.sin(elapsed * 2 + index) * 0.004; });
        camera.lookAt(0, 1.05, 0);
        renderer.render(scene, camera);
        updateDebug();
        animationFrame = requestAnimationFrame(render);
      };
      startRenderLoop = () => {
        if (!animationFrame && pageVisible && inViewport) render();
      };
      render();
    } catch (error) {
      cancelAnimationFrame(animationFrame);
      setFallback('CDN / WEBGL FALLBACK ACTIVE');
      console.warn('APEX 3D showroom fallback:', error);
    }
  };

  sceneButtons.forEach((button) => button.addEventListener('click', () => {
    if (root.dataset.showroomState !== 'ready') setFallback(`${button.textContent.trim()} / 2D FALLBACK`);
  }));
  if (debugPanel) debugPanel.hidden = !debugEnabled;
  qualitySelect?.addEventListener('change', () => applyQualityPreset(qualitySelect.value));
  window.addEventListener('apex:configuration-change', (event) => {
    const configuration = event.detail?.configuration || event.detail;
    if (renderer && scene) applyConfiguration(null, configuration);
  });
  document.addEventListener('visibilitychange', () => {
    pageVisible = !document.hidden;
    if (pageVisible && root.dataset.showroomState === 'ready' && !animationFrame) startRenderLoop?.();
    if (!pageVisible && animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
  });
  const boot = () => {
    if (booted) return;
    booted = true;
    start();
  };
  if (reducedMotion || location.hash === '#showroom' || !('IntersectionObserver' in window)) {
    inViewport = true;
    boot();
  } else {
    const viewportObserver = new IntersectionObserver((entries) => {
      const entry = entries[0];
      inViewport = Boolean(entry?.isIntersecting);
      if (inViewport) {
        boot();
        startRenderLoop?.();
      }
    }, { rootMargin: '320px 0px' });
    viewportObserver.observe(root);
  }
})();
