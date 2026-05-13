import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/** Google-hosted Draco WASM decoders (matches common glTF Draco exports). */
const DRACO_DECODER_PATH = "https://www.gstatic.com/draco/versioned/decoders/1.4.3/";

/** Served by webpack from `src/assets/models/avocado` → `/avocado/*` (see CopyWebpackPlugin). */
const AVOCADO_GLTF_PATH = "/avocado/Avocado.gltf";

export type LoadAvocadoAnchorOptions = {
    /** Target largest dimension in scene units (~meters); larger = bigger on screen. */
    targetSize?: number;
    /** Pivot: vertical offset of the scaled model’s center. */
    y?: number;
};

/**
 * Loads the Draco-compressed Avocado glTF (same layout as Khronos / Unity export: `Avocado.bin` + textures).
 * Replace files under `src/assets/models/avocado/` to swap the asset; keep paths inside `Avocado.gltf` consistent.
 */
export function loadAvocadoAnchor(options: LoadAvocadoAnchorOptions = {}): Promise<THREE.Object3D> {
    const { targetSize = 1.0, y = 0.55 } = options;

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(DRACO_DECODER_PATH);

    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    return new Promise((resolve, reject) => {
        loader.load(
            AVOCADO_GLTF_PATH,
            (gltf) => {
                const root = gltf.scene;
                root.updateMatrixWorld(true);
                const box = new THREE.Box3().setFromObject(root);
                const size = new THREE.Vector3();
                box.getSize(size);
                const maxDim = Math.max(size.x, size.y, size.z, 1e-6);
                root.scale.setScalar(targetSize / maxDim);
                root.position.y = y;
                root.traverse((child) => {
                    const mesh = child as THREE.Mesh;
                    if (mesh.isMesh) {
                        mesh.frustumCulled = false;
                    }
                });
                dracoLoader.dispose();
                resolve(root);
            },
            undefined,
            (err) => {
                dracoLoader.dispose();
                reject(err);
            }
        );
    });
}
