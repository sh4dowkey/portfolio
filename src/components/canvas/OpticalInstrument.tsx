"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { sceneMotionRefs, useSceneStore } from "@/store/useSceneStore";
import { syncHeaderSurfaceFromDOM } from "@/components/layout/SmoothScrollProvider";

const BONE_COLOR = new THREE.Color("#F2F0EB");
const OBSIDIAN_COLOR = new THREE.Color("#09090B");
const STONE_COLOR = new THREE.Color("#ECEAE3");

const KEY_COUNT = 7;

function createSweptFinGeometry(
  length: number,
  width: number,
  taper: number,
  thickness: number
) {
  const shape = new THREE.Shape();
  shape.moveTo(-length * 0.5, -width * 0.18);
  shape.quadraticCurveTo(
    -length * 0.1,
    width * 0.45,
    length * 0.5,
    width * taper
  );
  shape.quadraticCurveTo(
    length * 0.25,
    -width * 0.35,
    -length * 0.5,
    -width * 0.18
  );

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.032,
    bevelThickness: 0.04,
    curveSegments: 28,
  });
  geo.center();
  return geo;
}

function createRibGeometry(length: number, height: number, depth: number) {
  const shape = new THREE.Shape();
  const r = height * 0.45;
  shape.moveTo(-length * 0.5 + r, -height * 0.5);
  shape.lineTo(length * 0.5 - r, -height * 0.5);
  shape.quadraticCurveTo(length * 0.5, -height * 0.5, length * 0.5, 0);
  shape.quadraticCurveTo(
    length * 0.5,
    height * 0.5,
    length * 0.5 - r,
    height * 0.5
  );
  shape.lineTo(-length * 0.5 + r, height * 0.5);
  shape.quadraticCurveTo(-length * 0.5, height * 0.5, -length * 0.5, 0);
  shape.quadraticCurveTo(
    -length * 0.5,
    -height * 0.5,
    -length * 0.5 + r,
    -height * 0.5
  );

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.022,
    curveSegments: 20,
  });
  geo.center();
  return geo;
}

function createWordmarkTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#101113";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 330px "Space Grotesk", "Inter", system-ui, sans-serif';
    ctx.fillText("PORTFOLIO", canvas.width / 2, canvas.height / 2 + 12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function OpticalInstrument({ isMobile }: { isMobile: boolean }) {
  const qualityTier = useSceneStore((s) => s.qualityTier);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const activeStudySlug = useSceneStore((s) => s.activeStudySlug);
  const { size } = useThree();

  const assemblyRef = useRef<THREE.Group>(null);
  const wingUpperRef = useRef<THREE.Group>(null);
  const wingMidRef = useRef<THREE.Group>(null);
  const wingLowerRef = useRef<THREE.Group>(null);
  const spineRef = useRef<THREE.Group>(null);
  const keyRefs = useRef<(THREE.Mesh | null)[]>([]);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const warmAccentLightRef = useRef<THREE.PointLight>(null);
  const wordmarkMeshRef = useRef<THREE.Mesh>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const facetRefs = useRef<(THREE.Mesh | null)[]>([]);
  const particlesRef = useRef<THREE.Points>(null);
  const particlesMatRef = useRef<THREE.PointsMaterial>(null);
  const hoverEnergyRef = useRef(0);
  const orbitPhaseRef = useRef(0);
  const recCamTargetRef = useRef(new THREE.Vector3());
  const recLookTargetRef = useRef(new THREE.Vector3());

  const bgColorRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const wordmarkMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const shadowMatRef = useRef<THREE.ShadowMaterial>(null);

  const lastPolarityRef = useRef<"light" | "dark">("light");
  const lastInkModeRef = useRef<"dark-ink" | "light-ink">("dark-ink");
  const lookTargetRef = useRef(new THREE.Vector3());
  const camTargetRef = useRef(new THREE.Vector3());
  const rimColorRef = useRef(new THREE.Color("#d7e3f5"));
  const srgbTmpRef = useRef(new THREE.Color());
  const vecPoolRef = useRef({
    wingUpper: new THREE.Vector3(),
    wingMid: new THREE.Vector3(),
    wingLower: new THREE.Vector3(),
    keyPos: new THREE.Vector3(),
  });

  // Original continuous CatmullRomCurve3 camera spline (zoom-in through plunge, wide pull-out across showcase)
  const cameraPath = useMemo(() => {
    const xScale = isMobile ? 0.45 : 1;
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.28, isMobile ? 7.9 : 6.45),
      new THREE.Vector3(1.42 * xScale, 0.68, isMobile ? 5.0 : 3.95),
      new THREE.Vector3(-0.32 * xScale, 0.18, isMobile ? 2.35 : 1.65),
      new THREE.Vector3(-1.35 * xScale, -0.28, isMobile ? 4.8 : 4.05),
      new THREE.Vector3(-2.3 * xScale, 0.88, isMobile ? 7.8 : 6.95),
      new THREE.Vector3(1.15 * xScale, 0.24, isMobile ? 7.5 : 6.2),
    ]);
  }, [isMobile]);

  const lookPath = useMemo(() => {
    const xScale = isMobile ? 0.45 : 1;
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.14, 0),
      new THREE.Vector3(0.18 * xScale, 0.14, -0.15),
      new THREE.Vector3(-0.12 * xScale, 0.0, -0.35),
      new THREE.Vector3(-0.38 * xScale, -0.05, -0.2),
      new THREE.Vector3(1.45 * xScale, -0.22, 0),
      new THREE.Vector3(-0.42 * xScale, 0.1, 0),
    ]);
  }, [isMobile]);

  const wordmarkTexture = useMemo(() => createWordmarkTexture(), []);

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (!active) return;
      const canvas = wordmarkTexture.image as HTMLCanvasElement | undefined;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#101113";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '700 330px "Space Grotesk", "Inter", system-ui, sans-serif';
      ctx.fillText("PORTFOLIO", canvas.width / 2, canvas.height / 2 + 12);
      wordmarkTexture.needsUpdate = true;
    });
    return () => {
      active = false;
    };
  }, [wordmarkTexture]);

  const geometries = useMemo(() => {
    return {
      finLarge: createSweptFinGeometry(3.4, 1.35, 0.16, 0.09),
      finMid: createSweptFinGeometry(2.75, 1.05, 0.12, 0.08),
      finSmall: createSweptFinGeometry(2.25, 0.92, 0.18, 0.085),
      ribMain: createRibGeometry(3.1, 0.28, 0.22),
      ribCross: createRibGeometry(1.9, 0.2, 0.18),
      collarRing: new THREE.TorusGeometry(0.68, 0.065, 24, 64),
      pinCylinder: new THREE.CylinderGeometry(0.048, 0.048, 1.32, 24),
      keyBlock: new THREE.BoxGeometry(0.16, 0.08, 0.42),
      wordmarkPlane: new THREE.PlaneGeometry(7.2, 1.8),
      orbitRing1: new THREE.TorusGeometry(1.52, 0.014, 18, 96),
      orbitRing2: new THREE.TorusGeometry(2.05, 0.011, 18, 112),
      orbitRing3: new THREE.TorusGeometry(2.58, 0.008, 18, 128),
      crystalFacet: new THREE.OctahedronGeometry(0.24, 0),
    };
  }, []);

  const particleGeo = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = i * 2.39996323; // golden angle
      const radius = 1.6 + ((i * 37) % 100) * 0.032;
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.5) * 3.8;
      positions[i * 3 + 2] = -1.4 - ((i * 29) % 100) * 0.052;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const materials = useMemo(() => {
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
  }, [qualityTier]);

  useEffect(() => {
    return () => {
      wordmarkTexture.dispose();
      particleGeo.dispose();
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries, particleGeo, wordmarkTexture]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = THREE.MathUtils.clamp(sceneMotionRefs.scrollProgress, 0, 1);
    const t = state.clock.getElapsedTime();

    // Decay click harmonic impulse
    sceneMotionRefs.pulseImpulse = THREE.MathUtils.damp(
      sceneMotionRefs.pulseImpulse,
      0,
      3.4,
      dt
    );
    const pulse = sceneMotionRefs.pulseImpulse;

    hoverEnergyRef.current = THREE.MathUtils.damp(
      hoverEnergyRef.current,
      sceneMotionRefs.contactHover ? 1 : 0,
      5.5,
      dt
    );
    const hoverEnergy = hoverEnergyRef.current;

    const rStart = THREE.MathUtils.clamp(
      sceneMotionRefs.sectionBounds.recordStart,
      0.7,
      0.9
    );
    const recBlend = THREE.MathUtils.smoothstep(p, rStart - 0.06, rStart + 0.02);
    const recT = THREE.MathUtils.clamp(
      (p - rStart) / Math.max(1 - rStart, 0.08),
      0,
      1
    );
    const closeT = THREE.MathUtils.smoothstep(recT, 0.55, 1.0);

    // Original background & fog color interpolation + sRGB perceptual contrast lock
    if (bgColorRef.current) {
      const stoneFadeStart = Math.max(0.68, rStart - 0.06);
      const stoneFadeEnd = Math.min(0.95, rStart + 0.03);
      if (p < 0.15) {
        bgColorRef.current.copy(BONE_COLOR);
      } else if (p < 0.33) {
        const k = (p - 0.15) / 0.18;
        bgColorRef.current.copy(BONE_COLOR).lerp(OBSIDIAN_COLOR, k);
      } else if (p < stoneFadeStart) {
        bgColorRef.current.copy(OBSIDIAN_COLOR);
      } else if (p < stoneFadeEnd) {
        const k = (p - stoneFadeStart) / Math.max(stoneFadeEnd - stoneFadeStart, 0.01);
        bgColorRef.current.copy(OBSIDIAN_COLOR).lerp(STONE_COLOR, k);
      } else {
        bgColorRef.current.copy(STONE_COLOR);
      }

      if (fogRef.current) {
        fogRef.current.color.copy(bgColorRef.current);
      }

      const srgb = srgbTmpRef.current
        .copy(bgColorRef.current)
        .convertLinearToSRGB();
      const lum = 0.2126 * srgb.r + 0.7152 * srgb.g + 0.0722 * srgb.b;

      const inkMode = lum >= 0.34 ? "dark-ink" : "light-ink";
      if (inkMode !== lastInkModeRef.current) {
        lastInkModeRef.current = inkMode;
        const root = document.documentElement.style;
        if (inkMode === "dark-ink") {
          root.setProperty("--plunge-ink", "#111111");
          root.setProperty("--plunge-muted", "#4A4D55");
        } else {
          root.setProperty("--plunge-ink", "#F4F2EE");
          root.setProperty("--plunge-muted", "#9BA0AA");
        }
      }

      const nextPolarity: "light" | "dark" = lum < 0.34 ? "dark" : "light";
      if (nextPolarity !== lastPolarityRef.current) {
        lastPolarityRef.current = nextPolarity;
        useSceneStore.getState().setPolarity(nextPolarity);
        syncHeaderSurfaceFromDOM();
      }
    }

    // Original camera spline + FOV zoom breathing across spatial chapters
    const activeCam = state.camera;
    const camTarget = camTargetRef.current;
    const lookTarget = lookTargetRef.current;
    cameraPath.getPointAt(p, camTarget);
    lookPath.getPointAt(p, lookTarget);

    // Extended Record & Contact Closing Monument camera choreography
    if (recBlend > 0.001) {
      const xScale = isMobile ? 0.5 : 1;
      const orbitAngle = recT * Math.PI * 0.85;
      const pushZ = THREE.MathUtils.lerp(
        isMobile ? 6.8 : 5.6,
        isMobile ? 4.9 : 3.9,
        closeT
      );
      recCamTargetRef.current.set(
        THREE.MathUtils.lerp(Math.sin(orbitAngle) * 1.9 * xScale, 0.0, closeT),
        THREE.MathUtils.lerp(0.35 - recT * 0.18, 0.14, closeT),
        pushZ
      );
      recLookTargetRef.current.set(
        THREE.MathUtils.lerp(isMobile ? 0 : 0.45, 0.0, closeT),
        THREE.MathUtils.lerp(-0.08, 0.04, closeT),
        -0.15
      );
      camTarget.lerp(recCamTargetRef.current, recBlend);
      lookTarget.lerp(recLookTargetRef.current, recBlend);
    }

    if (activeCam instanceof THREE.PerspectiveCamera) {
      const baseFov =
        p < 0.15
          ? 38
          : p < 0.45
            ? THREE.MathUtils.lerp(
                38,
                46,
                Math.sin(((p - 0.15) / 0.3) * Math.PI)
              )
            : p < 0.82
              ? 34
              : 38;
      const closingFov = THREE.MathUtils.lerp(40, 32, closeT);
      const targetFov = THREE.MathUtils.lerp(baseFov, closingFov, recBlend);
      if (Math.abs(activeCam.fov - targetFov) > 0.04) {
        activeCam.fov = THREE.MathUtils.lerp(
          activeCam.fov,
          targetFov,
          1 - Math.exp(-4 * dt)
        );
        activeCam.updateProjectionMatrix();
      }
    }

    if (reducedMotion) {
      activeCam.position.copy(camTarget);
      activeCam.lookAt(lookTarget);
    } else {
      camTarget.x += sceneMotionRefs.pointerX * 0.26;
      camTarget.y += sceneMotionRefs.pointerY * 0.16;
      activeCam.position.lerp(camTarget, 1 - Math.exp(-5.5 * dt));
      activeCam.lookAt(lookTarget);
    }

    // Refracted PORTFOLIO plane scaling & fade
    if (wordmarkMeshRef.current && wordmarkMatRef.current) {
      const aspect = size.width / Math.max(size.height, 1);
      const planeScale = isMobile
        ? THREE.MathUtils.clamp(aspect * 0.88, 0.36, 0.56)
        : THREE.MathUtils.clamp(aspect * 0.58, 0.78, 1.06);
      wordmarkMeshRef.current.scale.setScalar(planeScale);
      wordmarkMeshRef.current.position.set(0, isMobile ? -0.18 : -0.05, -1.25);

      const wordFade = 1 - THREE.MathUtils.clamp((p - 0.02) / 0.14, 0, 1);
      wordmarkMatRef.current.opacity = 0.96 * wordFade;
      wordmarkMeshRef.current.visible = wordFade > 0.01;
    }

    // Project-specific mechanical transformation when inside Showcase band
    const inShowcaseBand = p > 0.46 && p < 0.84;
    let morphSpread = 0;
    let morphFan = 0;
    let morphAlign = 0;
    let morphLock = 0;

    if (inShowcaseBand) {
      if (activeStudySlug === "threat-intel-platform") {
        morphSpread = 0.75;
        morphFan = 0.35;
      } else if (activeStudySlug === "pwndbg-3160") {
        morphAlign = 1.0;
      } else if (activeStudySlug === "crawlx") {
        morphFan = -0.45;
        morphAlign = 0.45;
      } else if (activeStudySlug === "ad-attack-defense-lab") {
        morphSpread = 1.1;
        morphLock = 0.5;
      } else if (activeStudySlug === "securesuite") {
        morphLock = 1.0;
      }
    }

    // Original sculpture placement & scroll-linked rotation (no left/right dodging)
    if (assemblyRef.current) {
      const baseBiasX =
        p < 0.22
          ? THREE.MathUtils.lerp(isMobile ? 0.1 : 1.08, 0.18, p / 0.22)
          : 0.18;
      // During Operational Record, frame cleanly in depth/right-negative space, then converge to center behind Contact
      const recBiasX = THREE.MathUtils.lerp(
        isMobile ? 0.1 : 1.15,
        0.0,
        closeT
      );
      const heroBiasX = THREE.MathUtils.lerp(baseBiasX, recBiasX, recBlend);

      const baseBiasY =
        p < 0.22
          ? THREE.MathUtils.lerp(isMobile ? 0.68 : 0.58, 0.05, p / 0.22)
          : 0.05;
      const heroBiasY = THREE.MathUtils.lerp(
        baseBiasY,
        THREE.MathUtils.lerp(-0.08, 0.08, closeT),
        recBlend
      );

      assemblyRef.current.position.x = THREE.MathUtils.lerp(
        assemblyRef.current.position.x,
        heroBiasX,
        1 - Math.exp(-5.5 * dt)
      );
      assemblyRef.current.position.y = THREE.MathUtils.lerp(
        assemblyRef.current.position.y,
        heroBiasY +
          (reducedMotion ? 0 : Math.sin(t * 0.65) * (0.04 + recBlend * 0.035)) +
          pulse * 0.12,
        1 - Math.exp(-5.5 * dt)
      );
      assemblyRef.current.position.z = THREE.MathUtils.lerp(
        assemblyRef.current.position.z,
        recBlend * THREE.MathUtils.lerp(-0.9, -0.35, closeT),
        1 - Math.exp(-5.5 * dt)
      );

      const showcaseDim =
        p > 0.45 && p < 0.82
          ? Math.sin(
              THREE.MathUtils.clamp((p - 0.45) / 0.37, 0, 1) * Math.PI
            )
          : 0;
      const baseScale =
        (isMobile ? 0.66 : 0.92) * (1 - showcaseDim * 0.22 + pulse * 0.05);
      const recScale =
        (isMobile ? 0.56 : 0.82) * THREE.MathUtils.lerp(0.86, 1.0, closeT);
      const targetScale = THREE.MathUtils.lerp(baseScale, recScale, recBlend);
      assemblyRef.current.scale.setScalar(
        THREE.MathUtils.lerp(
          assemblyRef.current.scale.x,
          targetScale,
          1 - Math.exp(-5 * dt)
        )
      );

      const targetRotY =
        -0.38 +
        p * 1.48 +
        recT * 1.15 +
        morphFan * 0.45 +
        sceneMotionRefs.dragOrbitX * 1.25 +
        (reducedMotion ? 0 : sceneMotionRefs.pointerX * (0.16 + recBlend * 0.14));
      const targetRotX =
        0.18 -
        p * 0.42 +
        recT * 0.24 +
        morphLock * 0.25 +
        sceneMotionRefs.dragOrbitY * 0.75 +
        (reducedMotion ? 0 : -sceneMotionRefs.pointerY * (0.11 + recBlend * 0.1));

      assemblyRef.current.rotation.y = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.y,
        targetRotY,
        1 - Math.exp(-5 * dt)
      );
      assemblyRef.current.rotation.x = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.x,
        targetRotX,
        1 - Math.exp(-5 * dt)
      );

      if (!sceneMotionRefs.isDragging) {
        sceneMotionRefs.dragOrbitX = THREE.MathUtils.lerp(
          sceneMotionRefs.dragOrbitX,
          0,
          1 - Math.exp(-2.2 * dt)
        );
        sceneMotionRefs.dragOrbitY = THREE.MathUtils.lerp(
          sceneMotionRefs.dragOrbitY,
          0,
          1 - Math.exp(-2.2 * dt)
        );
      }
    }

    // Wing & subcommand key choreography
    const plungeCurve = Math.sin(
      THREE.MathUtils.clamp((p - 0.12) / 0.44, 0, 1) * Math.PI
    );
    const spread =
      plungeCurve * 1.25 + morphSpread * 0.55 + pulse * 0.45 - morphLock * 0.25;

    if (
      wingUpperRef.current &&
      wingMidRef.current &&
      wingLowerRef.current &&
      spineRef.current
    ) {
      const pool = vecPoolRef.current;
      pool.wingUpper.set(
        0.28 + spread * 0.45,
        0.42 + spread * 0.52,
        0.25 + spread * 0.62
      );
      wingUpperRef.current.position.lerp(pool.wingUpper, 1 - Math.exp(-6 * dt));
      wingUpperRef.current.rotation.set(
        -0.24 - plungeCurve * 0.18 + morphFan * 0.25,
        0.18,
        0.36 + plungeCurve * 0.22 - morphLock * 0.25
      );

      pool.wingMid.set(
        -0.24 - spread * 0.35,
        -0.05,
        -0.18 - spread * 0.35
      );
      wingMidRef.current.position.lerp(pool.wingMid, 1 - Math.exp(-6 * dt));
      wingMidRef.current.rotation.set(
        0.22 + plungeCurve * 0.16,
        -0.32 + morphFan * 0.3,
        -0.28 - plungeCurve * 0.15
      );

      pool.wingLower.set(
        0.45 + spread * 0.48,
        -0.45 - spread * 0.45,
        -0.35 - spread * 0.55
      );
      wingLowerRef.current.position.lerp(pool.wingLower, 1 - Math.exp(-6 * dt));
      wingLowerRef.current.rotation.set(
        0.32,
        0.45 - plungeCurve * 0.25,
        0.12 + morphLock * 0.35
      );

      spineRef.current.rotation.z = THREE.MathUtils.lerp(
        spineRef.current.rotation.z,
        plungeCurve * 0.35 + morphAlign * 0.4,
        1 - Math.exp(-5 * dt)
      );
    }

    // Animate the 7 precision titanium keys
    keyRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const angle = (i / KEY_COUNT) * Math.PI * 2;
      const radius = 0.92 + spread * 0.25 - morphLock * 0.2;
      const alignedX = (i - 3) * 0.28;
      const targetX = THREE.MathUtils.lerp(
        Math.cos(angle) * radius,
        alignedX,
        morphAlign
      );
      const targetY = THREE.MathUtils.lerp(
        Math.sin(angle) * 0.35 + Math.sin(t + i) * 0.03,
        0.48,
        morphAlign
      );
      const targetZ = THREE.MathUtils.lerp(
        Math.sin(angle) * radius * 0.65,
        0.35,
        morphAlign
      );

      vecPoolRef.current.keyPos.set(targetX, targetY, targetZ);
      mesh.position.lerp(vecPoolRef.current.keyPos, 1 - Math.exp(-6 * dt));
      mesh.rotation.y = THREE.MathUtils.lerp(
        mesh.rotation.y,
        morphAlign > 0.5 ? 0 : -angle,
        1 - Math.exp(-6 * dt)
      );
    });

    if (keyLightRef.current) {
      const darkFactor = lastPolarityRef.current === "dark" ? 1 : 0;
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        darkFactor ? 1.3 : 2.65,
        1 - Math.exp(-4 * dt)
      );
      keyLightRef.current.position.x = 4.5 + sceneMotionRefs.pointerX * 2.4;
      keyLightRef.current.position.y = 6.2 + sceneMotionRefs.pointerY * 1.4;
    }

    if (rimLightRef.current && warmAccentLightRef.current) {
      const inShowcase = p > 0.48 && p < rStart - 0.04;
      rimColorRef.current.set(
        recBlend > 0.4
          ? hoverEnergy > 0.1
            ? "#e88a68"
            : "#f2d3ba"
          : activeStudySlug === "threat-intel-platform" && inShowcase
            ? "#e88a68"
            : activeStudySlug === "crawlx" && inShowcase
              ? "#8ab4f8"
              : "#d7e3f5"
      );
      rimLightRef.current.color.copy(rimColorRef.current);
      rimLightRef.current.intensity =
        (inShowcase ? 3.8 : 1.8 + plungeCurve * 14) +
        recBlend * (3.2 + closeT * 2.5) +
        hoverEnergy * 4.5 +
        pulse * 10;
      warmAccentLightRef.current.intensity =
        (inShowcase ? 1.6 : 2.4 + plungeCurve * 9) +
        recBlend * (2.6 + closeT * 2.4) +
        hoverEnergy * 5.0 +
        pulse * 6;
    }

    // Concentric orbital rings, floating crystal facets & orbital particles (Record -> Closing Monument)
    orbitPhaseRef.current += dt * (1 + hoverEnergy * 1.45);
    const orbitPhase = orbitPhaseRef.current;

    if (orbitGroupRef.current) {
      const targetRingScale = Math.max(
        0.0001,
        (isMobile ? 0.64 : 0.94) *
          recBlend *
          THREE.MathUtils.lerp(1.06, 0.88, closeT)
      );
      const nextRingScale = THREE.MathUtils.damp(
        orbitGroupRef.current.scale.x,
        targetRingScale,
        4.5,
        dt
      );
      orbitGroupRef.current.scale.setScalar(nextRingScale);
      orbitGroupRef.current.position.x = THREE.MathUtils.damp(
        orbitGroupRef.current.position.x,
        THREE.MathUtils.lerp(isMobile ? 0.05 : 0.95, 0.0, closeT) +
          (reducedMotion ? 0 : sceneMotionRefs.pointerX * 0.14),
        4.5,
        dt
      );
      orbitGroupRef.current.position.y = THREE.MathUtils.damp(
        orbitGroupRef.current.position.y,
        THREE.MathUtils.lerp(-0.05, 0.08, closeT) +
          (reducedMotion ? 0 : sceneMotionRefs.pointerY * 0.1),
        4.5,
        dt
      );
      orbitGroupRef.current.position.z = -1.1;

      if (ring1Ref.current) {
        ring1Ref.current.rotation.x = THREE.MathUtils.damp(
          ring1Ref.current.rotation.x,
          0.55 + recT * 1.4 + orbitPhase * 0.14,
          4.5,
          dt
        );
        ring1Ref.current.rotation.y = THREE.MathUtils.damp(
          ring1Ref.current.rotation.y,
          -0.35 + orbitPhase * 0.22,
          4.5,
          dt
        );
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.x = THREE.MathUtils.damp(
          ring2Ref.current.rotation.x,
          -0.68 + orbitPhase * 0.11,
          4.5,
          dt
        );
        ring2Ref.current.rotation.z = THREE.MathUtils.damp(
          ring2Ref.current.rotation.z,
          0.42 + recT * 1.8 - orbitPhase * 0.18,
          4.5,
          dt
        );
      }
      if (ring3Ref.current) {
        ring3Ref.current.rotation.y = THREE.MathUtils.damp(
          ring3Ref.current.rotation.y,
          0.72 - recT * 1.2 + orbitPhase * 0.09,
          4.5,
          dt
        );
        ring3Ref.current.rotation.z = THREE.MathUtils.damp(
          ring3Ref.current.rotation.z,
          -0.25 + orbitPhase * 0.12,
          4.5,
          dt
        );
      }
    }

    facetRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const angle = (i / 5) * Math.PI * 2 + recT * 1.2 + orbitPhase * 0.12;
      const rad = THREE.MathUtils.lerp(2.7, 1.9, closeT) * (isMobile ? 0.68 : 1);
      mesh.position.x = THREE.MathUtils.damp(
        mesh.position.x,
        Math.cos(angle) * rad + sceneMotionRefs.pointerX * (0.12 + i * 0.03),
        4.5,
        dt
      );
      mesh.position.y = THREE.MathUtils.damp(
        mesh.position.y,
        Math.sin(angle * 1.3) * 1.05 + Math.sin(t * 0.8 + i) * 0.12,
        4.5,
        dt
      );
      mesh.position.z = -1.8 - (i % 3) * 0.75;
      mesh.rotation.x = t * 0.28 + i;
      mesh.rotation.y = t * 0.35 - i * 0.6;
      const targetFacetScale = Math.max(
        0.0001,
        recBlend * (0.65 + (i % 2) * 0.3)
      );
      mesh.scale.setScalar(
        THREE.MathUtils.damp(mesh.scale.x, targetFacetScale, 4.5, dt)
      );
    });

    if (particlesRef.current && particlesMatRef.current) {
      particlesMatRef.current.opacity = THREE.MathUtils.damp(
        particlesMatRef.current.opacity,
        0.36 * recBlend,
        4.5,
        dt
      );
      particlesRef.current.rotation.y = THREE.MathUtils.damp(
        particlesRef.current.rotation.y,
        recT * 0.45 + orbitPhase * 0.025 + sceneMotionRefs.pointerX * 0.08,
        4.5,
        dt
      );
      particlesRef.current.rotation.x = THREE.MathUtils.damp(
        particlesRef.current.rotation.x,
        sceneMotionRefs.pointerY * 0.05,
        4.5,
        dt
      );
    }

    if (shadowMatRef.current) {
      const lightSurfaceOpacity =
        p < 0.2
          ? 0.14 * (1 - p / 0.2)
          : p > 0.85
            ? 0.12 * ((p - 0.85) / 0.15)
            : 0;
      shadowMatRef.current.opacity = lightSurfaceOpacity;
    }
  });

  return (
    <>
      <color ref={bgColorRef} attach="background" args={["#F2F0EB"]} />
      <fog ref={fogRef} attach="fog" args={["#F2F0EB", 8.5, 22]} />
      <ambientLight intensity={0.45} />
      <directionalLight
        ref={keyLightRef}
        position={[4.5, 6.2, 5.5]}
        intensity={2.65}
        castShadow
        shadow-mapSize-width={isMobile ? 512 : 1024}
        shadow-mapSize-height={isMobile ? 512 : 1024}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0004}
      />

      <pointLight
        ref={rimLightRef}
        position={[-4.5, 2.2, -3.5]}
        intensity={2}
        distance={16}
        color="#d7e3f5"
      />
      <pointLight
        ref={warmAccentLightRef}
        position={[3.8, -1.8, 2.6]}
        intensity={2.4}
        distance={14}
        color="#f2d3ba"
      />

      {/* Refracted editorial PORTFOLIO plane inside WebGL studio */}
      <mesh
        ref={wordmarkMeshRef}
        geometry={geometries.wordmarkPlane}
        position={[0, -0.05, -1.25]}
      >
        <meshBasicMaterial
          ref={wordmarkMatRef}
          map={wordmarkTexture}
          transparent
          opacity={0.96}
          depthWrite={false}
        />
      </mesh>

      {/* Cantilevered Crystal-Glass, Obsidian & Brushed Titanium Instrument */}
      <group ref={assemblyRef} frustumCulled={false}>
        <group ref={spineRef} frustumCulled={false}>
          <mesh
            geometry={geometries.ribMain}
            material={materials.obsidian}
            rotation={[0.18, -0.22, 0.34]}
            castShadow
            receiveShadow
            frustumCulled={false}
            renderOrder={1}
          />
          <mesh
            geometry={geometries.ribCross}
            material={materials.titanium}
            position={[0.1, -0.05, 0.08]}
            rotation={[-0.3, 0.45, -0.18]}
            castShadow
            receiveShadow
            frustumCulled={false}
            renderOrder={1}
          />
          <mesh
            geometry={geometries.collarRing}
            material={materials.titanium}
            position={[-0.12, 0.05, -0.04]}
            rotation={[0.42, 0.24, 0]}
            castShadow
            frustumCulled={false}
            renderOrder={1}
          />
          <mesh
            geometry={geometries.pinCylinder}
            material={materials.titanium}
            position={[0.48, 0.12, 0.05]}
            rotation={[Math.PI * 0.44, 0, -0.32]}
            castShadow
            frustumCulled={false}
            renderOrder={1}
          />
          <mesh
            geometry={geometries.pinCylinder}
            material={materials.obsidian}
            position={[-0.45, -0.14, 0.14]}
            rotation={[Math.PI * 0.48, 0.25, 0.18]}
            castShadow
            frustumCulled={false}
            renderOrder={1}
          />

          {Array.from({ length: KEY_COUNT }).map((_, i) => (
            <mesh
              key={i}
              ref={(el) => {
                keyRefs.current[i] = el;
              }}
              geometry={geometries.keyBlock}
              material={i % 2 === 0 ? materials.titanium : materials.obsidian}
              castShadow
              frustumCulled={false}
              renderOrder={1}
            />
          ))}
        </group>

        <group ref={wingUpperRef} frustumCulled={false}>
          <mesh
            geometry={geometries.finLarge}
            material={materials.glass}
            castShadow
            frustumCulled={false}
            renderOrder={2}
          />
          <mesh
            geometry={geometries.ribCross}
            material={materials.obsidian}
            position={[-0.35, -0.28, -0.08]}
            scale={[0.82, 0.52, 0.45]}
            castShadow
            frustumCulled={false}
            renderOrder={1}
          />
        </group>

        <group ref={wingMidRef} frustumCulled={false}>
          <mesh
            geometry={geometries.finMid}
            material={materials.glass}
            castShadow
            frustumCulled={false}
            renderOrder={2}
          />
          <mesh
            geometry={geometries.ribCross}
            material={materials.titanium}
            position={[0.15, 0.18, -0.09]}
            scale={[0.7, 0.45, 0.42]}
            castShadow
            frustumCulled={false}
            renderOrder={1}
          />
        </group>

        <group ref={wingLowerRef} frustumCulled={false}>
          <mesh
            geometry={geometries.finSmall}
            material={materials.glass}
            castShadow
            frustumCulled={false}
            renderOrder={2}
          />
        </group>
      </group>

      {/* Concentric Glass/Metal Orbital Rings & Crystal Facets (Record -> Closing Monument) */}
      <group ref={orbitGroupRef} scale={0.0001} frustumCulled={false}>
        <mesh
          ref={ring1Ref}
          geometry={geometries.orbitRing1}
          material={materials.titanium}
          frustumCulled={false}
          renderOrder={3}
        />
        <mesh
          ref={ring2Ref}
          geometry={geometries.orbitRing2}
          material={materials.glass}
          frustumCulled={false}
          renderOrder={3}
        />
        <mesh
          ref={ring3Ref}
          geometry={geometries.orbitRing3}
          material={materials.terracotta}
          frustumCulled={false}
          renderOrder={3}
        />
      </group>

      {Array.from({ length: 5 }).map((_, i) => (
        <mesh
          key={`facet-${i}`}
          ref={(el) => {
            facetRefs.current[i] = el;
          }}
          geometry={geometries.crystalFacet}
          material={materials.glass}
          scale={0.0001}
          frustumCulled={false}
          renderOrder={2}
        />
      ))}

      <points ref={particlesRef} geometry={particleGeo} frustumCulled={false}>
        <pointsMaterial
          ref={particlesMatRef}
          color="#111111"
          size={0.036}
          transparent
          opacity={0}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.68, 0]}
        receiveShadow
      >
        <planeGeometry args={[28, 28]} />
        <shadowMaterial
          ref={shadowMatRef}
          color="#1a1814"
          opacity={0.14}
        />
      </mesh>
    </>
  );
}
