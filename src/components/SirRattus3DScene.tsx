import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useQuestStore } from '../store';
import { RATTUS_WALK_WEBP, RATTUS_STAND_WEBP } from '../assets/rattusData';

export const SirRattus3DScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const scrollProgress = useQuestStore((s) => s.scrollProgress);
  const mousePos = useQuestStore((s) => s.mousePos);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 5.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();
    const walkTex = loader.load(RATTUS_WALK_WEBP);
    const standTex = loader.load(RATTUS_STAND_WEBP);

    walkTex.minFilter = THREE.LinearFilter;
    standTex.minFilter = THREE.LinearFilter;

    // 3D Master Sketch Plane
    const geo = new THREE.PlaneGeometry(3.2, 3.2);
    const mat = new THREE.MeshBasicMaterial({
      map: walkTex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ratMesh = new THREE.Mesh(geo, mat);
    ratMesh.position.set(0.1, -0.1, 0);
    scene.add(ratMesh);

    // Floor contact shadow with woodcut ink stipple
    const shadowGeo = new THREE.PlaneGeometry(2.4, 0.5);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0e0d0b,
      transparent: true,
      opacity: 0.35,
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.position.set(0, -1.25, 0);
    scene.add(shadow);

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

      const normX = (mousePos.x / window.innerWidth) * 2 - 1;
      const normY = -(mousePos.y / window.innerHeight) * 2 + 1;

      // Scroll scrubbing walk cycle
      const walkFactor = Math.sin(scrollProgress * Math.PI * 30 + time * 1.5);

      // Blend between standing pose and walking stride as user scrolls
      if (Math.abs(walkFactor) > 0.4) {
        mat.map = walkTex;
      } else {
        mat.map = standTex;
      }

      // 3D Parallax Tilt matching mouse pointer and scroll
      ratMesh.position.x = 0.1 + Math.sin(scrollProgress * Math.PI * 4) * 0.4 + normX * 0.18;
      ratMesh.position.y = -0.1 + Math.abs(walkFactor) * 0.08 + normY * 0.12;
      ratMesh.rotation.y = normX * 0.3 + (scrollProgress * 0.25);
      ratMesh.rotation.z = Math.sin(walkFactor) * 0.03;

      shadow.position.x = ratMesh.position.x - 0.1;
      shadow.scale.setScalar(1 + Math.abs(walkFactor) * 0.12);

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      container.removeChild(renderer.domElement);
      geo.dispose();
      mat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      walkTex.dispose();
      standTex.dispose();
      renderer.dispose();
    };
  }, [scrollProgress, mousePos]);

  return <div ref={mountRef} className="absolute inset-0 pointer-events-none z-10" />;
};
