"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface ThreeTunnelSceneProps {
  mode: "hero" | "timeline" | "footer";
  progressRef: React.MutableRefObject<number>;
  heroScrollRef: React.MutableRefObject<number>;
  accentColor: string;
  reducedMotion: boolean;
}

export function ThreeTunnelScene({
  mode,
  progressRef,
  heroScrollRef,
  accentColor,
  reducedMotion,
}: ThreeTunnelSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef(mode);
  const accentRef = useRef(accentColor);
  const reducedRef = useRef(reducedMotion);

  modeRef.current = mode;
  accentRef.current = accentColor;
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0xffffff, 0.02);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 140);
    camera.position.set(0, 0, 10);

    // Concentric 3D rings forming the Z-axis tunnel
    const ringCount = 20;
    const ringSpacing = 4.2;
    const tunnelSpan = ringCount * ringSpacing;
    const ringGeo = new THREE.TorusGeometry(6.8, 0.03, 12, 96);
    const rings: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>[] = [];

    for (let i = 0; i < ringCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color:
          i % 4 === 0
            ? new THREE.Color(accentRef.current)
            : new THREE.Color(0xcbd5e1),
        transparent: true,
        opacity: i % 4 === 0 ? 0.95 : 0.42,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.position.z = -i * ringSpacing;
      scene.add(mesh);
      rings.push(mesh);
    }

    // Secondary inner accent ring
    const innerGeo = new THREE.TorusGeometry(3.6, 0.018, 10, 80);
    const innerMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accentRef.current),
      transparent: true,
      opacity: 0.2,
    });
    const innerRing = new THREE.Mesh(innerGeo, innerMat);
    innerRing.position.set(0, 0, -4);
    scene.add(innerRing);

    // Atmospheric depth particles
    const particleCount = 320;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 3.8 + Math.random() * 14;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius;
      positions[i * 3 + 2] = -Math.random() * tunnelSpan;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(accentRef.current),
      size: 0.14,
      transparent: true,
      opacity: 0.45,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      if (reducedRef.current) return;
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!renderer || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let smoothedProgress = progressRef.current || 0;
    let smoothedHeroScroll = heroScrollRef.current || 0;
    let prevSmoothed = smoothedProgress;
    let elapsed = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const targetAccent = new THREE.Color(accentRef.current);
    const lightFogColor = new THREE.Color(0xffffff);
    const darkFogColor = new THREE.Color(0x050505);
    const lightRingColor = new THREE.Color(0xcbd5e1);
    const darkRingColor = new THREE.Color(0x334155);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const currentMode = modeRef.current;
      const isReduced = reducedRef.current;

      targetAccent.set(accentRef.current);
      particleMat.color.lerp(targetAccent, 0.08);
      innerMat.color.lerp(targetAccent, 0.08);

      if (!isReduced) {
        elapsed += dt;
        pointer.x += (pointer.tx - pointer.x) * 0.06;
        pointer.y += (pointer.ty - pointer.y) * 0.06;
      }

      const rawProgress = progressRef.current || 0;
      const rawHero = heroScrollRef.current || 0;
      smoothedProgress += (rawProgress - smoothedProgress) * (isReduced ? 1 : 0.085);
      smoothedHeroScroll += (rawHero - smoothedHeroScroll) * (isReduced ? 1 : 0.1);
      const velocity = Math.abs(smoothedProgress - prevSmoothed) * 60;
      prevSmoothed = smoothedProgress;

      // Blend fog & ring tones seamlessly across modes
      let darkFactor = 0;
      if (currentMode === "hero") {
        darkFactor = THREE.MathUtils.clamp(smoothedHeroScroll * 1.15, 0, 1);
        fog.density = 0.022;
        particleMat.opacity = 0.28 + darkFactor * 0.18;
      } else if (currentMode === "timeline") {
        darkFactor = 0;
        fog.density = 0.015;
        particleMat.opacity = 0.55;
      } else {
        darkFactor = 1;
        fog.density = 0.024;
        particleMat.opacity = 0.4;
      }

      fog.color.copy(lightFogColor).lerp(darkFogColor, darkFactor);

      const travel =
        currentMode === "timeline"
          ? smoothedProgress * tunnelSpan * 2.6 + (isReduced ? 0 : elapsed * 0.65)
          : isReduced
            ? 0
            : elapsed * 0.8 + smoothedHeroScroll * 12;

      for (let i = 0; i < ringCount; i++) {
        const ring = rings[i];
        let zPos = (-i * ringSpacing + travel) % tunnelSpan;
        if (zPos > 8) zPos -= tunnelSpan;
        if (zPos < -tunnelSpan + 8) zPos += tunnelSpan;
        ring.position.z = zPos;

        const isAccentRing = i % 4 === 0;
        if (isAccentRing) {
          ring.material.color.lerp(targetAccent, 0.08);
        } else {
          ring.material.color.copy(lightRingColor).lerp(darkRingColor, darkFactor);
        }

        const depthFade = THREE.MathUtils.clamp(
          1 - Math.abs(zPos - 1) / (tunnelSpan * 0.75),
          0.04,
          1
        );
        const modeRingAlpha = currentMode === "hero" ? 0.24 : 0.44;
        ring.material.opacity = isAccentRing
          ? THREE.MathUtils.clamp(depthFade * 1.15, 0.14, 1)
          : modeRingAlpha * depthFade;

        const pulse = isReduced
          ? 1
          : 1 +
            Math.sin(elapsed * 1.1 + i * 0.5) * 0.025 +
            Math.min(velocity * 0.08, 0.14);
        ring.scale.setScalar(pulse);
      }

      innerRing.rotation.z = isReduced
        ? 0
        : elapsed * 0.25 + smoothedProgress * Math.PI * 2;
      innerRing.scale.setScalar(
        currentMode === "timeline" ? 1 + Math.min(velocity * 0.15, 0.25) : 0.85
      );
      innerMat.opacity = currentMode === "timeline" ? 0.24 : 0.1;

      const posAttr = particleGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let pz = (-((i / particleCount) * tunnelSpan) + travel * 1.35) % tunnelSpan;
        if (pz > 10) pz -= tunnelSpan;
        if (pz < -tunnelSpan + 10) pz += tunnelSpan;
        posAttr.setZ(i, pz);
      }
      posAttr.needsUpdate = true;

      camera.position.x = isReduced ? 0 : pointer.x * 0.75;
      camera.position.y = isReduced ? 0 : -pointer.y * 0.55;
      camera.rotation.z = isReduced ? 0 : -pointer.x * 0.03;
      camera.lookAt(0, 0, -12);

      renderer?.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);

      ringGeo.dispose();
      rings.forEach((r) => r.material.dispose());
      innerGeo.dispose();
      innerMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [progressRef, heroScrollRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
