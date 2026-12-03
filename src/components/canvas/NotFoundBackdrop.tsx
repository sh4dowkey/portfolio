"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const PARTICLE_COUNT = 18000;
const BG_HEX = 0x141413;

function buildCrisp404Geometry(count: number) {
  const width = 1024;
  const height = 420;
  const offscreen = document.createElement("canvas");
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext("2d");

  const positions = new Float32Array(count * 3);
  const basePositions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);

  if (!ctx) return { positions, basePositions, colors, seeds };

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font =
    '700 330px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  ctx.fillText("404", width / 2, height / 2 + 12);

  const imgData = ctx.getImageData(0, 0, width, height).data;
  const facePixels: Array<{ x: number; y: number }> = [];
  const wallPixels: Array<{ x: number; y: number }> = [];

  for (let y = 2; y < height - 2; y += 2) {
    for (let x = 2; x < width - 2; x += 2) {
      const idx = (y * width + x) * 4;
      if (imgData[idx] > 128) {
        facePixels.push({ x, y });
        const isPerimeter =
          imgData[((y - 2) * width + x) * 4] <= 128 ||
          imgData[((y + 2) * width + x) * 4] <= 128 ||
          imgData[(y * width + (x - 2)) * 4] <= 128 ||
          imgData[(y * width + (x + 2)) * 4] <= 128;
        if (isPerimeter) {
          wallPixels.push({ x, y });
        }
      }
    }
  }

  if (facePixels.length === 0) return { positions, basePositions, colors, seeds };

  const frontColor = new THREE.Color(0xf75d3b);
  const backColor = new THREE.Color(0x2a140f);
  const tempColor = new THREE.Color();
  const scale = 0.0102;
  const halfDepth = 0.62;

  for (let i = 0; i < count; i++) {
    // 62% on the crisp front face, 38% along the 3D extruded side walls
    const useWall = wallPixels.length > 0 && i % 8 < 3;
    const sample = useWall
      ? wallPixels[Math.floor(Math.random() * wallPixels.length)]
      : facePixels[Math.floor(Math.random() * facePixels.length)];

    // Tight sub-pixel jitter keeps letter boundaries sharp and readable
    const jitterX = (Math.random() - 0.5) * 2.2;
    const jitterY = (Math.random() - 0.5) * 2.2;

    const px = (sample.x - width / 2 + jitterX) * scale;
    const py = -(sample.y - height / 2 + jitterY) * scale;

    let pz: number;
    let shade: number;

    if (useWall) {
      // Extrude backward along Z from front face (+halfDepth) to back (-halfDepth)
      const depthT = Math.random(); // 0 = front rim, 1 = deep back edge
      pz = halfDepth - depthT * (halfDepth * 2);
      shade = Math.pow(1 - depthT, 1.35) * 0.85;
    } else {
      // Front face stipple with subtle micro-relief
      pz = halfDepth + (Math.random() - 0.5) * 0.06;
      shade = 0.55 + Math.random() * 0.45;
    }

    const i3 = i * 3;
    positions[i3] = px;
    positions[i3 + 1] = py;
    positions[i3 + 2] = pz;

    basePositions[i3] = px;
    basePositions[i3 + 1] = py;
    basePositions[i3 + 2] = pz;

    tempColor.copy(backColor).lerp(frontColor, shade);
    colors[i3] = tempColor.r;
    colors[i3 + 1] = tempColor.g;
    colors[i3 + 2] = tempColor.b;

    seeds[i3] = Math.random() * Math.PI * 2;
    seeds[i3 + 1] = Math.random() * Math.PI * 2;
    seeds[i3 + 2] = 0.6 + Math.random() * 0.7;
  }

  return { positions, basePositions, colors, seeds };
}

export default function NotFoundBackdrop() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(BG_HEX, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG_HEX);
    scene.fog = new THREE.FogExp2(BG_HEX, 0.055);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);

    const { positions, basePositions, colors, seeds } =
      buildCrisp404Geometry(PARTICLE_COUNT);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.02,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    // Exact perspective tilt matching reference:
    // Pitched slightly back (-0.42 X), turned slightly (+0.24 Y), and sloped DOWNWARD left-to-right (-0.32 Z)
    points.rotation.set(-0.42, 0.24, -0.32);
    scene.add(points);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const aspect = w / h;
      camera.aspect = aspect;

      // Scale camera distance inversely on narrow/portrait viewports so the full "404" fits on mobile
      const zDist = aspect < 1 ? 9.4 / Math.max(aspect, 0.42) : 7.5;
      camera.position.set(0, 0, zDist);

      // Position slightly higher on mobile so "404" sits cleanly above the bottom-left text
      if (aspect < 0.75) {
        points.position.set(0, 1.15, 0);
      } else {
        points.position.set(0.05, 0.35, 0);
      }

      // Scale point size proportionally with distance so dots stay crisp on mobile screens
      material.size = 0.02 * (zDist / 7.5);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!document.hidden && !reducedMotion) {
        const t = clock.getElapsedTime() * 0.45;
        const posAttr = geometry.getAttribute(
          "position"
        ) as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;

        // Subtle internal particle shimmer while keeping the 3D "404" silhouette crisp
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const i3 = i * 3;
          const bx = basePositions[i3];
          const by = basePositions[i3 + 1];
          const bz = basePositions[i3 + 2];
          const p1 = seeds[i3];
          const p2 = seeds[i3 + 1];
          const speed = seeds[i3 + 2];

          arr[i3] = bx + Math.sin(by * 1.8 + t * speed + p1) * 0.012;
          arr[i3 + 1] = by + Math.cos(bx * 1.8 + t * speed * 0.9 + p2) * 0.012;
          arr[i3 + 2] = bz + Math.sin((bx + by) * 1.5 + t * 0.7 + p1) * 0.01;
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full w-full pointer-events-none select-none"
      aria-hidden="true"
    />
  );
}
