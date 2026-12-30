// 3D chrome "jc" monogram, drawn live with three.js.
// Letters: the site's typeface — ABC Diatype Bold once fonts/ABCDiatype-Bold.woff is added, Inter Tight Bold until then
// (the 3D loader reads .woff/.ttf, not .woff2). Last resort: three.js's Helvetica-style "Helvetiker".
import * as THREE from 'three';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font, FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const LETTERS = 'jc';
const SPIN = 2.4;            // radians per second while hovered
const REST = { x: 0.08, y: -0.4 };   // still pose: turned a little so the depth shows

const host = document.querySelector('.logo3d');
if (host) start(host).catch(() => host.classList.add('is-fallback'));

async function start(host) {
  const canvas = host.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  // chrome needs something to reflect: a soft studio room, blurred into an environment map
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.03).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 4.6);

  // font -> extruded, bevelled letters
  // first font that loads wins: licensed Diatype Bold (.woff) -> Inter Tight Bold -> three.js Helvetiker
  let font;
  // add 'fonts/ABCDiatype-Bold.woff' to the front of this list once licensed
  for (const url of ['fonts/InterTight-700.woff']) {
    try { font = new Font(await new TTFLoader().loadAsync(url)); break; } catch { /* try the next one */ }
  }
  if (!font) {
    font = await new FontLoader().loadAsync(
      'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json');
  }
  const geometry = new TextGeometry(LETTERS, {
    font,
    size: 1,
    height: 0.1,               // extrusion depth
    curveSegments: 20,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.035,
    bevelSegments: 8,
  });
  geometry.center();

  const chrome = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 1,
    roughness: 0.05,           // near-mirror
    envMapIntensity: 1.8,      // brighter reflections so it reads as chrome on the dark page
    clearcoat: 1,
    clearcoatRoughness: 0.04,
  });
  const logo = new THREE.Mesh(geometry, chrome);
  scene.add(logo);

  // bright chrome on the dark theme, darker gunmetal on the light theme (pale chrome vanishes on off-white)
  function applyTheme() {
    const light = getComputedStyle(document.documentElement).colorScheme.trim() === 'light';
    chrome.color.set(light ? 0x2e2e2e : 0xffffff);
    chrome.envMapIntensity = light ? 1.3 : 1.8;
    renderer.render(scene, camera);
  }
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme);

  // a little warm key light so the edges catch a highlight
  const key = new THREE.DirectionalLight(0xffe2c4, 2.2);
  key.position.set(2, 3, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.6);   // cool edge light from behind-left
  rim.position.set(-3, 1, -2);
  scene.add(rim);

  // fit the camera to the letters
  geometry.computeBoundingSphere();
  const r = geometry.boundingSphere.radius;
  camera.position.z = r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.02;

  function resize() {
    const { width, height } = host.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  new ResizeObserver(resize).observe(host);
  resize();

  // still at rest; spins while hovered, then finishes the turn and stops
  logo.rotation.set(REST.x, REST.y, 0);
  applyTheme();
  host.classList.add('is-ready');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const clock = new THREE.Clock(false);
  let hover = false, speed = 0, end = 0;
  host.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    hover = true;
    clock.start();
    renderer.setAnimationLoop(frame);
  });
  host.addEventListener('pointerleave', () => {
    hover = false;
    // the next time the letters face front, at least a quarter turn ahead so it slows down smoothly
    const turn = Math.PI * 2;
    end = REST.y + Math.ceil((logo.rotation.y + turn / 4 - REST.y) / turn) * turn;
  });

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (hover) {
      speed += (SPIN - speed) * Math.min(1, dt * 4);
    } else {
      speed = Math.min(SPIN, (end - logo.rotation.y) * 2.5);
      if (end - logo.rotation.y < 0.002) {
        logo.rotation.y = REST.y;
        speed = 0;
        renderer.setAnimationLoop(null);
      }
    }
    logo.rotation.y += speed * dt;
    renderer.render(scene, camera);
  }
}
