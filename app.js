/* --------------------------------------------------
   3D Slime Simulator Lab - High-FPS Touchscreen & Charm Physics
   - Clean Soft-Body Surface Wave Physics
   - Dynamic Soft-Body Charm Submergence, Buoyancy & Mass Flow Adhesion
   - RequestAnimationFrame Throttled Touch Controls
   - Iceberg Slime Crust & Low-Frequency Calming ASMR
   -------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  const app = new SlimeSimulatorApp();
  app.init();
});

class SlimeSimulatorApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    
    // Slime Mesh & Physics
    this.slimeMesh = null;
    this.slimeGeometry = null;
    this.slimeMaterial = null;
    this.originalPositions = [];
    this.vertexVelocities = [];
    this.crustIntegrity = [];
    this.simplex = new SimplexNoise();

    // Procedural Textures
    this.envMap = null;
    this.cloudNormalMap = null;
    
    // Cursor Ring Indicator
    this.cursorRing = null;

    // Particles (Glitter & Cloud Snow Fluff)
    this.glitterParticles = null;
    this.glitterCount = 600;

    this.cloudSnowParticles = null;
    this.cloudSnowCount = 3000;
    
    // Charms & Add-ins
    this.charmsGroup = new THREE.Group();
    this.charmsList = [];
    
    // Bubbles Group
    this.bubblesGroup = new THREE.Group();
    this.bubblesList = [];
    
    // Raycasting & Interaction
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2(-999, -999);
    this.lastMousePos = new THREE.Vector2(-999, -999);
    this.isInteracting = false;
    this.intersectionPoint = new THREE.Vector3();
    this.interactionMode = 'stretch';

    // Touch Optimization State
    this.hasPendingPointerMove = false;
    this.pendingPointerEvent = null;

    // Current preset mode
    this.currentPreset = 'jelly';

    // Physics Settings
    this.physics = {
      viscosity: 0.40,
      elasticity: 0.70,
      noiseSpeed: 0.30,
      noiseAmplitude: 0.14,
      pullForce: 2.20
    };

    // ASMR Audio Mixer Parameters
    this.audioParams = {
      spatialAudio: true,
      hapticTouch: true,
      subBassVol: 0.85,
      suctionVol: 0.60,
      bubbleVol: 0.65,
      bubblePitch: 0.45,
      snowVol: 0.70
    };

    // Preset Configurations
    this.presets = {
      iceberg: {
        color: '#a5f3fc', glowColor: '#e0f2fe', roughness: 0.85, metalness: 0.02,
        transmission: 0.10, ior: 1.30, emissive: 0.10, clearcoat: 0.1, glitterCount: 150, glitterColor: '#ffffff',
        viscosity: 0.70, elasticity: 0.35, bg: '#0f172a', theme: 'theme-neon'
      },
      fluffy: {
        color: '#ffb7c5', glowColor: '#f472b6', roughness: 0.12, metalness: 0.05,
        transmission: 0.25, ior: 1.35, emissive: 0.20, clearcoat: 1.0, glitterCount: 300, glitterColor: '#ffffff',
        viscosity: 0.55, elasticity: 0.50, bg: '#180c14', theme: 'theme-kawaii'
      },
      jelly: {
        color: '#10b981', glowColor: '#06b6d4', roughness: 0.06, metalness: 0.10,
        transmission: 0.85, ior: 1.38, emissive: 0.18, clearcoat: 1.0, glitterCount: 600, glitterColor: '#ffffff',
        viscosity: 0.35, elasticity: 0.65, bg: '#0b0f19', theme: 'theme-neon'
      },
      galaxy: {
        color: '#2563eb', glowColor: '#db2777', roughness: 0.10, metalness: 0.40,
        transmission: 0.45, ior: 1.52, emissive: 0.35, clearcoat: 1.0, glitterCount: 1400, glitterColor: '#f59e0b',
        viscosity: 0.50, elasticity: 0.55, bg: '#050512', theme: 'theme-cosmic'
      },
      butter: {
        color: '#fef08a', glowColor: '#ea580c', roughness: 0.30, metalness: 0.05,
        transmission: 0.05, ior: 1.25, emissive: 0.10, clearcoat: 0.8, glitterCount: 0, glitterColor: '#ffffff',
        viscosity: 0.75, elasticity: 0.30, bg: '#1a0b12', theme: 'theme-sunset'
      },
      crystal: {
        color: '#f0f9ff', glowColor: '#38bdf8', roughness: 0.02, metalness: 0.05,
        transmission: 0.98, ior: 1.62, emissive: 0.10, clearcoat: 1.0, glitterCount: 300, glitterColor: '#e0f2fe',
        viscosity: 0.20, elasticity: 0.80, bg: '#0f172a', theme: 'theme-neon'
      },
      lava: {
        color: '#dc2626', glowColor: '#f59e0b', roughness: 0.14, metalness: 0.15,
        transmission: 0.30, ior: 1.45, emissive: 1.20, clearcoat: 1.0, glitterCount: 450, glitterColor: '#fef08a',
        viscosity: 0.45, elasticity: 0.60, bg: '#1a0b12', theme: 'theme-sunset'
      },
      gold: {
        color: '#d97706', glowColor: '#fef08a', roughness: 0.10, metalness: 0.95,
        transmission: 0.00, ior: 1.85, emissive: 0.25, clearcoat: 1.0, glitterCount: 800, glitterColor: '#fef08a',
        viscosity: 0.60, elasticity: 0.40, bg: '#0b0f19', theme: 'theme-neon'
      },
      void: {
        color: '#0f172a', glowColor: '#0284c7', roughness: 0.05, metalness: 0.88,
        transmission: 0.05, ior: 1.95, emissive: 0.30, clearcoat: 1.0, glitterCount: 400, glitterColor: '#38bdf8',
        viscosity: 0.65, elasticity: 0.70, bg: '#050512', theme: 'theme-cosmic'
      }
    };

    // Web Audio Engine
    this.soundEnabled = true;
    this.audioCtx = null;
    this.pinkNoiseBuffer = null;
    this.brownNoiseBuffer = null;
    this.masterFilter = null;
    this.lastStretchTime = 0;
    
    // Clock
    this.clock = new THREE.Clock();
  }

  init() {
    this.setupThreeScene();
    this.createProceduralTextures();
    this.createFullscreenSlimeSheet();
    this.createCursorRing();
    this.createGlitterParticles();
    this.createCloudSnowFluff();
    this.setupLighting();
    this.setupEventListeners();
    this.setupUIControls();
    this.initAudioEngine();

    this.applyPreset('jelly');

    // Start render loop
    this.animate();
  }

  /* --------------------------------------------------
     1. THREE.JS SCENE & PROCEDURAL TEXTURES
     -------------------------------------------------- */
  setupThreeScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#180c14');
    this.scene.fog = new THREE.FogExp2('#180c14', 0.015);

    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 0, 7.2);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.30;

    this.container.appendChild(this.renderer.domElement);
  }

  createProceduralTextures() {
    const envCanvas = document.createElement('canvas');
    envCanvas.width = 512;
    envCanvas.height = 256;
    const ctx = envCanvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, '#ffb7c5');
    grad.addColorStop(0.7, '#38bdf8');
    grad.addColorStop(1, '#090d16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(120, 70, 55, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(390, 80, 70, 0, Math.PI * 2);
    ctx.fill();

    this.envMap = new THREE.CanvasTexture(envCanvas);
    this.envMap.mapping = THREE.EquirectangularReflectionMapping;
    this.scene.environment = this.envMap;
  }

  /* --------------------------------------------------
     2. MESH & GEOMETRY
     -------------------------------------------------- */
  createFullscreenSlimeSheet() {
    const aspect = window.innerWidth / window.innerHeight;
    const width = Math.max(16, 12 * aspect);
    const height = 12;
    
    this.slimeGeometry = new THREE.PlaneGeometry(width, height, 200, 150);
    
    const posAttribute = this.slimeGeometry.attributes.position;
    const vertexCount = posAttribute.count;

    this.originalPositions = new Float32Array(vertexCount * 3);
    this.vertexVelocities = new Float32Array(vertexCount * 3);
    this.crustIntegrity = new Float32Array(vertexCount);

    for (let i = 0; i < vertexCount; i++) {
      const idx = i * 3;
      const x = posAttribute.array[idx];
      const y = posAttribute.array[idx + 1];

      const distFromCenter = Math.hypot(x / (width * 0.5), y / (height * 0.5));
      let zOffset = Math.cos(Math.min(distFromCenter, 1.0) * (Math.PI / 2)) * 0.32;
      
      const gentleWave = Math.sin(x * 0.6 + y * 0.4) * 0.18;
      zOffset += gentleWave;

      posAttribute.array[idx + 2] += zOffset;

      this.originalPositions[idx]     = posAttribute.array[idx];
      this.originalPositions[idx + 1] = posAttribute.array[idx + 1];
      this.originalPositions[idx + 2] = posAttribute.array[idx + 2];

      this.vertexVelocities[idx]     = 0;
      this.vertexVelocities[idx + 1] = 0;
      this.vertexVelocities[idx + 2] = 0;
      this.crustIntegrity[i]         = 1.0;
    }

    this.slimeGeometry.computeVertexNormals();

    this.slimeMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffb7c5'),
      emissive: new THREE.Color('#f472b6'),
      emissiveIntensity: 0.20,
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.25,
      thickness: 1.6,
      ior: 1.35,
      transparent: true,
      opacity: 0.96,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.98,
      envMap: this.envMap,
      envMapIntensity: 1.5,
      side: THREE.FrontSide
    });

    this.slimeMesh = new THREE.Mesh(this.slimeGeometry, this.slimeMaterial);
    this.slimeMesh.receiveShadow = true;

    this.scene.add(this.slimeMesh);
    this.scene.add(this.charmsGroup);
    this.scene.add(this.bubblesGroup);

    this.generateSurfaceBubbles(15);
  }

  createCursorRing() {
    const ringGeo = new THREE.RingGeometry(0.2, 0.28, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7
    });
    this.cursorRing = new THREE.Mesh(ringGeo, ringMat);
    this.cursorRing.position.set(0, 0, 0.5);
    this.scene.add(this.cursorRing);
  }

  flattenSlime() {
    if (!this.slimeGeometry) return;
    const posAttr = this.slimeGeometry.attributes.position;
    const count = posAttr.count;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      posAttr.array[idx]     = this.originalPositions[idx];
      posAttr.array[idx + 1] = this.originalPositions[idx + 1];
      posAttr.array[idx + 2] = this.originalPositions[idx + 2];

      this.vertexVelocities[idx]     = 0;
      this.vertexVelocities[idx + 1] = 0;
      this.vertexVelocities[idx + 2] = 0;
      this.crustIntegrity[i]         = 1.0;
    }

    posAttr.needsUpdate = true;
    this.slimeGeometry.computeVertexNormals();
    
    this.playAsmrPokeSquish(45, 0.25, 0);
    this.triggerPopCrackleSeries(5);
    this.triggerHaptics([15, 30, 15, 30, 20]);
  }

  /* --------------------------------------------------
     3. PARTICLES
     -------------------------------------------------- */
  createGlitterParticles() {
    if (this.glitterParticles) {
      this.scene.remove(this.glitterParticles);
      this.glitterParticles.geometry.dispose();
      this.glitterParticles.material.dispose();
    }

    if (this.glitterCount <= 0) return;

    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.glitterCount * 3);
    const scales = new Float32Array(this.glitterCount);

    const aspect = window.innerWidth / window.innerHeight;
    const width = Math.max(15, 11 * aspect);
    const height = 11;

    for (let i = 0; i < this.glitterCount; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * width;
      positions[i * 3 + 1] = (Math.random() - 0.5) * height;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.4 + 0.1;

      scales[i] = 0.04 + Math.random() * 0.06;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    const glitterColorVal = document.getElementById('color-glitter')?.value || '#ffffff';
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(glitterColorVal),
      size: 0.09,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });

    this.glitterParticles = new THREE.Points(geo, mat);
    this.scene.add(this.glitterParticles);
  }

  createCloudSnowFluff() {
    if (this.cloudSnowParticles) {
      this.scene.remove(this.cloudSnowParticles);
      this.cloudSnowParticles.geometry.dispose();
      this.cloudSnowParticles.material.dispose();
      this.cloudSnowParticles = null;
    }

    if (this.currentPreset !== 'fluffy') return;

    const count = this.cloudSnowCount;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const origZ = new Float32Array(count);

    const aspect = window.innerWidth / window.innerHeight;
    const width = Math.max(15, 11 * aspect);
    const height = 11;

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * width;
      const y = (Math.random() - 0.5) * height;
      const z = 0.30 + Math.random() * 0.40;

      positions[i * 3]     = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      origZ[i] = z;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('origZ', new THREE.BufferAttribute(origZ, 1));

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.4, 'rgba(255, 183, 197, 0.7)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const snowTex = new THREE.CanvasTexture(canvas);

    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.25,
      map: snowTex,
      transparent: true,
      opacity: 0.90,
      depthWrite: false,
      blending: THREE.NormalBlending
    });

    this.cloudSnowParticles = new THREE.Points(geo, mat);
    this.scene.add(this.cloudSnowParticles);
  }

  /* --------------------------------------------------
     4. LIGHTING
     -------------------------------------------------- */
  setupLighting() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 1.2);
    this.hemiLight.position.set(0, 10, 0);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    this.dirLight.position.set(2, 4, 7);
    this.dirLight.castShadow = true;
    this.scene.add(this.dirLight);

    this.rimLight1 = new THREE.PointLight(0x06b6d4, 1.8, 18);
    this.rimLight1.position.set(-8, -4, 4);
    this.scene.add(this.rimLight1);

    this.rimLight2 = new THREE.PointLight(0xec4899, 1.6, 18);
    this.rimLight2.position.set(8, 4, 4);
    this.scene.add(this.rimLight2);
  }

  /* --------------------------------------------------
     5. CHARMS & ADD-INS
     -------------------------------------------------- */
  createCharmMesh(type) {
    const charmGroup = new THREE.Group();

    switch (type) {
      case 'duck': {
        const bodyGeo = new THREE.SphereGeometry(0.30, 16, 16);
        bodyGeo.scale(1, 0.8, 1.1);
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.1 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);

        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 14, 14),
          bodyMat
        );
        head.position.set(0, 0.22, 0.18);

        const beak = new THREE.Mesh(
          new THREE.ConeGeometry(0.10, 0.18, 10),
          new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 })
        );
        beak.rotation.x = Math.PI / 2.2;
        beak.position.set(0, 0.20, 0.34);

        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat);
        eyeL.position.set(-0.10, 0.26, 0.30);
        const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat);
        eyeR.position.set(0.10, 0.26, 0.30);

        charmGroup.add(body, head, beak, eyeL, eyeR);
        break;
      }

      case 'bear': {
        const gMat = new THREE.MeshPhysicalMaterial({
          color: 0xef4444, roughness: 0.18, transmission: 0.8, ior: 1.45, clearcoat: 1.0
        });

        const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), gMat);
        body.scale.set(0.85, 1.25, 0.75);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), gMat);
        head.position.set(0, 0.24, 0);

        const earL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), gMat);
        earL.position.set(-0.14, 0.36, 0);
        const earR = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), gMat);
        earR.position.set(0.14, 0.36, 0);

        const snout = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), gMat);
        snout.position.set(0, 0.22, 0.14);

        charmGroup.add(body, head, earL, earR, snout);
        break;
      }

      case 'star': {
        const starMat = new THREE.MeshStandardMaterial({
          color: 0xfbbf24, metalness: 0.9, roughness: 0.15, envMap: this.envMap
        });
        const starMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), starMat);
        starMesh.scale.set(1, 1, 0.4);

        const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), starMat);
        charmGroup.add(starMesh, core);
        break;
      }

      case 'gem': {
        const gemMat = new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8, transmission: 0.95, roughness: 0.05, ior: 1.85, thickness: 1.2
        });
        const gemMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), gemMat);
        gemMesh.rotation.y = Math.PI / 4;
        charmGroup.add(gemMesh);
        break;
      }

      case 'pearl': {
        const pearlMat = new THREE.MeshStandardMaterial({
          color: 0xf8fafc, roughness: 0.08, metalness: 0.35, envMap: this.envMap, envMapIntensity: 2.0
        });
        const pearlMesh = new THREE.Mesh(new THREE.SphereGeometry(0.30, 20, 20), pearlMat);
        charmGroup.add(pearlMesh);
        break;
      }

      case 'donut': {
        const doughMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 });
        const donut = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.10, 14, 20), doughMat);

        const icingMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.25 });
        const icing = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.075, 12, 18, Math.PI * 1.8), icingMat);
        icing.rotation.x = Math.PI / 2;
        icing.position.z = 0.03;

        charmGroup.add(donut, icing);

        const sprinkleColors = [0xef4444, 0x3b82f6, 0x10b981, 0xfacc15];
        for (let s = 0; s < 6; s++) {
          const spMat = new THREE.MeshStandardMaterial({ color: sprinkleColors[s % 4] });
          const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 6), spMat);
          const angle = (s / 6) * Math.PI * 2;
          sp.position.set(Math.cos(angle) * 0.25, Math.sin(angle) * 0.25, 0.10);
          sp.rotation.z = Math.random() * Math.PI;
          charmGroup.add(sp);
        }
        break;
      }
    }

    return charmGroup;
  }

  addCharmToSlime(type) {
    const charmGroup = this.createCharmMesh(type);

    const aspect = window.innerWidth / window.innerHeight;
    const maxX = (aspect * 5) - 1.5;
    const maxY = 3.5;

    const posX = (Math.random() - 0.5) * maxX;
    const posY = (Math.random() - 0.5) * maxY;

    charmGroup.position.set(posX, posY, 0.35);
    
    charmGroup.userData = {
      posX: posX,
      posY: posY,
      velX: (Math.random() - 0.5) * 0.02,
      velY: (Math.random() - 0.5) * 0.02,
      rotVelZ: (Math.random() - 0.5) * 0.03,
      depthOffsetZ: 0.15,
      targetDepthZ: 0.15
    };

    this.charmsGroup.add(charmGroup);
    this.charmsList.push(charmGroup);

    this.playCharmDropSound(posX);
    this.triggerHaptics([10, 20]);
  }

  removeAllCharms() {
    while (this.charmsGroup.children.length > 0) {
      const obj = this.charmsGroup.children[0];
      this.charmsGroup.remove(obj);
    }
    this.charmsList = [];
    this.triggerPopCrackleSeries(3);
    this.triggerHaptics([15, 25]);
  }

  generateSurfaceBubbles(count) {
    while (this.bubblesGroup.children.length > 0) {
      this.bubblesGroup.remove(this.bubblesGroup.children[0]);
    }
    this.bubblesList = [];

    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.95,
      opacity: 0.9,
      transparent: true,
      roughness: 0.05,
      ior: 1.2
    });

    const aspect = window.innerWidth / window.innerHeight;
    const maxX = (aspect * 6) - 1;
    const maxY = 4.5;

    for (let i = 0; i < count; i++) {
      const radius = 0.12 + Math.random() * 0.18;
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 12), bubbleMat);

      bubble.position.set(
        (Math.random() - 0.5) * maxX,
        (Math.random() - 0.5) * maxY,
        0.25
      );

      this.bubblesGroup.add(bubble);
      this.bubblesList.push(bubble);
    }
  }

  /* --------------------------------------------------
     6. SOFT BODY PHYSICS & EMBEDDED CHARM ADHESION PHYSICS
     -------------------------------------------------- */
  updateSoftBodyPhysics(deltaTime, elapsedTime) {
    const posAttr = this.slimeGeometry.attributes.position;
    const positions = posAttr.array;
    const vertexCount = posAttr.count;

    const damping = 1.0 - (this.physics.viscosity * 0.25);
    const springK = (1.1 - this.physics.elasticity) * 16.0;
    const noiseFreq = 0.5;
    const noiseAmp = this.physics.noiseAmplitude;

    for (let i = 0; i < vertexCount; i++) {
      const idx = i * 3;

      const ox = this.originalPositions[idx];
      const oy = this.originalPositions[idx + 1];
      const oz = this.originalPositions[idx + 2];

      const cx = positions[idx];
      const cy = positions[idx + 1];
      const cz = positions[idx + 2];

      const n = this.simplex.noise3D(
        ox * noiseFreq + elapsedTime * this.physics.noiseSpeed,
        oy * noiseFreq,
        elapsedTime * 0.2
      ) * noiseAmp;

      const targetZ = oz + n;

      const fx = (ox - cx) * 10.0;
      const fy = (oy - cy) * 10.0;
      const fz = (targetZ - cz) * springK;

      this.vertexVelocities[idx]     = (this.vertexVelocities[idx]     + fx * deltaTime) * damping;
      this.vertexVelocities[idx + 1] = (this.vertexVelocities[idx + 1] + fy * deltaTime) * damping;
      this.vertexVelocities[idx + 2] = (this.vertexVelocities[idx + 2] + fz * deltaTime) * damping;

      positions[idx]     += this.vertexVelocities[idx]     * deltaTime;
      positions[idx + 1] += this.vertexVelocities[idx + 1] * deltaTime;
      positions[idx + 2] += this.vertexVelocities[idx + 2] * deltaTime;

      positions[idx + 2] = THREE.MathUtils.clamp(positions[idx + 2], -1.6, 2.2);
    }

    const widthSegments = 200;
    const heightSegments = 150;
    const stride = widthSegments + 1;

    for (let pass = 0; pass < 2; pass++) {
      for (let y = 1; y < heightSegments; y++) {
        for (let x = 1; x < widthSegments; x++) {
          const i = (y * stride + x) * 3 + 2;
          const iL = (y * stride + (x - 1)) * 3 + 2;
          const iR = (y * stride + (x + 1)) * 3 + 2;
          const iU = ((y - 1) * stride + x) * 3 + 2;
          const iD = ((y + 1) * stride + x) * 3 + 2;

          const neighborAvg = (positions[iL] + positions[iR] + positions[iU] + positions[iD]) * 0.25;
          positions[i] = THREE.MathUtils.lerp(positions[i], neighborAvg, 0.22);
        }
      }
    }

    posAttr.needsUpdate = true;
    this.slimeGeometry.computeVertexNormals();

    this.updateCharmsPhysics(deltaTime, elapsedTime);

    if (this.cloudSnowParticles) {
      const pAttr = this.cloudSnowParticles.geometry.attributes.position;
      const oZAttr = this.cloudSnowParticles.geometry.attributes.origZ;

      for (let i = 0; i < pAttr.count; i++) {
        const idx = i * 3;
        const px = pAttr.array[idx];
        const py = pAttr.array[idx + 1];

        const n = this.simplex.noise3D(px * 0.4 + elapsedTime * 0.2, py * 0.4, elapsedTime * 0.1) * 0.15;
        pAttr.array[idx + 2] = oZAttr.array[i] + n;
      }
      pAttr.needsUpdate = true;
    }
  }

  updateCharmsPhysics(deltaTime, elapsedTime) {
    if (this.charmsList.length === 0) return;

    const posAttr = this.slimeGeometry.attributes.position;
    const positions = posAttr.array;
    const normals = this.slimeGeometry.attributes.normal.array;

    this.charmsList.forEach((charm) => {
      const data = charm.userData;

      let minDist = Infinity;
      let closestIdx = 0;

      for (let i = 0; i < posAttr.count; i += 8) {
        const idx = i * 3;
        const vx = positions[idx];
        const vy = positions[idx + 1];
        const dist = Math.hypot(vx - data.posX, vy - data.posY);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      }

      const ox = this.originalPositions[closestIdx];
      const oy = this.originalPositions[closestIdx + 1];
      const surfZ = positions[closestIdx + 2];
      
      const vx = this.vertexVelocities[closestIdx];
      const vy = this.vertexVelocities[closestIdx + 1];

      const nx = normals[closestIdx];
      const ny = normals[closestIdx + 1];

      const deformX = positions[closestIdx] - ox;
      const deformY = positions[closestIdx + 1] - oy;

      const couplingFactor = (data.depthOffsetZ < 0) ? 1.6 : 1.0;

      data.velX += (vx * 0.35 + deformX * 0.8 + nx * 0.12) * couplingFactor * deltaTime;
      data.velY += (vy * 0.35 + deformY * 0.8 + ny * 0.12) * couplingFactor * deltaTime;

      data.velX *= 0.92;
      data.velY *= 0.92;

      data.posX += data.velX;
      data.posY += data.velY;

      const aspect = window.innerWidth / window.innerHeight;
      const maxX = (aspect * 5) - 1.2;
      const maxY = 3.8;

      data.posX = THREE.MathUtils.clamp(data.posX, -maxX, maxX);
      data.posY = THREE.MathUtils.clamp(data.posY, -maxY, maxY);

      data.depthOffsetZ = THREE.MathUtils.lerp(data.depthOffsetZ, data.targetDepthZ, 0.08);

      charm.position.x = data.posX;
      charm.position.y = data.posY;
      charm.position.z = THREE.MathUtils.lerp(charm.position.z, surfZ + data.depthOffsetZ, 0.2);

      charm.rotation.x = THREE.MathUtils.lerp(charm.rotation.x, ny * 0.85 + data.velY * 0.5, 0.15);
      charm.rotation.y = THREE.MathUtils.lerp(charm.rotation.y, -nx * 0.85 - data.velX * 0.5, 0.15);
      charm.rotation.z += data.rotVelZ;
    });
  }

  /* --------------------------------------------------
     7. HIGH-PERFORMANCE TOUCHSCREEN POINTER LISTENERS
     -------------------------------------------------- */
  setupEventListeners() {
    window.addEventListener('resize', () => this.onWindowResize());
    window.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });

    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      this.ensureAudioContext();
      this.onPointerDown(e);
    }, { passive: false });

    dom.addEventListener('pointermove', (e) => {
      this.pendingPointerEvent = e;
      this.hasPendingPointerMove = true;
    }, { passive: false });

    dom.addEventListener('pointerup', () => this.onPointerUp(), { passive: false });
    dom.addEventListener('pointerleave', () => this.onPointerUp(), { passive: false });
  }

  processPendingPointerMove() {
    if (!this.hasPendingPointerMove || !this.pendingPointerEvent) return;

    const event = this.pendingPointerEvent;
    this.hasPendingPointerMove = false;

    this.updateMouseCoords(event);
    this.raycaster.setFromCamera(this.mouse, this.camera);

    const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPoint = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(planeZ, hitPoint);

    if (hitPoint) {
      if (this.cursorRing) {
        this.cursorRing.position.set(hitPoint.x, hitPoint.y, 0.4);
      }

      if (this.isInteracting) {
        const distMoved = this.mouse.distanceTo(this.lastMousePos);
        this.lastMousePos.copy(this.mouse);
        const xPan = hitPoint.x;

        if (this.interactionMode === 'stretch') {
          if (this.currentPreset === 'iceberg') {
            this.applyIcebergCrustDeformation(hitPoint, xPan);
          } else {
            this.applyDeformationImpulse(hitPoint, 1.4 * this.physics.pullForce);
          }
        } else if (this.interactionMode === 'swirl') {
          this.applySwirlImpulse(hitPoint);
        }
        
        if (this.clock.getElapsedTime() - this.lastStretchTime > 0.08 && distMoved > 0.015) {
          this.lastStretchTime = this.clock.getElapsedTime();
          this.playWetStretchSweeps(distMoved, xPan);
        }
      }
    }
  }

  updateMouseCoords(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  onPointerDown(event) {
    this.updateMouseCoords(event);
    this.lastMousePos.copy(this.mouse);
    this.raycaster.setFromCamera(this.mouse, this.camera);

    const xPan = this.mouse.x * 4.5;

    const charmIntersects = this.raycaster.intersectObjects(this.charmsList, true);
    if (charmIntersects.length > 0) {
      let charmObj = charmIntersects[0].object;
      while (charmObj.parent && charmObj.parent !== this.charmsGroup) {
        charmObj = charmObj.parent;
      }

      if (charmObj && charmObj.userData) {
        charmObj.userData.depthOffsetZ = -0.35;
        this.playAsmrPokeSquish(35, 0.28, xPan);
        this.playCharmDropSound(xPan);
        this.triggerHaptics([25, 35, 15]);
      }
    }

    if (this.interactionMode === 'bubbles') {
      const bubbleIntersects = this.raycaster.intersectObjects(this.bubblesList);
      if (bubbleIntersects.length > 0) {
        const popped = bubbleIntersects[0].object;
        this.bubblesGroup.remove(popped);
        this.bubblesList = this.bubblesList.filter(b => b !== popped);
        this.playAsmrBubblePop(260 * this.audioParams.bubblePitch, xPan);
        this.triggerHaptics([15, 20]);
        return;
      }
    }

    const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPoint = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(planeZ, hitPoint);

    if (hitPoint) {
      this.isInteracting = true;
      this.intersectionPoint.copy(hitPoint);

      if (this.currentPreset === 'iceberg') {
        this.applyIcebergCrustDeformation(hitPoint, xPan);
      } else {
        this.applyDeformationImpulse(hitPoint, -1.8 * this.physics.pullForce);
        
        if (this.currentPreset === 'fluffy') {
          this.playCloudSnowCrunch(xPan);
        } else {
          this.playAsmrPokeSquish(40, 0.24, xPan);
          this.triggerPopCrackleSeries(3, xPan);
        }
      }

      this.triggerHaptics([22, 15, 12]);
    }
  }

  onPointerUp() {
    if (this.isInteracting) {
      this.isInteracting = false;
      this.playAsmrPokeSquish(55, 0.16, this.mouse.x * 4.5);
    }
  }

  applyDeformationImpulse(centerPoint, forceMagnitude) {
    const posAttr = this.slimeGeometry.attributes.position;
    const radius = 2.4;
    const localCenter = this.slimeMesh.worldToLocal(centerPoint.clone());

    this.charmsList.forEach(charm => {
      const data = charm.userData;
      const dist = Math.hypot(data.posX - localCenter.x, data.posY - localCenter.y);
      if (dist < radius * 1.2) {
        data.depthOffsetZ = -0.28;
        data.velX += (data.posX - localCenter.x) * 0.10 * forceMagnitude;
        data.velY += (data.posY - localCenter.y) * 0.10 * forceMagnitude;
      }
    });

    for (let i = 0; i < posAttr.count; i++) {
      const idx = i * 3;
      const vx = posAttr.array[idx];
      const vy = posAttr.array[idx + 1];

      const dist = Math.hypot(vx - localCenter.x, vy - localCenter.y);

      if (dist < radius) {
        const normDist = dist / radius;
        let factor = 0;

        if (normDist < 0.55) {
          factor = Math.cos((normDist / 0.55) * (Math.PI / 2));
        } else {
          factor = -Math.sin(((normDist - 0.55) / 0.45) * Math.PI) * 0.35;
        }
        
        const delta = forceMagnitude * 0.14 * factor;
        posAttr.array[idx + 2] += delta;
        this.vertexVelocities[idx + 2] += forceMagnitude * 6.0 * factor;
      }
    }
  }

  applyIcebergCrustDeformation(centerPoint, xPan = 0) {
    const posAttr = this.slimeGeometry.attributes.position;
    const localCenter = this.slimeMesh.worldToLocal(centerPoint.clone());
    const radius = 2.2;
    let newlyFracturedCount = 0;

    for (let i = 0; i < posAttr.count; i++) {
      const idx = i * 3;
      const vx = posAttr.array[idx];
      const vy = posAttr.array[idx + 1];
      const dist = Math.hypot(vx - localCenter.x, vy - localCenter.y);

      if (dist < radius) {
        const factor = (1.0 - dist / radius);
        
        if (this.crustIntegrity[i] > 0.2) {
          this.crustIntegrity[i] = 0.0;
          newlyFracturedCount++;
        }

        posAttr.array[idx + 2] -= 0.35 * factor;
        this.vertexVelocities[idx + 2] -= 4.0 * factor;
      }
    }

    if (newlyFracturedCount > 0) {
      this.playIcebergCrustCrunch(xPan);
      this.triggerHaptics([30, 40, 20]);
    }
  }

  applySwirlImpulse(centerPoint) {
    const posAttr = this.slimeGeometry.attributes.position;
    const localCenter = this.slimeMesh.worldToLocal(centerPoint.clone());
    const radius = 2.6;

    this.charmsList.forEach(charm => {
      const data = charm.userData;
      const dist = Math.hypot(data.posX - localCenter.x, data.posY - localCenter.y);
      if (dist < radius) {
        const falloff = (1 - dist / radius);
        data.velX += -(data.posY - localCenter.y) * 0.12 * falloff;
        data.velY +=  (data.posX - localCenter.x) * 0.12 * falloff;
      }
    });

    for (let i = 0; i < posAttr.count; i++) {
      const idx = i * 3;
      const vx = posAttr.array[idx];
      const vy = posAttr.array[idx + 1];

      const dist = Math.hypot(vx - localCenter.x, vy - localCenter.y);
      if (dist < radius) {
        const falloff = (1 - dist / radius);
        this.vertexVelocities[idx]     += -vy * 1.4 * falloff;
        this.vertexVelocities[idx + 1] +=  vx * 1.4 * falloff;
        this.vertexVelocities[idx + 2] +=  0.8 * falloff;
      }
    }
  }

  /* --------------------------------------------------
     8. ULTRA-CALMING ASMR AUDIO & ICEBERG CRACKLE SYNTH
     -------------------------------------------------- */
  initAudioEngine() {
    const btnSound = document.getElementById('btn-sound');
    btnSound?.addEventListener('click', () => {
      this.soundEnabled = !this.soundEnabled;
      btnSound.querySelector('.icon-sound-on').classList.toggle('hidden', !this.soundEnabled);
      btnSound.querySelector('.icon-sound-off').classList.toggle('hidden', this.soundEnabled);
    });
  }

  ensureAudioContext() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();

        this.masterFilter = this.audioCtx.createBiquadFilter();
        this.masterFilter.type = 'lowpass';
        this.masterFilter.frequency.setValueAtTime(550, this.audioCtx.currentTime);
        this.masterFilter.Q.setValueAtTime(1.0, this.audioCtx.currentTime);
        this.masterFilter.connect(this.audioCtx.destination);

        this.generateNoiseBuffers();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  generateNoiseBuffers() {
    if (!this.audioCtx) return;
    const sampleRate = this.audioCtx.sampleRate;
    const bufferSize = sampleRate * 2;
    
    this.brownNoiseBuffer = this.audioCtx.createBuffer(1, bufferSize, sampleRate);
    const bData = this.brownNoiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      bData[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = bData[i];
      bData[i] *= 1.8;
    }

    this.pinkNoiseBuffer = this.audioCtx.createBuffer(1, bufferSize, sampleRate);
    const pData = this.pinkNoiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
  }

  createPanner(xPos = 0) {
    if (!this.audioCtx || !this.audioParams.spatialAudio) return null;
    if (this.audioCtx.createStereoPanner) {
      const panner = this.audioCtx.createStereoPanner();
      const panVal = THREE.MathUtils.clamp(xPos / 5.0, -1.0, 1.0);
      panner.pan.setValueAtTime(panVal, this.audioCtx.currentTime);
      return panner;
    }
    return null;
  }

  triggerHaptics(pattern = [12, 18, 10]) {
    if (this.audioParams.hapticTouch && navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (e) {}
    }
  }

  connectAudioNode(sourceGain, panner) {
    if (panner) {
      sourceGain.connect(panner);
      panner.connect(this.masterFilter || this.audioCtx.destination);
    } else {
      sourceGain.connect(this.masterFilter || this.audioCtx.destination);
    }
  }

  playIcebergCrustCrunch(xPos = 0) {
    if (!this.soundEnabled) return;
    this.ensureAudioContext();
    if (!this.audioCtx) return;

    this.triggerAudioIndicator();
    const now = this.audioCtx.currentTime;
    const duration = 0.18;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const filter = this.audioCtx.createBiquadFilter();
    const panner = this.createPanner(xPos);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.45, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    this.connectAudioNode(gain, panner);

    osc.start(now);
    osc.stop(now + duration);
  }

  playAsmrPokeSquish(startFreq = 40, duration = 0.25, xPos = 0) {
    if (!this.soundEnabled || this.audioParams.subBassVol <= 0) return;
    this.ensureAudioContext();
    if (!this.audioCtx) return;

    this.triggerAudioIndicator();
    const now = this.audioCtx.currentTime;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const filter = this.audioCtx.createBiquadFilter();
    const panner = this.createPanner(xPos);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(18, now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.linearRampToValueAtTime(60, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.50 * this.audioParams.subBassVol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    this.connectAudioNode(gain, panner);

    osc.start(now);
    osc.stop(now + duration);
  }

  playAsmrBubblePop(basePitch = 220, xPos = 0) {
    if (!this.soundEnabled || this.audioParams.bubbleVol <= 0) return;
    this.ensureAudioContext();
    if (!this.audioCtx) return;

    this.triggerAudioIndicator();
    const now = this.audioCtx.currentTime;
    const duration = 0.06;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const filter = this.audioCtx.createBiquadFilter();
    const panner = this.createPanner(xPos);

    const pitchOffset = Math.random() * 90;
    const targetPitch = (basePitch + pitchOffset) * (this.audioParams.bubblePitch * 1.8);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(targetPitch, now);
    osc.frequency.exponentialRampToValueAtTime(targetPitch * 1.3, now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22 * this.audioParams.bubbleVol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    this.connectAudioNode(gain, panner);

    osc.start(now);
    osc.stop(now + duration);
  }

  triggerPopCrackleSeries(count = 4, xPos = 0) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const p = 180 + Math.random() * 140;
        this.playAsmrBubblePop(p, xPos + (Math.random() - 0.5) * 1.2);
      }, i * (25 + Math.random() * 30));
    }
  }

  playWetStretchSweeps(velocity, xPos = 0) {
    if (!this.soundEnabled || !this.brownNoiseBuffer || this.audioParams.suctionVol <= 0) return;
    this.ensureAudioContext();
    if (!this.audioCtx) return;

    const now = this.audioCtx.currentTime;
    const duration = 0.14;

    const src = this.audioCtx.createBufferSource();
    src.buffer = this.brownNoiseBuffer;

    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    const centerFreq = 180 + Math.min(velocity * 400, 320);
    filter.frequency.setValueAtTime(centerFreq, now);

    const gain = this.audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.20 * this.audioParams.suctionVol, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    const panner = this.createPanner(xPos);

    src.connect(filter);
    filter.connect(gain);
    this.connectAudioNode(gain, panner);

    src.start(now);
    src.stop(now + duration);
  }

  playCloudSnowCrunch(xPos = 0) {
    if (!this.soundEnabled || !this.brownNoiseBuffer || this.audioParams.snowVol <= 0) return;
    this.ensureAudioContext();
    if (!this.audioCtx) return;

    this.triggerAudioIndicator();
    const now = this.audioCtx.currentTime;
    const duration = 0.20;

    const src = this.audioCtx.createBufferSource();
    src.buffer = this.brownNoiseBuffer;

    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    const gain = this.audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22 * this.audioParams.snowVol, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    const panner = this.createPanner(xPos);

    src.connect(filter);
    filter.connect(gain);
    this.connectAudioNode(gain, panner);

    src.start(now);
    src.stop(now + duration);
  }

  playCharmDropSound(xPos = 0) {
    if (!this.soundEnabled) return;
    this.ensureAudioContext();
    if (!this.audioCtx) return;

    this.triggerAudioIndicator();
    const now = this.audioCtx.currentTime;
    const duration = 0.22;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    const filter = this.audioCtx.createBiquadFilter();
    const panner = this.createPanner(xPos);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    this.connectAudioNode(gain, panner);

    osc.start(now);
    osc.stop(now + duration);
  }

  triggerAudioIndicator() {
    const feedback = document.getElementById('audio-feedback');
    if (feedback) {
      feedback.classList.add('active');
      clearTimeout(this.audioTimer);
      this.audioTimer = setTimeout(() => feedback.classList.remove('active'), 300);
    }
  }

  /* --------------------------------------------------
     9. UI CONTROLS & BINDINGS
     -------------------------------------------------- */
  setupUIControls() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetPane = document.getElementById(btn.dataset.tab);
        if (targetPane) targetPane.classList.add('active');
      });
    });

    const panel = document.getElementById('control-panel');
    const btnTogglePanel = document.getElementById('btn-toggle-panel');
    btnTogglePanel?.addEventListener('click', () => {
      panel.classList.toggle('collapsed');
    });

    this.bindPresetCardEvents();

    this.bindColorInput('color-main', (hex) => this.slimeMaterial.color.set(hex));
    this.bindColorInput('color-glow', (hex) => this.slimeMaterial.emissive.set(hex));
    
    this.bindRangeInput('input-roughness', 'val-roughness', (val) => this.slimeMaterial.roughness = val);
    this.bindRangeInput('input-metalness', 'val-metalness', (val) => this.slimeMaterial.metalness = val);
    this.bindRangeInput('input-transmission', 'val-transmission', (val) => this.slimeMaterial.transmission = val);
    this.bindRangeInput('input-ior', 'val-ior', (val) => this.slimeMaterial.ior = val);
    this.bindRangeInput('input-emissive', 'val-emissive', (val) => this.slimeMaterial.emissiveIntensity = val);

    this.bindRangeInput('input-glitter-count', 'val-glitter-count', (val) => {
      this.glitterCount = parseInt(val);
      this.createGlitterParticles();
    });

    this.bindColorInput('color-glitter', (hex) => {
      if (this.glitterParticles) this.glitterParticles.material.color.set(hex);
    });

    this.bindRangeInput('input-viscosity', 'val-viscosity', (val) => this.physics.viscosity = val);
    this.bindRangeInput('input-elasticity', 'val-elasticity', (val) => this.physics.elasticity = val);
    this.bindRangeInput('input-noise', 'val-noise', (val) => this.physics.noiseAmplitude = val * 0.4);
    this.bindRangeInput('input-pull-force', 'val-pull-force', (val) => this.physics.pullForce = val);

    const chkSpatial = document.getElementById('chk-spatial-audio');
    if (chkSpatial) chkSpatial.addEventListener('change', (e) => this.audioParams.spatialAudio = e.target.checked);

    const chkHaptic = document.getElementById('chk-haptic-touch');
    if (chkHaptic) chkHaptic.addEventListener('change', (e) => this.audioParams.hapticTouch = e.target.checked);

    this.bindRangeInput('input-subbass-vol', 'val-subbass-vol', (val) => this.audioParams.subBassVol = val);
    this.bindRangeInput('input-suction-vol', 'val-suction-vol', (val) => this.audioParams.suctionVol = val);
    this.bindRangeInput('input-bubble-vol', 'val-bubble-vol', (val) => this.audioParams.bubbleVol = val);
    this.bindRangeInput('input-bubble-pitch', 'val-bubble-pitch', (val) => this.audioParams.bubblePitch = val);
    this.bindRangeInput('input-snow-vol', 'val-snow-vol', (val) => this.audioParams.snowVol = val);

    document.getElementById('btn-flatten-slime')?.addEventListener('click', () => this.flattenSlime());

    const radios = document.querySelectorAll('input[name="mode-interaction"]');
    radios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        this.interactionMode = e.target.value;
        radios.forEach(r => r.closest('.radio-btn').classList.remove('active'));
        e.target.closest('.radio-btn').classList.add('active');
      });
    });

    const charmCards = document.querySelectorAll('.charm-card');
    charmCards.forEach(card => {
      card.addEventListener('click', () => {
        this.addCharmToSlime(card.dataset.charm);
      });
    });

    document.getElementById('btn-clear-charms')?.addEventListener('click', () => this.removeAllCharms());

    const envCards = document.querySelectorAll('.env-card');
    envCards.forEach(card => {
      card.addEventListener('click', () => {
        envCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.applyEnvironmentTheme(card.dataset.env);
      });
    });

    this.bindRangeInput('input-light-intensity', 'val-light-intensity', (val) => {
      if (this.dirLight) this.dirLight.intensity = val;
    });

    this.bindColorInput('color-bg', (hex) => {
      this.scene.background.set(hex);
      this.scene.fog.color.set(hex);
    });

    document.getElementById('btn-randomize')?.addEventListener('click', () => this.randomizeSlime());
    document.getElementById('btn-snapshot')?.addEventListener('click', () => this.takeSnapshot());
  }

  bindPresetCardEvents() {
    const presetCards = document.querySelectorAll('.preset-card');
    presetCards.forEach(card => {
      card.onclick = () => {
        presetCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.applyPreset(card.dataset.preset);
      };
    });
  }

  bindRangeInput(inputId, badgeId, callback) {
    const input = document.getElementById(inputId);
    const badge = document.getElementById(badgeId);
    if (!input) return;

    input.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (badge) badge.textContent = val.toFixed(2);
      callback(val);
    });
  }

  bindColorInput(inputId, callback) {
    const input = document.getElementById(inputId);
    const valDisplay = document.getElementById(`val-${inputId}`);
    if (!input) return;

    input.addEventListener('input', (e) => {
      const hex = e.target.value;
      if (valDisplay) valDisplay.textContent = hex.toUpperCase();
      callback(hex);
    });
  }

  applyPreset(presetKey) {
    this.currentPreset = presetKey;
    const p = this.presets[presetKey];
    if (!p) return;

    this.slimeMaterial.color.set(p.color);
    this.slimeMaterial.emissive.set(p.glowColor);
    this.slimeMaterial.roughness = p.roughness;
    this.slimeMaterial.metalness = p.metalness;
    this.slimeMaterial.transmission = p.transmission;
    this.slimeMaterial.ior = p.ior;
    this.slimeMaterial.emissiveIntensity = p.emissive;
    if (p.clearcoat !== undefined) this.slimeMaterial.clearcoat = p.clearcoat;
    this.slimeMaterial.clearcoatRoughness = 0.04;
    this.slimeMaterial.bumpMap = null;
    this.slimeMaterial.needsUpdate = true;

    this.physics.viscosity = p.viscosity;
    this.physics.elasticity = p.elasticity;

    this.glitterCount = p.glitterCount;
    this.createGlitterParticles();
    if (this.glitterParticles) this.glitterParticles.material.color.set(p.glitterColor);

    this.createCloudSnowFluff();

    const presetCards = document.querySelectorAll('.preset-card');
    presetCards.forEach(c => {
      c.classList.toggle('active', c.dataset.preset === presetKey);
    });

    this.updateUIVal('color-main', p.color);
    this.updateUIVal('color-glow', p.glowColor);
    this.updateUISlider('input-roughness', 'val-roughness', p.roughness);
    this.updateUISlider('input-metalness', 'val-metalness', p.metalness);
    this.updateUISlider('input-transmission', 'val-transmission', p.transmission);
    this.updateUISlider('input-ior', 'val-ior', p.ior);
    this.updateUISlider('input-emissive', 'val-emissive', p.emissive);
    this.updateUISlider('input-glitter-count', 'val-glitter-count', p.glitterCount);
    this.updateUIVal('color-glitter', p.glitterColor);

    this.updateUISlider('input-viscosity', 'val-viscosity', p.viscosity);
    this.updateUISlider('input-elasticity', 'val-elasticity', p.elasticity);

    this.applyEnvironmentTheme(p.theme.replace('theme-', ''));
    
    this.playAsmrPokeSquish(45, 0.22, 0);
    this.triggerPopCrackleSeries(3, 0);
    this.triggerHaptics([10, 20]);
  }

  applyEnvironmentTheme(themeKey) {
    let bg = '#180c14';
    let rim1 = '#06b6d4';
    let rim2 = '#ec4899';
    let themeClass = 'theme-kawaii';

    switch (themeKey) {
      case 'neon':
        bg = '#0b0f19'; rim1 = '#06b6d4'; rim2 = '#ec4899'; themeClass = 'theme-neon';
        break;
      case 'kawaii':
        bg = '#180c14'; rim1 = '#ec4899'; rim2 = '#a855f7'; themeClass = 'theme-kawaii';
        break;
      case 'cosmic':
        bg = '#050512'; rim1 = '#8b5cf6'; rim2 = '#3b82f6'; themeClass = 'theme-cosmic';
        break;
      case 'sunset':
        bg = '#1a0b12'; rim1 = '#f97316'; rim2 = '#eab308'; themeClass = 'theme-sunset';
        break;
    }

    this.scene.background.set(bg);
    this.scene.fog.color.set(bg);
    this.rimLight1.color.set(rim1);
    this.rimLight2.color.set(rim2);

    document.body.className = themeClass;
    this.updateUIVal('color-bg', bg);
  }

  updateUIVal(inputId, val) {
    const input = document.getElementById(inputId);
    const valDisplay = document.getElementById(`val-${inputId}`);
    if (input) input.value = val;
    if (valDisplay) valDisplay.textContent = val.toUpperCase();
  }

  updateUISlider(inputId, badgeId, val) {
    const input = document.getElementById(inputId);
    const badge = document.getElementById(badgeId);
    if (input) input.value = val;
    if (badge) badge.textContent = typeof val === 'number' ? val.toFixed(2) : val;
  }

  randomizeSlime() {
    const randomHex = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    
    this.slimeMaterial.color.set(randomHex());
    this.slimeMaterial.emissive.set(randomHex());
    this.slimeMaterial.roughness = Math.random() * 0.4;
    this.slimeMaterial.metalness = Math.random() * 0.8;
    this.slimeMaterial.transmission = Math.random();

    this.physics.viscosity = 0.1 + Math.random() * 0.8;
    this.physics.elasticity = 0.2 + Math.random() * 0.7;

    this.glitterCount = Math.floor(Math.random() * 1200);
    this.createGlitterParticles();

    this.playAsmrPokeSquish(50, 0.25, 0);
    this.triggerPopCrackleSeries(4, 0);
    this.triggerHaptics([15, 25]);
  }

  takeSnapshot() {
    this.renderer.render(this.scene, this.camera);
    const dataURL = this.renderer.domElement.toDataURL('image/png');
    
    const link = document.createElement('a');
    link.download = `slime-studio-${Date.now()}.png`;
    link.href = dataURL;
    link.click();
  }

  onWindowResize() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    if (this.slimeMesh) {
      this.scene.remove(this.slimeMesh);
      this.slimeGeometry.dispose();
      this.createFullscreenSlimeSheet();
    }
  }

  /* --------------------------------------------------
     10. MAIN RENDER LOOP WITH RAF TOUCH PROCESSING
     -------------------------------------------------- */
  animate() {
    requestAnimationFrame(() => this.animate());

    this.processPendingPointerMove();

    const elapsedTime = this.clock.getElapsedTime();
    const deltaTime = Math.min(this.clock.getDelta(), 0.1);

    this.updateSoftBodyPhysics(deltaTime, elapsedTime);
    this.renderer.render(this.scene, this.camera);
  }
}
