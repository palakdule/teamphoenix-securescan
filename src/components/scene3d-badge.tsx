"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import type { Mesh } from "three";

function RotatingCube() {
  const meshRef = useRef<Mesh>(null);
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.15;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });
  return (
    <RoundedBox ref={meshRef} args={[0.6, 0.6, 0.6]} radius={0.08} smoothness={4}>
      <meshStandardMaterial
        color="#3b82f6"
        metalness={0.6}
        roughness={0.3}
        emissive="#1e40af"
        emissiveIntensity={0.2}
      />
    </RoundedBox>
  );
}

interface Scene3DBadgeProps {
  className?: string;
}

export function Scene3DBadge({ className = "" }: Scene3DBadgeProps) {
  return (
    <div className={`aspect-square min-w-[4rem] min-h-[4rem] ${className}`}>
      <Canvas camera={{ position: [0, 0, 2.5], fov: 50 }} dpr={[1, 2]} gl={{ alpha: true }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[2, 2, 2]} intensity={1} />
        <RotatingCube />
      </Canvas>
    </div>
  );
}
