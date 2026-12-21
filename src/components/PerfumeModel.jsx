import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { asset } from "../utils/asset";

export const EDITION_PRESETS = {
  silver: {
    label: "Signature Silver",
    liquidColor: "#5c3f84",
    glassTint: "#d7dff0",
    foilColor: "#f2f5fa",
    capColor: "#141219",
  },
  gold: {
    label: "Obsidian Gold",
    liquidColor: "#9c6820",
    glassTint: "#efe4d0",
    foilColor: "#f5d78c",
    capColor: "#121010",
  },
  rose: {
    label: "DAME Rose",
    liquidColor: "#a62b69",
    glassTint: "#f2d8e6",
    foilColor: "#ffd6ea",
    capColor: "#1f121b",
  },
};

export function PerfumeModel({
  edition = "silver",
  bottleRef,
  capRef,
  boxBaseRef,
  boxLidRef,
}) {
  const { scene } = useGLTF(asset("/models/vaity_dame_opt.glb"));

  // Clone scene AND materials once per instance so edition changes never leak across canvases
  const cloned = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      obj.material = Array.isArray(obj.material)
        ? obj.material.map((m) => m.clone())
        : obj.material.clone();
    });
    return root;
  }, [scene]);

  // Dispose cloned/created materials on unmount to prevent GPU memory leaks
  useEffect(() => {
    return () => {
      cloned.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose?.());
      });
    };
  }, [cloned]);

  // Single-pass physical Fresnel glass (zero extra transmission render-target pass!)
  useEffect(() => {
    const preset = EDITION_PRESETS[edition] || EDITION_PRESETS.silver;

    const bottleNode = cloned.getObjectByName("Bottle_Root");
    const capNode = cloned.getObjectByName("Bottle_Cap");
    const boxBaseNode = cloned.getObjectByName("Box_Base_Root");
    const boxLidNode = cloned.getObjectByName("Box_Lid_Root");

    if (bottleRef) bottleRef.current = bottleNode;
    if (capRef) capRef.current = capNode;
    if (boxBaseRef) boxBaseRef.current = boxBaseNode;
    if (boxLidRef) boxLidRef.current = boxLidNode;

    const disposables = [];

    cloned.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mat = obj.material;
      const mName = mat.name || "";

      if (mName.includes("Bottle_Glass") || mName.includes("Bottle_Base_Refract")) {
        const isBase = mName.includes("Base");
        const nextMat = new THREE.MeshPhysicalMaterial({
          name: mName,
          color: new THREE.Color(preset.glassTint),
          transparent: true,
          opacity: isBase ? 0.56 : 0.28,
          roughness: 0.04,
          metalness: 0.12,
          ior: 1.52,
          reflectivity: 1.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.025,
          envMapIntensity: 1.9,
          depthWrite: false,
        });
        mat.dispose?.();
        obj.material = nextMat;
        disposables.push(nextMat);
        obj.renderOrder = isBase ? 2 : 4;
      } else if (mName.includes("Perfume_Liquid")) {
        const nextMat = new THREE.MeshPhysicalMaterial({
          name: mName,
          color: new THREE.Color(preset.liquidColor),
          transparent: true,
          opacity: 0.72,
          roughness: 0.06,
          metalness: 0.05,
          clearcoat: 0.8,
          clearcoatRoughness: 0.04,
          envMapIntensity: 1.35,
          depthWrite: true,
        });
        mat.dispose?.();
        obj.material = nextMat;
        disposables.push(nextMat);
        obj.renderOrder = 1;
      } else if (mName.includes("Atomizer_Chrome")) {
        mat.color = new THREE.Color("#f0f3f8");
        mat.metalness = 1.0;
        mat.roughness = 0.08;
        mat.envMapIntensity = 1.7;
      } else if (mName.includes("Bottle_Label_Silver")) {
        mat.color = new THREE.Color(preset.foilColor);
        mat.metalness = 0.9;
        mat.roughness = 0.16;
        mat.transparent = true;
        mat.alphaTest = 0.15;
        obj.renderOrder = 6;
      } else if (mName.includes("Bottle_Cap")) {
        mat.color = new THREE.Color(preset.capColor);
        mat.metalness = 0.12;
        mat.roughness = 0.42;
      }
    });

    return () => {
      disposables.forEach((m) => m.dispose?.());
    };
  }, [cloned, edition, bottleRef, capRef, boxBaseRef, boxLidRef]);

  return <primitive object={cloned} />;
}

useGLTF.preload(asset("/models/vaity_dame_opt.glb"));
