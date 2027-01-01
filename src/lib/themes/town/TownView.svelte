<script lang="ts">
  import { onMount } from 'svelte';
  import * as THREE from 'three';
  import { moveWithCollision, type Obstacle } from './movement';

  let { profile: _profile, category: _category, item: _item }: {
    profile?: unknown;
    category?: unknown;
    item?: unknown;
  } = $props();

  let canvas = $state<HTMLCanvasElement>();
  let container = $state<HTMLDivElement>();
  let webglUnavailable = $state(false);
  let status = $state('Move with WASD, arrows, click/tap, or the joystick.');
  let joystickPosition = $state({ x: 0, y: 0 });

  const bounds = { minX: -29, maxX: 29, minZ: -29, maxZ: 29 };
  const obstacles: Obstacle[] = [
    { kind: 'circle', x: 0, z: 0, radius: 2.5 },
    { kind: 'box', minX: -17, maxX: -10, minZ: -16, maxZ: -9 },
    { kind: 'box', minX: 10, maxX: 17, minZ: -16, maxZ: -9 },
    { kind: 'box', minX: -17, maxX: -10, minZ: 9, maxZ: 16 },
    { kind: 'box', minX: 10, maxX: 17, minZ: 9, maxZ: 16 },
    { kind: 'circle', x: -8, z: -8, radius: 1 },
    { kind: 'circle', x: 8, z: -8, radius: 1 },
    { kind: 'circle', x: -8, z: 8, radius: 1 },
    { kind: 'circle', x: 8, z: 8, radius: 1 }
  ];

  const keyState: Record<string, boolean> = {};
  let joystickVector = { x: 0, z: 0 };
  let joystickPointerId: number | null = null;
  let clickTarget: THREE.Vector3 | null = null;

  function handleKeyDown(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
      keyState[key] = true;
      clickTarget = null;
    }
    if (key === 'e' || key === 'enter') {
      event.preventDefault();
      status = 'Buildings and interactions arrive in Milestone 3.';
    }
  }

  function handleKeyUp(event: KeyboardEvent) {
    keyState[event.key.toLowerCase()] = false;
  }

  function handleInteract() {
    status = 'Buildings and interactions arrive in Milestone 3.';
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#b7d8d1');
    scene.fog = new THREE.Fog('#b7d8d1', 35, 55);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const hemi = new THREE.HemisphereLight('#fff4d6', '#4d715b', 2.2);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff1c9', 2.4);
    sun.position.set(-14, 24, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -30;
    sun.shadow.camera.right = 30;
    sun.shadow.camera.top = 30;
    sun.shadow.camera.bottom = -30;
    scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: '#769b70', roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const pathMaterial = new THREE.MeshStandardMaterial({ color: '#d6bf91', roughness: 1 });
    const horizontalPath = new THREE.Mesh(new THREE.PlaneGeometry(60, 5), pathMaterial);
    horizontalPath.rotation.x = -Math.PI / 2;
    horizontalPath.position.y = 0.012;
    scene.add(horizontalPath);
    const verticalPath = new THREE.Mesh(new THREE.PlaneGeometry(5, 60), pathMaterial);
    verticalPath.rotation.x = -Math.PI / 2;
    verticalPath.position.y = 0.014;
    scene.add(verticalPath);

    const buildingMaterial = new THREE.MeshStandardMaterial({ color: '#d99155', roughness: 0.85 });
    const roofMaterial = new THREE.MeshStandardMaterial({ color: '#5f483d', roughness: 0.9 });
    const buildingPositions = [
      [-13.5, -12.5], [13.5, -12.5], [-13.5, 12.5], [13.5, 12.5]
    ];
    buildingPositions.forEach(([x, z]) => {
      const building = new THREE.Mesh(new THREE.BoxGeometry(7, 4, 7), buildingMaterial);
      building.position.set(x, 2, z);
      building.castShadow = true;
      building.receiveShadow = true;
      scene.add(building);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 2.5, 4), roofMaterial);
      roof.position.set(x, 5.25, z);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      scene.add(roof);
    });

    const fountain = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.8, 0.7, 24),
      new THREE.MeshStandardMaterial({ color: '#88aeb0', roughness: 0.55 })
    );
    fountain.position.y = 0.35;
    fountain.castShadow = true;
    fountain.receiveShadow = true;
    scene.add(fountain);

    const trunkMaterial = new THREE.MeshStandardMaterial({ color: '#624735', roughness: 1 });
    const leavesMaterial = new THREE.MeshStandardMaterial({ color: '#2f7652', roughness: 1 });
    const treePositions = [[-8, -8], [8, -8], [-8, 8], [8, 8]];
    treePositions.forEach(([x, z]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 2.2, 8), trunkMaterial);
      trunk.position.set(x, 1.1, z);
      trunk.castShadow = true;
      scene.add(trunk);
      const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.5, 8), leavesMaterial);
      leaves.position.set(x, 3.5, z);
      leaves.castShadow = true;
      scene.add(leaves);
    });

    const player = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.45, 0.7, 6, 12),
      new THREE.MeshStandardMaterial({ color: '#d95d39', roughness: 0.7 })
    );
    body.position.y = 0.85;
    body.castShadow = true;
    player.add(body);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 12),
      new THREE.MeshStandardMaterial({ color: '#efbd87', roughness: 0.8 })
    );
    head.position.y = 1.65;
    head.castShadow = true;
    player.add(head);
    player.position.set(0, 0, 10);
    scene.add(player);

    const position = { x: 0, z: 10 };
    const clock = new THREE.Clock();
    let animationFrame = 0;

    function resize() {
      const width = containerElement.clientWidth;
      const height = containerElement.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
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
      setClickTarget(event);
    }

    canvasElement.addEventListener('pointerdown', handleCanvasDown);
    window.addEventListener('resize', resize);
    resize();

    function animate() {
      const delta = Math.min(clock.getDelta(), 0.05);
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
        if (Math.hypot(dx, dz) < 0.35) {
          clickTarget = null;
        } else {
          directionX = dx;
          directionZ = dz;
        }
      }

      const next = moveWithCollision(
        position,
        { x: directionX, z: directionZ },
        delta * 5,
        0.45,
        obstacles,
        bounds
      );
      position.x = next.x;
      position.z = next.z;
      player.position.set(position.x, 0, position.z);
      containerElement.dataset.playerX = position.x.toFixed(2);
      containerElement.dataset.playerZ = position.z.toFixed(2);

      const cameraOffset = new THREE.Vector3(10, 14, 10);
      const desiredCamera = player.position.clone().add(cameraOffset);
      camera.position.lerp(desiredCamera, 1 - Math.pow(0.001, delta));
      camera.lookAt(player.position);

      renderer.render(scene, camera);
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
    <canvas bind:this={canvas} aria-label="3D town. Use WASD, arrows, click or tap to move."></canvas>
    <div class="hud">
      <a href="/?theme=plain">Simple view</a>
      <span>{status}</span>
    </div>
    <button class="interact" type="button" onclick={handleInteract} aria-label="Interact">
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
  </div>
{/if}

<style>
  .town {
    position: relative;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    background: #b7d8d1;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
    touch-action: none;
  }

  .hud {
    position: absolute;
    top: 1rem;
    left: 1rem;
    right: 1rem;
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    pointer-events: none;
  }

  .hud a {
    pointer-events: auto;
    padding: .65rem .85rem;
    border-radius: .65rem;
    background: rgba(255, 255, 255, .92);
    font-weight: 700;
  }

  .hud span {
    max-width: 32rem;
    padding: .65rem .85rem;
    border-radius: .65rem;
    background: rgba(255, 255, 255, .92);
  }

  .interact {
    position: absolute;
    right: 1.25rem;
    bottom: 1.25rem;
    width: 5.5rem;
    height: 5.5rem;
    border: 0;
    border-radius: 50%;
    background: #e2a93b;
    color: #18201d;
    font-weight: 800;
    font-size: 1rem;
    touch-action: manipulation;
  }

  .joystick {
    position: absolute;
    left: 1.25rem;
    bottom: 1.25rem;
    width: 7rem;
    height: 7rem;
    border: 2px solid rgba(255, 255, 255, .75);
    border-radius: 50%;
    background: rgba(24, 32, 29, .35);
    touch-action: none;
  }

  .stick {
    position: absolute;
    top: calc(50% - 1.4rem);
    left: calc(50% - 1.4rem);
    width: 2.8rem;
    height: 2.8rem;
    border-radius: 50%;
    background: rgba(255, 255, 255, .9);
  }

  .fallback {
    max-width: 52rem;
    margin: 0 auto;
    padding: 4rem 1.5rem;
  }

  @media (pointer: fine) {
    .joystick {
      display: none;
    }
  }

  @media (pointer: coarse) {
    .interact {
      display: block;
    }
  }

  @media (pointer: fine) {
    .interact {
      display: none;
    }
  }

  @media (max-width: 700px) {
    .hud {
      flex-direction: column;
      align-items: flex-start;
    }

    .hud span {
      max-width: 70vw;
      font-size: .85rem;
    }
  }
</style>
