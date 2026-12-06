"use client";

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * A procedural eye in WebGL: no textures, everything is drawn in the fragment shader.
 * - Follows the pointer; makes small saccades when the pointer is idle.
 * - Pupil dilates in dark mode and constricts when a `eye:light` event fires (CTA hover).
 * - Static frame under prefers-reduced-motion; pauses when off screen or the tab is hidden.
 * Shader colours are physical (iris pigment), so they live here rather than in design tokens.
 */

const vertexShader = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uPupil;
  uniform vec3 uLight;
  uniform vec3 uIrisInner;
  uniform vec3 uIrisOuter;
  varying vec3 vPos;
  varying vec3 vNormalW;
  varying vec3 vViewDir;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec3 p = normalize(vPos);
    float ang = acos(clamp(p.z, -1.0, 1.0));   // 0 at the front of the eye
    float r = ang / 0.52;                       // 1.0 at the limbus
    float theta = atan(p.y, p.x);
    // Seamless angular coordinate for noise (avoids a seam at theta = ±PI).
    vec2 ring = vec2(cos(theta), sin(theta));

    // Sclera: warm white, faint vessels away from the cornea, darker toward the back.
    vec3 sclera = vec3(0.955, 0.94, 0.915);
    float vessels = smoothstep(0.58, 0.82, fbm(ring * 5.0 + vec2(ang * 7.0, 0.0)));
    vessels *= smoothstep(1.15, 2.4, r) * (1.0 - smoothstep(3.6, 5.0, r));
    sclera = mix(sclera, vec3(0.80, 0.42, 0.40), vessels * 0.28);
    sclera *= mix(1.0, 0.82, smoothstep(1.3, 3.2, r));

    // Iris: radial fibres, collarette, limbal ring.
    float fibres = fbm(ring * 14.0 + vec2(r * 3.2, 0.0));
    float streaks = noise(ring * 46.0 + vec2(r * 1.5, 0.0));
    vec3 iris = mix(uIrisInner, uIrisOuter, smoothstep(0.2, 0.95, r));
    iris *= 0.62 + 0.7 * fibres;
    iris *= 0.86 + 0.28 * streaks;
    float collarette = exp(-pow((r - (uPupil + 0.2)) * 9.0, 2.0));
    iris += vec3(0.16, 0.11, 0.05) * collarette;
    iris *= mix(1.0, 0.28, smoothstep(0.8, 1.0, r));

    float pupilEdge = uPupil + 0.025 * (noise(ring * 6.0 + uTime * 0.15) - 0.5);
    vec3 col = sclera;
    col = mix(col, iris, 1.0 - smoothstep(0.985, 1.05, r));
    col = mix(col, vec3(0.015, 0.012, 0.012), 1.0 - smoothstep(pupilEdge - 0.012, pupilEdge + 0.012, r));

    // Lighting: soft diffuse, sharp corneal highlight, rim falloff.
    vec3 n = normalize(vNormalW);
    float diffuse = clamp(dot(n, uLight), 0.0, 1.0) * 0.5 + 0.55;
    col *= diffuse;
    vec3 h = normalize(uLight + vViewDir);
    float nh = max(dot(n, h), 0.0);
    float cornea = 1.0 - smoothstep(1.0, 1.25, r);
    col += pow(nh, 220.0) * 1.6 * mix(0.35, 1.0, cornea) + pow(nh, 20.0) * 0.06;
    float rim = 1.0 - max(dot(n, vViewDir), 0.0);
    col *= 1.0 - 0.45 * pow(rim, 2.5);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const PUPIL_LIGHT = 0.3;
const PUPIL_DARK = 0.44;
const PUPIL_BRIGHT = 0.2;

export default function EyeModel({ className = '' }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setFailed(true);
      return;
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(0, 0, 4.3);

    const isDark = () => document.documentElement.classList.contains('dark');
    const uniforms = {
      uTime: { value: 0 },
      uPupil: { value: isDark() ? PUPIL_DARK : PUPIL_LIGHT },
      uLight: { value: new THREE.Vector3(-0.55, 0.7, 1).normalize() },
      uIrisInner: { value: new THREE.Color(0.62, 0.4, 0.17) },
      uIrisOuter: { value: new THREE.Color(0.24, 0.13, 0.06) },
    };
    const geometry = new THREE.SphereGeometry(1, 128, 96);
    const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader });
    const eye = new THREE.Mesh(geometry, material);
    scene.add(eye);

    const resize = () => {
      const size = Math.max(1, Math.min(mount.clientWidth, mount.clientHeight || mount.clientWidth));
      renderer.setSize(size, size, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // Gaze state
    const target = { x: -0.18, y: 0.08 };
    const gaze = { x: target.x, y: target.y };
    let lastPointer = 0;
    let nextSaccade = 0;
    let pupilTarget = uniforms.uPupil.value;
    let lightOn = false;

    const onPointer = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (window.innerWidth * 0.55);
      const dy = (e.clientY - cy) / (window.innerHeight * 0.55);
      target.x = THREE.MathUtils.clamp(dx, -1, 1) * 0.55;
      target.y = THREE.MathUtils.clamp(dy, -1, 1) * 0.4;
      lastPointer = performance.now();
    };
    const onLight = (e: Event) => {
      lightOn = Boolean((e as CustomEvent<boolean>).detail);
    };

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) loop();
    });
    io.observe(mount);

    let raf = 0;
    const clock = new THREE.Clock();
    const render = () => {
      eye.rotation.y = gaze.x;
      eye.rotation.x = gaze.y;
      renderer.render(scene, camera);
    };

    function loop() {
      cancelAnimationFrame(raf);
      if (!visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const dt = Math.min(clock.getDelta(), 0.05);
      uniforms.uTime.value += dt;

      // Idle: small saccades around the centre.
      if (now - lastPointer > 2500 && now > nextSaccade) {
        target.x = (Math.random() - 0.5) * 0.6;
        target.y = (Math.random() - 0.5) * 0.3;
        nextSaccade = now + 1200 + Math.random() * 2200;
      }
      // Fast approach like a real saccade, then hold.
      const k = 1 - Math.pow(0.0001, dt);
      gaze.x += (target.x - gaze.x) * k;
      gaze.y += (target.y - gaze.y) * k;

      pupilTarget = lightOn ? PUPIL_BRIGHT : isDark() ? PUPIL_DARK : PUPIL_LIGHT;
      uniforms.uPupil.value += (pupilTarget - uniforms.uPupil.value) * (1 - Math.pow(0.02, dt));
      render();
    }

    const onVisibility = () => { if (!document.hidden) { clock.getDelta(); loop(); } };

    if (reduceMotion) {
      render();
    } else {
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('eye:light', onLight);
      document.addEventListener('visibilitychange', onVisibility);
      loop();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('eye:light', onLight);
      document.removeEventListener('visibilitychange', onVisibility);
      io.disconnect();
      ro.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={mountRef} className={`aspect-square w-full ${className}`}>
      {failed && <div className="h-full w-full rounded-full border border-border" aria-hidden="true" />}
    </div>
  );
}
