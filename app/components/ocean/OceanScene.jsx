"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { oceanState } from "./oceanState";

/* ---------------------------------------------------------------- shaders */

const waterVertexShader = /* glsl */ `
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vHeight;
  varying float vViewDist;

  float waveHeight(vec2 p) {
    float t = uTime;
    float h = 0.0;
    h += sin(p.x * 0.30 + t * 0.55) * 0.52;
    h += sin(p.y * 0.42 - t * 0.40) * 0.36;
    h += sin((p.x + p.y) * 0.19 + t * 0.32) * 0.42;
    h += sin(length(p - vec2(6.0, -8.0)) * 0.50 - t * 0.70) * 0.16;
    h += sin(p.x * 0.85 - p.y * 0.38 + t * 0.85) * 0.08;
    return h;
  }

  void main() {
    vec3 pos = position;
    float h = waveHeight(pos.xz);
    pos.y += h;

    float e = 0.42;
    float hx = waveHeight(pos.xz + vec2(e, 0.0));
    float hz = waveHeight(pos.xz + vec2(0.0, e));
    vec3 n = normalize(vec3(h - hx, e, h - hz));

    vec4 world = modelMatrix * vec4(pos, 1.0);
    vWorldPos = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * n);
    vHeight = h;

    vec4 mv = viewMatrix * world;
    vViewDist = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const waterFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uHorizon;
  uniform vec3 uFoam;
  uniform vec3 uSun;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vHeight;
  varying float vViewDist;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float facing = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - facing, 2.4);

    float crest = smoothstep(0.25, 1.45, vHeight);
    vec3 color = mix(uDeep, uShallow, 0.18 + crest * 0.62);
    color = mix(color, uHorizon, fresnel * 0.65);

    vec3 lightDir = normalize(vec3(-0.40, 0.32, -0.86));
    vec3 halfDir = normalize(lightDir + V);
    float specular = pow(max(dot(N, halfDir), 0.0), 120.0);
    float sheen = pow(max(dot(N, halfDir), 0.0), 14.0);
    color += uSun * (specular * 1.05 + sheen * 0.16);

    float ripple = sin(vWorldPos.x * 2.4 + uTime * 0.8) * sin(vWorldPos.z * 1.9 - uTime * 0.55);
    float foam = smoothstep(0.62, 0.95, crest * 0.9 + ripple * 0.16 + fresnel * 0.28);
    color = mix(color, uFoam, foam * 0.42);

    float caustic = pow(max(0.0, sin(vWorldPos.x * 1.6 + uTime * 0.5) * sin(vWorldPos.z * 1.3 - uTime * 0.42)), 8.0);
    color += uSun * caustic * 0.05;

    float fog = smoothstep(18.0, 54.0, vViewDist);
    color = mix(color, uHorizon, fog * 0.92);

    color = mix(color, uDeep * 0.72, uScroll * 0.45);

    gl_FragColor = vec4(color, 1.0);
  }
`;

const particleVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;

  uniform float uTime;
  uniform float uScroll;
  uniform float uSway;
  uniform float uHeight;
  uniform float uSizeScale;

  varying float vAlpha;

  void main() {
    vec3 p = position;
    float rise = uTime * 0.16 * aSpeed + uScroll * 4.5 * aSpeed;
    p.y = mod(p.y + rise, uHeight);
    p.x += sin(uTime * 0.18 * aSpeed + aPhase) * uSway;
    p.z += cos(uTime * 0.12 * aSpeed + aPhase * 1.7) * uSway * 0.7 - uScroll * 1.8 * aSpeed;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float dist = max(-mv.z, 0.5);
    gl_PointSize = min(aSize * (uSizeScale / dist), 36.0);
    vAlpha = smoothstep(0.0, 1.6, p.y) * (1.0 - smoothstep(uHeight * 0.72, uHeight, p.y));
  }
`;

const particleFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vAlpha;

  void main() {
    vec2 q = gl_PointCoord - vec2(0.5);
    float d = length(q);
    if (d > 0.5) discard;
    float alpha = 1.0 - smoothstep(0.05, 0.5, d);
    gl_FragColor = vec4(uColor, alpha * vAlpha * uOpacity);
  }
`;

const rayVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const rayFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;

  varying vec2 vUv;

  void main() {
    float edge = smoothstep(0.0, 0.26, vUv.x) * (1.0 - smoothstep(0.74, 1.0, vUv.x));
    float fadeTop = smoothstep(0.0, 0.22, vUv.y);
    float fadeBottom = 1.0 - smoothstep(0.35, 1.0, vUv.y);
    float shimmer = 0.78 + 0.22 * sin(uTime * 0.45 + vUv.y * 5.5 + vUv.x * 3.0);
    float alpha = edge * fadeTop * fadeBottom * shimmer * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const glowFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;

  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * vec2(1.0, 2.2);
    float halo = 1.0 - smoothstep(0.0, 0.5, length(p));
    halo = pow(halo, 2.0);
    float pulse = 0.92 + 0.08 * sin(uTime * 0.35);
    gl_FragColor = vec4(uColor, halo * uOpacity * pulse);
  }
`;

/* --------------------------------------------------------------- helpers */

const RAY_CONFIG = [
  { position: [-13, 7.5, -31], rotation: [-0.06, 0.12, 0.34], size: [7, 26], opacity: 0.1 },
  { position: [-6, 8.5, -35], rotation: [0.04, -0.08, 0.22], size: [9, 30], opacity: 0.12 },
  { position: [2, 7, -29], rotation: [-0.02, 0.06, -0.16], size: [6, 24], opacity: 0.09 },
  { position: [10, 9, -36], rotation: [0.05, -0.1, -0.3], size: [8, 28], opacity: 0.11 },
  { position: [18, 7.5, -32], rotation: [0, 0.08, -0.4], size: [6, 22], opacity: 0.08 },
];

const RAY_COLOR = new THREE.Vector3(0.62, 0.9, 1.0);
const FAR_PARTICLE_COLOR = new THREE.Vector3(0.72, 0.92, 1.0);
const NEAR_PARTICLE_COLOR = new THREE.Vector3(0.82, 0.96, 1.0);

function buildParticles({ count, x, y, z, minSize, maxSize, height, opacity, sway, color }) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = x[0] + Math.random() * (x[1] - x[0]);
    positions[i * 3 + 1] = Math.random() * height;
    positions[i * 3 + 2] = z[0] + Math.random() * (z[1] - z[0]);
    sizes[i] = minSize + Math.random() * (maxSize - minSize);
    speeds[i] = 0.4 + Math.random() * 0.9;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const uniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uSway: { value: sway },
    uHeight: { value: height },
    uSizeScale: { value: 90 },
    uColor: { value: color },
    uOpacity: { value: opacity },
  };

  return { geometry, uniforms };
}

/* ----------------------------------------------------------------- scene */

export default function OceanScene() {
  const isNarrow = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches,
    []
  );

  const waterMaterial = useRef(null);
  const farMaterial = useRef(null);
  const nearMaterial = useRef(null);
  const glowMaterial = useRef(null);
  const rayMaterials = useRef([]);
  const farGroup = useRef(null);
  const nearGroup = useRef(null);
  const rayGroup = useRef(null);

  const clock = useRef(0);
  const smoothPointer = useRef({ x: 0, y: 0 });
  const lookTarget = useRef(new THREE.Vector3(0, 1.3, -24));

  const waterGeometry = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(180, 130, isNarrow ? 100 : 188, isNarrow ? 64 : 118);
    geometry.rotateX(-Math.PI / 2);
    return geometry;
  }, [isNarrow]);

  const waterUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uDeep: { value: new THREE.Vector3(0.012, 0.11, 0.2) },
      uShallow: { value: new THREE.Vector3(0.035, 0.33, 0.46) },
      uHorizon: { value: new THREE.Vector3(0.039, 0.28, 0.42) },
      uFoam: { value: new THREE.Vector3(0.8, 0.95, 1.0) },
      uSun: { value: new THREE.Vector3(0.72, 0.93, 1.0) },
    }),
    []
  );

  const farParticles = useMemo(
    () =>
      buildParticles({
        count: isNarrow ? 220 : 620,
        x: [-36, 36],
        y: [0.2, 15],
        z: [-42, 2],
        minSize: 1.1,
        maxSize: 2.6,
        height: 15,
        opacity: 0.55,
        sway: 1.1,
        color: FAR_PARTICLE_COLOR,
      }),
    [isNarrow]
  );

  const nearParticles = useMemo(
    () =>
      buildParticles({
        count: isNarrow ? 22 : 48,
        x: [-9, 9],
        y: [0.4, 8],
        z: [-7, 5],
        minSize: 2.4,
        maxSize: 5.2,
        height: 8,
        opacity: 0.2,
        sway: 0.7,
        color: NEAR_PARTICLE_COLOR,
      }),
    [isNarrow]
  );

  const rayUniforms = useMemo(
    () =>
      RAY_CONFIG.map((ray) => ({
        uTime: { value: 0 },
        uOpacity: { value: ray.opacity },
        uColor: { value: RAY_COLOR },
      })),
    []
  );

  const glowUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0.34 },
      uColor: { value: new THREE.Vector3(0.66, 0.9, 1.0) },
    }),
    []
  );

  useEffect(
    () => () => {
      waterGeometry.dispose();
      farParticles.geometry.dispose();
      nearParticles.geometry.dispose();
    },
    [waterGeometry, farParticles, nearParticles]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const settle = 1 - Math.exp(-dt * 3.6);
    clock.current += dt;

    oceanState.depth += (oceanState.target - oceanState.depth) * settle;
    const progress = oceanState.depth;
    const t = clock.current;

    smoothPointer.current.x += (oceanState.pointerX - smoothPointer.current.x) * (1 - Math.exp(-dt * 2.2));
    smoothPointer.current.y += (oceanState.pointerY - smoothPointer.current.y) * (1 - Math.exp(-dt * 2.2));

    if (waterMaterial.current) {
      waterMaterial.current.uniforms.uTime.value = t;
      waterMaterial.current.uniforms.uScroll.value = progress;
    }

    if (farMaterial.current) {
      farMaterial.current.uniforms.uTime.value = t;
      farMaterial.current.uniforms.uScroll.value = progress;
    }

    if (nearMaterial.current) {
      nearMaterial.current.uniforms.uTime.value = t;
      nearMaterial.current.uniforms.uScroll.value = progress;
    }

    if (glowMaterial.current) {
      glowMaterial.current.uniforms.uTime.value = t;
      glowMaterial.current.uniforms.uOpacity.value = 0.34 - progress * 0.08;
    }

    rayMaterials.current.forEach((material, index) => {
      if (!material) return;
      material.uniforms.uTime.value = t + index * 1.7;
      material.uniforms.uOpacity.value = RAY_CONFIG[index].opacity * (1 - progress * 0.4);
    });

    const camera = state.camera;
    const px = smoothPointer.current.x;
    const py = smoothPointer.current.y;

    camera.position.x += (px * 0.6 - camera.position.x) * settle;
    camera.position.y += (2.9 - progress * 1.0 - py * 0.16 - camera.position.y) * settle;
    camera.position.z += (9.1 - progress * 2.2 - camera.position.z) * settle;

    lookTarget.current.set(px * 0.35, 1.3 - progress * 2.1 - py * 0.06, -24 + progress * 3.5);
    camera.lookAt(lookTarget.current);

    if (farGroup.current) {
      farGroup.current.position.z = progress * 2.2;
      farGroup.current.position.y = progress * 0.5;
    }

    if (nearGroup.current) {
      nearGroup.current.position.z = progress * 4.0;
      nearGroup.current.position.y = progress * 0.3;
    }

    if (rayGroup.current) {
      rayGroup.current.position.y = -progress * 1.4;
      rayGroup.current.position.z = progress * 2.6;
    }
  });

  return (
    <>
      <mesh geometry={waterGeometry} position={[0, -1.0, -10]} frustumCulled={false}>
        <shaderMaterial
          ref={waterMaterial}
          uniforms={waterUniforms}
          vertexShader={waterVertexShader}
          fragmentShader={waterFragmentShader}
        />
      </mesh>

      <mesh position={[0, 2.4, -48]} renderOrder={1}>
        <planeGeometry args={[48, 17]} />
        <shaderMaterial
          ref={glowMaterial}
          uniforms={glowUniforms}
          vertexShader={rayVertexShader}
          fragmentShader={glowFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <group ref={rayGroup}>
        {RAY_CONFIG.map((ray, index) => (
          <mesh
            key={`ray-${index}`}
            position={ray.position}
            rotation={ray.rotation}
            renderOrder={1}
          >
            <planeGeometry args={ray.size} />
            <shaderMaterial
              ref={(material) => {
                rayMaterials.current[index] = material;
              }}
              uniforms={rayUniforms[index]}
              vertexShader={rayVertexShader}
              fragmentShader={rayFragmentShader}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      <group ref={farGroup}>
        <points geometry={farParticles.geometry} renderOrder={2}>
          <shaderMaterial
            ref={farMaterial}
            uniforms={farParticles.uniforms}
            vertexShader={particleVertexShader}
            fragmentShader={particleFragmentShader}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      <group ref={nearGroup}>
        <points geometry={nearParticles.geometry} renderOrder={3}>
          <shaderMaterial
            ref={nearMaterial}
            uniforms={nearParticles.uniforms}
            vertexShader={particleVertexShader}
            fragmentShader={particleFragmentShader}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </>
  );
}
