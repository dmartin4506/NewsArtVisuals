/**
 * Ethereal Blob Component - Organic, flowing visualization for keywords.
 * Creates aurora-like, nebulous forms that respond to interaction.
 */
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { KeywordParticle } from '../types';

// Color palettes based on sentiment - ethereal and beautiful
const SENTIMENT_PALETTES = {
  positive: {
    colorA: new THREE.Color('#ff6b9d'), // Rose
    colorB: new THREE.Color('#ffa726'), // Amber
    colorC: new THREE.Color('#ffeb3b'), // Golden
  },
  negative: {
    colorA: new THREE.Color('#5c6bc0'), // Indigo
    colorB: new THREE.Color('#26c6da'), // Cyan
    colorC: new THREE.Color('#7e57c2'), // Deep Purple
  },
  neutral: {
    colorA: new THREE.Color('#b39ddb'), // Lavender
    colorB: new THREE.Color('#80cbc4'), // Teal
    colorC: new THREE.Color('#f8bbd9'), // Pink
  },
};

interface EtherealBlobProps {
  particle: KeywordParticle;
  isHovered: boolean;
  isSelected: boolean;
  onClick?: () => void;
  onPointerOver?: () => void;
  onPointerOut?: () => void;
}

export const EtherealBlob: React.FC<EtherealBlobProps> = ({
  particle,
  isHovered,
  isSelected,
  onClick,
  onPointerOver,
  onPointerOut,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const outerGlowRef = useRef<THREE.Mesh>(null);
  const innerGlowRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  // Get color palette based on sentiment
  const palette = useMemo(() => {
    if (particle.sentiment > 0.2) return SENTIMENT_PALETTES.positive;
    if (particle.sentiment < -0.2) return SENTIMENT_PALETTES.negative;
    return SENTIMENT_PALETTES.neutral;
  }, [particle.sentiment]);

  // Base size calculation - more organic feel
  const baseSize = useMemo(() => {
    return 0.5 + particle.importance * 1.5 + (particle.frequency / 100) * 0.8;
  }, [particle.importance, particle.frequency]);

  // Animate the blob
  useFrame((state) => {
    const time = state.clock.elapsedTime;

    // Breathing animation
    const breathe = Math.sin(time * 0.5 + particle.id * 0.5) * 0.08;
    const pulse = Math.sin(time * 1.2 + particle.id * 0.3) * 0.05;

    const targetScale = baseSize * (1 + breathe) * (isHovered ? 1.2 : 1) * (isSelected ? 1.3 : 1);

    if (meshRef.current) {
      meshRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.08
      );
      // Gentle rotation
      meshRef.current.rotation.y += 0.002;
      meshRef.current.rotation.x = Math.sin(time * 0.3) * 0.1;
    }

    // Outer glow pulsing
    if (outerGlowRef.current) {
      const glowScale = targetScale * 1.6 * (1 + pulse);
      outerGlowRef.current.scale.lerp(
        new THREE.Vector3(glowScale, glowScale, glowScale),
        0.05
      );
      outerGlowRef.current.rotation.y -= 0.001;
    }

    // Inner glow
    if (innerGlowRef.current) {
      const innerScale = targetScale * 1.3 * (1 + pulse * 0.5);
      innerGlowRef.current.scale.lerp(
        new THREE.Vector3(innerScale, innerScale, innerScale),
        0.06
      );
    }

    // Core pulse
    if (coreRef.current) {
      const coreScale = targetScale * 0.4 * (1 + Math.sin(time * 2 + particle.id) * 0.1);
      coreRef.current.scale.lerp(
        new THREE.Vector3(coreScale, coreScale, coreScale),
        0.1
      );
    }
  });

  const baseOpacity = isHovered ? 0.85 : isSelected ? 0.9 : 0.7;

  return (
    <group>
      {/* Outer ethereal glow - largest, most transparent */}
      <mesh ref={outerGlowRef}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial
          color={palette.colorB}
          transparent
          opacity={0.04 + (isHovered ? 0.03 : 0) + (isSelected ? 0.04 : 0)}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Inner glow layer */}
      <mesh ref={innerGlowRef}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial
          color={palette.colorA}
          transparent
          opacity={0.08 + (isHovered ? 0.05 : 0)}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Main blob mesh */}
      <mesh
        ref={meshRef}
        onClick={onClick}
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
        userData={{ particleId: particle.id }}
      >
        <icosahedronGeometry args={[1, 3]} />
        <meshStandardMaterial
          color={palette.colorA}
          emissive={palette.colorB}
          emissiveIntensity={isHovered ? 0.6 : isSelected ? 0.7 : 0.3}
          transparent
          opacity={baseOpacity}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>

      {/* Inner core - bright center */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial
          color={palette.colorC}
          transparent
          opacity={0.6 + (isHovered ? 0.2 : 0)}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Orbiting particles for visual interest */}
      {particle.importance > 0.4 && (
        <OrbitingParticles palette={palette} baseSize={baseSize} particleId={particle.id} />
      )}
    </group>
  );
};

// Small orbiting particles around important keywords
const OrbitingParticles: React.FC<{
  palette: typeof SENTIMENT_PALETTES.positive;
  baseSize: number;
  particleId: number;
}> = ({ palette, baseSize, particleId }) => {
  const groupRef = useRef<THREE.Group>(null);
  const particleCount = 5;

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;

    groupRef.current.children.forEach((child, i) => {
      const angle = time * 0.3 + (i / particleCount) * Math.PI * 2;
      const radius = baseSize * 1.8;
      const height = Math.sin(time * 0.5 + i * 0.7) * 0.3;

      child.position.x = Math.cos(angle + particleId) * radius;
      child.position.y = height;
      child.position.z = Math.sin(angle + particleId) * radius;

      // Pulsing scale
      const scale = 0.08 + Math.sin(time * 2 + i) * 0.02;
      child.scale.setScalar(scale);
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: particleCount }).map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial
            color={i % 2 === 0 ? palette.colorA : palette.colorC}
            transparent
            opacity={0.6}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
};
