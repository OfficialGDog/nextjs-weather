"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Stars, Cloud, Sky, Float } from "@react-three/drei";

export function WeatherBackground() {
  const isDay = true;

  return (
    <div className="fixed inset-0 z-0 bg-slate-950">
      <Canvas shadows camera={{ position: [0, 5, 15], fov: 45 }}>
        <Suspense fallback={null}>
          <Sky
            distance={450000}
            sunPosition={isDay ? [100, 20, 100] : [0, -20, 0]}
            inclination={0}
            azimuth={0.25}
          />

          {!isDay && (
            <Stars
              radius={100}
              depth={50}
              count={5000}
              factor={4}
              saturation={0}
              fade
              speed={1}
            />
          )}

          <ambientLight intensity={isDay ? 0.5 : 0.1} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={isDay ? 1 : 0.2}
          />

          {/* Volumetric Clouds */}
          <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
            <Cloud
              opacity={0.8}
              speed={0.4} // Rotation speed
              segments={20} // Number of spheres
            />
          </Float>

          {/* Fog for Atmosphere */}
          <fog attach="fog" args={["#1e293b", 10, 25]} />
        </Suspense>
      </Canvas>
    </div>
  );
}
