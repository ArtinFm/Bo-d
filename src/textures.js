import * as THREE from "three";

// Texture cache — loads each image once, then reuses it
const textureCache = {};

// Material cache — creates each material once, then reuses it
const materialCache = {};

// Load From the File
const textureLoader = new THREE.TextureLoader();

// Pull every texture from the textures folder automatically.
// Drop a new image in there and it just works — no repeated lines.
const textureFiles = require.context("../textures", false, /\.(jpg|png|gif|svg)$/);

// Per-texture settings. Add one line here only when you need different
// roughness/metalness; otherwise defaults are used.
const MATERIAL_SETTINGS = {
  "wood-1":   { roughness: 0.8, metalness: 0 },
  "wood-2":   { roughness: 0.6, metalness: 0 },
  "concrete-1": { roughness: 0.9, metalness: 0 },
  "wool-1": { roughness: 0.8, metalness: 0 },
};

const DEFAULT_SETTINGS = { roughness: 0.8, metalness: 0 };

// Load every texture found in the folder and make a material for it.
textureFiles.keys().forEach((file) => {
  const name = file.replace("./", "").replace(/\.[^/.]+$/, "");
  const src = textureFiles(file);

  const tex = textureLoader.load(src, (loadedTex) => {
    console.log(loadedTex.image.width, loadedTex.image.height, loadedTex.encoding);
  });
  tex.encoding = THREE.sRGBEncoding;
  tex.needsUpdate = true;

  // Color Management
  tex.encoding = THREE.sRGBEncoding;
  tex.needsUpdate = true;

  // Repeat the texture
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.needsUpdate = true;

  textureCache[name] = tex;

  const settings = MATERIAL_SETTINGS[name] || DEFAULT_SETTINGS;
  const material = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: settings.roughness,
    metalness: settings.metalness
  });

  materialCache[name] = material;
});

// Fallback so Material is never undefined
const FallbackMaterial = new THREE.MeshStandardMaterial({
  color: 0x888888,
  roughness: 0.8,
  metalness: 0
});

// Default material
export const Material = getMaterial("wool-1") || Object.values(materialCache)[0] || FallbackMaterial;

// Get a texture by name
export function getTexture(name) {
  return textureCache[name];
}

// Get a material by name
export function getMaterial(name) {
  return materialCache[name];
}

// Change the texture of an existing material by name
export function setMaterialTexture(material, name) {
  const tex = getTexture(name);
  if (tex) {
    material.map = tex;
    material.needsUpdate = true;
  }
  return material;
}
