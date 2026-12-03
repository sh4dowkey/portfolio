import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { sceneMotionRefs, useSceneStore } from "@/store/useSceneStore";
import { syncHeaderSurfaceFromDOM } from "@/components/layout/SmoothScrollProvider";
import { KEY_COUNT } from "./instrumentGeometry";
import {
  BONE_COLOR,
  OBSIDIAN_COLOR,
  STONE_COLOR,
} from "./instrumentMaterials";

export function useInstrumentMotion(isMobile: boolean) {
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
  const bgColorRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const wordmarkMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const shadowMatRef = useRef<THREE.ShadowMaterial>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const facetRefs = useRef<(THREE.Mesh | null)[]>([]);
  const particlesRef = useRef<THREE.Points>(null);
  const particlesMatRef = useRef<THREE.PointsMaterial>(null);

  
  const lastPolarityRef = useRef<"light" | "dark">("light");
  const lastInkModeRef = useRef<"dark-ink" | "light-ink">("dark-ink");
  const lookTargetRef = useRef(new THREE.Vector3());
  const camTargetRef = useRef(new THREE.Vector3());
  const rimColorRef = useRef(new THREE.Color("#d7e3f5"));
  const srgbTmpRef = useRef(new THREE.Color());
  const hoverEnergyRef = useRef(0);
  const orbitPhaseRef = useRef(0);
  const firstFrameSignaledRef = useRef(false);
  const introElapsedRef = useRef(0);
  const recCamTargetRef = useRef(new THREE.Vector3());
  const recLookTargetRef = useRef(new THREE.Vector3());
  const vecPoolRef = useRef({
    wingUpper: new THREE.Vector3(),
    wingMid: new THREE.Vector3(),
    wingLower: new THREE.Vector3(),
    keyPos: new THREE.Vector3(),
  });

  // Continuous CatmullRomCurve3 camera spline (zoom-in through plunge, wide pull-out across showcase)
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

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = THREE.MathUtils.clamp(sceneMotionRefs.scrollProgress, 0, 1);
    const t = state.clock.getElapsedTime();
    const introRevealed = useSceneStore.getState().introRevealed;

    if (reducedMotion) {
      introElapsedRef.current = 1.3;
    } else if (introRevealed && introElapsedRef.current < 1.3) {
      introElapsedRef.current = Math.min(1.3, introElapsedRef.current + dt);
    }
    const introT = THREE.MathUtils.clamp(introElapsedRef.current / 1.3, 0, 1);
    const introEase = reducedMotion ? 1 : 1 - Math.pow(1 - introT, 3);

    sceneMotionRefs.pulseImpulse = THREE.MathUtils.damp(
      sceneMotionRefs.pulseImpulse,
      0,
      3.4,
      dt
    );
    const pulse = reducedMotion ? 0 : sceneMotionRefs.pulseImpulse;

    hoverEnergyRef.current = THREE.MathUtils.damp(
      hoverEnergyRef.current,
      sceneMotionRefs.contactHover && !reducedMotion ? 1 : 0,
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

    // Background & fog color interpolation + sRGB perceptual contrast lock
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
        const k =
          (p - stoneFadeStart) / Math.max(stoneFadeEnd - stoneFadeStart, 0.01);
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

    // Camera spline + FOV zoom breathing + Record/Contact Closing Monument
    const activeCam = state.camera;
    const camTarget = camTargetRef.current;
    const lookTarget = lookTargetRef.current;
    cameraPath.getPointAt(p, camTarget);
    lookPath.getPointAt(p, lookTarget);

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
        activeCam.fov = reducedMotion
          ? targetFov
          : THREE.MathUtils.lerp(activeCam.fov, targetFov, 1 - Math.exp(-4 * dt));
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
      wordmarkMeshRef.current.position.set(
        0,
        isMobile ? -0.18 : -0.05,
        -1.25
      );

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

    // Sculpture placement & scroll-linked rotation
    if (assemblyRef.current) {
      const baseBiasX =
        p < 0.22
          ? THREE.MathUtils.lerp(isMobile ? 0.1 : 1.08, 0.18, p / 0.22)
          : 0.18;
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
        -1.35 * (1 - introEase) +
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
      const introScaleFactor = THREE.MathUtils.lerp(0.85, 1.0, introEase);
      const targetScale =
        THREE.MathUtils.lerp(baseScale, recScale, recBlend) * introScaleFactor;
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
        morphFan * 0.45 -
        0.34 * (1 - introEase) +
        (reducedMotion ? 0 : sceneMotionRefs.dragOrbitX * 1.25) +
        (reducedMotion
          ? 0
          : sceneMotionRefs.pointerX * (0.16 + recBlend * 0.14));
      const targetRotX =
        0.18 -
        p * 0.42 +
        recT * 0.24 +
        morphLock * 0.25 +
        0.22 * (1 - introEase) +
        (reducedMotion ? 0 : sceneMotionRefs.dragOrbitY * 0.75) +
        (reducedMotion
          ? 0
          : -sceneMotionRefs.pointerY * (0.11 + recBlend * 0.1));
      const targetRotZ = -0.14 * (1 - introEase);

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
      assemblyRef.current.rotation.z = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.z,
        targetRotZ,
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
      wingUpperRef.current.position.lerp(
        pool.wingUpper,
        1 - Math.exp(-6 * dt)
      );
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
      wingMidRef.current.position.lerp(
        pool.wingMid,
        1 - Math.exp(-6 * dt)
      );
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
      wingLowerRef.current.position.lerp(
        pool.wingLower,
        1 - Math.exp(-6 * dt)
      );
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
        Math.sin(angle) * 0.35 + (reducedMotion ? 0 : Math.sin(t + i) * 0.03),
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
      keyLightRef.current.position.x =
        4.5 + (reducedMotion ? 0 : sceneMotionRefs.pointerX * 2.4);
      keyLightRef.current.position.y =
        6.2 + (reducedMotion ? 0 : sceneMotionRefs.pointerY * 1.4);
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
    if (!reducedMotion) {
      orbitPhaseRef.current += dt * (1 + hoverEnergy * 1.45);
    }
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
      const rad =
        THREE.MathUtils.lerp(2.7, 1.9, closeT) * (isMobile ? 0.68 : 1);
      mesh.position.x = THREE.MathUtils.damp(
        mesh.position.x,
        Math.cos(angle) * rad +
          (reducedMotion ? 0 : sceneMotionRefs.pointerX * (0.12 + i * 0.03)),
        4.5,
        dt
      );
      mesh.position.y = THREE.MathUtils.damp(
        mesh.position.y,
        Math.sin(angle * 1.3) * 1.05 +
          (reducedMotion ? 0 : Math.sin(t * 0.8 + i) * 0.12),
        4.5,
        dt
      );
      mesh.position.z = -1.8 - (i % 3) * 0.75;
      if (!reducedMotion) {
        mesh.rotation.x = t * 0.28 + i;
        mesh.rotation.y = t * 0.35 - i * 0.6;
      }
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
        recT * 0.45 +
          orbitPhase * 0.025 +
          (reducedMotion ? 0 : sceneMotionRefs.pointerX * 0.08),
        4.5,
        dt
      );
      particlesRef.current.rotation.x = THREE.MathUtils.damp(
        particlesRef.current.rotation.x,
        reducedMotion ? 0 : sceneMotionRefs.pointerY * 0.05,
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

    if (!firstFrameSignaledRef.current) {
      firstFrameSignaledRef.current = true;
      useSceneStore.getState().setSceneReady(true);
    }
  });

  return {
    assemblyRef,
    wingUpperRef,
    wingMidRef,
    wingLowerRef,
    spineRef,
    keyRefs,
    keyLightRef,
    rimLightRef,
    warmAccentLightRef,
    wordmarkMeshRef,
    bgColorRef,
    fogRef,
    wordmarkMatRef,
    shadowMatRef,
    orbitGroupRef,
    ring1Ref,
    ring2Ref,
    ring3Ref,
    facetRefs,
    particlesRef,
    particlesMatRef,
  };
}
