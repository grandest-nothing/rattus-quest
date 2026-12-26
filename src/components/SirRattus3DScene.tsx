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
    const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.2, 5.8);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    const drawHatch = (
      x: number,
      y: number,
      w: number,
      h: number,
      angleDeg: number,
      spacing: number,
      alpha: number = 0.4
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.strokeStyle = `rgba(14, 13, 11, ${alpha})`;
      ctx.lineWidth = 1.2;
      const rad = (angleDeg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const diagonal = Math.sqrt(w * w + h * h) * 1.5;
      for (let i = -diagonal; i < diagonal; i += spacing) {
        ctx.beginPath();
        ctx.moveTo(x + w / 2 + i * cos - diagonal * sin, y + h / 2 + i * sin + diagonal * cos);
        ctx.lineTo(x + w / 2 + i * cos + diagonal * sin, y + h / 2 + i * sin - diagonal * cos);
        ctx.stroke();
      }
      ctx.restore();
    };

    const renderRatSketch = (walkCycle: number, headSniff: number, capeFlutter: number) => {
      ctx.clearRect(0, 0, 1024, 1024);

      ctx.save();
      ctx.translate(512, 512);

      // Long curved rodent tail
      ctx.strokeStyle = '#0e0d0b';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-60, 240);
      ctx.bezierCurveTo(-180, 280, -280, 360, -320, 420);
      ctx.bezierCurveTo(-340, 450, -310, 470, -270, 440);
      ctx.bezierCurveTo(-220, 400, -120, 300, -50, 250);
      ctx.stroke();

      ctx.lineWidth = 1.5;
      for (let i = 0; i < 22; i++) {
        const t = i / 22;
        const tx = -60 - t * 240;
        const ty = 240 + t * 180;
        ctx.beginPath();
        ctx.moveTo(tx - 6, ty - 6);
        ctx.lineTo(tx + 6, ty + 6);
        ctx.stroke();
      }

      // Weathered ochre cape fluttering behind back
      ctx.fillStyle = '#b0976a';
      ctx.strokeStyle = '#0e0d0b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-20, -120);
      ctx.bezierCurveTo(-90 + capeFlutter, -20, -140 + capeFlutter * 1.5, 90, -160 + capeFlutter * 2, 210);
      ctx.quadraticCurveTo(-110 + capeFlutter, 200, -50, 170);
      ctx.quadraticCurveTo(-20, 40, -10, -80);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawHatch(320 + capeFlutter, 380, 140, 280, 45, 8, 0.45);

      ctx.fillStyle = '#f4c430';
      ctx.beginPath();
      ctx.arc(-15, -115, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Hind legs & clawed feet
      const legLOffset = Math.sin(walkCycle) * 35;
      const legROffset = -Math.sin(walkCycle) * 35;

      ctx.strokeStyle = '#0e0d0b';
      ctx.fillStyle = '#f3f1e9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-40, 160);
      ctx.quadraticCurveTo(-90, 220, -70 + legLOffset, 320);
      ctx.lineTo(-20 + legLOffset, 325);
      ctx.quadraticCurveTo(-30, 240, -10, 180);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-70 + legLOffset, 320);
      ctx.lineTo(-95 + legLOffset, 335);
      ctx.moveTo(-60 + legLOffset, 323);
      ctx.lineTo(-85 + legLOffset, 340);
      ctx.moveTo(-50 + legLOffset, 324);
      ctx.lineTo(-72 + legLOffset, 341);
      ctx.stroke();

      // Slender upright torso
      ctx.fillStyle = '#f3f1e9';
      ctx.strokeStyle = '#0e0d0b';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-20, -130);
      ctx.bezierCurveTo(-65, -40, -75, 80, -55, 180);
      ctx.bezierCurveTo(-45, 230, -20, 250, 20, 245);
      ctx.bezierCurveTo(75, 230, 95, 120, 65, 20);
      ctx.bezierCurveTo(45, -50, 20, -110, -20, -130);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawHatch(420, 420, 120, 320, 60, 9, 0.4);
      drawHatch(440, 520, 100, 200, -30, 10, 0.35);

      ctx.fillStyle = '#f3f1e9';
      ctx.beginPath();
      ctx.moveTo(10, 180);
      ctx.quadraticCurveTo(40, 220, 50 + legROffset, 318);
      ctx.lineTo(95 + legROffset, 322);
      ctx.quadraticCurveTo(60, 240, 45, 175);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(50 + legROffset, 318);
      ctx.lineTo(25 + legROffset, 332);
      ctx.moveTo(62 + legROffset, 320);
      ctx.lineTo(40 + legROffset, 336);
      ctx.moveTo(74 + legROffset, 321);
      ctx.lineTo(55 + legROffset, 338);
      ctx.stroke();

      // Forepaws tucked against chest
      ctx.beginPath();
      ctx.moveTo(25, -20);
      ctx.quadraticCurveTo(55, -10, 65, 15);
      ctx.quadraticCurveTo(50, 25, 30, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(65, 15);
      ctx.lineTo(78, 12);
      ctx.moveTo(64, 18);
      ctx.lineTo(76, 20);
      ctx.moveTo(62, 22);
      ctx.lineTo(72, 26);
      ctx.stroke();

      // Head pointing upward
      ctx.save();
      ctx.translate(-5, -145);
      ctx.rotate(headSniff * 0.15);

      ctx.fillStyle = '#f3f1e9';
      ctx.strokeStyle = '#0e0d0b';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-25, 20);
      ctx.bezierCurveTo(-20, -35, -5, -80, 25, -115);
      ctx.quadraticCurveTo(35, -125, 45, -110);
      ctx.bezierCurveTo(42, -75, 38, -25, 15, 25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawHatch(480, 360, 70, 110, 50, 7, 0.4);

      ctx.fillStyle = '#0e0d0b';
      ctx.beginPath();
      ctx.arc(38, -118, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0e0d0b';
      ctx.beginPath();
      ctx.ellipse(12, -65, 8.5, 5, Math.PI / 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(10, -67, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0e0d0b';
      ctx.lineWidth = 1.2;
      const whiskerAngles = [-15, -5, 8, 22, 35];
      whiskerAngles.forEach((ang) => {
        ctx.beginPath();
        ctx.moveTo(35, -110);
        const rad = (ang * Math.PI) / 180;
        ctx.lineTo(35 + Math.cos(rad) * 65, -110 + Math.sin(rad) * 65);
        ctx.stroke();
      });

      // Ears
      ctx.fillStyle = '#f3f1e9';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(-18, -45, 22, 16, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(-8, -25, 26, 18, Math.PI / 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawHatch(480, 440, 40, 40, 45, 5, 0.35);

      // Golden hoop earring
      ctx.strokeStyle = '#f4c430';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(-22, -35, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-24, -38, 7, -Math.PI / 2, 0);
      ctx.stroke();

      ctx.restore();

      ctx.restore();

      texture.needsUpdate = true;
    };

    renderRatSketch(0, 0, 0);

    const geometry = new THREE.PlaneGeometry(3.2, 3.2);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ratPlane = new THREE.Mesh(geometry, material);
    ratPlane.position.set(0, -0.15, 0);
    scene.add(ratPlane);

    const shadowGeo = new THREE.PlaneGeometry(2.4, 0.6);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0e0d0b,
      transparent: true,
      opacity: 0.25,
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.position.set(-0.2, -1.25, 0);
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

      const walkCycle = scrollProgress * Math.PI * 24 + time * 1.2;
      const headSniff = Math.sin(time * 2.2) * 0.4 + normY * 0.4;
      const capeFlutter = Math.sin(time * 3 + scrollProgress * 15) * 14;

      renderRatSketch(walkCycle, headSniff, capeFlutter);

      ratPlane.position.x = Math.sin(scrollProgress * Math.PI * 3) * 0.35 + normX * 0.15;
      ratPlane.position.y = -0.15 + Math.abs(Math.sin(walkCycle)) * 0.05 + normY * 0.1;
      ratPlane.rotation.y = (normX * 0.25) + (scrollProgress * 0.3);
      ratPlane.rotation.z = Math.sin(walkCycle) * 0.02;

      shadow.position.x = ratPlane.position.x - 0.2;
      shadow.scale.setScalar(1 + Math.sin(walkCycle) * 0.08);

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      container.removeChild(renderer.domElement);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, [scrollProgress, mousePos]);

  return <div ref={mountRef} className="absolute inset-0 pointer-events-none z-10" />;
};
