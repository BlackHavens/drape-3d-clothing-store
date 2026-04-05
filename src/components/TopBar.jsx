import { useRef, useEffect, useState } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useClothingStore } from "../store/clothingStore";
import { CartModal } from "./CartModal";

export function TopBar({ sidebarOpen, setSidebarOpen }) {
  const { cart } = useClothingStore();
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <>
      <header className="topbar">
        <div className="topbar-left">
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
          <div className="brand">
            <span className="brand-icon">◈</span>
            <span className="brand-name">DRAPE</span>
            <span className="brand-tagline">3D Studio</span>
          </div>
        </div>

        <div className="topbar-right">
          <button className="cart-btn" onClick={() => setCartOpen(true)}>
            <span className="cart-icon">🛒</span>
            {cart.length > 0 && (
              <span className="cart-badge">{cart.length}</span>
            )}
          </button>
        </div>
      </header>

      {cartOpen && <CartModal onClose={() => setCartOpen(false)} />}
    </>
  );
}

const CAMERA_PRESETS = {
  default: { position: new THREE.Vector3(0, 0.5, 3.5), target: new THREE.Vector3(0, -0.8, 0) },
  front:   { position: new THREE.Vector3(0, 0.3, 3.5), target: new THREE.Vector3(0, 0.3, 0) },
  side:    { position: new THREE.Vector3(3.5, 0.3, 0), target: new THREE.Vector3(0, 0.3, 0) },
  back:    { position: new THREE.Vector3(0, 0.3, -3.5), target: new THREE.Vector3(0, 0.3, 0) },
  feet:    { position: new THREE.Vector3(0, -0.5, 2),  target: new THREE.Vector3(0, -1, 0) },
  top:     { position: new THREE.Vector3(0, 3.5, 1),   target: new THREE.Vector3(0, 0.5, 0) },
};

export function CameraControls() {
  const { camera } = useThree();
  const goalPosition = useRef(new THREE.Vector3(0, 0.5, 3.5));
  const goalTarget = useRef(new THREE.Vector3(0, -0.8, 0));
  const animating = useRef(false);

  useEffect(() => {
    window.__moveCameraTo = (preset) => {
      const p = CAMERA_PRESETS[preset];
      if (!p) return;
      goalPosition.current.copy(p.position);
      goalTarget.current.copy(p.target);
      animating.current = true;
      useClothingStore.getState().setHighlightedCategory(preset === "feet" ? "shoes" : null);
    };
    window.__stopCameraAnimation = () => { animating.current = false; };
    return () => {
      delete window.__moveCameraTo;
      delete window.__stopCameraAnimation;
    };
  }, []);

  useFrame((_, delta) => {
    if (!animating.current) return;
    camera.position.lerp(goalPosition.current, delta * 3);
    if (camera.position.distanceTo(goalPosition.current) < 0.01) {
      animating.current = false;
    }
  });

  return null;
}

export function CameraPresetButtons() {
  const presets = ["default", "front", "side", "back", "feet"];
  return (
    <div className="camera-presets">
      {presets.map((p) => (
        <button
          key={p}
          className="preset-btn"
          onClick={() => window.__moveCameraTo?.(p)}
        >
          {p.charAt(0).toUpperCase() + p.slice(1)}
        </button>
      ))}
    </div>
  );
}

export function OutfitPanel() {
  const {
    selectedClothing,
    removeClothingItem,
    saveOutfit,
    savedOutfits,
    loadOutfit,
    getTotalPrice,
  } = useClothingStore();

  const activeItems = Object.entries(selectedClothing).filter(([, item]) => item !== null);

  const handleSave = () => {
    const name = prompt("Name this outfit:");
    if (name) saveOutfit(name);
  };

  return (
    <div className="outfit-panel">
      <div className="outfit-header">
        <h3>Current Outfit</h3>
        <button className="save-outfit-btn" onClick={handleSave}>
          💾 Save
        </button>
      </div>

      {activeItems.length === 0 ? (
        <p className="outfit-empty">No items selected. Browse the categories!</p>
      ) : (
        <ul className="outfit-list">
          {activeItems.map(([category, item]) => (
            <li key={category} className="outfit-item">
              <div className="outfit-swatch" style={{ background: item.defaultColor }} />
              <div className="outfit-info">
                <span className="outfit-item-name">{item.name}</span>
                <span className="outfit-item-price">${item.price}</span>
              </div>
              <button className="outfit-remove" onClick={() => removeClothingItem(category)}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="outfit-total">
        <span>Total</span>
        <strong>${getTotalPrice()}</strong>
      </div>

      {savedOutfits.length > 0 && (
        <div className="saved-outfits">
          <h4>Saved Outfits</h4>
          {savedOutfits.map((outfit) => (
            <button key={outfit.id} className="saved-outfit-btn" onClick={() => loadOutfit(outfit)}>
              {outfit.name}
            </button>
          ))}
        </div>
      )}

      <CameraPresetButtons />
    </div>
  );
}
