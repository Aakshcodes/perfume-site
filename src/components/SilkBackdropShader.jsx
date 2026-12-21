import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useInView } from "../hooks/useInView";
import { scrollState } from "./SmoothScroll";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScrollVel;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uAccent;
  uniform float uGrain;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.2;
    float t = uTime * 0.14;
    float vel = clamp(uScrollVel * 0.015, -0.65, 0.65);

    vec2 q = vec2(
      fbm(uv + vec2(t, -t * 0.6)),
      fbm(uv + vec2(5.2, 1.3) + vec2(-t * 0.7, t * 0.4))
    );
    vec2 r = vec2(
      fbm(uv + 1.9 * q + uMouse * 0.35 + vec2(0.0, vel * 0.45)),
      fbm(uv + 1.7 * q + vec2(1.7, 9.2) - uMouse * 0.25)
    );

    float silk = smoothstep(0.18, 0.90, fbm(uv + 1.45 * r));
    vec3 col = mix(uColorA, uColorB, silk);

    // Soft specular caustic ribbon
    float caustic = pow(clamp(silk, 0.0, 1.0), 4.0);
    col += uAccent * caustic * 0.24;

    // Subtle anti-banding film grain dither
    float grain = (hash(vUv * 512.0 + fract(uTime)) - 0.5) * uGrain;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function SilkPlane({ colorA, colorB, accent, grain }) {
  const matRef = useRef();
  const mouseRef = useRef(new THREE.Vector2(0, 0));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScrollVel: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uAccent: { value: new THREE.Color(accent) },
      uGrain: { value: grain },
    }),
    [colorA, colorB, accent, grain]
  );

  useFrame((state, delta) => {
    const m = matRef.current;
    if (!m) return;
    const dt = Math.min(delta, 0.05);
    m.uniforms.uTime.value += dt;
    const pointerAlpha = 1 - Math.exp(-4.0 * dt);
    const velAlpha = 1 - Math.exp(-6.0 * dt);
    mouseRef.current.x += (state.pointer.x - mouseRef.current.x) * pointerAlpha;
    mouseRef.current.y += (state.pointer.y - mouseRef.current.y) * pointerAlpha;
    m.uniforms.uMouse.value.copy(mouseRef.current);
    m.uniforms.uScrollVel.value += (scrollState.velocity - m.uniforms.uScrollVel.value) * velAlpha;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

export function SilkBackdropShader({
  colorA = "#eae7e1",
  colorB = "#d8d1c9",
  accent = "#c2296e",
  grain = 0.018,
  className = "",
}) {
  const [wrapRef, inView] = useInView("260px 0px");

  return (
    <div
      ref={wrapRef}
      className={`silk-shader-bg ${className}`}
      style={{
        background: `linear-gradient(135deg, ${colorA} 0%, ${colorB} 100%)`,
      }}
      aria-hidden="true"
    >
      {inView && (
        <Canvas
          frameloop="always"
          dpr={[1, 1]}
          gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
        >
          <SilkPlane colorA={colorA} colorB={colorB} accent={accent} grain={grain} />
        </Canvas>
      )}
    </div>
  );
}
