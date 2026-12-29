"use client";

import React, { useEffect, useRef } from "react";

const CARD_VERTEX = `#version 300 es
layout(location = 0) in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

/**
 * Upgraded MetallicPaint liquid-chrome shader:
 * - Straight-edged rounded-3xl rectangle filling the container -> circular orb via u_morph
 * - Smooth crease-free 3D bevel normals (no 45-degree diagonal dents)
 * - Silky, high-refresh-rate (90/120fps) animation timing
 */
const CARD_FRAGMENT = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_light;
uniform vec2 u_tilt;
uniform float u_morph;

#define PI 3.14159265358979323846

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

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float mapSDF(vec2 p, float aspect, float morph) {
  // Fills full container width with straight edges and rounded-3xl corners
  float halfW = mix(0.49 * aspect, 0.46, morph);
  float halfH = mix(0.495, 0.46, morph);
  float corner = mix(0.068, 0.46, morph);
  float dBox = sdRoundedBox(p, vec2(halfW, halfH), corner);
  float dCircle = length(p) - 0.46;
  return mix(dBox, dCircle, morph);
}

void main() {
  const float firstFrameOffset = 2.8;
  float t = 0.22 * (u_time + firstFrameOffset);

  vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  float sdf = mapSDF(p, aspect, u_morph);

  float aa = 1.4 / max(min(u_resolution.x, u_resolution.y), 1.0);
  float alpha = 1.0 - smoothstep(-aa, aa, sdf);
  if (alpha < 0.002) {
    fragColor = vec4(0.0);
    return;
  }

  float halfW = mix(0.49 * aspect, 0.46, u_morph);
  float halfH = mix(0.495, 0.46, u_morph);
  float maxDepth = max(0.01, min(halfW, halfH));
  float depth = clamp(1.0 - clamp(-sdf / maxDepth, 0.0, 1.0), 0.0, 1.0);

  // Smooth bevel normal using a wide sample + soft radial blend to eliminate 45-degree diagonal dents
  float eps = 0.045;
  float dx = mapSDF(p + vec2(eps, 0.0), aspect, u_morph) - mapSDF(p - vec2(eps, 0.0), aspect, u_morph);
  float dy = mapSDF(p + vec2(0.0, eps), aspect, u_morph) - mapSDF(p - vec2(0.0, eps), aspect, u_morph);
  vec2 rawGrad = vec2(dx, dy);
  vec2 radialGrad = normalize(p / vec2(max(halfW, 0.01), max(halfH, 0.01)) + 1e-5);
  vec2 grad2D = normalize(mix(radialGrad, normalize(rawGrad + 1e-5), smoothstep(0.62, 0.96, depth)));

  float bevelSlope = smoothstep(0.68, 1.0, depth);
  vec3 normal = normalize(vec3(grad2D * bevelSlope * 0.9, 1.0));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  float fresnel = pow(clamp(1.0 - dot(normal, viewDir), 0.0, 1.0), 3.0);

  // Interior depth for rim darkening (0 center -> 1 rim)
  float edge = pow(depth, 1.8);

  // Subtle low-frequency liquid flow (no diagonal stripes or pinch seams)
  vec2 flowUV = (uv - 0.5) * 1.45;
  float n1 = snoise(flowUV + vec2(t * 0.22, -t * 0.16));
  float n2 = snoise(flowUV * 0.85 - vec2(t * 0.14, t * 0.19) + n1 * 0.28);
  vec2 warp = vec2(n1, n2) * 0.065;
  vec2 luv = uv + warp - u_tilt * vec2(0.08, -0.06);

  // Studio liquid-mercury base: smooth velvety slate-to-obsidian body
  vec3 baseDark = mix(vec3(0.06, 0.075, 0.105), vec3(0.11, 0.125, 0.165), smoothstep(0.0, 1.0, luv.y));
  vec3 col = mix(baseDark, vec3(0.19, 0.21, 0.26), smoothstep(0.85, 0.0, luv.x) * 0.68);

  // Broad softbox specular highlight (warm silver-ivory glow upper-right)
  vec2 keyPos = vec2(0.68 - u_tilt.x * 0.12, 0.28 + u_tilt.y * 0.08);
  float keyGlow = smoothstep(0.56, 0.0, length((luv - keyPos) * vec2(0.85, 1.25)));
  col = mix(col, vec3(0.95, 0.96, 0.985), pow(keyGlow, 1.65) * 0.92);

  // Soft liquid-silver side reflection (left edge vertical satin bloom)
  float leftPool = smoothstep(0.46, 0.0, abs(luv.x - 0.08)) * smoothstep(0.02, 0.92, luv.y);
  col = mix(col, vec3(0.86, 0.89, 0.94), leftPool * 0.62);

  // Delicate warm-amber / cool-blue chromatic bloom anchored smoothly near bottom-left
  vec2 bloomPos = vec2(0.24 + u_tilt.x * 0.08, 0.84 - u_tilt.y * 0.06);
  float bloomDist = length((luv - bloomPos) * vec2(1.0, 1.15));
  float outerHalo = smoothstep(0.42, 0.12, bloomDist) * (1.0 - smoothstep(0.18, 0.02, bloomDist));
  float innerGlow = smoothstep(0.22, 0.0, bloomDist);
  col = mix(col, vec3(0.24, 0.50, 0.92), outerHalo * 0.52);
  col = mix(col, vec3(0.98, 0.78, 0.44), innerGlow * 0.44);

  // Broad satin sheen across the top curvature
  float topSheen = smoothstep(0.44, 0.0, luv.y) * smoothstep(0.75, 0.1, abs(luv.x - 0.42));
  col += vec3(0.16, 0.18, 0.22) * topSheen * 0.45;

  // When morphing into Buddy (u_morph -> 1), brighten smoothly into pure liquid chrome orb
  vec2 cPos = (uv - 0.5) * 2.0;
  float sphereDome = clamp(1.0 - dot(cPos, cPos), 0.0, 1.0);
  float sphereN = sqrt(sphereDome);
  vec2 orbUV = uv - u_tilt * vec2(0.12, -0.09);
  float orbKey = smoothstep(0.9, 0.0, length(orbUV - vec2(0.36, 0.30)));
  vec3 orbCol = mix(vec3(0.42, 0.46, 0.54), vec3(0.96, 0.97, 0.99), orbKey * 0.82 + sphereN * 0.35);
  col = mix(col, orbCol, smoothstep(0.15, 0.95, u_morph));

  // Tilt-reactive soft bevel specular
  vec3 lightDir = normalize(vec3(-0.45 + u_tilt.x * 0.55, -0.55 - u_tilt.y * 0.55, 1.0));
  vec3 halfVec = normalize(lightDir + viewDir);
  float spec = pow(max(dot(normal, halfVec), 0.0), 28.0);
  col += vec3(0.96, 0.98, 1.0) * spec * (0.18 + 0.14 * bevelSlope);

  // Clean subtle Fresnel rim highlight
  float fresnelStrength = mix(0.28, 0.16, u_light);
  col = mix(col, vec3(0.92, 0.95, 1.0), fresnel * fresnelStrength);

  // Delicate inner glass catchlight along the top-left perimeter
  float edgeLine = smoothstep(0.90, 0.975, depth) * (1.0 - smoothstep(0.975, 1.0, depth));
  float topLeftMask = clamp(dot(grad2D, normalize(vec2(-0.68, -0.72))), 0.0, 1.0);
  col += vec3(1.0) * edgeLine * topLeftMask * mix(0.34, 0.18, u_light);

  // Refined soft rim darkening on light backgrounds
  float rim = smoothstep(0.80, 1.0, edge) * u_light;
  col *= 1.0 - rim * 0.36;

  // Smooth highlight rolloff + film dither to prevent gradient banding
  col = clamp(col, 0.0, 1.0);
  col = mix(col, smoothstep(0.0, 1.0, col), 0.12);
  col += (1.0 / 256.0) * (fract(sin(dot(0.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - 0.5);

  fragColor = vec4(col * alpha, alpha);
}`;

interface MetallicCardCanvasProps {
  /** 0 = straight-edged rounded-3xl metallic card, 1 = circular chrome orb matching Buddy */
  morph: number;
  tiltX: number;
  tiltY: number;
  className?: string;
}

const compileShader = (
  gl: WebGL2RenderingContext,
  type: number,
  src: string,
) => {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error("MetallicCardCanvas shader error:", gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
};

export default function MetallicCardCanvas({
  morph,
  tiltX,
  tiltY,
  className = "",
}: MetallicCardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ morph, tiltX, tiltY });

  useEffect(() => {
    propsRef.current = { morph, tiltX, tiltY };
  }, [morph, tiltX, tiltY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: "high-performance",
      desynchronized: true,
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, CARD_VERTEX);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, CARD_FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      if (program) gl.deleteProgram(program);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);
    const uRes = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uLight = gl.getUniformLocation(program, "u_light");
    const uTilt = gl.getUniformLocation(program, "u_tilt");
    const uMorph = gl.getUniformLocation(program, "u_morph");

    const vao = gl.createVertexArray();
    const buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    let rafId = 0;
    let curTiltX = 0;
    let curTiltY = 0;
    let curMorph = propsRef.current.morph;
    let curLight = document.documentElement.classList.contains("dark") ? 0 : 1;
    let lastTime = performance.now();
    let elapsed = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.033);
      lastTime = now;
      elapsed += dt;

      const isDark = document.documentElement.classList.contains("dark");
      const kTilt = 1 - Math.exp(-10 * dt);
      const kMorph = 1 - Math.exp(-7.5 * dt);
      curTiltX += (propsRef.current.tiltX - curTiltX) * kTilt;
      curTiltY += (propsRef.current.tiltY - curTiltY) * kTilt;
      curMorph += (propsRef.current.morph - curMorph) * kMorph;
      curLight += ((isDark ? 0 : 1) - curLight) * kTilt;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uLight, curLight);
      gl.uniform2f(uTilt, curTiltX, curTiltY);
      gl.uniform1f(uMorph, curMorph);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-full w-full will-change-transform ${className}`.trim()}
    />
  );
}
