/**
 * Hook for managing the physics animation loop.
 */
import { useFrame } from '@react-three/fiber';
import { useVisualizationStore } from '../store/visualizationStore';

export const usePhysicsLoop = (updateCallback: (deltaTime: number) => void) => {
  const { isPlaying, hoveredKeyword } = useVisualizationStore();

  useFrame((_state, delta) => {
    // Pause physics when a keyword is hovered or animation is paused
    if (!isPlaying || hoveredKeyword) {
      return;
    }

    // Call the update callback with delta time
    updateCallback(delta);
  });
};


