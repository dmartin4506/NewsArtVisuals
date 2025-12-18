/**
 * Ambient Atmosphere Component - Floating particles that create depth and atmosphere.
 * Adds ethereal, dreamy quality to the visualization.
 */
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Ethereal color palette for atmosphere
const ATMOSPHERE_COLORS = [
  new THREE.Color('#ff6b9d').multiplyScalar(0.6),
  new THREE.Color('#5c6bc0').multiplyScalar(0.6),
  new THREE.Color('#26c6da').multiplyScalar(0.5),
  new THREE.Color('#b39ddb').multiplyScalar(0.5),
  new THREE.Color('#80cbc4').multiplyScalar(0.4),
  new THREE.Color('#ffa726').multiplyScalar(0.5),
  new THREE.Color('#7e57c2').multiplyScalar(0.5),
];

interface AmbientAtmosphereProps {
  particleCount?: number;
  spread?: number;
}

export const AmbientAtmosphere: React.FC<AmbientAtmosphereProps> = ({
  particleCount = 800,
  spread = 150,
}) => {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors, phases } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Distribute in a spherical volume with more density toward center
      const radius = Math.pow(Math.random(), 0.5) * spread;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi) * 0.6;

      // Random color from palette
      const color = ATMOSPHERE_COLORS[Math.floor(Math.random() * ATMOSPHERE_COLORS.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // Random scale and phase for varied animation
      scales[i] = 0.5 + Math.random() * 1.5;
      phases[i] = Math.random() * Math.PI * 2;
    }

    return { positions, colors, phases };
  }, [particleCount, spread]);

  // Animate particles with gentle floating motion
  useFrame((state) => {
    if (!pointsRef.current) return;

    const geometry = pointsRef.current.geometry;
    const positionsAttr = geometry.attributes.position;
    const time = state.clock.elapsedTime * 0.15;

    for (let i = 0; i < particleCount; i++) {
      const phase = phases[i];
      const baseX = positions[i * 3];
      const baseY = positions[i * 3 + 1];
      const baseZ = positions[i * 3 + 2];

      // Gentle orbital drift
      const driftX = Math.sin(time + phase) * 0.5;
      const driftY = Math.cos(time * 0.7 + phase * 1.3) * 0.4;
      const driftZ = Math.sin(time * 0.5 + phase * 0.8) * 0.3;

      positionsAttr.setXYZ(i, baseX + driftX, baseY + driftY, baseZ + driftZ);
    }

    positionsAttr.needsUpdate = true;

    // Slow rotation of entire atmosphere
    pointsRef.current.rotation.y += 0.0002;
    pointsRef.current.rotation.z += 0.0001;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particleCount}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.4}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

// Wisp particles - larger, slower moving ethereal forms
export const EtherealWisps: React.FC<{ count?: number }> = ({ count = 50 }) => {
  const groupRef = useRef<THREE.Group>(null);

  const wisps = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      position: [
        (Math.random() - 0.5) * 120,
        (Math.random() - 0.5) * 120,
        (Math.random() - 0.5) * 60,
      ] as [number, number, number],
      scale: 1.5 + Math.random() * 4,
      color: ATMOSPHERE_COLORS[Math.floor(Math.random() * ATMOSPHERE_COLORS.length)],
      phase: Math.random() * Math.PI * 2,
      speed: 0.05 + Math.random() * 0.1,
    }));
  }, [count]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;

    groupRef.current.children.forEach((child, i) => {
      const wisp = wisps[i];
      if (!wisp) return;

      // Gentle floating motion - larger range
      child.position.x = wisp.position[0] + Math.sin(time * wisp.speed + wisp.phase) * 8;
      child.position.y = wisp.position[1] + Math.cos(time * wisp.speed * 0.7 + wisp.phase) * 6;
      child.position.z = wisp.position[2] + Math.sin(time * wisp.speed * 0.5 + wisp.phase * 1.2) * 4;

      // Breathing scale
      const breathe = 1 + Math.sin(time * 0.3 + wisp.phase) * 0.2;
      child.scale.setScalar(wisp.scale * breathe);
    });
  });

  return (
    <group ref={groupRef}>
      {wisps.map((wisp) => (
        <mesh key={wisp.id} position={wisp.position}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial
            color={wisp.color}
            transparent
            opacity={0.04}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
};

