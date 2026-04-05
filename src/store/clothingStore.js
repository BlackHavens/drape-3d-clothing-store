import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

// ─── Mutual Exclusion Groups ──────────────────────────────────────────────────
// Categories in the same group: selecting one deselects the others
export const EXCLUSIVE_GROUPS = [
  ["tshirt", "sweatshirt", "hoodie"],
];

// ─── Clothing Hierarchy ───────────────────────────────────────────────────────
// Defines render order (higher = rendered on top / outside)
export const CLOTHING_HIERARCHY = {
  shoes: 0,
  pants: 1,
  tshirt: 2,
  sweatshirt: 3,
  hoodie: 4,
};

// ─── Clothing Catalog ─────────────────────────────────────────────────────────
export const CLOTHING_CATALOG = {
  tshirt: [
    {
      id: "tshirt-basic-white",
      name: "Basic White Tee",
      thumbnail: "/thumbnails/tshirt-white.jpg",
      modelPath: "/models/clothes/tshirt-basic.glb",
      meshName: "tshirt_mesh",
      defaultColor: "#ffffff",
      materials: ["cotton"],
      price: 29,
    },
    {
      id: "tshirt-stripe",
      name: "Classic Stripe",
      thumbnail: "/thumbnails/tshirt-stripe.jpg",
      modelPath: "/models/clothes/tshirt-stripe.glb",
      meshName: "tshirt_mesh",
      defaultColor: "#1a1a2e",
      materials: ["cotton"],
      price: 35,
    },
    {
      id: "tshirt-graphic",
      name: "Graphic Print",
      thumbnail: "/thumbnails/tshirt-graphic.jpg",
      modelPath: "/models/clothes/tshirt-graphic.glb",
      meshName: "tshirt_mesh",
      defaultColor: "#2d3748",
      materials: ["cotton"],
      price: 45,
    },
  ],
  sweatshirt: [
    {
      id: "sweatshirt-classic",
      name: "Classic Crewneck",
      thumbnail: "/thumbnails/sweatshirt-classic.jpg",
      modelPath: "/models/clothes/sweatshirt-classic.glb",
      meshName: "sweatshirt_mesh",
      defaultColor: "#718096",
      materials: ["cotton", "fleece"],
      price: 65,
    },
    {
      id: "sweatshirt-oversized",
      name: "Oversized Drop",
      thumbnail: "/thumbnails/sweatshirt-oversized.jpg",
      modelPath: "/models/clothes/sweatshirt-oversized.glb",
      meshName: "sweatshirt_mesh",
      defaultColor: "#e2e8f0",
      materials: ["cotton", "fleece"],
      price: 75,
    },
  ],
  hoodie: [
    {
  id: "hoodie-zip",
  name: "Zip-Up Hoodie",
  thumbnail: "/thumbnails/hoodie-zip.jpg",
  modelPath: "/models/clothes/hoodie-zip.glb",
  meshName: "hoodie_zip",
  defaultColor: null,   // ← null = use original Blender material
  materials: ["cotton", "fleece", "denim"],
  price: 89,
},
    {
      id: "hoodie-pullover",
      name: "Pullover Essential",
      thumbnail: "/thumbnails/hoodie-pullover.jpg",
      modelPath: "/models/clothes/hoodie-pullover.glb",
      meshName: "hoodie_mesh",
      defaultColor: "#4a5568",
      materials: ["cotton", "fleece"],
      price: 85,
    },
  ],
  pants: [
    {
      id: "pants-slim-jeans",
      name: "Slim Fit Jeans",
      thumbnail: "/thumbnails/pants-jeans.jpg",
      modelPath: "/models/clothes/pants-jeans.glb",
      meshName: "pants_mesh",
      defaultColor: "#2b6cb0",
      materials: ["denim"],
      price: 79,
    },
    {
      id: "pants-chino",
      name: "Chino Trousers",
      thumbnail: "/thumbnails/pants-chino.jpg",
      modelPath: "/models/clothes/pants-chino.glb",
      meshName: "pants_mesh",
      defaultColor: "#d4a96a",
      materials: ["cotton"],
      price: 69,
    },
    {
      id: "pants-jogger",
      name: "Jogger Sweatpants",
      thumbnail: "/thumbnails/pants-jogger.jpg",
      modelPath: "/models/clothes/pants-jogger.glb",
      meshName: "pants_mesh",
      defaultColor: "#1a202c",
      materials: ["fleece"],
      price: 59,
    },
  ],
  shoes: [
    {
      id: "shoes-sneaker-low",
      name: "Low-Top Sneaker",
      thumbnail: "/thumbnails/shoes-sneaker.jpg",
      modelPath: "/models/clothes/shoes-sneaker-low.glb",
      meshName: "shoes_mesh",
      defaultColor: "#ffffff",
      materials: ["leather"],
      price: 120,
    },
    {
      id: "shoes-boot",
      name: "Chelsea Boot",
      thumbnail: "/thumbnails/shoes-boot.jpg",
      modelPath: "/models/clothes/shoes-boot.glb",
      meshName: "shoes_mesh",
      defaultColor: "#1a1a1a",
      materials: ["leather"],
      price: 150,
    },
    {
      id: "shoes-runner",
      name: "Performance Runner",
      thumbnail: "/thumbnails/shoes-runner.jpg",
      modelPath: "/models/clothes/shoes-runner.glb",
      meshName: "shoes_mesh",
      defaultColor: "#fc8181",
      materials: ["cotton"],
      price: 110,
    },
  ],
};

// ─── Material Presets ─────────────────────────────────────────────────────────
export const MATERIAL_PRESETS = {
  cotton: {
    roughness: 0.9,
    metalness: 0.0,
    envMapIntensity: 0.3,
    normalScale: 0.5,
  },
  denim: {
    roughness: 0.85,
    metalness: 0.0,
    envMapIntensity: 0.2,
    normalScale: 1.2,
  },
  fleece: {
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.1,
    normalScale: 0.8,
  },
  leather: {
    roughness: 0.4,
    metalness: 0.1,
    envMapIntensity: 0.8,
    normalScale: 0.6,
  },
};

// ─── Store Helpers ────────────────────────────────────────────────────────────
function patchCustomization(state, itemId, patch) {
  return {
    clothingCustomization: {
      ...state.clothingCustomization,
      [itemId]: { ...state.clothingCustomization[itemId], ...patch },
    },
  };
}

// ─── Store ────────────────────────────────────────────────────────────────────
export const useClothingStore = create(
  subscribeWithSelector((set, get) => ({
    selectedClothing: {
      tshirt: null,
      sweatshirt: null,
      hoodie: null,
      pants: null,
      shoes: null,
    },

    clothingCustomization: {},

    skinTone: "#d4a574",
    highlightedCategory: null,
    activeCategory: "tshirt",
    savedOutfits: [],
    cart: [],
    visibilityOverrides: {},

    // ── Actions ──────────────────────────────────────────────────────────────

    selectClothingItem: (category, item) => {
      const peers = EXCLUSIVE_GROUPS.find((g) => g.includes(category)) ?? [];
      set((state) => {
        const selectedClothing = { ...state.selectedClothing, [category]: item };
        peers.forEach((peer) => { if (peer !== category) selectedClothing[peer] = null; });
        return {
          selectedClothing,
          clothingCustomization: {
            ...state.clothingCustomization,
            [item.id]: {
              color: item.defaultColor,
              material: item.materials[0],
              texture: null,
            },
          },
        };
      });
    },

    removeClothingItem: (category) => {
      set((state) => ({
        selectedClothing: { ...state.selectedClothing, [category]: null },
      }));
    },

    updateClothingColor: (itemId, color) =>
      set((state) => patchCustomization(state, itemId, { color })),

    updateClothingMaterial: (itemId, material) =>
      set((state) => patchCustomization(state, itemId, { material })),

    updateClothingTexture: (itemId, textureUrl) =>
      set((state) => patchCustomization(state, itemId, { texture: textureUrl })),

    toggleItemVisibility: (category) => {
      set((state) => ({
        visibilityOverrides: {
          ...state.visibilityOverrides,
          [category]: !state.visibilityOverrides[category],
        },
      }));
    },

    setSkinTone: (tone) => set({ skinTone: tone }),
    setHighlightedCategory: (cat) => set({ highlightedCategory: cat }),
    setActiveCategory: (cat) => set({ activeCategory: cat }),

    saveOutfit: (name) => {
      const { selectedClothing, clothingCustomization, skinTone } = get();
      const outfit = {
        id: Date.now(),
        name,
        timestamp: new Date().toISOString(),
        selectedClothing: JSON.parse(JSON.stringify(selectedClothing)),
        customization: JSON.parse(JSON.stringify(clothingCustomization)),
        skinTone,
      };
      set((state) => ({ savedOutfits: [...state.savedOutfits, outfit] }));
      return outfit;
    },

    loadOutfit: (outfit) => {
      set({
        selectedClothing: outfit.selectedClothing,
        clothingCustomization: outfit.customization,
        skinTone: outfit.skinTone,
      });
    },

    addToCart: () => {
      const { selectedClothing, clothingCustomization } = get();
      const cartItems = Object.entries(selectedClothing)
        .filter(([, item]) => item !== null)
        .map(([category, item]) => ({
          ...item,
          category,
          customization: clothingCustomization[item.id] || {},
          cartId: `${item.id}-${Date.now()}`,
        }));
      set((state) => ({ cart: [...state.cart, ...cartItems] }));
    },

    removeFromCart: (cartId) => {
      set((state) => ({
        cart: state.cart.filter((item) => item.cartId !== cartId),
      }));
    },

    clearCart: () => set({ cart: [] }),

    getTotalPrice: () => {
      const { selectedClothing } = get();
      return Object.values(selectedClothing)
        .filter(Boolean)
        .reduce((sum, item) => sum + item.price, 0);
    },

    getEffectiveVisibility: (category) => {
      const { visibilityOverrides } = get();
      return visibilityOverrides[category] !== true;
    },
  }))
);
