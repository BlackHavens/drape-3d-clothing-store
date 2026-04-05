import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export function AvatarModel({ skinTone = "#d4a574" }) {
  const { scene } = useGLTF("/models/base-avatar.glb");
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    clonedScene.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      if (!child.userData.materialCloned) {
        child.material = child.material.clone();
        child.userData.materialCloned = true;
      }
    });
  }, [clonedScene]);

  useEffect(() => {
    const color = new THREE.Color(skinTone);
    clonedScene.traverse((child) => {
      if (child.isMesh) {
        child.material.color.set(color);
        child.material.needsUpdate = true;
      }
    });
  }, [skinTone, clonedScene]);

  return <primitive object={clonedScene} />;
}

useGLTF.preload("/models/base-avatar.glb");
