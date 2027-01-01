<script lang="ts">
  import { onMount } from 'svelte';
  import * as THREE from 'three';
  import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
  import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
  import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
  import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
  import { moveWithCollision, type Obstacle } from './movement';
  import { townArt } from './town-art';

  let { profile: _profile, category: _category, item: _item }: {
    profile?: unknown;
    category?: unknown;
    item?: unknown;
  } = $props();

  let canvas = $state<HTMLCanvasElement>();
  let container = $state<HTMLDivElement>();
  let webglUnavailable = $state(false);
  let status = $state('Move with WASD, arrows, click/tap, or the joystick. Click the guide to talk.');
  let joystickPosition = $state({ x: 0, y: 0 });
  let lowQuality = $state(false);
  let qualityVersion = 0;
  let dialogueOpen = $state(false);

  const bounds = { minX: -29, maxX: 29, minZ: -29, maxZ: 29 };
  const obstacles: Obstacle[] = [
    { kind: 'circle', x: 0, z: 0, radius: 2.5 },
    { kind: 'box', minX: -17, maxX: -10, minZ: -16, maxZ: -9 },
    { kind: 'box', minX: 10, maxX: 17, minZ: -16, maxZ: -9 },
    { kind: 'box', minX: -17, maxX: -10, minZ: 9, maxZ: 16 },
    { kind: 'box', minX: 10, maxX: 17, minZ: 9, maxZ: 16 },
    { kind: 'circle', x: -10, z: -10, radius: 1 },
    { kind: 'circle', x: 10, z: -10, radius: 1 },
    { kind: 'circle', x: -10, z: 10, radius: 1 },
    { kind: 'circle', x: 10, z: 10, radius: 1 }
  ];

  const keyState: Record<string, boolean> = {};
  let joystickVector = { x: 0, z: 0 };
  let joystickPointerId: number | null = null;
  let clickTarget: THREE.Vector3 | null = null;

  function openDialogue() {
    dialogueOpen = true;
    status = 'Guide: Hello, welcome to Sebastian’s portfolio!';
  }

  function closeDialogue(choice?: string) {
    dialogueOpen = false;
    if (choice) status = `Guide: ${choice}`;
  }

  function handleKeyDown(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
      keyState[key] = true;
      clickTarget = null;
    }
    if (key === 'escape' && dialogueOpen) {
      event.preventDefault();
      closeDialogue();
    }
    if ((key === 'e' || key === 'enter') && !dialogueOpen) {
      event.preventDefault();
      handleInteract();
    }
  }

  function handleKeyUp(event: KeyboardEvent) {
    keyState[event.key.toLowerCase()] = false;
  }

  function handleInteract() {
    const playerX = Number(container?.dataset.playerX ?? townArt.scene.spawn[0]);
    const playerZ = Number(container?.dataset.playerZ ?? townArt.scene.spawn[1]);
    const distance = Math.hypot(playerX - townArt.scene.guide[0], playerZ - townArt.scene.guide[1]);
    if (distance <= 2.7) openDialogue();
    else status = 'Walk closer to the guide, then interact.';
  }

  function handleCanvasPointer(event: PointerEvent) {
    event.preventDefault();
    clickTarget = null;
  }

  function updateJoystick(event: PointerEvent) {
    const joystick = event.currentTarget as HTMLElement;
    const rect = joystick.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rawX = (event.clientX - centerX) / 42;
    const rawY = (event.clientY - centerY) / 42;
    const length = Math.hypot(rawX, rawY);
    const scale = length > 1 ? 1 / length : 1;
    const x = rawX * scale;
    const y = rawY * scale;
    joystickVector = { x, z: y };
    joystickPosition = { x: x * 42, y: y * 42 };
  }

  function handleJoystickDown(event: PointerEvent) {
    event.preventDefault();
    joystickPointerId = event.pointerId;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    updateJoystick(event);
    clickTarget = null;
  }

  function handleJoystickMove(event: PointerEvent) {
    if (event.pointerId === joystickPointerId) updateJoystick(event);
  }

  function handleJoystickUp(event: PointerEvent) {
    if (event.pointerId !== joystickPointerId) return;
    joystickPointerId = null;
    joystickVector = { x: 0, z: 0 };
    joystickPosition = { x: 0, y: 0 };
  }

  function handleQualityToggle() {
    lowQuality = !lowQuality;
    qualityVersion += 1;
    status = lowQuality ? 'Low-quality mode enabled.' : 'High-quality dusk effects enabled.';
  }

  onMount(() => {
    if (!canvas || !container) return;
    const canvasElement = canvas;
    const containerElement = container;
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvasElement, antialias: true });
    } catch {
      webglUnavailable = true;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#241d3d');
    scene.fog = new THREE.Fog('#241d3d', 35, 58);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hemi = new THREE.HemisphereLight('#8e83bd', '#31294a', 1.8);
    scene.add(hemi);
    const dusk = new THREE.DirectionalLight('#f2b36d', 1.7);
    dusk.position.set(-14, 24, 12);
    dusk.castShadow = true;
    dusk.shadow.mapSize.set(1024, 1024);
    dusk.shadow.camera.left = -30;
    dusk.shadow.camera.right = 30;
    dusk.shadow.camera.top = 30;
    dusk.shadow.camera.bottom = -30;
    scene.add(dusk);

    const textureLoader = new THREE.TextureLoader();
    const nearestTexture = (path: string, repeatX = 1, repeatY = 1) => {
      const texture = textureLoader.load(path);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.NearestFilter;
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(repeatX, repeatY);
      texture.anisotropy = 1;
      return texture;
    };

    const grassTexture = nearestTexture(townArt.sprites.grass.path, 60, 60);
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ map: grassTexture, roughness: 1 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    scene.add(grass);

    const cobbleTexture = nearestTexture(townArt.sprites.cobble.path, 20, 20);
    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshStandardMaterial({ map: cobbleTexture, roughness: 1 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.012;
    plaza.receiveShadow = true;
    scene.add(plaza);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.02;
    scene.add(ground);

    const createSprite = (path: string, scaleX: number, scaleY: number, x: number, z: number) => {
      const material = new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.05, depthTest: true, depthWrite: true });
      const sprite = new THREE.Sprite(material);
      sprite.scale.set(scaleX, scaleY, 1);
      sprite.center.set(0.5, 0);
      sprite.position.set(x, 0, z);
      sprite.renderOrder = 10;
      scene.add(sprite);
      textureLoader.load(path, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.magFilter = THREE.NearestFilter;
        texture.minFilter = THREE.NearestFilter;
        texture.anisotropy = 1;
        material.map = texture;
        material.needsUpdate = true;
      });
      return sprite;
    };

    const fountain = createSprite(townArt.sprites.fountain.path, 3, 2.5, 0, 0);
    fountain.position.y = 0;
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(1.1, 32),
      new THREE.MeshBasicMaterial({ color: '#65c8d8', transparent: true, opacity: 0.55, depthWrite: false })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.13;
    scene.add(water);

    const buildingPaths = [townArt.sprites.buildingA.path, townArt.sprites.buildingB.path];
    townArt.scene.buildings.forEach(([x, z], index) => {
      const building = createSprite(buildingPaths[index], 4, 3.5, x, z);
      building.position.y = 0;
      const windowLight = new THREE.PointLight('#ffb45c', 4, 8, 2);
      windowLight.position.set(x, 2, z + 0.25);
      scene.add(windowLight);
    });

    const stalls = [
      townArt.sprites.stallWork.path,
      townArt.sprites.stallProjects.path,
      townArt.sprites.stallArt.path,
      townArt.sprites.stallMusic.path
    ];
    townArt.scene.stalls.forEach(([x, z], index) => {
      createSprite(stalls[index], 2, 2, x, z);
    });

    townArt.lights.lamps.forEach(([x, z]) => {
      createSprite(townArt.sprites.lamp.path, 1, 2, x, z);
      const light = new THREE.PointLight('#ffb45c', 7, 7, 2);
      light.position.set(x, 1.5, z);
      scene.add(light);
    });

    const playerMaterial = new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.05, depthTest: true, depthWrite: true });
    const player = new THREE.Sprite(playerMaterial);
    player.scale.set(1, 1, 1);
    player.center.set(0.5, 0);
    player.position.set(townArt.scene.spawn[0], 0, townArt.scene.spawn[1]);
    player.renderOrder = 20;
    scene.add(player);
    let playerTexture: THREE.Texture | null = null;
    const setPlayerFrame = (row: number, frame: number) => {
      if (!playerTexture) return;
      playerTexture.offset.set(frame / 3, 1 - (row + 1) / 4);
      playerTexture.needsUpdate = true;
    };
    textureLoader.load(townArt.sprites.player.path, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.NearestFilter;
      texture.repeat.set(1 / 3, 1 / 4);
      texture.anisotropy = 1;
      playerTexture = texture;
      playerMaterial.map = texture;
      playerMaterial.needsUpdate = true;
      setPlayerFrame(0, 0);
    });

    const guideMaterial = new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.05, depthTest: true, depthWrite: true });
    const guide = new THREE.Sprite(guideMaterial);
    guide.scale.set(1, 1, 1);
    guide.center.set(0.5, 0);
    guide.position.set(townArt.scene.guide[0], 0, townArt.scene.guide[1]);
    guide.renderOrder = 19;
    scene.add(guide);
    textureLoader.load(townArt.sprites.guide.path, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.NearestFilter;
      texture.repeat.set(1 / 3, 1 / 4);
      texture.offset.set(0, 0.75);
      texture.anisotropy = 1;
      guideMaterial.map = texture;
      guideMaterial.needsUpdate = true;
    });

    const moteGeometry = new THREE.BufferGeometry();
    const motePositions = new Float32Array(240);
    for (let i = 0; i < motePositions.length; i += 3) {
      motePositions[i] = (Math.random() - 0.5) * 48;
      motePositions[i + 1] = 0.5 + Math.random() * 6;
      motePositions[i + 2] = (Math.random() - 0.5) * 48;
    }
    moteGeometry.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const motes = new THREE.Points(moteGeometry, new THREE.PointsMaterial({
      color: '#ffd88a', size: 0.035, transparent: true, opacity: 0.65, depthWrite: false
    }));
    scene.add(motes);

    const position: { x: number; z: number } = { x: townArt.scene.spawn[0], z: townArt.scene.spawn[1] };
    const clock = new THREE.Clock();
    let animationFrame = 0;
    let composer: EffectComposer | null = null;
    let appliedQualityVersion = -1;
    let walkTime = 0;
    let lastRow = 0;

    const tiltShader = {
      uniforms: {
        tDiffuse: { value: null },
        resolution: { value: new THREE.Vector2(1, 1) }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform vec2 resolution;
        varying vec2 vUv;
        void main(){
          float edge=abs(vUv.y-.5);
          float blur=smoothstep(.18,.5,edge)*.004;
          vec4 c=texture2D(tDiffuse,vUv);
          c+=texture2D(tDiffuse,vUv+vec2(0.0,blur))*0.12;
          c+=texture2D(tDiffuse,vUv-vec2(0.0,blur))*0.12;
          float vignette=smoothstep(.9,.25,length(vUv-.5));
          gl_FragColor=c*mix(.78,1.0,vignette);
        }`
    };

    function buildComposer() {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.35, 0.85);
      composer.addPass(bloom);
      composer.addPass(new ShaderPass(tiltShader));
      composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      composer.setSize(containerElement.clientWidth, containerElement.clientHeight);
    }

    function applyQuality() {
      renderer.shadowMap.enabled = !lowQuality;
      renderer.shadowMap.needsUpdate = true;
      renderer.setPixelRatio(lowQuality ? 1 : Math.min(window.devicePixelRatio, 2));
      if (lowQuality) composer = null;
      else buildComposer();
      appliedQualityVersion = qualityVersion;
    }

    function resize() {
      const width = containerElement.clientWidth;
      const height = containerElement.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (composer) composer.setSize(width, height);
    }

    function setClickTarget(event: PointerEvent) {
      const rect = canvasElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(ground)[0];
      if (hit) {
        clickTarget = hit.point.clone();
        containerElement.dataset.clickTargetX = hit.point.x.toFixed(2);
        containerElement.dataset.clickTargetZ = hit.point.z.toFixed(2);
      }
    }

    function handleCanvasDown(event: PointerEvent) {
      handleCanvasPointer(event);
      const rect = canvasElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.intersectObject(guide)[0]) {
        openDialogue();
        return;
      }
      setClickTarget(event);
    }

    canvasElement.addEventListener('pointerdown', handleCanvasDown);
    window.addEventListener('resize', resize);
    applyQuality();
    resize();

    function animate() {
      const delta = Math.min(clock.getDelta(), 0.05);
      if (appliedQualityVersion !== qualityVersion) applyQuality();
      let directionX = 0;
      let directionZ = 0;
      if (keyState.w || keyState.arrowup) directionZ -= 1;
      if (keyState.s || keyState.arrowdown) directionZ += 1;
      if (keyState.a || keyState.arrowleft) directionX -= 1;
      if (keyState.d || keyState.arrowright) directionX += 1;
      directionX += joystickVector.x;
      directionZ += joystickVector.z;

      if (clickTarget) {
        const dx = clickTarget.x - position.x;
        const dz = clickTarget.z - position.z;
        if (Math.hypot(dx, dz) < 0.35) clickTarget = null;
        else {
          directionX = dx;
          directionZ = dz;
        }
      }

      const moving = Math.hypot(directionX, directionZ) > 0;
      const next = moveWithCollision(position, { x: directionX, z: directionZ }, delta * 5, 0.45, obstacles, bounds);
      position.x = next.x;
      position.z = next.z;
      player.position.set(position.x, 0, position.z);
      containerElement.dataset.playerX = position.x.toFixed(2);
      containerElement.dataset.playerZ = position.z.toFixed(2);

      if (moving) {
        if (Math.abs(directionX) > Math.abs(directionZ)) lastRow = directionX < 0 ? 1 : 2;
        else lastRow = directionZ < 0 ? 3 : 0;
        walkTime += delta;
        setPlayerFrame(lastRow, walkTime % 0.32 < 0.16 ? 1 : 2);
      } else setPlayerFrame(lastRow, 0);

      const cameraOffset = new THREE.Vector3(10, 14, 10);
      const desiredCamera = player.position.clone().add(cameraOffset);
      camera.position.lerp(desiredCamera, 1 - Math.pow(0.001, delta));
      camera.lookAt(player.position);
      water.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2) * 0.035);
      water.material.opacity = 0.48 + Math.sin(clock.elapsedTime * 2.4) * 0.08;
      motes.rotation.y += delta * 0.015;

      if (composer) composer.render();
      else renderer.render(scene, camera);
      animationFrame = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
      canvasElement.removeEventListener('pointerdown', handleCanvasDown);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      renderer.dispose();
    };
  });
</script>

{#if webglUnavailable}
  <main class="fallback">
    <h1>3D town unavailable</h1>
    <p>Your browser could not start WebGL.</p>
    <a href="/?theme=plain">Open Simple view</a>
  </main>
{:else}
  <div class="town" bind:this={container}>
    <canvas bind:this={canvas} aria-label="3D town. Use WASD, arrows, click or tap to move. Click the guide to talk."></canvas>
    <div class="hud">
      <a href="/?theme=plain">Simple view</a>
      <span>{status}</span>
      <button type="button" class="quality" aria-pressed={lowQuality} onclick={handleQualityToggle}>
        {lowQuality ? 'High quality' : 'Low quality'}
      </button>
    </div>
    <button class="interact" type="button" onclick={handleInteract} aria-label="Interact with the guide">
      Interact
    </button>
    <div
      class="joystick"
      role="application"
      aria-label="Touch movement joystick"
      onpointerdown={handleJoystickDown}
      onpointermove={handleJoystickMove}
      onpointerup={handleJoystickUp}
      onpointercancel={handleJoystickUp}
    >
      <div class="stick" style={`transform: translate(${joystickPosition.x}px, ${joystickPosition.y}px)`}></div>
    </div>
    {#if dialogueOpen}
      <div class="dialogue" role="dialog" aria-modal="true" aria-label="Guide dialogue">
        <p>Hello, welcome to Sebastian’s portfolio!</p>
        <div class="choices">
          <button type="button" onclick={() => closeDialogue('OK')}>OK</button>
          <button type="button" onclick={() => closeDialogue('Thanks')}>Thanks</button>
          <button type="button" onclick={() => closeDialogue('I’m excited to be here!')}>I’m excited to be here!</button>
        </div>
      </div>
    {/if}
  </div>
{/if}

<style>
  .town { position: relative; width: 100vw; height: 100vh; overflow: hidden; background: #241d3d; }
  canvas { display: block; width: 100%; height: 100%; touch-action: none; }
  .hud { position: absolute; top: 1rem; left: 1rem; right: 1rem; display: flex; justify-content: space-between; gap: .75rem; pointer-events: none; }
  .hud a, .hud span, .quality { pointer-events: auto; padding: .65rem .85rem; border: 0; border-radius: .65rem; background: rgba(23, 20, 42, .92); color: #fff6d9; font-weight: 700; }
  .hud span { max-width: 32rem; }
  .quality { cursor: pointer; }
  .interact { position: absolute; right: 1.25rem; bottom: 1.25rem; width: 5.5rem; height: 5.5rem; border: 0; border-radius: 50%; background: #e2a93b; color: #18201d; font-weight: 800; font-size: 1rem; touch-action: manipulation; }
  .joystick { position: absolute; left: 1.25rem; bottom: 1.25rem; width: 7rem; height: 7rem; border: 2px solid rgba(255,255,255,.75); border-radius: 50%; background: rgba(24,32,29,.35); touch-action: none; }
  .stick { position: absolute; top: calc(50% - 1.4rem); left: calc(50% - 1.4rem); width: 2.8rem; height: 2.8rem; border-radius: 50%; background: rgba(255,255,255,.9); }
  .dialogue { position: absolute; left: 50%; bottom: 1.25rem; transform: translateX(-50%); width: min(34rem, calc(100vw - 2rem)); padding: 1rem; border: 4px solid #f7d37a; border-radius: .25rem; background: #241d3d; color: #fff6d9; box-shadow: 0 0 0 3px #6e4b7a; font-family: monospace; }
  .dialogue p { margin: 0 0 .85rem; font-size: 1.05rem; line-height: 1.45; }
  .choices { display: flex; flex-wrap: wrap; gap: .65rem; }
  .choices button { padding: .55rem .75rem; border: 2px solid #f7d37a; background: #3b3156; color: #fff6d9; font: inherit; cursor: pointer; }
  .choices button:focus-visible, .quality:focus-visible, .interact:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
  .fallback { max-width: 52rem; margin: 0 auto; padding: 4rem 1.5rem; }
  @media (pointer: fine) { .joystick, .interact { display: none; } }
  @media (pointer: coarse) { .interact { display: block; } }
  @media (max-width: 700px) {
    .hud { flex-direction: column; align-items: flex-start; }
    .hud span { max-width: 70vw; font-size: .85rem; }
    .quality { position: absolute; right: 0; top: 0; }
    .dialogue { bottom: 1rem; }
  }
</style>
