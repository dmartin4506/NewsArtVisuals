/**
 * Flowing Connections Component - Luminous energy filaments between related topics.
 * Creates ethereal, silk-like threads that pulse with energy.
 */
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { KeywordParticle } from '../types';

// Color palette for connections based on combined sentiment
const getConnectionColor = (sentiment1: number, sentiment2: number): THREE.Color => {
  const avgSentiment = (sentiment1 + sentiment2) / 2;

  if (avgSentiment > 0.2) {
    return new THREE.Color('#ff6b9d');
  } else if (avgSentiment < -0.2) {
    return new THREE.Color('#5c6bc0');
  }
  return new THREE.Color('#b39ddb');
};

interface FlowingConnectionProps {
  start: [number, number, number];
  end: [number, number, number];
  strength: number;
  color: THREE.Color;
  isHighlighted: boolean;
}

const FlowingConnection: React.FC<FlowingConnectionProps> = ({
  start,
  end,
  strength,
  color,
  isHighlighted,
}) => {
  const particlesRef = useRef<THREE.Points>(null);

  // Create curved path between points
  const { curve, particleData } = useMemo(() => {
    const startVec = new THREE.Vector3(...start);
    const endVec = new THREE.Vector3(...end);

    // Create control point for curve
    const midPoint = new THREE.Vector3().lerpVectors(startVec, endVec, 0.5);
    const distance = startVec.distanceTo(endVec);

    // Add some curvature
    const perpendicular = new THREE.Vector3()
      .crossVectors(
        new THREE.Vector3().subVectors(endVec, startVec).normalize(),
        new THREE.Vector3(0, 0, 1)
      )
      .normalize();

    midPoint.add(perpendicular.multiplyScalar(distance * 0.15));

    const curve = new THREE.QuadraticBezierCurve3(startVec, midPoint, endVec);

    // Generate particle positions along the curve
    const particleCount = Math.floor(5 + strength * 8);
    const positions = new Float32Array(particleCount * 3);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const t = i / particleCount;
      const point = curve.getPoint(t);
      positions[i * 3] = point.x;
      positions[i * 3 + 1] = point.y;
      positions[i * 3 + 2] = point.z;
      phases[i] = t;
    }

    return { curve, particleData: { positions, phases, count: particleCount } };
  }, [start, end, strength]);

  // Animate particles flowing along the connection
  useFrame((state) => {
    if (!particlesRef.current) return;

    const time = state.clock.elapsedTime;
    const posAttr = particlesRef.current.geometry.attributes.position;

    for (let i = 0; i < particleData.count; i++) {
      const baseT = particleData.phases[i];
      const flowT = (baseT + time * 0.15) % 1;
      const point = curve.getPoint(flowT);

      posAttr.setXYZ(i, point.x, point.y, point.z);
    }

    posAttr.needsUpdate = true;
  });

  const linePoints = curve.getPoints(32);
  const lineGeometry = new THREE.BufferGeometry().setFromPoints(linePoints);

  const baseOpacity = isHighlighted ? 0.4 : 0.15;
  const particleOpacity = isHighlighted ? 0.8 : 0.5;

  return (
    <group>
      {/* Main line */}
      <primitive object={new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({
        color: color,
        transparent: true,
        opacity: baseOpacity * strength,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }))} />

      {/* Glowing particles flowing along the connection */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleData.count}
            array={particleData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.12 + strength * 0.08}
          color={color}
          transparent
          opacity={particleOpacity * strength}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
};

interface FlowingConnectionsProps {
  particles: KeywordParticle[];
  relationshipMap: Map<number, Map<number, number>>;
  selectedKeywordId?: number | null;
  hoveredKeywordId?: number | null;
}

export const FlowingConnections: React.FC<FlowingConnectionsProps> = ({
  particles,
  relationshipMap,
  selectedKeywordId,
  hoveredKeywordId,
}) => {
  // Generate connection data
  const connections = useMemo(() => {
    const result: Array<{
      id: string;
      start: [number, number, number];
      end: [number, number, number];
      strength: number;
      color: THREE.Color;
      particle1Id: number;
      particle2Id: number;
    }> = [];

    const processedPairs = new Set<string>();

    particles.forEach((particle1) => {
      const relations = relationshipMap.get(particle1.id);
      if (!relations) return;

      relations.forEach((strength, particle2Id) => {
        // Avoid duplicates
        const pairKey = [particle1.id, particle2Id].sort().join('-');
        if (processedPairs.has(pairKey)) return;
        processedPairs.add(pairKey);

        const particle2 = particles.find((p) => p.id === particle2Id);
        if (!particle2) return;

        // Only show connections with meaningful strength
        if (strength < 0.1) return;

        const color = getConnectionColor(particle1.sentiment, particle2.sentiment);

        result.push({
          id: pairKey,
          start: particle1.position,
          end: particle2.position,
          strength: Math.min(strength, 1),
          color,
          particle1Id: particle1.id,
          particle2Id: particle2.id,
        });
      });
    });

    return result;
  }, [particles, relationshipMap]);

  return (
    <group>
      {connections.map((connection) => {
        const isHighlighted =
          selectedKeywordId === connection.particle1Id ||
          selectedKeywordId === connection.particle2Id ||
          hoveredKeywordId === connection.particle1Id ||
          hoveredKeywordId === connection.particle2Id;

        return (
          <FlowingConnection
            key={connection.id}
            start={connection.start}
            end={connection.end}
            strength={connection.strength}
            color={connection.color}
            isHighlighted={isHighlighted}
          />
        );
      })}
    </group>
  );
};
