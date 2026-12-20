// Template for a page that uses vendor assets. Build: node tools/build.mjs tools/template
// Assets are imported by their CREDITS.json id; the build inlines them and fills the footer credits.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadGLB } from '../../src/lib/loadGLB.js';
// import { loadPBR, setPBRRenderer } from '../../src/lib/pbrTexture.js';
// import concrete from 'vendor:polyhaven/concrete_floor_worn_001';
import guam from 'vendor:terrain/andersen-afb';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);
// setPBRRenderer(renderer);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fb8cf);
scene.fog = new THREE.Fog(0x9fb8cf, 15000, 40000);
scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(-4000, 6000, 3000);
scene.add(sun);

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 10, 100000);
camera.position.set(-2500, 5500, 9000); // GLB is in meters, Y up, origin at the bake's lat/lon
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);

loadGLB(guam).then(gltf => {
  scene.add(gltf.scene);
  document.getElementById('msg').textContent = 'Andersen AFB, Guam: baked terrain, imagery and OSM features';
  window.READY = true;
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
