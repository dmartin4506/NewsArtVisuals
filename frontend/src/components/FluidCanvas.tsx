/**
 * Main Three.js canvas component with ethereal scene setup.
 * Creates an immersive, artistic visualization environment.
 */
import React, { useRef, useEffect, useState, Suspense, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Vignette,
  Noise,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import { KeywordParticles } from './KeywordParticles';
import { AmbientAtmosphere, EtherealWisps } from './AmbientAtmosphere';
import { FluidPhysicsSimulation } from './FluidPhysics';
import { AnaglyphRenderer } from './AnaglyphEffect';
import { useVisualizationStore } from '../store/visualizationStore';
import { usePhysicsLoop } from '../hooks/usePhysicsLoop';

// Infinite space background - simple dark sphere, no flickering elements
const InfiniteBackground: React.FC = () => {
  return (
    <mesh scale={[500, 500, 500]}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshBasicMaterial
        color="#050508"
        side={THREE.BackSide}
      />
    </mesh>
  );
};

// Distant star field for depth - using seeded positions
const StarField: React.FC = () => {
  const starsRef = useRef<THREE.Points>(null);
  const count = 400;
  
  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    
    // Use seeded pseudo-random for consistent values
    const seededRandom = (seed: number) => {
      const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    
    for (let i = 0; i < count; i++) {
      const seed = i * 3.14159;
      const radius = 180 + seededRandom(seed) * 150;
      const theta = seededRandom(seed + 1) * Math.PI * 2;
      const phi = Math.acos(2 * seededRandom(seed + 2) - 1);
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
      
      // Subtle color variation
      const colorChoice = seededRandom(seed + 3);
      if (colorChoice < 0.3) {
        colors[i * 3] = 1; colors[i * 3 + 1] = 0.7; colors[i * 3 + 2] = 0.8;
      } else if (colorChoice < 0.6) {
        colors[i * 3] = 0.7; colors[i * 3 + 1] = 0.8; colors[i * 3 + 2] = 1;
      } else {
        colors[i * 3] = 0.9; colors[i * 3 + 1] = 0.9; colors[i * 3 + 2] = 1;
      }
    }
    
    return { positions, colors };
  }, []);

  useFrame((state) => {
    if (starsRef.current) {
      starsRef.current.rotation.y = state.clock.elapsedTime * 0.003;
    }
  });

  return (
    <points ref={starsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.4}
        vertexColors
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};

const Scene: React.FC = () => {
  const { keywords, relationships, setSelectedKeyword, setHoveredKeyword, is3DMode } =
    useVisualizationStore();
  const [simulation, setSimulation] = useState<FluidPhysicsSimulation | null>(null);
  const [particles, setParticles] = useState<any[]>([]);

  // Initialize physics simulation when keywords change
  useEffect(() => {
    if (keywords.length > 0) {
      const sim = new FluidPhysicsSimulation(keywords, relationships);
      setSimulation(sim);
      setParticles(sim.getParticles());
    }
  }, [keywords, relationships]);

  // Physics update loop
  usePhysicsLoop((deltaTime) => {
    if (simulation) {
      simulation.update(deltaTime);
      setParticles([...simulation.getParticles()]);
    }
  });

  const handleParticleClick = (particle: any) => {
    const keyword = keywords.find((k) => k.id === particle.id);
    if (keyword) {
      setSelectedKeyword(keyword);
    }
  };

  const handleParticleHover = (particle: any | null) => {
    const keyword = particle ? keywords.find((k) => k.id === particle.id) : null;
    setHoveredKeyword(keyword || null);
  };

  return (
    <>
      {/* Infinite space background */}
      <InfiniteBackground />

      {/* Distant stars for infinite depth */}
      <StarField />

      {/* Ambient lighting - soft and atmospheric, positioned far out */}
      <ambientLight intensity={0.25} color="#b39ddb" />
      <pointLight position={[80, 80, 80]} intensity={0.4} color="#ff6b9d" distance={300} />
      <pointLight position={[-80, -80, 80]} intensity={0.3} color="#5c6bc0" distance={300} />
      <pointLight position={[0, 0, -60]} intensity={0.2} color="#80cbc4" distance={200} />
      <pointLight position={[0, 60, 0]} intensity={0.2} color="#ffa726" distance={200} />

      {/* Camera */}
      <PerspectiveCamera makeDefault position={[0, 0, 60]} fov={60} near={0.1} far={1000} />

      {/* Camera controls - extended range for free exploration */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={10}
        maxDistance={300}
        dampingFactor={0.05}
        rotateSpeed={0.4}
        zoomSpeed={0.8}
        autoRotate
        autoRotateSpeed={0.15}
        enableDamping
      />

      {/* Ambient atmosphere - floating particles spread across space */}
      <AmbientAtmosphere particleCount={1000} spread={200} />

      {/* Ethereal wisps - larger floating forms throughout the space */}
      <EtherealWisps count={60} />

      {/* Keyword particles and connections */}
      {particles.length > 0 && (
        <KeywordParticles
          particles={particles}
          relationshipMap={simulation?.relationshipMap || new Map()}
          onParticleClick={handleParticleClick}
          onParticleHover={handleParticleHover}
        />
      )}

      {/* Anaglyph 3D renderer - renders scene in stereoscopic 3D when enabled */}
      <AnaglyphRenderer enabled={is3DMode} />

      {/* Post-processing effects - only when not in 3D mode (anaglyph has its own rendering) */}
      {!is3DMode && (
        <EffectComposer>
          <Bloom
            intensity={0.8}
            luminanceThreshold={0.1}
            luminanceSmoothing={0.9}
            mipmapBlur
            radius={0.8}
          />
          <ChromaticAberration
            blendFunction={BlendFunction.NORMAL}
            offset={new THREE.Vector2(0.0008, 0.0008)}
            radialModulation={false}
            modulationOffset={0.5}
          />
          <Vignette
            darkness={0.5}
            offset={0.3}
            blendFunction={BlendFunction.NORMAL}
          />
          <Noise
            opacity={0.03}
            blendFunction={BlendFunction.OVERLAY}
          />
        </EffectComposer>
      )}
    </>
  );
};

// Loading component with ethereal styling
const LoadingScreen: React.FC = () => (
  <div className="w-full h-full flex items-center justify-center">
    <div className="text-center">
      <div className="relative">
        {/* Animated loading orb */}
        <div className="w-24 h-24 mx-auto mb-6 relative">
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-pink-500/30 to-purple-500/30 animate-pulse blur-xl" />
          <div className="absolute inset-2 rounded-full bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 animate-pulse blur-lg" style={{ animationDelay: '0.5s' }} />
          <div className="absolute inset-4 rounded-full bg-gradient-to-r from-pink-400/40 to-purple-400/40 animate-spin" style={{ animationDuration: '3s' }} />
          <div className="absolute inset-6 rounded-full bg-gradient-to-r from-cyan-400/30 to-teal-400/30 animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }} />
        </div>
        <div className="text-2xl font-light tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-purple-300 to-cyan-300 mb-3">
          Materializing
        </div>
        <div className="text-sm text-gray-500 font-light tracking-widest uppercase">
          Rendering the media landscape
        </div>
      </div>
    </div>
  </div>
);

// Error component with ethereal styling
const ErrorScreen: React.FC<{ message: string }> = ({ message }) => (
  <div className="w-full h-full flex items-center justify-center">
    <div className="text-center max-w-md px-8">
      <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-r from-red-500/20 to-orange-500/20 flex items-center justify-center">
        <div className="w-8 h-8 text-red-400">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
      </div>
      <div className="text-xl font-light text-gray-300 mb-2">
        Unable to materialize
      </div>
      <div className="text-sm text-gray-500">
        {message}
      </div>
    </div>
  </div>
);

export const FluidCanvas: React.FC = () => {
  const { loading, error } = useVisualizationStore();

  if (loading) {
    return <LoadingScreen />;
  }

  if (error) {
    return <ErrorScreen message={error} />;
  }

  return (
    <Canvas
      className="w-full h-full"
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
      dpr={[1, 2]}
    >
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
    </Canvas>
  );
};
