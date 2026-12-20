// PBR materials from Poly Haven texture sets imported through the build:
//
//   import { loadPBR, setPBRRenderer } from '../../src/lib/pbrTexture.js';
//   import concrete from 'vendor:polyhaven/concrete_floor_worn_001';
//   setPBRRenderer(renderer);                       // once, so anisotropy is capped to the GPU's max
//   const pad = loadPBR(concrete, { repeat: 20, tint: 0xd8d4cc });
//
// A set is { id, credit, diffuse, normal, arm | rough } with data: URIs (tools/build.mjs makes it).
// Colour space: diffuse is sRGB; normal, ARM and roughness are linear data (NoColorSpace).
// ARM = R ambient occlusion, G roughness, B metalness, which is how three.js reads aoMap,
// roughnessMap and metalnessMap, so one texture feeds all three.
import * as THREE from 'three';

let maxAniso = 8;
const loader = new THREE.TextureLoader();
const cache = new Map();

export function setPBRRenderer(renderer) {
  maxAniso = renderer.capabilities.getMaxAnisotropy();
}

function texture(url, srgb, repeat) {
  const key = url.slice(0, 64) + url.length + srgb + repeat.join('x');
  if (cache.has(key)) return cache.get(key);
  const t = loader.load(url);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = Math.min(8, maxAniso);
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  cache.set(key, t);
  return t;
}

/**
 * @param set      texture set imported from 'vendor:polyhaven/<id>'
 * @param options  repeat: number | [u, v] (tiles across the mesh's UV 0..1)
 *                 tint: colour multiplied with the diffuse (use a --grey set to repaint freely)
 *                 metalness / roughness: scalars multiplied with the maps (defaults 1 / 1)
 *                 normalScale: strength of the normal map (default 1)
 *                 aoIntensity: strength of the AO channel (default 1)
 * Returns a MeshStandardMaterial.
 */
export function loadPBR(set, { repeat = 1, tint = 0xffffff, metalness, roughness = 1, normalScale = 1, aoIntensity = 1 } = {}) {
  if (!set || !set.diffuse) throw new Error('loadPBR: pass a texture set imported from vendor:polyhaven/<id>');
  const r = Array.isArray(repeat) ? repeat : [repeat, repeat];
  const mat = new THREE.MeshStandardMaterial({
    map: texture(set.diffuse, true, r),
    color: new THREE.Color(tint),
    roughness,
    metalness: metalness ?? (set.arm ? 1 : 0)
  });
  if (set.normal) {
    mat.normalMap = texture(set.normal, false, r);
    mat.normalScale.set(normalScale, normalScale);
  }
  if (set.arm) {
    const arm = texture(set.arm, false, r);
    mat.aoMap = arm;
    mat.aoMapIntensity = aoIntensity;
    mat.roughnessMap = arm;
    mat.metalnessMap = arm;
  } else if (set.rough) {
    mat.roughnessMap = texture(set.rough, false, r);
  }
  mat.name = set.id;
  return mat;
}
