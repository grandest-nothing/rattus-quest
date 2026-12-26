import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useQuestStore } from '../store';

export const CrucibleMonolithScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const scrollProgress = useQuestStore((s) => s.scrollProgress);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    // Low-angle perspective looking up, matching reference video 00:23–00:36
    camera.position.set(0, -1.5, 7.5);
    camera.lookAt(0, 1.2, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Stone Steps leading up to the Monolith Portal
    const stepsGroup = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const stepGeo = new THREE.BoxGeometry(4.5 - i * 0.25, 0.22, 1.2);
      const stepMat = new THREE.MeshBasicMaterial({
        color: 0x181613,
        wireframe: true,
      });
      const step = new THREE.Mesh(stepGeo, stepMat);
      step.position.set(0, -2.5 + i * 0.42, -i * 0.7);
      stepsGroup.add(step);
    }
    scene.add(stepsGroup);

    // Giant Monolith Portal at top of stairs
    const portalGeo = new THREE.BoxGeometry(2.8, 5.2, 0.4);
    const portalMat = new THREE.MeshBasicMaterial({ color: 0x23201a, wireframe: true });
    const portal = new THREE.Mesh(portalGeo, portalMat);
    portal.position.set(0, 1.8, -6.5);
    scene.add(portal);

    // Glowing Circular Aperture (The Great Golden Vault Door)
    const circularApertureGeo = new THREE.RingGeometry(0.01, 0.85, 32);
    const circularApertureMat = new THREE.MeshBasicMaterial({
      color: 0xe5a93c,
      side: THREE.DoubleSide,
    });
    const aperture = new THREE.Mesh(circularApertureGeo, circularApertureMat);
    aperture.position.set(0, 0.8, -6.2);
    scene.add(aperture);

    // Giant Rolling Cross-Hatched Mineral Sphere (Reference video 00:24)
    const sphereGeo = new THREE.SphereGeometry(1.4, 24, 24);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0xf2ebd9,
      wireframe: true,
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    sphere.position.set(1.5, 3.2, -3.5);
    scene.add(sphere);

    // Sir Rattus character avatar climbing the steps
    const rattusGroup = new THREE.Group();
    const cloakGeo = new THREE.ConeGeometry(0.35, 0.9, 12);
    const cloakMat = new THREE.MeshBasicMaterial({ color: 0xe5a93c });
    const cloakMesh = new THREE.Mesh(cloakGeo, cloakMat);
    rattusGroup.add(cloakMesh);
    rattusGroup.position.set(0, -2.2, 1.5);
    scene.add(rattusGroup);

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    let animId: number;

    const animate = () => {
      // Act VI is roughly in the range [0.60, 0.75]
      const actProgress = THREE.MathUtils.clamp((scrollProgress - 0.55) / 0.25, 0, 1);

      // Sphere rolls and drops into place along staircase perspective
      sphere.rotation.x = actProgress * Math.PI * 1.5;
      sphere.rotation.y = actProgress * Math.PI * 0.8;
      sphere.position.y = THREE.MathUtils.lerp(3.5, 0.8, actProgress);
      sphere.position.x = THREE.MathUtils.lerp(1.8, 0.0, actProgress);

      // Rattus climbs up the stairs toward the golden portal
      rattusGroup.position.z = THREE.MathUtils.lerp(2.2, -4.5, actProgress);
      rattusGroup.position.y = THREE.MathUtils.lerp(-2.2, 0.2, actProgress);
      rattusGroup.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.45, actProgress));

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
  }, [scrollProgress]);

  return <div ref={mountRef} className="absolute inset-0 pointer-events-none z-0 opacity-80" />;
};
