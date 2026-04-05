import { useState, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  ContactShadows,
  useProgress,
  Html,
} from "@react-three/drei";
import { useClothingStore } from "./store/clothingStore";

import { AvatarModel } from "./components/AvatarModel";
import { ClothingLayer } from "./components/ClothingLayer";
import { Sidebar } from "./components/Sidebar";
import { TopBar, CameraControls, OutfitPanel } from "./components/TopBar";
import { ModelErrorBoundary } from "./components/ModelErrorBoundary";

function LoadingScreen() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="loading-screen">
        <div className="loading-ring" />
        <p className="loading-text">{Math.round(progress)}%</p>
        <p className="loading-label">Loading Assets</p>
      </div>
    </Html>
  );
}

function Scene() {
  const { selectedClothing, skinTone } = useClothingStore();

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <directionalLight position={[-5, 5, -5]} intensity={0.4} />
      <pointLight position={[0, 3, 3]} intensity={0.5} />

      <Environment preset="studio" />

      <Suspense fallback={<LoadingScreen />}>
        <group position={[0, -2, 0]}>
          <AvatarModel skinTone={skinTone} />
          {Object.entries(selectedClothing).map(([category, item]) =>
            item ? (
              <ModelErrorBoundary key={`${category}-${item.id}`}>
                <ClothingLayer category={category} item={item} />
              </ModelErrorBoundary>
            ) : null
          )}
        </group>
      </Suspense>

      <ContactShadows
  position={[0, -2.04, 0]}
  opacity={0.6}
  scale={4}
  blur={2}
  far={3}
/>
    </>
  );
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePanel, setActivePanel] = useState("categories");

  return (
    <div className="app-container">
      <TopBar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="main-layout">
        {sidebarOpen && (
          <Sidebar activePanel={activePanel} setActivePanel={setActivePanel} />
        )}

        <div className="canvas-container">
          <Canvas
  shadows
  camera={{ position: [0, 0.5, 3.5], fov: 60 }}
  gl={{ antialias: true, toneMappingExposure: 1.2 }}
>
            <Scene />
            <OrbitControls
  enablePan={false}
  minDistance={2}
  maxDistance={12}
  target={[0, -0.8, 0]}
  onStart={() => {
    window.__stopCameraAnimation?.();
    useClothingStore.getState().setHighlightedCategory(null);
  }}
/>
            <CameraControls />
          </Canvas>

          <OutfitPanel />
        </div>
      </div>
    </div>
  );
}
