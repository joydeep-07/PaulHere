import * as THREE from "three";
import type { BuddyExpression, BuddyOutfit, BuddyProp } from "./buddyConfig";
import { getInworldLipSyncFrame } from "@/lib/inworldTtsClient";

export type BuddySpeechTone = "normal" | "whisper" | "laugh" | "playful";

export interface BuddyController {
  setExpression: (expr: BuddyExpression) => void;
  setOutfit: (outfit: BuddyOutfit) => void;
  setProp: (prop: BuddyProp) => void;
  setTalking: (talking: boolean) => void;
  setSpeechTone: (tone: BuddySpeechTone) => void;
  setReadingProgress: (progress: number) => void;
  setDarkMode: (isDark: boolean) => void;
  setFlightLean: (leanX: number, leanY: number) => void;
  lookToward: (nx: number, ny: number) => void;
  hop: (strength?: number) => void;
  spin: (nextOutfit?: BuddyOutfit) => void;
  dispose: () => void;
}

// ============================================================================
// Exact MetallicPaint Liquid-Chrome Shader ported directly to 3D sphere normals
// (Uses analytical spherical depth + edge contour instead of 2D Poisson pass)
// ============================================================================
const CHROME_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vNormalView;
  varying vec3 vWorldPos;
  varying vec3 vLocalNormal;

  void main() {
    vLocalNormal = normalize(normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CHROME_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec3 vNormalWorld;
  varying vec3 vNormalView;
  varying vec3 vWorldPos;
  varying vec3 vLocalNormal;

  uniform float uTime;
  uniform float uLight;
  uniform vec2 uTilt;
  uniform vec4 uColorTint;
  uniform float uSoftness;
  uniform float uRepetition;
  uniform float uShiftRed;
  uniform float uShiftBlue;
  uniform float uDistortion;
  uniform float uContour;
  uniform float uAngle;

  #define PI 3.14159265358979323846

  vec2 rotate2(vec2 uv, float th) {
    return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
  }

  vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
      -0.577350269189626,
      0.024390243902439
    );
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float getColorChanges(float c1, float c2, float stripe, vec3 w, float blur, float bump, float tint) {
    float ch = mix(c2, c1, smoothstep(0.0, 2.0 * blur, stripe));
    float border = w.x;
    ch = mix(ch, c2, smoothstep(border, border + 2.0 * blur, stripe));
    bump = smoothstep(0.2, 0.8, bump);
    border = w.x + 0.4 * (1.0 - bump) * w.y;
    ch = mix(ch, c1, smoothstep(border, border + 2.0 * blur, stripe));
    border = w.x + 0.5 * (1.0 - bump) * w.y;
    ch = mix(ch, c2, smoothstep(border, border + 2.0 * blur, stripe));
    border = w.x + w.y;
    ch = mix(ch, c1, smoothstep(border, border + 2.0 * blur, stripe));
    float gradientT = (stripe - w.x - w.y) / max(w.z, 0.0001);
    float gradient = mix(c1, c2, smoothstep(0.0, 1.0, gradientT));
    ch = mix(ch, gradient, smoothstep(border, border + 0.5 * blur, stripe));
    ch = mix(ch, 1.0 - min(1.0, (1.0 - ch) / max(tint, 0.0001)), uColorTint.a);
    return ch;
  }

  void main() {
    const float firstFrameOffset = 2.8;
    float t = 0.28 * (uTime + firstFrameOffset);

    vec3 Nv = normalize(vNormalView);
    vec3 Nw = normalize(vNormalWorld);
    vec3 Vw = normalize(cameraPosition - vWorldPos);

    // Map spherical normal smoothly into [0..1] MetallicPaint UV space
    vec2 uv = Nv.xy * 0.48 + 0.5;
    uv.y = 1.0 - uv.y;

    // Exact analytical contour depth (0 at sphere center, 1 at rim)
    float ndotv = clamp(Nv.z, 0.0, 1.0);
    float depth = clamp(pow(1.0 - ndotv, 1.15), 0.0, 1.0);
    float edge = pow(depth, 1.45) * smoothstep(0.0, 0.4, uContour);

    float cycleWidth = uRepetition;

    vec2 rotatedUV = uv - vec2(0.5);
    float angle = (-uAngle + 70.0) * PI / 180.0;
    float cosA = cos(angle);
    float sinA = sin(angle);
    rotatedUV = vec2(
      rotatedUV.x * cosA - rotatedUV.y * sinA,
      rotatedUV.x * sinA + rotatedUV.y * cosA
    ) + vec2(0.5);

    float diagBLtoTR = rotatedUV.x - rotatedUV.y;
    float diagTLtoBR = rotatedUV.x + rotatedUV.y;

    // High-contrast bright chrome bands + rich liquid mercury darks
    vec3 color1 = mix(vec3(0.98, 0.99, 1.0), vec3(0.94, 0.95, 0.98), uLight);
    vec3 color2 = vec3(0.09, 0.095, 0.11 + 0.10 * smoothstep(0.7, 1.3, diagTLtoBR));

    vec2 gradUV = uv - 0.5 - uTilt * vec2(0.18, -0.12);
    float dist = length(gradUV + vec2(0.0, 0.2 * diagBLtoTR));
    gradUV = rotate2(gradUV, (0.25 - 0.2 * diagBLtoTR) * PI);
    float direction = gradUV.x;

    float bump = clamp(1.0 - pow(1.75 * dist, 1.2), 0.0, 1.0);
    bump *= pow(max(uv.y, 0.02), 0.28);

    float thinStrip1 = 0.12 / cycleWidth * (1.0 - 0.4 * bump);
    float thinStrip2 = 0.07 / cycleWidth * (1.0 + 0.4 * bump);
    float wideStrip = 1.0 - thinStrip1 - thinStrip2;

    float n = snoise(uv * 1.15 - t * 0.85);
    edge += (1.0 - edge) * uDistortion * n;

    direction += diagBLtoTR;
    direction -= 2.0 * n * diagBLtoTR * (smoothstep(0.0, 1.0, edge) * (1.0 - smoothstep(0.0, 1.0, edge)));
    direction *= mix(1.0, 1.0 - edge, smoothstep(0.5, 1.0, uContour));
    direction -= 1.55 * edge * smoothstep(0.5, 1.0, uContour);
    direction += 0.2 * pow(uContour, 4.0) * (1.0 - smoothstep(0.0, 1.0, edge));

    bump *= clamp(pow(max(uv.y, 0.02), 0.1), 0.3, 1.0);
    direction *= 0.1 + (1.1 - edge) * bump;
    direction *= 0.4 + 0.6 * (1.0 - smoothstep(0.5, 1.0, edge));
    direction += 0.18 * (smoothstep(0.1, 0.2, uv.y) * (1.0 - smoothstep(0.2, 0.4, uv.y)));
    direction += 0.03 * (smoothstep(0.1, 0.2, 1.0 - uv.y) * (1.0 - smoothstep(0.2, 0.4, 1.0 - uv.y)));
    direction *= 0.5 + 0.5 * pow(uv.y, 2.0);
    direction *= cycleWidth;
    direction -= t + dot(uTilt, vec2(0.35, 0.2));

    // Chromatic liquid-chrome RGB dispersion from MetallicPaint
    float colorDispersion = clamp(1.0 - bump, 0.0, 1.0);
    float dispersionRed = colorDispersion;
    dispersionRed += 0.03 * bump * n;
    dispersionRed += 4.2 * (smoothstep(-0.1, 0.2, uv.y) * (1.0 - smoothstep(0.1, 0.5, uv.y))) *
      (smoothstep(0.4, 0.6, bump) * (1.0 - smoothstep(0.4, 1.0, bump)));
    dispersionRed -= diagBLtoTR;

    float dispersionBlue = colorDispersion * 1.3;
    dispersionBlue += (smoothstep(0.0, 0.4, uv.y) * (1.0 - smoothstep(0.1, 0.8, uv.y))) *
      (smoothstep(0.4, 0.6, bump) * (1.0 - smoothstep(0.4, 0.8, bump)));
    dispersionBlue -= 0.2 * edge;

    dispersionRed *= uShiftRed / 20.0;
    dispersionBlue *= uShiftBlue / 20.0;

    float softness = 0.05 * uSoftness;
    float blur = softness + 0.16 * smoothstep(1.0, 10.0, uRepetition) * smoothstep(0.0, 1.0, edge);
    float rExtraBlur = softness * (0.05 + 0.1 * (uShiftRed / 20.0) * bump);
    float gExtraBlur = softness * 0.05 / max(0.08, abs(1.0 - diagBLtoTR));

    vec3 w = vec3(thinStrip1 * cycleWidth, thinStrip2 * cycleWidth, wideStrip);
    w.y -= 0.02 * smoothstep(0.0, 1.0, edge + bump);

    float stripeR = fract(direction + dispersionRed);
    float r = getColorChanges(color1.r, color2.r, stripeR, w, blur + 0.024 + rExtraBlur, bump, uColorTint.r);
    float stripeG = fract(direction);
    float g = getColorChanges(color1.g, color2.g, stripeG, w, blur + 0.022 + gExtraBlur, bump, uColorTint.g);
    float stripeB = fract(direction - dispersionBlue);
    float b = getColorChanges(color1.b, color2.b, stripeB, w, blur + 0.024, bump, uColorTint.b);

    vec3 sheen = mix(vec3(1.0), uColorTint.rgb, 0.35 * uColorTint.a);
    vec3 col = vec3(r, g, b) * sheen;

    // Crisp studio specular glint to anchor the 3D sphere form
    vec3 L1 = normalize(vec3(0.55, 0.82, 0.72));
    vec3 H1 = normalize(L1 + Vw);
    float spec1 = pow(max(dot(Nw, H1), 0.0), 58.0);
    col += vec3(1.0) * spec1 * 0.58;

    // Polished metallic rim sculpting (keeps orb crisp against white light-mode pages)
    float rim = smoothstep(0.74, 1.0, depth) * uLight;
    col *= 1.0 - rim * vec3(0.46, 0.46, 0.42);

    // Subtle dark-mode edge glint so chrome pops against #0b0b0b
    float darkRim = pow(depth, 3.0) * (1.0 - uLight);
    col += vec3(0.68, 0.82, 1.0) * darkRim * 0.28;

    // Anti-banding dither from MetallicPaint
    col += 1.0 / 256.0 * (fract(sin(dot(0.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - 0.5);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

interface SmoothSpring {
  value: number;
  velocity: number;
  target: number;
}

function smoothDamp(s: SmoothSpring, smoothTime: number, dt: number) {
  const omega = 2 / Math.max(0.0001, smoothTime);
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = s.value - s.target;
  const temp = (s.velocity + omega * change) * dt;
  s.velocity = (s.velocity - omega * temp) * exp;
  s.value = s.target + (change + temp) * exp;
}

function dampVal(cur: number, target: number, lambda: number, dt: number) {
  return cur + (target - cur) * (1 - Math.exp(-lambda * dt));
}

function createStarShape(outerR: number, innerR: number, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createFallback2DController(container: HTMLElement): BuddyController {
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 240;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  container.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let expr: BuddyExpression = "happy";
  let outfit: BuddyOutfit = "bare";
  let talking = false;
  let gazeX = 0;
  let gazeY = 0;
  let rafId = 0;
  const start = performance.now();

  const draw = () => {
    rafId = requestAnimationFrame(draw);
    if (!ctx) return;
    const t = (performance.now() - start) / 1000;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2 + Math.sin(t * 2.1) * 5;
    const r = 74;

    ctx.clearRect(0, 0, w, h);

    // High-contrast metallic fallback gradient
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.28, "#1b1d22");
    g.addColorStop(0.5, "#f3f5f8");
    g.addColorStop(0.75, "#23262e");
    g.addColorStop(1, "#e5ebf2");
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();

    const ex = cx + gazeX * 14;
    const ey = cy - 6 + gazeY * 10;
    ctx.fillStyle = "#0e1014";
    for (const side of [-1, 1]) {
      const x = ex + side * 24;
      if (expr === "wink" && side === 1) {
        ctx.beginPath();
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.strokeStyle = "#0e1014";
        ctx.moveTo(x - 10, ey);
        ctx.lineTo(x + 10, ey);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(x, ey, 8, expr === "surprised" ? 13 : 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = "#0e1014";
    ctx.fillStyle = "#0e1014";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    const mx = ex;
    const my = ey + 28;
    if (talking) {
      const lip = getInworldLipSyncFrame();
      const openH =
        lip.active && lip.hasSignal
          ? lip.openness * 10
          : Math.abs(Math.sin(t * 10)) * 4;
      if (openH > 0.6) {
        ctx.beginPath();
        ctx.ellipse(mx, my, 10 - lip.roundness * 3 + lip.wideness * 3, 2 + openH, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(mx, my - 4, 14, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.arc(mx, my - 4, 14, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }

    if (outfit === "dapper") {
      ctx.fillStyle = "#141414";
      ctx.fillRect(cx - 48, cy - r + 2, 96, 10);
      ctx.fillRect(cx - 28, cy - r - 28, 56, 34);
    }
  };
  draw();

  return {
    setExpression: (e) => { expr = e; },
    setOutfit: (o) => { outfit = o; },
    setProp: () => {},
    setTalking: (v) => { talking = v; },
    setSpeechTone: () => {},
    setReadingProgress: () => {},
    setDarkMode: () => {},
    setFlightLean: () => {},
    lookToward: (nx, ny) => { gazeX = nx; gazeY = ny; },
    hop: () => {},
    spin: (nextOutfit) => {
      if (nextOutfit) outfit = nextOutfit;
    },
    dispose: () => {
      cancelAnimationFrame(rafId);
      canvas.remove();
    },
  };
}

export function mountBuddyScene(container: HTMLElement): BuddyController {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return createFallback2DController(container);
  }

  const size = 320;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(size, size, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.position = "relative";
  renderer.domElement.setAttribute("data-engine", `three.js r${THREE.REVISION}`);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
  camera.position.set(0, 0.08, 5.45);

  const ambient = new THREE.AmbientLight(0xffffff, 1.32);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
  keyLight.position.set(2.8, 3.8, 4.2);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x9ed8ff, 1.15);
  rimLight.position.set(-3.2, -1.0, 2.5);
  scene.add(rimLight);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const headGroup = new THREE.Group();
  rootGroup.add(headGroup);

  // Direct MetallicPaint liquid-chrome ShaderMaterial (defaults tuned to crisp shiny silver!)
  const chromeUniforms = {
    uTime: { value: 0 },
    uLight: { value: 1 },
    uTilt: { value: new THREE.Vector2(0, 0) },
    uColorTint: { value: new THREE.Vector4(1, 1, 1, 1) },
    uSoftness: { value: 0.1 },
    uRepetition: { value: 2.0 },
    uShiftRed: { value: 0.3 },
    uShiftBlue: { value: 0.3 },
    uDistortion: { value: 0.07 },
    uContour: { value: 0.6 },
    uAngle: { value: 70.0 },
  };
  const chromeMat = new THREE.ShaderMaterial({
    vertexShader: CHROME_VERTEX,
    fragmentShader: CHROME_FRAGMENT,
    uniforms: chromeUniforms,
  });
  const headGeo = new THREE.SphereGeometry(1, 64, 64);
  const headMesh = new THREE.Mesh(headGeo, chromeMat);
  headGroup.add(headMesh);

  // Shiny obsidian facial materials + soft radial blush texture
  const inkMat = new THREE.MeshStandardMaterial({
    color: 0x090b10,
    roughness: 0.14,
    metalness: 0.28,
  });
  const glossMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const softGlossMat = new THREE.MeshBasicMaterial({
    color: 0xdff0ff,
    transparent: true,
    opacity: 0.72,
  });

  // Soft feathered radial blush texture (no hard pink circle edges)
  const blushCanvas = document.createElement("canvas");
  blushCanvas.width = 128;
  blushCanvas.height = 128;
  const bctx = blushCanvas.getContext("2d");
  if (bctx) {
    const grad = bctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    grad.addColorStop(0, "rgba(255, 130, 158, 0.95)");
    grad.addColorStop(0.45, "rgba(255, 145, 170, 0.48)");
    grad.addColorStop(1, "rgba(255, 145, 170, 0)");
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, 128, 128);
  }
  const blushTex = new THREE.CanvasTexture(blushCanvas);
  const blushMat = new THREE.MeshBasicMaterial({
    map: blushTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const starMat = new THREE.MeshBasicMaterial({ color: 0xfbbc05 });

  const faceGroup = new THREE.Group();
  headGroup.add(faceGroup);

  const createEye = (side: -1 | 1) => {
    const g = new THREE.Group();
    const angleX = side * 0.30;
    const angleY = 0.08;
    const r = 0.99;
    g.position.set(
      Math.sin(angleX) * Math.cos(angleY) * r,
      Math.sin(angleY) * r,
      Math.cos(angleX) * Math.cos(angleY) * r,
    );
    g.lookAt(g.position.clone().multiplyScalar(2));

    // Inner eye pivot for subtle independent gaze saccades
    const eyeBall = new THREE.Group();
    g.add(eyeBall);

    const pupilGeo = new THREE.CapsuleGeometry(0.084, 0.112, 10, 18);
    const pupil = new THREE.Mesh(pupilGeo, inkMat);
    eyeBall.add(pupil);

    // Primary crisp studio catchlight
    const catchlight = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 12, 12),
      glossMat,
    );
    catchlight.position.set(-0.028, 0.052, 0.078);
    eyeBall.add(catchlight);

    // Secondary soft lower-right glint for glassy depth
    const catchlightSub = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 10, 10),
      softGlossMat,
    );
    catchlightSub.position.set(0.032, -0.044, 0.076);
    eyeBall.add(catchlightSub);

    // Curved happy/wink arc shown during winks & big smiles
    const winkArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.022, 10, 24, Math.PI),
      inkMat,
    );
    winkArc.position.set(0, -0.02, 0.04);
    winkArc.visible = false;
    g.add(winkArc);

    // Star overlay for starry expression
    const starMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(createStarShape(0.118, 0.054, 5)),
      starMat,
    );
    starMesh.position.set(0, 0, 0.095);
    starMesh.visible = false;
    g.add(starMesh);

    // Softly articulated eyebrow (always live, subtly responds to every mood)
    const browPivot = new THREE.Group();
    browPivot.position.set(0, 0.21, 0.02);
    const brow = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.018, 8, 22, Math.PI * 0.56),
      inkMat,
    );
    brow.rotation.z = Math.PI * 0.22;
    brow.position.y = -0.09;
    browPivot.add(brow);
    g.add(browPivot);

    faceGroup.add(g);
    return {
      group: g,
      eyeBall,
      pupil,
      catchlight,
      catchlightSub,
      winkArc,
      starMesh,
      browPivot,
      brow,
    };
  };

  const leftEye = createEye(-1);
  const rightEye = createEye(1);

  const blushGeo = new THREE.PlaneGeometry(0.32, 0.22);
  const leftBlush = new THREE.Mesh(blushGeo, blushMat);
  leftBlush.position.set(-0.46, -0.14, 0.885);
  leftBlush.lookAt(-0.92, -0.28, 1.77);
  const rightBlush = new THREE.Mesh(blushGeo, blushMat);
  rightBlush.position.set(0.46, -0.14, 0.885);
  rightBlush.lookAt(0.92, -0.28, 1.77);
  faceGroup.add(leftBlush, rightBlush);

  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, -0.23, 0.978);
  mouthGroup.rotation.x = 0.24;
  faceGroup.add(mouthGroup);

  const smileCurve = new THREE.Mesh(
    new THREE.TorusGeometry(0.125, 0.023, 12, 32, Math.PI),
    inkMat,
  );
  smileCurve.rotation.z = Math.PI;
  mouthGroup.add(smileCurve);

  // Soft inner mouth with prominent warm tongue visible on open vowels
  const mouthOpenMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 22, 18),
    inkMat,
  );
  mouthOpenMesh.scale.set(1.2, 0.72, 0.36);
  mouthOpenMesh.visible = false;
  mouthGroup.add(mouthOpenMesh);

  const tongueMat = new THREE.MeshStandardMaterial({
    color: 0xf06d7d,
    roughness: 0.34,
  });
  const tongueMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 16, 12),
    tongueMat,
  );
  tongueMesh.position.set(0, -0.048, 0.024);
  tongueMesh.scale.set(1.18, 0.56, 0.38);
  mouthOpenMesh.add(tongueMesh);

  // =========================================================================
  // 3D OUTFITS (Dapper + Cool — hard hat removed)
  // =========================================================================
  const dapperGroup = new THREE.Group();
  dapperGroup.visible = false;
  const hatDarkMat = new THREE.MeshStandardMaterial({
    color: 0x16181d,
    roughness: 0.42,
    metalness: 0.22,
  });
  const hatBandMat = new THREE.MeshStandardMaterial({
    color: 0x34a853,
    roughness: 0.35,
    metalness: 0.15,
  });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.74, 0.06, 40), hatDarkMat);
  brim.position.set(0, 0.88, 0.02);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.48, 40), hatDarkMat);
  crown.position.set(0, 1.12, 0.02);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.475, 0.485, 0.09, 40), hatBandMat);
  band.position.set(0, 0.94, 0.02);
  dapperGroup.add(brim, crown, band);
  dapperGroup.rotation.z = -0.09;
  dapperGroup.rotation.x = -0.08;

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, -0.82, 0.68);
  bowGroup.rotation.x = 0.55;
  const bowWingGeo = new THREE.ConeGeometry(0.14, 0.26, 4);
  const bowLeft = new THREE.Mesh(bowWingGeo, hatDarkMat);
  bowLeft.rotation.z = -Math.PI / 2;
  bowLeft.position.x = -0.14;
  const bowRight = new THREE.Mesh(bowWingGeo, hatDarkMat);
  bowRight.rotation.z = Math.PI / 2;
  bowRight.position.x = 0.14;
  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), hatBandMat);
  bowGroup.add(bowLeft, bowRight, bowKnot);
  dapperGroup.add(bowGroup);
  headGroup.add(dapperGroup);

  const coolGroup = new THREE.Group();
  coolGroup.visible = false;
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xd0d7e2,
    roughness: 0.18,
    metalness: 0.92,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f17,
    roughness: 0.06,
    metalness: 0.88,
  });

  const shadesGroup = new THREE.Group();
  shadesGroup.position.set(0, 0.08, 1.03);
  for (const side of [-1, 1]) {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 28), lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(side * 0.29, 0, -Math.abs(side) * 0.02);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 10, 28), silverMat);
    rim.position.copy(lens.position);
    rim.rotation.y = side * -0.22;
    lens.rotation.y = side * -0.22;
    shadesGroup.add(lens, rim);
  }
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 10), silverMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.05, 0.02);
  shadesGroup.add(bridge);
  coolGroup.add(shadesGroup);

  const headband = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.055, 12, 48, Math.PI),
    silverMat,
  );
  headband.position.set(0, 0.04, 0);
  coolGroup.add(headband);
  for (const side of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.14, 24), hatDarkMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(side * 1.04, 0.04, 0);
    const accent = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 24), silverMat);
    accent.rotation.z = Math.PI / 2;
    accent.position.set(side * 1.06, 0.04, 0);
    coolGroup.add(cup, accent);
  }
  headGroup.add(coolGroup);

  // =========================================================================
  // 3D PROP: Espresso Cup with rising steam puffs
  // =========================================================================
  const espressoGroup = new THREE.Group();
  espressoGroup.visible = false;
  espressoGroup.position.set(1.08, -0.3, 0.72);

  const cupMat = new THREE.MeshStandardMaterial({
    color: 0xf5f2eb,
    roughness: 0.28,
    metalness: 0.05,
  });
  const coffeeMat = new THREE.MeshStandardMaterial({
    color: 0x3b2214,
    roughness: 0.18,
  });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 24), cupMat);
  const coffeeTop = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), coffeeMat);
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.position.y = 0.16;
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.032, 10, 20, Math.PI * 1.15),
    cupMat,
  );
  handle.position.set(0.21, 0.02, 0);
  handle.rotation.z = -Math.PI * 0.56;
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.045, 24), cupMat);
  saucer.position.y = -0.18;
  espressoGroup.add(cup, coffeeTop, handle, saucer);

  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.5,
  });
  const steamPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), steamMat.clone());
    puff.position.set((i - 1) * 0.06, 0.32 + i * 0.12, 0);
    espressoGroup.add(puff);
    steamPuffs.push(puff);
  }
  rootGroup.add(espressoGroup);

  // =========================================================================
  // Ultra-smooth animation state & critically-damped springs
  // =========================================================================
  let expression: BuddyExpression = "happy";
  let outfit: BuddyOutfit = "bare";
  let prop: BuddyProp = "none";
  let isTalking = false;
  let speechTone: BuddySpeechTone = "normal";
  let isDark = false;
  let curAudioRound = 0;
  let curAudioWide = 0;
  let curAudioSib = 0;
  let prevReadProgress = 0;
  let readProgressIdleSec = 0;
  let targetGazeX = 0;
  let targetGazeY = 0;
  let curGazeX = 0;
  let curGazeY = 0;
  let targetLeanX = 0;
  let targetLeanY = 0;
  let curLeanX = 0;
  let curLeanY = 0;

  let nextBlinkAt = 2.4 + Math.random() * 2.6;
  let blinkProgress = 0;
  let isBlinking = false;
  let pendingDoubleBlink = false;

  // Natural micro eye-saccade offsets
  let nextSaccadeAt = 1.8 + Math.random() * 2.2;
  let saccadeX = 0;
  let saccadeY = 0;
  let curSaccadeX = 0;
  let curSaccadeY = 0;
  let curLeftBrowY = 0.21;
  let curRightBrowY = 0.21;
  let curLeftBrowRot = 0;
  let curRightBrowRot = 0;

  const liftSpring: SmoothSpring = { value: 0, velocity: 0, target: 0 };
  const squashSpring: SmoothSpring = { value: 1, velocity: 0, target: 1 };
  const mouthSpring: SmoothSpring = { value: 0, velocity: 0, target: 0 };
  const faceWidthSpring: SmoothSpring = { value: 1, velocity: 0, target: 1 };
  const faceHeightSpring: SmoothSpring = { value: 1, velocity: 0, target: 1 };
  const mouthWidthSpring: SmoothSpring = { value: 1.1, velocity: 0, target: 1.1 };
  const mouthHeightSpring: SmoothSpring = { value: 0.4, velocity: 0, target: 0.4 };
  const propScale: SmoothSpring = { value: 0, velocity: 0, target: 0 };
  const dapperScale: SmoothSpring = { value: 0, velocity: 0, target: 0 };
  const coolScale: SmoothSpring = { value: 0, velocity: 0, target: 0 };

  // Separate eye gaze (fast) vs head follow (smooth) for lifelike eye-head coordination
  let eyeGazeX = 0;
  let eyeGazeY = 0;
  let lastPointerMoveAt = -10;
  let readProgress = 0;
  let wasTalking = false;
  let finishedSmileUntil = -1;
  let nextWinkAt = 0;
  let winkStartAt = -1;
  let curJawDrop = 0;
  let curSpeechNod = 0;
  let curSpeechTilt = 0;

  // Tilted-axis 360° outfit-change spin state
  let isSpinning = false;
  let spinElapsed = 0;
  const SPIN_DURATION = 0.72;
  let pendingOutfit: BuddyOutfit | null = null;
  let outfitSwapped = false;

  let curLeftEyeX = 1;
  let curLeftEyeY = 1;
  let curRightEyeX = 1;
  let curRightEyeY = 1;
  let curTiltZ = 0;
  let curRotY = 0;
  let curRotX = 0;
  let curSmileRot = Math.PI;
  let curSmileSx = 1;
  let curSmileSy = 1;

  let rafId = 0;
  let lastTime = performance.now();
  const startTime = lastTime;

  const renderFrame = (now: number) => {
    rafId = requestAnimationFrame(renderFrame);
    const dt = Math.min((now - lastTime) / 1000, 0.045);
    lastTime = now;
    const t = (now - startTime) / 1000;

    // 1. Update MetallicPaint liquid-chrome shader uniforms
    chromeUniforms.uTime.value = t;
    chromeUniforms.uLight.value = dampVal(chromeUniforms.uLight.value, isDark ? 0 : 1, 8, dt);

    // Track finish of a spoken line to play a warm satisfied closing smile & nod
    if (wasTalking && !isTalking) {
      finishedSmileUntil = t + 1.15;
    }
    wasTalking = isTalking;
    const isClosingSmile = t < finishedSmileUntil;

    // 2. True human eye-head coordination + gentle left-to-right reading eye scan
    const cursorActive = t - lastPointerMoveAt < 2.6;
    const readScanX = isTalking && !cursorActive ? (Math.sin(readProgress * Math.PI * 2 - Math.PI / 2) * 0.34) : 0;
    const readScanY = isTalking && !cursorActive ? -0.14 + Math.sin(t * 2.4) * 0.03 : 0;
    const ambientX = cursorActive ? Math.sin(t * 0.55) * 0.015 : isTalking ? readScanX : Math.sin(t * 0.62) * 0.09;
    const ambientY = cursorActive ? Math.cos(t * 0.45) * 0.01 : isTalking ? readScanY : Math.cos(t * 0.48) * 0.06;

    eyeGazeX = dampVal(eyeGazeX, (cursorActive ? targetGazeX : targetGazeX * 0.35) + ambientX, 18, dt);
    eyeGazeY = dampVal(eyeGazeY, (cursorActive ? targetGazeY : targetGazeY * 0.35) + ambientY, 18, dt);
    curGazeX = dampVal(curGazeX, (cursorActive ? targetGazeX : targetGazeX * 0.4) + ambientX, 8.5, dt);
    curGazeY = dampVal(curGazeY, (cursorActive ? targetGazeY : targetGazeY * 0.4) + ambientY, 8.5, dt);
    curLeanX = dampVal(curLeanX, targetLeanX, 9, dt);
    curLeanY = dampVal(curLeanY, targetLeanY, 9, dt);

    // Feed live cursor tilt directly into MetallicPaint's u_tilt sheen!
    chromeUniforms.uTilt.value.set(curGazeX * 0.6, -curGazeY * 0.6);

    // 3. Critically-damped springs for lift, squash, mouth, outfits, prop
    smoothDamp(liftSpring, 0.16, dt);
    smoothDamp(squashSpring, 0.14, dt);
    // Snappier mouth spring so plosives & pauses close promptly in sync with real audio
    smoothDamp(mouthSpring, 0.032, dt);

    propScale.target = prop === "espresso" ? 1 : 0;
    smoothDamp(propScale, 0.22, dt);

    dapperScale.target = outfit === "dapper" ? 1 : 0;
    coolScale.target = outfit === "cool" ? 1 : 0;
    smoothDamp(dapperScale, 0.14, dt);
    smoothDamp(coolScale, 0.14, dt);

    const ds = Math.max(0, dapperScale.value);
    dapperGroup.visible = ds > 0.015;
    if (dapperGroup.visible) {
      dapperGroup.scale.setScalar(ds);
      dapperGroup.position.y = (1 - ds) * 0.35;
    }

    const cs = Math.max(0, coolScale.value);
    coolGroup.visible = cs > 0.015;
    if (coolGroup.visible) {
      coolGroup.scale.setScalar(cs);
    }

    const smoothBand = (v: number, edge0: number, edge1: number) => {
      const k = Math.max(0, Math.min(1, (v - edge0) / (edge1 - edge0)));
      return k * k * (3 - 2 * k);
    };

    // Track whether silent-mode text progress is actually advancing
    if (Math.abs(readProgress - prevReadProgress) > 0.0002) {
      prevReadProgress = readProgress;
      readProgressIdleSec = 0;
    } else {
      readProgressIdleSec += dt;
    }

    // Real-time Web Audio RMS + formant lip-sync from playing Inworld TTS audio
    const lip = getInworldLipSyncFrame();
    const hasLiveAudio = lip.active && lip.hasSignal;
    const isWhisper = speechTone === "whisper";
    const isLaugh = speechTone === "laugh";
    const isPlayful = speechTone === "playful";

    let targetSpeechOpen = 0;
    let targetRound = 0;
    let targetWide = 0;
    let targetSib = 0;

    if (hasLiveAudio) {
      // Strictly audio-driven: opens/closes with real phonemes, breaths, and sentence pauses
      const whisperDamp = isWhisper ? 0.68 : 1.0;
      targetSpeechOpen = Math.min(1.12, lip.openness * 1.12 * whisperDamp);
      targetRound = lip.roundness;
      targetWide = lip.wideness + (isLaugh ? lip.openness * 0.35 : 0);
      targetSib = lip.sibilance;
    } else if (isTalking && readProgressIdleSec < 0.25) {
      // Muted/captions-only fallback: gentle, non-repetitive articulation only while text advances
      const wordPhase = Math.sin(t * 7.8) * 0.5 + 0.5;
      const pauseGate = smoothBand(Math.sin(t * 2.6 + 0.4), -0.55, 0.15);
      const toneAmp = isWhisper ? 0.42 : isLaugh ? 0.8 : 0.68;
      targetSpeechOpen = wordPhase * pauseGate * toneAmp;
      targetWide = isLaugh ? 0.75 : smoothBand(Math.sin(t * 4.4), 0.1, 0.9) * 0.45;
      targetRound = smoothBand(-Math.sin(t * 4.4), 0.1, 0.9) * 0.4;
      targetSib = isWhisper ? 0.6 : 0;
    } else if (expression === "surprised" && !isTalking) {
      targetSpeechOpen = 0.82;
      targetRound = 0.7;
    }

    curAudioRound = dampVal(curAudioRound, targetRound, 18, dt);
    curAudioWide = dampVal(curAudioWide, targetWide, 18, dt);
    curAudioSib = dampVal(curAudioSib, targetSib, 20, dt);

    const eBlend = curAudioWide;
    const oBlend = curAudioRound;

    mouthSpring.target = targetSpeechOpen;
    const mOpen = Math.max(0, mouthSpring.value);
    const isActivelyVoicing = (hasLiveAudio && lip.openness > 0.04) || (isTalking && mOpen > 0.06);

    // Subtle speaking head-nod, chuckle bounce, & whisper lean coupled to real vocal energy
    const closingNod = isClosingSmile ? Math.sin(((finishedSmileUntil - t) / 1.15) * Math.PI) * 0.14 : 0;
    const whisperLean = isActivelyVoicing && isWhisper ? 0.095 : 0;
    const laughBounce = isActivelyVoicing && isLaugh ? mOpen * 0.16 * Math.sin(t * 14) : 0;
    curSpeechNod = dampVal(
      curSpeechNod,
      (isActivelyVoicing ? (mOpen - 0.22) * 0.11 : 0) + whisperLean + laughBounce + closingNod,
      9,
      dt,
    );
    curSpeechTilt = dampVal(
      curSpeechTilt,
      isActivelyVoicing
        ? (isPlayful ? 0.085 : isWhisper ? -0.075 : 0.045) * Math.sin(t * 2.5)
        : 0,
      7,
      dt,
    );

    const idleBob = Math.sin(t * 2.0) * 0.052;
    const laughHop = isActivelyVoicing && isLaugh ? mOpen * 0.055 : 0;
    rootGroup.position.y = idleBob + liftSpring.value + (isActivelyVoicing ? mOpen * 0.022 : 0) + laughHop;

    // Ultra-smooth critically-damped volume-preserving face-shape springs
    faceHeightSpring.target = isTalking
      ? 1 + (mOpen - 0.26) * 0.085 - eBlend * 0.032 + oBlend * 0.028
      : expression === "surprised"
        ? 1.07
        : expression === "happy"
          ? 0.975
          : 1.0;
    faceWidthSpring.target = isTalking
      ? 1 / Math.sqrt(Math.max(0.85, faceHeightSpring.target)) + eBlend * 0.042 - oBlend * 0.024
      : expression === "surprised"
        ? 0.96
        : expression === "happy"
          ? 1.028
          : 1.0;

    smoothDamp(faceHeightSpring, 0.24, dt);
    smoothDamp(faceWidthSpring, 0.24, dt);

    const sy = Math.max(0.76, Math.min(1.24, squashSpring.value * faceHeightSpring.value));
    const sx = Math.max(0.8, Math.min(1.22, (1 / Math.sqrt(Math.max(0.76, squashSpring.value))) * faceWidthSpring.value));
    const sz = Math.max(0.8, Math.min(1.22, 1 / Math.sqrt(sy)));
    headGroup.scale.set(sx, sy, sz);

    // Advance tilted-axis 360° spin animation (swaps outfit smoothly mid-turn)
    let spinYaw = 0;
    let spinTiltZ = 0;
    let spinPitchX = 0;
    if (isSpinning) {
      spinElapsed += dt;
      const p = Math.min(1, spinElapsed / SPIN_DURATION);
      const eased =
        p < 0.5
          ? 16 * p * p * p * p * p
          : 1 - Math.pow(-2 * p + 2, 5) / 2;
      spinYaw = eased * Math.PI * 2;
      const tiltEnv = Math.sin(p * Math.PI);
      spinTiltZ = tiltEnv * 0.28;
      spinPitchX = tiltEnv * 0.14;

      if (!outfitSwapped && p >= 0.42 && pendingOutfit !== null) {
        outfit = pendingOutfit;
        outfitSwapped = true;
      }

      if (p >= 1) {
        isSpinning = false;
        spinElapsed = 0;
        pendingOutfit = null;
        outfitSwapped = false;
      }
    }

    const exprTilt = expression === "skeptic" ? 0.11 : expression === "shy" ? -0.09 : 0;
    curRotY = dampVal(curRotY, curGazeX * 0.44 + curLeanX * 0.18, 10, dt);
    curRotX = dampVal(curRotX, -curGazeY * 0.30 + curLeanY * 0.14 + curSpeechNod, 10, dt);
    curTiltZ = dampVal(
      curTiltZ,
      Math.sin(t * 1.25) * 0.032 + exprTilt + curSpeechTilt - curLeanX * 0.24,
      9,
      dt,
    );
    headGroup.rotation.set(
      curRotX + spinPitchX,
      curRotY + spinYaw,
      curTiltZ + spinTiltZ,
    );

    // 4. Natural blinking (with occasional realistic double-blink) & micro saccades
    if (t >= nextSaccadeAt) {
      saccadeX = (Math.random() - 0.5) * 0.036;
      saccadeY = (Math.random() - 0.5) * 0.022;
      nextSaccadeAt = t + 1.4 + Math.random() * 2.8;
    }
    curSaccadeX = dampVal(curSaccadeX, saccadeX, 16, dt);
    curSaccadeY = dampVal(curSaccadeY, saccadeY, 16, dt);

    if (t >= nextBlinkAt && !isBlinking) {
      isBlinking = true;
      blinkProgress = 0;
      pendingDoubleBlink = Math.random() < 0.24;
    }
    if (isBlinking) {
      blinkProgress += dt * 11.5;
      if (blinkProgress >= Math.PI) {
        isBlinking = false;
        blinkProgress = 0;
        if (pendingDoubleBlink) {
          pendingDoubleBlink = false;
          nextBlinkAt = t + 0.14;
        } else {
          nextBlinkAt = t + 2.4 + Math.random() * 3.8;
        }
      }
    }
    const blinkScale = isBlinking ? Math.max(0.06, Math.cos(blinkProgress) * 0.5 + 0.5) : 1;

    // 5. Lifelike smoothly morphed expressions + animated playful wink cycle
    const showStars = expression === "starry";
    const wantsWink = expression === "wink";
    const isSmug = expression === "smug";
    const isSkeptic = expression === "skeptic";
    const isSurprised = expression === "surprised";
    const isDizzy = expression === "dizzy";
    const isShy = expression === "shy";
    const isHappy = expression === "happy" || isClosingSmile;

    // Animated timed wink envelope (0 = open, 1 = warmly winked closed) — never frozen!
    let winkAmount = 0;
    if (wantsWink) {
      if (winkStartAt < 0 && t >= nextWinkAt) {
        winkStartAt = t;
      }
      if (winkStartAt >= 0) {
        const wt = t - winkStartAt;
        if (wt < 0.16) {
          winkAmount = smoothBand(wt, 0, 0.16);
        } else if (wt < 0.68) {
          winkAmount = 1;
        } else if (wt < 0.88) {
          winkAmount = 1 - smoothBand(wt, 0.68, 0.88);
        } else {
          winkStartAt = -1;
          nextWinkAt = t + 3.4 + Math.random() * 1.4;
        }
      }
    } else {
      winkStartAt = -1;
      nextWinkAt = t + 0.35;
    }
    const isWinkClosed = winkAmount > 0.55;

    leftEye.pupil.visible = !showStars;
    rightEye.pupil.visible = !showStars && !isWinkClosed;
    leftEye.catchlight.visible = !showStars && !isDizzy;
    leftEye.catchlightSub.visible = !showStars && !isDizzy;
    rightEye.catchlight.visible = !showStars && !isDizzy && !isWinkClosed;
    rightEye.catchlightSub.visible = !showStars && !isDizzy && !isWinkClosed;
    leftEye.winkArc.visible = false;
    rightEye.winkArc.visible = isWinkClosed;
    leftEye.starMesh.visible = showStars;
    rightEye.starMesh.visible = showStars;

    // Stronger, curved-sphere-hugging cursor gaze + catchlight parallax
    const gazeDx = eyeGazeX * 0.072 + curSaccadeX;
    const gazeDy = eyeGazeY * 0.056 + curSaccadeY;
    if (isDizzy) {
      leftEye.eyeBall.position.set(Math.cos(t * 6.5) * 0.036, Math.sin(t * 6.5) * 0.036, 0);
      rightEye.eyeBall.position.set(Math.cos(-t * 6.5) * 0.036, Math.sin(-t * 6.5) * 0.036, 0);
    } else {
      leftEye.eyeBall.position.x = dampVal(leftEye.eyeBall.position.x, gazeDx, 20, dt);
      leftEye.eyeBall.position.y = dampVal(leftEye.eyeBall.position.y, gazeDy, 20, dt);
      rightEye.eyeBall.position.x = dampVal(rightEye.eyeBall.position.x, gazeDx, 20, dt);
      rightEye.eyeBall.position.y = dampVal(rightEye.eyeBall.position.y, gazeDy, 20, dt);
      // Slight curvature roll so oval eyes hug the sphere contour naturally
      leftEye.eyeBall.rotation.y = eyeGazeX * 0.26;
      leftEye.eyeBall.rotation.x = -eyeGazeY * 0.2;
      rightEye.eyeBall.rotation.y = eyeGazeX * 0.26;
      rightEye.eyeBall.rotation.x = -eyeGazeY * 0.2;
      // Subtle counter-parallax on specular catchlights for glassy realism
      leftEye.catchlight.position.x = -0.026 + eyeGazeX * 0.012;
      leftEye.catchlight.position.y = 0.052 + eyeGazeY * 0.01;
      rightEye.catchlight.position.x = -0.026 + eyeGazeX * 0.012;
      rightEye.catchlight.position.y = 0.052 + eyeGazeY * 0.01;
    }

    if (showStars) {
      leftEye.starMesh.rotation.z = t * 1.25;
      rightEye.starMesh.rotation.z = -t * 1.25;
    }

    // Duchenne smile eye squint + playful wink dip + laugh/whisper nuance
    const smileSquint =
      isHappy || (isActivelyVoicing && isLaugh)
        ? 0.86
        : isActivelyVoicing && isWhisper
          ? 0.92
          : isActivelyVoicing && eBlend > 0.25
            ? 0.94
            : 1.0;
    const baseEyeY = (isSurprised ? 1.22 : isSmug ? 0.72 : isShy ? 0.88 : 1.0) * smileSquint;
    const baseEyeX = isSurprised ? 1.12 : isHappy || (isTalking && eBlend > 0.25) ? 1.06 : 1.0;
    const tLeftY = baseEyeY * blinkScale;
    const rightWinkScale = isWinkClosed ? 1.0 : Math.max(0.18, 1 - winkAmount * 1.15);
    const tRightY = (isWinkClosed ? 1.0 : baseEyeY * blinkScale * (isSkeptic ? 0.68 : 1)) * rightWinkScale;

    curLeftEyeX = dampVal(curLeftEyeX, baseEyeX, 14, dt);
    curLeftEyeY = dampVal(curLeftEyeY, tLeftY, 22, dt);
    curRightEyeX = dampVal(curRightEyeX, isWinkClosed ? 1.08 : baseEyeX, 14, dt);
    curRightEyeY = dampVal(curRightEyeY, tRightY, 22, dt);

    leftEye.group.scale.set(curLeftEyeX, curLeftEyeY, 1);
    rightEye.group.scale.set(curRightEyeX, curRightEyeY, 1);

    // Subtle playful head tilt right toward the winking eye
    if (winkAmount > 0.01) {
      headGroup.rotation.z -= winkAmount * 0.085;
    }

    // Articulated eyebrows react to mood, wink dip, whispers, laughter & stressed vocal peaks
    const browTalkLift = isActivelyVoicing
      ? Math.max(0, mOpen - 0.2) * (isLaugh ? 0.075 : isWhisper ? 0.025 : 0.055)
      : 0;
    const whisperBrowDip = isActivelyVoicing && isWhisper ? -0.02 : 0;
    const targetLeftBrowY =
      (isSurprised ? 0.295 : isSkeptic ? 0.19 : isSmug ? 0.215 : isHappy ? 0.245 : isShy ? 0.225 : 0.22) +
      browTalkLift +
      whisperBrowDip;
    const targetRightBrowY =
      (isSurprised ? 0.295 : isSkeptic ? 0.29 : isSmug ? 0.258 : isHappy ? 0.245 : isShy ? 0.225 : 0.22) +
      browTalkLift * (isSkeptic || isPlayful ? 1.25 : 1) +
      whisperBrowDip -
      winkAmount * 0.055;
    const targetLeftBrowRot = isSmug ? -0.14 : isSkeptic ? 0.16 : isShy ? 0.22 : isDizzy ? Math.sin(t * 5) * 0.14 : 0.04;
    const targetRightBrowRot = isSmug ? 0.22 : isSkeptic ? -0.06 : isShy ? -0.22 : isDizzy ? Math.cos(t * 5) * 0.14 : -0.04 - winkAmount * 0.14;

    curLeftBrowY = dampVal(curLeftBrowY, targetLeftBrowY, 12, dt);
    curRightBrowY = dampVal(curRightBrowY, targetRightBrowY, 12, dt);
    curLeftBrowRot = dampVal(curLeftBrowRot, targetLeftBrowRot, 10, dt);
    curRightBrowRot = dampVal(curRightBrowRot, targetRightBrowRot, 10, dt);

    leftEye.browPivot.position.y = curLeftBrowY;
    rightEye.browPivot.position.y = curRightBrowY;
    leftEye.browPivot.rotation.z = curLeftBrowRot;
    rightEye.browPivot.rotation.z = curRightBrowRot;

    // Soft feathered blush glow + asymmetric wink cheek lift
    const targetBlush = Math.min(0.88, (isShy ? 0.72 : isHappy || wantsWink ? 0.28 : 0) + (isTalking ? eBlend * 0.2 : 0) + winkAmount * 0.24);
    blushMat.opacity = dampVal(blushMat.opacity, targetBlush, 6, dt);
    const leftCheekLift = -0.14 + (isHappy ? 0.022 : 0) + (isTalking ? eBlend * 0.02 : 0);
    const rightCheekLift = leftCheekLift + winkAmount * 0.032;
    leftBlush.position.y = dampVal(leftBlush.position.y, leftCheekLift, 7.5, dt);
    rightBlush.position.y = dampVal(rightBlush.position.y, rightCheekLift, 7.5, dt);

    // 6. Seamless smile <-> audio-driven speaking mouth cross-scale (closes cleanly on pauses!)
    const targetJawDrop = isActivelyVoicing ? mOpen * 0.072 : expression === "surprised" && !isTalking ? 0.055 : 0;
    curJawDrop = dampVal(curJawDrop, targetJawDrop, 16, dt);
    mouthGroup.position.y = -0.22 - curJawDrop;

    mouthWidthSpring.target =
      expression === "surprised" && !isActivelyVoicing
        ? 0.84
        : 1.12 + eBlend * 0.42 - oBlend * 0.4 - curAudioSib * 0.18 + mOpen * 0.1;
    mouthHeightSpring.target =
      expression === "surprised" && !isActivelyVoicing
        ? 1.18
        : 0.36 +
          oBlend * 0.24 -
          eBlend * 0.08 -
          curAudioSib * 0.16 +
          mOpen * (0.82 + oBlend * 0.22 - eBlend * 0.14);
    smoothDamp(mouthWidthSpring, 0.052, dt);
    smoothDamp(mouthHeightSpring, 0.048, dt);

    const openBlend = smoothBand(mOpen, 0.05, 0.22);
    const smileBlend = 1 - openBlend;

    mouthOpenMesh.visible = openBlend > 0.02;
    if (mouthOpenMesh.visible) {
      mouthOpenMesh.scale.set(
        Math.max(0.5, mouthWidthSpring.value * (0.76 + 0.24 * openBlend)),
        Math.max(0.12, mouthHeightSpring.value * openBlend),
        0.36,
      );
      mouthOpenMesh.rotation.z = isActivelyVoicing
        ? (isPlayful || isWhisper ? 0.055 : 0.03) * Math.sin(t * 3.8)
        : 0;
      tongueMesh.visible = mOpen > 0.26 && openBlend > 0.38 && !isWhisper;
      tongueMesh.position.y = -0.042 - Math.max(0, mouthHeightSpring.value - 0.5) * 0.014;
    }

    smileCurve.visible = smileBlend > 0.02;
    if (smileCurve.visible) {
      curSmileRot = dampVal(
        curSmileRot,
        isSmug
          ? Math.PI + 0.2
          : isDizzy
            ? Math.PI * 0.86 + Math.sin(t * 5.2) * 0.1
            : wantsWink
              ? Math.PI + 0.06 + winkAmount * 0.08
              : Math.PI,
        10,
        dt,
      );
      curSmileSx = dampVal(
        curSmileSx,
        (isShy ? 0.78 : isHappy ? 1.16 : isSmug ? 0.92 : 1.0) + winkAmount * 0.08,
        10,
        dt,
      );
      curSmileSy = dampVal(
        curSmileSy,
        (isDizzy ? 0.45 : isHappy ? 1.16 : isShy ? 0.8 : 0.95) + winkAmount * 0.1,
        10,
        dt,
      );
      smileCurve.rotation.z = curSmileRot;
      smileCurve.scale.set(curSmileSx, Math.max(0.08, curSmileSy * smileBlend), 1);
    }

    // 7. Coffee prop animation
    const ps = Math.max(0, propScale.value);
    espressoGroup.visible = ps > 0.015;
    if (espressoGroup.visible) {
      espressoGroup.scale.setScalar(ps * 0.78);
      espressoGroup.position.y = -0.28 + Math.sin(t * 2.4) * 0.045;
      espressoGroup.rotation.y = Math.sin(t * 0.95) * 0.2 - 0.3;
      steamPuffs.forEach((puff, idx) => {
        const phase = (t * 0.78 + idx * 0.33) % 1;
        puff.position.y = 0.28 + phase * 0.52;
        puff.position.x = Math.sin(t * 2.2 + idx) * 0.05 + (idx - 1) * 0.04;
        const s = 0.58 + phase * 0.78;
        puff.scale.setScalar(s);
        (puff.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.44;
      });
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(renderFrame);

  return {
    setExpression: (expr) => { expression = expr; },
    setOutfit: (next) => { outfit = next; },
    setProp: (next) => { prop = next; },
    setTalking: (talking) => { isTalking = talking; },
    setSpeechTone: (tone) => { speechTone = tone; },
    setReadingProgress: (p) => { readProgress = Math.max(0, Math.min(1, p)); },
    setDarkMode: (dark) => { isDark = dark; },
    setFlightLean: (leanX, leanY) => {
      targetLeanX = Math.max(-1, Math.min(1, leanX));
      targetLeanY = Math.max(-1, Math.min(1, leanY));
    },
    lookToward: (nx, ny) => {
      targetGazeX = Math.max(-1, Math.min(1, nx));
      targetGazeY = Math.max(-1, Math.min(1, ny));
      lastPointerMoveAt = (performance.now() - startTime) / 1000;
    },
    hop: (strength = 1) => {
      liftSpring.velocity = 2.0 * strength;
      squashSpring.velocity = 1.65 * strength;
    },
    spin: (nextOutfit) => {
      isSpinning = true;
      spinElapsed = 0;
      outfitSwapped = false;
      pendingOutfit = nextOutfit ?? null;
      liftSpring.velocity = 1.8;
      squashSpring.velocity = 1.45;
    },
    dispose: () => {
      cancelAnimationFrame(rafId);
      blushTex.dispose();
      headGeo.dispose();
      chromeMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
