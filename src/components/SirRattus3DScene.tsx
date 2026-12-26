import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useQuestStore } from '../store';

export const SirRattus3DScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const scrollProgress = useQuestStore((s) => s.scrollProgress);
  const mousePos = useQuestStore((s) => s.mousePos);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.5, 6.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // Custom Woodcut Cross-Hatching Shader Material (Santioni Style)
    const hatchingVertexShader = `
      varying vec3 vNormal;
      varying vec3 vWorldPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `;

    const hatchingFragmentShader = `
      uniform vec3 uLightPos;
      uniform vec3 uBaseColor;
      uniform vec3 uHatchColor;
      uniform vec3 uPaperColor;
      uniform float uHatchTile;
      varying vec3 vNormal;
      varying vec3 vWorldPosition;

      void main() {
        vec3 lightDir = normalize(uLightPos - vWorldPosition);
        float NdotL = dot(vNormal, lightDir);
        float diffuse = clamp(NdotL * 0.5 + 0.5, 0.0, 1.0);

        // Screen-space crosshatching lines simulation
        vec2 screenUV = gl_FragCoord.xy * 0.12 * uHatchTile;
        float line1 = step(0.5, fract(screenUV.x + screenUV.y));
        float line2 = step(0.5, fract(screenUV.x - screenUV.y));

        vec3 color = mix(uPaperColor, uBaseColor, 0.8);

        // Midtone cross-hatching (first diagonal pass)
        if (diffuse < 0.65) {
          color = mix(color, uHatchColor, line1 * 0.5);
        }
        // Deep shadow cross-hatching (dense criss-cross)
        if (diffuse < 0.35) {
          color = mix(color, uHatchColor, max(line1, line2) * 0.75);
        }
        // Darkest rim ink
        if (diffuse < 0.15) {
          color = uHatchColor;
        }

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const lightPosUniform = { value: new THREE.Vector3(2, 4, 3) };

    const createHatchMaterial = (baseHex: number) => {
      return new THREE.ShaderMaterial({
        vertexShader: hatchingVertexShader,
        fragmentShader: hatchingFragmentShader,
        uniforms: {
          uLightPos: lightPosUniform,
          uBaseColor: { value: new THREE.Color(baseHex) },
          uHatchColor: { value: new THREE.Color(0x23201a) }, // Dark ink
          uPaperColor: { value: new THREE.Color(0xf3f1e9) }, // Santioni paper
          uHatchTile: { value: 1.0 },
        },
      });
    };

    const furMat = createHatchMaterial(0xf3f1e9); // White rat fur with paper tone
    const capeMat = createHatchMaterial(0xb0976a); // Weathered ochre cape
    const goldMat = new THREE.MeshBasicMaterial({ color: 0xf4c430 }); // Golden Earring
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0e0d0b }); // Black ink eye
    const stoneMat = createHatchMaterial(0xcbbba0); // Cellar flagstones

    // ==========================================
    // Build Procedural 3D Sir Rattus Character
    // ==========================================
    const rattus = new THREE.Group();

    // 1. Upright Torso (Egg-like rodent body matching sketch reference)
    const bodyGeo = new THREE.SphereGeometry(0.55, 24, 24);
    bodyGeo.scale(0.85, 1.35, 0.85);
    const bodyMesh = new THREE.Mesh(bodyGeo, furMat);
    bodyMesh.position.y = 0.2;
    rattus.add(bodyMesh);

    // 2. Weathered Ochre Cloak / Cape draped over shoulders
    const capeGeo = new THREE.ConeGeometry(0.75, 1.4, 16, 1, true, 0, Math.PI * 1.4);
    const capeMesh = new THREE.Mesh(capeGeo, capeMat);
    capeMesh.position.set(0, 0.25, -0.1);
    capeMesh.rotation.y = Math.PI * 0.8;
    rattus.add(capeMesh);

    // 3. Head & Snout (Pointed Renaissance rodent profile)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.95, 0.2);

    const skullGeo = new THREE.SphereGeometry(0.35, 20, 20);
    skullGeo.scale(0.8, 0.9, 1.2);
    const skullMesh = new THREE.Mesh(skullGeo, furMat);
    headGroup.add(skullMesh);

    const snoutGeo = new THREE.ConeGeometry(0.18, 0.45, 16);
    snoutGeo.rotateX(Math.PI / 2);
    const snoutMesh = new THREE.Mesh(snoutGeo, furMat);
    snoutMesh.position.set(0, -0.05, 0.4);
    headGroup.add(snoutMesh);

    // Nose Tip
    const noseGeo = new THREE.SphereGeometry(0.05, 12, 12);
    const noseMesh = new THREE.Mesh(noseGeo, eyeMat);
    noseMesh.position.set(0, -0.02, 0.62);
    headGroup.add(noseMesh);

    // Expressive Ink Eyes
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), eyeMat);
    eyeL.position.set(0.18, 0.08, 0.22);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), eyeMat);
    eyeR.position.set(-0.18, 0.08, 0.22);
    headGroup.add(eyeL, eyeR);

    // Rounded Rodent Ears
    const earGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.03, 16);
    earGeo.rotateX(Math.PI / 2);

    const earR = new THREE.Mesh(earGeo, furMat);
    earR.position.set(-0.24, 0.25, -0.05);
    earR.rotation.y = -0.3;

    const earL = new THREE.Mesh(earGeo, furMat);
    earL.position.set(0.24, 0.25, -0.05);
    earL.rotation.y = 0.3;

    // The Golden Hoop Earring in Left Ear
    const earringGeo = new THREE.TorusGeometry(0.08, 0.018, 12, 24);
    const earringMesh = new THREE.Mesh(earringGeo, goldMat);
    earringMesh.position.set(0.35, 0.22, -0.05);
    earringMesh.rotation.y = Math.PI / 2;
    headGroup.add(earR, earL, earringMesh);

    rattus.add(headGroup);

    // 4. Arms & Paws tucked against chest
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.35, 12), furMat);
    armL.position.set(0.32, 0.45, 0.32);
    armL.rotation.set(0.8, 0, -0.4);

    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.35, 12), furMat);
    armR.position.set(-0.32, 0.45, 0.32);
    armR.rotation.set(0.8, 0, 0.4);
    rattus.add(armL, armR);

    // 5. Legs & Walking Paws
    const legLGroup = new THREE.Group();
    legLGroup.position.set(0.24, -0.35, 0);
    const footL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.38), furMat);
    footL.position.set(0, -0.28, 0.1);
    legLGroup.add(footL);

    const legRGroup = new THREE.Group();
    legRGroup.position.set(-0.24, -0.35, 0);
    const footR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.38), furMat);
    footR.position.set(0, -0.28, 0.1);
    legRGroup.add(footR);

    rattus.add(legLGroup, legRGroup);

    // 6. Sinuous Rodent Tail
    const tailPoints = [];
    for (let i = 0; i < 8; i++) {
      tailPoints.push(new THREE.Vector3(0, -0.4 - i * 0.12, -0.3 - i * 0.22));
    }
    const tailCurve = new THREE.CatmullRomCurve3(tailPoints);
    const tailGeo = new THREE.TubeGeometry(tailCurve, 20, 0.04, 8, false);
    const tailMesh = new THREE.Mesh(tailGeo, furMat);
    rattus.add(tailMesh);

    scene.add(rattus);

    // Subterranean Cellar Floor
    const floorGeo = new THREE.PlaneGeometry(14, 14);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMesh = new THREE.Mesh(floorGeo, stoneMat);
    floorMesh.position.y = -0.75;
    scene.add(floorMesh);

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      const time = clock.getElapsedTime();

      // Mouse lantern light tracking
      const normX = (mousePos.x / window.innerWidth) * 2 - 1;
      const normY = -(mousePos.y / window.innerHeight) * 2 + 1;
      lightPosUniform.value.set(normX * 4, normY * 4 + 2, 4);

      // Walk cycle driven by scroll scrub
      const walkCycle = Math.sin(scrollProgress * Math.PI * 30 + time * 0.8);
      legLGroup.rotation.x = walkCycle * 0.6;
      legRGroup.rotation.x = -walkCycle * 0.6;

      // Vertical spine bobbing and cape sway
      rattus.position.y = -0.1 + Math.abs(walkCycle) * 0.08;
      capeMesh.rotation.z = Math.sin(time * 2 + scrollProgress * 20) * 0.15;

      // Sniffing / Head alert tilt
      headGroup.rotation.y = Math.sin(time * 1.5) * 0.15 + normX * 0.3;
      headGroup.rotation.x = Math.sin(time * 3) * 0.05 + Math.min(scrollProgress * 1.5, 0.4);

      // Subtle rotation as user scrolls through scene 1
      rattus.rotation.y = 0.25 + scrollProgress * Math.PI * 0.4;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      container.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, [scrollProgress, mousePos]);

  return <div ref={mountRef} className="absolute inset-0 pointer-events-none z-10" />;
};
