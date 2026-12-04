"use client";

import { Suspense, useRef, forwardRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles, Float } from "@react-three/drei";
import * as THREE from "three";

type HeroMidgroundLayerProps = {
  scrollProgressRef: React.MutableRefObject<number>;
};

function GoldenAtmosphericEmbers({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const s = scrollProgressRef.current;

    // Subtle 0.55x midground floating parallax — zero distracting rings or geometry
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      state.pointer.x * 0.28,
      0.04,
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      state.pointer.y * 0.16 - s * 0.5,
      0.04,
    );
  });

  return (
    <Float speed={0.55} rotationIntensity={0.04} floatIntensity={0.18}>
      <group ref={groupRef}>
        {/* Delicate warm golden-bronze fireplace embers & sunlit dust */}
        <Sparkles
          count={26}
          scale={[8.5, 4.6, 2.5]}
          size={1.6}
          speed={0.18}
          opacity={0.42}
          color="#C9A67E"
        />
        <Sparkles
          count={14}
          scale={[6.5, 3.8, 2]}
          size={1.05}
          speed={0.12}
          opacity={0.24}
          color="#F5F1EA"
        />
      </group>
    </Float>
  );
}

/**
 * LAYER 2 — MIDGROUND ATMOSPHERIC DEPTH PLANE (z-10, 0.55x parallax)
 * Pure subtle floating warm bronze dust motes between the live video and typography.
 * Completely free of distracting rings or geometric clutter.
 */
const HeroMidgroundLayer = forwardRef<HTMLDivElement, HeroMidgroundLayerProps>(
  function HeroMidgroundLayer({ scrollProgressRef }, ref) {
    return (
      <div
        ref={ref}
        data-hero-layer="midground"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full will-change-transform"
      >
        <Canvas
          className="h-full w-full"
          camera={{ position: [0, 0, 5.2], fov: 45 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        >
          <Suspense fallback={null}>
            <GoldenAtmosphericEmbers scrollProgressRef={scrollProgressRef} />
          </Suspense>
        </Canvas>
      </div>
    );
  },
);

export default HeroMidgroundLayer;
