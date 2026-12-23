import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useQuestStore } from '../store';

export const RatPathCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const scrollProgress = useQuestStore((s) => s.scrollProgress);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 18);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const curvePoints = [
      new THREE.Vector3(0, 8, 0),
      new THREE.Vector3(-4, 4, -1),
      new THREE.Vector3(4, 0, -2),
      new THREE.Vector3(-3, -4, -1),
      new THREE.Vector3(2, -8, 0),
    ];
    const curve = new THREE.CatmullRomCurve3(curvePoints);

    const points = curve.getPoints(120);
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const lineMaterial = new THREE.LineDashedMaterial({
      color: 0xe5a93c,
      dashSize: 0.3,
      gapSize: 0.15,
      opacity: 0.35,
      transparent: true,
    });
    const line = new THREE.Line(lineGeometry, lineMaterial);
    line.computeLineDistances();
    scene.add(line);

    const ratGroup = new THREE.Group();

    const bodyGeo = new THREE.ConeGeometry(0.35, 0.8, 16);
    const bodyMat = new THREE.MeshBasicMaterial({ color: 0xe5a93c, wireframe: true });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.rotation.x = Math.PI;
    ratGroup.add(bodyMesh);

    const relicGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 12);
    const relicMat = new THREE.MeshBasicMaterial({ color: 0xf4c430 });
    const relicMesh = new THREE.Mesh(relicGeo, relicMat);
    relicMesh.position.y = 0.6;
    ratGroup.add(relicMesh);

    scene.add(ratGroup);

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    let animationId: number;
    let targetProgress = 0;
    let currentProgress = 0;

    const animate = () => {
      targetProgress = THREE.MathUtils.clamp(scrollProgress, 0, 1);
      currentProgress = THREE.MathUtils.lerp(currentProgress, targetProgress, 0.08);

      const pos = curve.getPointAt(currentProgress);
      ratGroup.position.copy(pos);

      ratGroup.rotation.y += 0.02;
      ratGroup.rotation.z = Math.sin(Date.now() * 0.003) * 0.1;

      renderer.render(scene, camera);
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      container.removeChild(renderer.domElement);
      lineGeometry.dispose();
      lineMaterial.dispose();
      bodyGeo.dispose();
      bodyMat.dispose();
      relicGeo.dispose();
      relicMat.dispose();
      renderer.dispose();
    };
  }, [scrollProgress]);

  return <div ref={mountRef} className="fixed inset-0 pointer-events-none z-10" />;
};
