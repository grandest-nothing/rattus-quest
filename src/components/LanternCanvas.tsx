import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useQuestStore } from '../store';

export const LanternCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const setMousePos = useQuestStore((s) => s.setMousePos);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const mouse = new THREE.Vector2(0.5, 0.5);
    const targetMouse = new THREE.Vector2(0.5, 0.5);

    // Fragment shader mapped with exact Santioni color uniforms
    const fragmentShader = `
      uniform vec2 u_mouse;
      uniform vec2 u_resolution;
      uniform float u_time;

      // Color 1: Paper background (#f3f1e9)
      const vec3 uColor1 = vec3(0.9529, 0.9451, 0.9137);
      // Color 2: Robe Ochre (#b0976a)
      const vec3 uColor2 = vec3(0.6902, 0.5922, 0.4157);
      // Color 3: Ink Hatching (#3c3c3c)
      const vec3 uColor3 = vec3(0.2353, 0.2353, 0.2353);
      // Dark base (#0e0d0b)
      const vec3 uDarkInk = vec3(0.0549, 0.0510, 0.0431);

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec2 st = gl_FragCoord.xy / u_resolution.xy;
        st.y = 1.0 - st.y;

        float aspect = u_resolution.x / u_resolution.y;
        vec2 m = u_mouse;
        vec2 uv = st;
        uv.x *= aspect;
        m.x *= aspect;

        float dist = distance(uv, m);
        float flicker = sin(u_time * 6.0) * 0.012 + cos(u_time * 11.0) * 0.008;
        float radius = 0.28 + flicker;
        float light = smoothstep(radius, 0.015, dist);

        // Simulated lines texture tile (uLinesTile: 4.5)
        float linesPattern = sin((gl_FragCoord.x + gl_FragCoord.y) * 0.45);
        float hatching = smoothstep(-0.2, 0.8, linesPattern);

        // Perlin grain noise
        float grain = (hash(gl_FragCoord.xy + u_time * 0.01) - 0.5) * 0.06;

        vec3 litPaper = mix(uColor1, uColor2, 0.15);
        litPaper = mix(litPaper, uColor3, hatching * 0.22);

        vec3 finalColor = mix(uDarkInk, litPaper, light * 0.38);
        finalColor += grain * (0.15 + light * 0.25);

        gl_FragColor = vec4(finalColor, 0.45);
      }
    `;

    const vertexShader = `
      void main() {
        gl_Position = vec4(position, 1.0);
      }
    `;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        u_mouse: { value: mouse },
        u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        u_time: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const handlePointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX / window.innerWidth;
      targetMouse.y = e.clientY / window.innerHeight;
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    const handleResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      material.uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('resize', handleResize);

    let animationId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      mouse.lerp(targetMouse, 0.08);
      material.uniforms.u_mouse.value.copy(mouse);
      material.uniforms.u_time.value = clock.getElapsedTime();

      renderer.render(scene, camera);
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      container.removeChild(renderer.domElement);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [setMousePos]);

  return <div ref={mountRef} className="fixed inset-0 pointer-events-none z-20" />;
};
