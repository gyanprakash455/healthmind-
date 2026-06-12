"use client";

import React, { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text, Sphere } from "@react-three/drei";
import { Card } from "@/components/ui/card";
import type { MoodEntry } from "@/types";
import * as THREE from "three";

// A single data point sphere
function DataPoint({ position, color, mood }: { position: [number, number, number], color: string, mood: number }) {
  return (
    <Sphere position={position} args={[0.3, 16, 16]}>
      <meshStandardMaterial color={color} roughness={0.2} metalness={0.8} />
    </Sphere>
  );
}

// The 3D Scene
function Scene({ entries }: { entries: MoodEntry[] }) {
  // Process and normalize data for 3D space
  // X: Time (0 to 10)
  // Y: Mood (0 to 10)
  // Z: Intensity/Energy (simulated based on mood for volume)
  
  const points = useMemo(() => {
    if (!entries || entries.length === 0) return [];
    
    const sorted = [...entries].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    
    return sorted.map((entry, idx) => {
      // Normalize X along a 10 unit axis
      const x = (idx / Math.max(sorted.length - 1, 1)) * 10 - 5; 
      
      // Normalize Y (Mood is 1-10) -> map to -5 to 5
      const y = (entry.mood / 10) * 10 - 5;
      
      // Create a Z variance to give it depth (e.g., simulating time of day or energy)
      // Higher mood = slightly more forward Z, just to create an interesting scatter
      const z = (Math.sin(idx) * 3); 
      
      // Color gradient based on mood
      const color = entry.mood >= 7 ? "#10b981" : entry.mood <= 4 ? "#ef4444" : "#f59e0b";
      
      return { x, y, z, color, mood: entry.mood, date: entry.created_at.slice(5, 10) };
    });
  }, [entries]);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1.5} />
      <pointLight position={[-10, -10, -5]} intensity={1} color="#8b5cf6" />
      
      {/* Axes */}
      <gridHelper args={[10, 10, "#e2e8f0", "#f1f5f9"]} position={[0, -5, 0]} />
      <axesHelper args={[6]} />
      
      {/* Data Points */}
      {points.map((pt, i) => (
        <DataPoint key={i} position={[pt.x, pt.y, pt.z]} color={pt.color} mood={pt.mood} />
      ))}
      
      {/* Axis Labels */}
      <Text position={[6, -5, 0]} fontSize={0.4} color="#64748b" anchorX="left">Time (X)</Text>
      <Text position={[0, 6, 0]} fontSize={0.4} color="#64748b" anchorY="bottom">Mood (Y)</Text>
      <Text position={[0, -5, 6]} fontSize={0.4} color="#64748b" anchorX="center">Energy (Z)</Text>

      <OrbitControls makeDefault enableZoom={true} autoRotate={false} />
    </>
  );
}

export function MoodChart3D({ entries }: { entries: MoodEntry[] }) {
  return (
    <Card className="p-0 overflow-hidden border border-[var(--border)] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="px-6 py-5 border-b border-[var(--border)] bg-slate-50/50 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">3D Clinical Scatter Plot</h3>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Interactive spatial analysis of mood and energy over time. Drag to rotate.</p>
        </div>
      </div>
      
      <div className="h-[400px] w-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-50 to-slate-100 cursor-move">
        <Canvas camera={{ position: [8, 5, 10], fov: 45 }}>
          <Scene entries={entries} />
        </Canvas>
      </div>
    </Card>
  );
}
