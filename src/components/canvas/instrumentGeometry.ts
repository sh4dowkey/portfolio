import * as THREE from "three";

export const KEY_COUNT = 7;

export function createSweptFinGeometry(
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

export function createRibGeometry(
  length: number,
  height: number,
  depth: number
) {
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

export function drawWordmarkCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#101113";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '700 330px "Space Grotesk", "Inter", system-ui, sans-serif';
  ctx.fillText("PORTFOLIO", canvas.width / 2, canvas.height / 2 + 12);
}

export function createWordmarkTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 512;
  drawWordmarkCanvas(canvas);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createInstrumentGeometries() {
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
}

export function createParticleGeometry(count = 90) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = i * 2.39996323;
    const radius = 1.6 + ((i * 37) % 100) * 0.032;
    positions[i * 3] = Math.cos(theta) * radius;
    positions[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.5) * 3.8;
    positions[i * 3 + 2] = -1.4 - ((i * 29) % 100) * 0.052;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return geo;
}
