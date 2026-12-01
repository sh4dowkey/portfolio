import * as THREE from "three";
import type { QualityTier } from "@/store/useSceneStore";

export const BONE_COLOR = new THREE.Color("#F2F0EB");
export const OBSIDIAN_COLOR = new THREE.Color("#09090B");
export const STONE_COLOR = new THREE.Color("#ECEAE3");

export function createInstrumentMaterials(qualityTier: QualityTier) {
  const glass =
    qualityTier === "high"
      ? new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#f7fafe"),
          transmission: 0.92,
          opacity: 1,
          transparent: true,
          depthWrite: false,
          roughness: 0.04,
          metalness: 0.02,
          ior: 1.52,
          thickness: 1.35,
          attenuationColor: new THREE.Color("#dde8f6"),
          attenuationDistance: 4.5,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
          envMapIntensity: 1.5,
        })
      : new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#e8eef8"),
          opacity: 0.54,
          transparent: true,
          depthWrite: false,
          roughness: 0.07,
          metalness: 0.1,
          ior: 1.5,
          reflectivity: 0.95,
          clearcoat: 1.0,
          envMapIntensity: 1.4,
        });

  const obsidian = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#14161b"),
    roughness: 0.22,
    metalness: 0.78,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.35,
  });

  const titanium = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#cfd3db"),
    roughness: 0.19,
    metalness: 0.94,
    envMapIntensity: 1.4,
  });

  const terracotta = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#C85A32"),
    roughness: 0.28,
    metalness: 0.72,
    envMapIntensity: 1.25,
  });

  return { glass, obsidian, titanium, terracotta };
}
