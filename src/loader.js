import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
// import { woodMaterial } from "./textures.js";

const loader = new GLTFLoader();

export function loadModel(scene) {
    loader.load("/sample.glb", function (gltf) {
        const model = gltf.scene;

        model.traverse(function (child) {
            if (child.isMesh) {
                // child.material = woodMaterial;
            }
        });

        scene.add(model);
    });
}
