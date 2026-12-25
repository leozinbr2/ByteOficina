import * as THREE from './vendor/three.module.js';

const palettes = {
  case: 0x26384d, board: 0x16734f, cpu: 0x303946, ram: 0xc7a34b,
  gpu: 0x176fbd, psu: 0x65758b, ssd: 0xb6c4d4, fan: 0x39485a,
  screen: 0x0d2540, battery: 0x34475d, keyboard: 0x23354b
};
let activeCleanup = null;

function makePart(group, name, geometry, material, position, parts) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  parts.push(mesh);
  return mesh;
}
function box(group, name, size, position, color, parts) {
  return makePart(group, name, new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color, metalness: .25, roughness: .55 }), position, parts);
}
function buildModel(kind, root, parts) {
  if (kind === 'desktop') {
    box(root, 'Gabinete', [4.5, 2.8, 2.3], [0, 0, 0], palettes.case, parts);
    box(root, 'Placa-mãe', [2.7, .12, 1.8], [-.25, .65, .35], palettes.board, parts);
    box(root, 'Processador', [.62, .22, .62], [-.35, .84, .35], palettes.cpu, parts);
    box(root, 'Memória RAM', [.18, .72, .15], [.55, .88, .25], palettes.ram, parts);
    box(root, 'Memória RAM', [.18, .72, .15], [.82, .88, .25], palettes.ram, parts);
    box(root, 'Placa de vídeo', [2, .35, .6], [.15, .35, -.45], palettes.gpu, parts);
    box(root, 'Fonte', [1.15, .65, .8], [1.35, -.85, .55], palettes.psu, parts);
    box(root, 'SSD / HD', [.85, .16, .55], [-1.4, -.82, .5], palettes.ssd, parts);
    for (let i = 0; i < 3; i++) {
      const fan = makePart(root, 'Ventoinhas', new THREE.CylinderGeometry(.42, .42, .12, 24),
        new THREE.MeshStandardMaterial({ color: palettes.fan }), [-1.5 + i * 1.45, -.95, -.72], parts);
      fan.rotation.x = Math.PI / 2;
    }
    const cooler = makePart(root, 'Cooler do processador', new THREE.CylinderGeometry(.38, .38, .2, 24),
      new THREE.MeshStandardMaterial({ color: palettes.fan }), [-.35, 1.08, .35], parts);
    cooler.rotation.x = Math.PI / 2;
  } else {
    box(root, 'Carcaça', [4.2, .22, 2.7], [0, 0, 0], palettes.case, parts);
    box(root, 'Teclado', [3.45, .08, 1.2], [0, .16, .45], palettes.keyboard, parts);
    box(root, 'Tela', [4.1, 2.4, .14], [0, 1.3, -1.25], palettes.case, parts);
    box(root, 'Tela', [3.85, 2.15, .04], [0, 1.3, -1.15], palettes.screen, parts);
    box(root, 'Placa-mãe', [1.8, .12, 1.25], [-.55, .18, -.05], palettes.board, parts);
    box(root, 'Processador', [.5, .14, .5], [-.55, .3, -.1], palettes.cpu, parts);
    box(root, 'Memória RAM', [.18, .1, .8], [.42, .25, -.15], palettes.ram, parts);
    box(root, 'Bateria', [2.8, .18, .45], [.2, .13, .9], palettes.battery, parts);
    box(root, 'SSD', [.8, .12, .35], [-1.35, .22, -.62], palettes.ssd, parts);
    makePart(root, 'Cooler', new THREE.CylinderGeometry(.42, .42, .14, 24),
      new THREE.MeshStandardMaterial({ color: palettes.fan }), [1.2, .2, -.55], parts);
  }
}

function disposeObject(object) {
  object.traverse(child => {
    child.geometry?.dispose?.();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.filter(Boolean).forEach(material => material.dispose?.());
  });
}

export function startViewer(host, kind, selected, onSelection) {
  if (!host) return () => {};
  stopViewer();
  let renderer, observer, raf = 0, disposed = false;
  const listeners = [];
  const listen = (target, type, handler, options) => {
    target.addEventListener(type, handler, options);
    listeners.push(() => target.removeEventListener(type, handler, options));
  };
  try {
    host.innerHTML = '';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b1728');
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
    camera.position.set(6, 5, 7);
    camera.lookAt(0, 0, 0);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = false;
    host.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xc8e5ff, 0x172337, 2));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(5, 8, 6);
    scene.add(key);
    const rim = new THREE.PointLight(0x168bff, 20);
    rim.position.set(-5, 2, -4);
    scene.add(rim);
    const root = new THREE.Group();
    scene.add(root);
    const parts = [];
    buildModel(kind, root, parts);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(5, 40),
      new THREE.MeshStandardMaterial({ color: 0x102039, roughness: .9 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.65;
    scene.add(floor);

    let down = false, moved = false, lastX = 0, lastY = 0, startX = 0, startY = 0;
    const paint = () => parts.forEach(part => {
      if (!part.material.emissive) part.material.emissive = new THREE.Color(0x000000);
      part.material.emissive.setHex(selected.has(part.name) ? 0x087bd4 : 0x000000);
      part.material.emissiveIntensity = selected.has(part.name) ? .55 : 0;
    });
    const resize = () => {
      if (disposed) return;
      const width = Math.max(1, host.clientWidth), height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    const pointerDown = event => {
      down = true; moved = false;
      lastX = startX = event.clientX;
      lastY = startY = event.clientY;
      renderer.domElement.setPointerCapture?.(event.pointerId);
    };
    const pointerMove = event => {
      if (!down) return;
      const dx = event.clientX - lastX, dy = event.clientY - lastY;
      if (Math.abs(event.clientX - startX) + Math.abs(event.clientY - startY) > 5) moved = true;
      root.rotation.y += dx * .009;
      root.rotation.x = Math.max(-.4, Math.min(.4, root.rotation.x + dy * .005));
      lastX = event.clientX; lastY = event.clientY;
    };
    const pointerUp = event => {
      if (!down) return;
      down = false;
      if (moved) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const point = new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1);
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(point, camera);
      const hit = raycaster.intersectObjects(parts, false)[0];
      if (hit) {
        const name = hit.object.name;
        selected.has(name) ? selected.delete(name) : selected.add(name);
        paint();
        onSelection?.();
      }
    };
    const pointerCancel = () => { down = false; };
    const sync = () => paint();
    listen(renderer.domElement, 'pointerdown', pointerDown);
    listen(renderer.domElement, 'pointermove', pointerMove);
    listen(renderer.domElement, 'pointerup', pointerUp);
    listen(renderer.domElement, 'pointercancel', pointerCancel);
    listen(window, 'byteoficina:parts-selection', sync);
    paint();
    const tick = () => {
      if (disposed) return;
      raf = requestAnimationFrame(tick);
      if (!down) root.rotation.y += .0008;
      renderer.render(scene, camera);
    };
    tick();

    const cleanup = () => {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      observer?.disconnect();
      listeners.splice(0).forEach(remove => remove());
      disposeObject(scene);
      renderer?.dispose();
      renderer?.forceContextLoss?.();
      if (renderer?.domElement?.parentNode === host) host.removeChild(renderer.domElement);
      if (activeCleanup === cleanup) activeCleanup = null;
    };
    activeCleanup = cleanup;
    return cleanup;
  } catch (error) {
    console.error('Falha no visualizador 3D', error);
    observer?.disconnect();
    listeners.splice(0).forEach(remove => remove());
    renderer?.dispose?.();
    host.innerHTML = '<div class="model-error"><b>Não foi possível abrir o modelo 3D neste aparelho.</b><span>Confira se o aparelho permite aceleração gráfica/WebGL. Você ainda pode selecionar os componentes pela lista ao lado.</span></div>';
    return () => {};
  }
}

export function stopViewer() {
  activeCleanup?.();
}
