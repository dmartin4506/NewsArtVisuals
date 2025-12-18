/**
 * Curved Orbiting Text Component - Text curves around the sphere like a ring.
 * Each letter follows the arc of the orbit, creating wrapped text that orbits.
 */
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

interface OrbitingWordProps {
  text: string;
  baseSize: number;
  frequency: number;
  importance: number;
  sentiment: number;
  isHovered: boolean;
  isSelected: boolean;
}

// Get text color based on sentiment
const getTextColor = (sentiment: number): string => {
  if (sentiment > 0.2) return '#ffb4c8'; // Soft rose
  if (sentiment < -0.2) return '#a8c5ff'; // Soft blue
  return '#d4c5f9'; // Soft lavender
};

export const OrbitingWord: React.FC<OrbitingWordProps> = ({
  text,
  baseSize,
  frequency,
  importance,
  sentiment,
  isHovered,
  isSelected,
}) => {
  const orbitGroupRef = useRef<THREE.Group>(null);
  
  // Calculate orbit parameters
  const orbitParams = useMemo(() => {
    const textLength = text.length;
    
    // For longer words, increase the orbit radius so letters have more room
    const baseRadius = baseSize * 1.35 + 0.5;
    const radiusBoost = textLength > 10 ? (textLength - 10) * 0.08 : 0;
    const orbitRadius = baseRadius + radiusBoost;
    
    // Orbit speed - higher frequency = faster, larger size = slower
    const baseSpeed = 0.3;
    const frequencyFactor = Math.min(frequency / 20, 2.0);
    const sizeFactor = 1 / (baseSize * 0.3 + 0.7);
    const orbitSpeed = baseSpeed * frequencyFactor * sizeFactor;
    
    // Font size - scale down slightly for very long words
    const baseFontSize = 0.22 + importance * 0.25 + baseSize * 0.08;
    const fontScale = textLength > 12 ? Math.max(0.6, 1 - (textLength - 12) * 0.03) : 1;
    const fontSize = baseFontSize * fontScale;
    
    // Letter spacing in radians - consistent spacing, scales with orbit radius
    // Larger radius = we can fit more letters comfortably
    const minSpacing = 0.12; // Minimum spacing between letters
    const idealSpacing = 0.16; // Ideal spacing
    const maxArc = Math.PI * 1.5; // Don't wrap more than 3/4 of the circle
    
    // Calculate spacing that fits within max arc
    const spacingForMaxArc = maxArc / Math.max(textLength - 1, 1);
    const letterSpacing = Math.max(minSpacing, Math.min(idealSpacing, spacingForMaxArc));
    
    return { orbitRadius, orbitSpeed, fontSize, letterSpacing };
  }, [baseSize, frequency, importance, text.length, text]);

  const color = getTextColor(sentiment);
  const opacity = isHovered || isSelected ? 1 : 0.9;
  const scale = isHovered ? 1.15 : isSelected ? 1.25 : 1;

  // Create curved letter positions
  const letters = useMemo(() => {
    const chars = text.toUpperCase().split('');
    const letterData = [];
    
    // Center the word on the orbit
    const totalArc = (chars.length - 1) * orbitParams.letterSpacing;
    const startAngle = -totalArc / 2;
    
    for (let i = 0; i < chars.length; i++) {
      const angle = startAngle + i * orbitParams.letterSpacing;
      letterData.push({
        char: chars[i],
        angle: angle,
        index: i,
      });
    }
    
    return letterData;
  }, [text, orbitParams.letterSpacing]);

  // Animate the orbit
  useFrame((state) => {
    if (!orbitGroupRef.current) return;
    
    const time = state.clock.elapsedTime;
    
    // Rotate the entire curved word around Y axis
    orbitGroupRef.current.rotation.y = time * orbitParams.orbitSpeed;
    
    // Slight wobble for organic feel
    orbitGroupRef.current.rotation.x = Math.sin(time * 0.12) * 0.08;
    orbitGroupRef.current.rotation.z = Math.cos(time * 0.09) * 0.04;
  });

  return (
    <group ref={orbitGroupRef}>
      {/* Each letter positioned along the curve */}
      {letters.map((letter, idx) => {
        // Position on the orbit circle
        const x = Math.sin(letter.angle) * orbitParams.orbitRadius;
        const z = Math.cos(letter.angle) * orbitParams.orbitRadius;
        
        // Rotate letter to face outward tangent to the circle
        const rotationY = letter.angle;
        
        return (
          <group key={idx} position={[x, 0, z]} rotation={[0, rotationY, 0]}>
            <Text
              fontSize={orbitParams.fontSize * scale}
              color={color}
              anchorX="center"
              anchorY="middle"
              fillOpacity={opacity}
              outlineWidth={0.018}
              outlineColor="#000000"
              outlineOpacity={0.5}
            >
              {letter.char}
            </Text>
          </group>
        );
      })}
      
      {/* Subtle orbit ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[orbitParams.orbitRadius - 0.012, orbitParams.orbitRadius + 0.012, 64]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isHovered ? 0.12 : isSelected ? 0.15 : 0.04}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

// Export with the name used in KeywordParticles
export const OrbitingLetters = OrbitingWord;
