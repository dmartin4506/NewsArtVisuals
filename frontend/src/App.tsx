/**
 * Main App component.
 */
import { FluidCanvas } from './components/FluidCanvas';
import { Controls } from './components/Controls';
import { Sidebar } from './components/Sidebar';
import { MetadataOverlay } from './components/MetadataOverlay';
import { useNewsData } from './hooks/useNewsData';

function App() {
  // Initialize data fetching
  useNewsData();

  return (
    <div className="w-full h-full relative">
      {/* Main 3D Canvas */}
      <FluidCanvas />

      {/* UI Overlays */}
      <Controls />
      <MetadataOverlay />
      <Sidebar />
    </div>
  );
}

export default App;


