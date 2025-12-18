/**
 * Ethereal Keyword Visualization Component
 * Renders keywords as beautiful, flowing organic forms with orbiting text labels.
 */
import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { KeywordParticle } from '../types';
import { useVisualizationStore } from '../store/visualizationStore';
import { EtherealBlob } from './EtherealBlob';
import { FlowingConnections } from './FlowingConnections';
import { OrbitingLetters } from './OrbitingText';

interface KeywordParticlesProps {
  particles: KeywordParticle[];
  relationshipMap: Map<number, Map<number, number>>;
  onParticleClick?: (particle: KeywordParticle) => void;
  onParticleHover?: (particle: KeywordParticle | null) => void;
}

// Get text color based on sentiment for ethereal feel
const getTextColor = (sentiment: number): string => {
  if (sentiment > 0.2) return '#ffb4c8'; // Soft rose
  if (sentiment < -0.2) return '#a8c5ff'; // Soft blue
  return '#d4c5f9'; // Soft lavender
};

export const KeywordParticles: React.FC<KeywordParticlesProps> = ({
  particles,
  relationshipMap,
  onParticleClick,
  onParticleHover,
}) => {
  const { selectedKeyword, hoveredKeyword } = useVisualizationStore();
  const groupRef = useRef<THREE.Group>(null);
  const { camera, raycaster, pointer } = useThree();

  // Handle raycasting for interactions
  useFrame(() => {
    if (!groupRef.current) return;

    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObjects(groupRef.current.children, true);

    if (intersects.length > 0) {
      const intersected = intersects[0].object;
      const particleId = (intersected as any).userData?.particleId;

      if (particleId !== undefined) {
        const particle = particles.find((p) => p.id === particleId);
        if (particle && onParticleHover) {
          onParticleHover(particle);
        }
      }
    } else {
      if (onParticleHover) {
        onParticleHover(null);
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Flowing energy connections between related topics */}
      <FlowingConnections
        particles={particles}
        relationshipMap={relationshipMap}
        selectedKeywordId={selectedKeyword?.id}
        hoveredKeywordId={hoveredKeyword?.id}
      />

      {/* Ethereal keyword blobs with orbiting labels */}
      {particles.map((particle) => {
        const isSelected = selectedKeyword?.id === particle.id;
        const isHovered = hoveredKeyword?.id === particle.id;
        
        // Calculate base size for the blob
        const baseSize = 0.5 + particle.importance * 1.5 + (particle.frequency / 100) * 0.8;

        return (
          <group key={particle.id} position={particle.position}>
            {/* Ethereal organic blob */}
            <EtherealBlob
              particle={particle}
              isHovered={isHovered}
              isSelected={isSelected}
              onClick={() => onParticleClick && onParticleClick(particle)}
              onPointerOver={() => onParticleHover && onParticleHover(particle)}
              onPointerOut={() => onParticleHover && onParticleHover(null)}
            />

            {/* Orbiting letters - like planetary rings */}
            <OrbitingLetters
              text={particle.text}
              baseSize={baseSize}
              frequency={particle.frequency}
              importance={particle.importance}
              sentiment={particle.sentiment}
              isHovered={isHovered}
              isSelected={isSelected}
            />

            {/* Subtle particle trail effect for important keywords */}
            {particle.importance > 0.5 && (
              <TrailParticles
                color={getTextColor(particle.sentiment)}
                intensity={particle.importance}
              />
            )}
          </group>
        );
      })}
    </group>
  );
};

// Subtle particle trail effect
const TrailParticles: React.FC<{ color: string; intensity: number }> = ({
  color,
  intensity,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const particleCount = Math.floor(8 + intensity * 12);

  const { positions, velocities } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1;

      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = Math.random() * 0.01 + 0.005;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }

    return { positions, velocities };
  }, [particleCount]);

  useFrame(() => {
    if (!pointsRef.current) return;

    const posAttr = pointsRef.current.geometry.attributes.position;

    for (let i = 0; i < particleCount; i++) {
      let x = posAttr.getX(i) + velocities[i * 3];
      let y = posAttr.getY(i) + velocities[i * 3 + 1];
      let z = posAttr.getZ(i) + velocities[i * 3 + 2];

      // Reset particles that drift too far
      if (Math.abs(x) > 1.5 || Math.abs(y) > 1.5 || Math.abs(z) > 1) {
        x = (Math.random() - 0.5) * 0.5;
        y = (Math.random() - 0.5) * 0.5;
        z = (Math.random() - 0.5) * 0.3;
      }

      posAttr.setXYZ(i, x, y, z);
    }

    posAttr.needsUpdate = true;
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
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color={color}
        transparent
        opacity={0.3}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};
