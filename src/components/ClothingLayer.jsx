import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useClothingStore, MATERIAL_PRESETS, CLOTHING_HIERARCHY } from "../store/clothingStore";

const CLIPPING_OFFSETS = {
  tshirt: 0,
  sweatshirt: 0.002,
  hoodie: 0.004,
  pants: 0,
  shoes: 0,
};

export function ClothingLayer({ category, item }) {
  const { scene } = useGLTF(item.modelPath);

  const customization = useClothingStore((s) => s.clothingCustomization[item.id] ?? {
    color: item.defaultColor,
    material: item.materials[0],
    texture: null,
  });
  const getEffectiveVisibility = useClothingStore((s) => s.getEffectiveVisibility);

  const visible = getEffectiveVisibility(category);
  const clonedScene = useMemo(() => scene.clone(true), [scene]);
  const textureLoader = useMemo(() => new THREE.TextureLoader(), []);

  useEffect(() => {
    return () => {
      clonedScene.traverse((child) => {
        child.geometry?.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          child.material?.dispose();
        }
      });
    };
  }, [clonedScene]);

  useEffect(() => {
    const materialPreset = MATERIAL_PRESETS[customization.material] || MATERIAL_PRESETS.cotton;
    const hierarchyLevel = CLOTHING_HIERARCHY[category] ?? 0;
    const clippingOffset = CLIPPING_OFFSETS[category] ?? 0;

    clonedScene.traverse((child) => {
      if (!child.isMesh) return;

      child.castShadow = true;
      child.receiveShadow = true;
      child.renderOrder = hierarchyLevel;

      child.visible = true;

      if (customization.color) {
        const isClothingMesh = item.meshName
          ? child.name === item.meshName || child.name.toLowerCase().includes(category)
          : true;

        if (isClothingMesh) {
          const color = new THREE.Color(customization.color);
          child.material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: materialPreset.roughness,
            metalness: materialPreset.metalness,
            envMapIntensity: materialPreset.envMapIntensity,
            side: THREE.DoubleSide,
            transparent: false,
            depthWrite: true,
          });
          child.userData.materialCloned = true;

          if (customization.texture) {
            textureLoader.load(customization.texture, (texture) => {
              texture.flipY = false;
              child.material.map = texture;
              child.material.needsUpdate = true;
            });
          }

          child.material.needsUpdate = true;
        } else {
          if (!child.userData.materialCloned) {
            child.material = child.material.clone();
            child.userData.materialCloned = true;
          }
          child.material.side = THREE.DoubleSide;
          child.material.needsUpdate = true;
        }
      } else {
        if (!child.userData.materialCloned) {
          child.material = child.material.clone();
          child.userData.materialCloned = true;
        }
        child.material.side = THREE.DoubleSide;
        child.material.transparent = false;
        child.material.depthWrite = true;
        child.material.needsUpdate = true;
      }

      if (clippingOffset > 0) {
        inflateGeometry(child.geometry, clippingOffset);
      }
    });
  }, [customization.color, customization.material, customization.texture, clonedScene, category]);

  return (
    <group visible={visible}>
      <primitive object={clonedScene} />
    </group>
  );
}

function inflateGeometry(geometry, amount) {
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  if (!position || !normal) return;
  if (geometry.userData.inflated) return;
  const pos = new THREE.Vector3();
  const norm = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    pos.fromBufferAttribute(position, i);
    norm.fromBufferAttribute(normal, i);
    pos.addScaledVector(norm, amount);
    position.setXYZ(i, pos.x, pos.y, pos.z);
  }
  position.needsUpdate = true;
  geometry.computeBoundingSphere();
  geometry.userData.inflated = true;
}
