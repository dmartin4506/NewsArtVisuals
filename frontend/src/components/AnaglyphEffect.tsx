/**
 * Anaglyph 3D Effect Component
 * Creates stereoscopic 3D rendering for red-cyan glasses.
 */
import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { AnaglyphEffect } from 'three/examples/jsm/effects/AnaglyphEffect.js';

interface AnaglyphRendererProps {
  enabled: boolean;
}

export const AnaglyphRenderer: React.FC<AnaglyphRendererProps> = ({ enabled }) => {
  const { gl, scene, camera, size } = useThree();
  const effectRef = useRef<AnaglyphEffect | null>(null);
  const normalRenderRef = useRef(true);

  // Initialize/destroy the anaglyph effect when enabled changes
  useEffect(() => {
    if (enabled) {
      // Create the anaglyph effect
      effectRef.current = new AnaglyphEffect(gl);
      effectRef.current.setSize(size.width, size.height);
      normalRenderRef.current = false;
    } else {
      // Dispose of the effect
      if (effectRef.current) {
        effectRef.current = null;
      }
      normalRenderRef.current = true;
    }

    return () => {
      if (effectRef.current) {
        effectRef.current = null;
      }
    };
  }, [enabled, gl, size.width, size.height]);

  // Update effect size when window resizes
  useEffect(() => {
    if (effectRef.current && enabled) {
      effectRef.current.setSize(size.width, size.height);
    }
  }, [size, enabled]);

  // Custom render loop for anaglyph
  useFrame(() => {
    if (enabled && effectRef.current) {
      effectRef.current.render(scene, camera);
    }
  }, 1); // Priority 1 to run after other useFrame hooks

  return null;
};

