// Load a GLB embedded by the build (meshopt-compressed by tools/optimize_glb.sh).
//
//   import { loadGLB } from '../../src/lib/loadGLB.js';
//   import guam from 'vendor:terrain/andersen-afb';
//   const gltf = await loadGLB(guam);   // or loadGLB('data:model/gltf-binary;base64,...')
//   scene.add(gltf.scene);
//
// The MeshoptDecoder is registered here, so EXT_meshopt_compression files decode.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

export function loadGLB(src) {
  const uri = typeof src === 'string' ? src : src && src.glb;
  if (!uri) throw new Error('loadGLB: pass a data: URI or a set imported from vendor:<source>/<id>');
  const bin = atob(uri.slice(uri.indexOf(',') + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return loader.parseAsync(bytes.buffer, '');
}
