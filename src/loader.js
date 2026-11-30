import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Material, getMaterial } from "./textures.js";

const loader = new GLTFLoader();

/**
 * Generate UVs for any geometry using triplanar projection.
 * Works on meshes without UVs, with bad UVs, or with good UVs (overwrites).
 * Result: every face gets textured from the correct axis.
 */
function generateTriplanarUVs(geometry) {
    if (!geometry.getAttribute("normal")) geometry.computeVertexNormals();

    const pos = geometry.getAttribute("position");
    const nrm = geometry.getAttribute("normal");
    const count = pos.count;
    const uv = new Float32Array(count * 2);

    // First pass: compute raw projected coords and track min/max
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    const rawU = new Float32Array(count);
    const rawV = new Float32Array(count);

    for (let i = 0; i < count; i++) {
        const nx = Math.abs(nrm.getX(i));
        const ny = Math.abs(nrm.getY(i));
        const nz = Math.abs(nrm.getZ(i));

        let u, v;
        if (nx >= ny && nx >= nz) {
            u = pos.getZ(i);
            v = pos.getY(i);
        } else if (ny >= nx && ny >= nz) {
            u = pos.getX(i);
            v = pos.getZ(i);
        } else {
            u = pos.getX(i);
            v = pos.getY(i);
        }
        rawU[i] = u; rawV[i] = v;
        if (u < minU) minU = u; if (u > maxU) maxU = u;
        if (v < minV) minV = v; if (v > maxV) maxV = v;
    }

    // Second pass: normalize to 0..1
    const rangeU = (maxU - minU) || 1;
    const rangeV = (maxV - minV) || 1;

    for (let i = 0; i < count; i++) {
        uv[i * 2]     = (rawU[i] - minU) / rangeU;
        uv[i * 2 + 1] = (rawV[i] - minV) / rangeV;
    }

    geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geometry.attributes.uv.needsUpdate = true;
}

export function loadModel(scene, file) {
    loader.load(
        file,
        function (gltf) {
            const model = gltf.scene;

            model.traverse(function (child) {
                if (child.isMesh) {
                    // Always generate UVs — never trust the GLB's UVs
                    generateTriplanarUVs(child.geometry);

                    // Clone the material per-mesh so repeat can differ if needed
                    try {
                        child.material = Material.clone();
                    } catch (err) {
                        console.error("Failed to assign material:", err);
                        child.material = new THREE.MeshStandardMaterial({ color: 0x888888 });
                    }
                }
            });

            scene.add(model);
            console.log("Model loaded and added to scene");
        },
        undefined,
        function (err) {
            console.error("GLB load failed:", err);
        }
    );
}

// Change the material of every mesh in the scene by name
export function setSceneMaterial(scene, materialName) {
    const material = getMaterial(materialName);
    if (!material) return;

    scene.traverse(function (child) {
        if (child.isMesh) {
            child.material = material.clone();
        }
    });
}
