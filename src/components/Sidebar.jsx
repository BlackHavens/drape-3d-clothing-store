import { useState } from "react";
import { useClothingStore, CLOTHING_CATALOG } from "../store/clothingStore";

const CATEGORY_ICONS = {
  tshirt: "👕",
  sweatshirt: "🧥",
  hoodie: "🪡",
  pants: "👖",
  shoes: "👟",
};

const CATEGORY_LABELS = {
  tshirt: "T-Shirt / Polo",
  sweatshirt: "Sweatshirts",
  hoodie: "Hoodies",
  pants: "Pants",
  shoes: "Shoes",
};

const SKIN_TONES = [
  { color: "#F5DCBE", label: "White / Caucasian" },
  { color: "#E8C99A", label: "Yellow / Mongolian" },
  { color: "#C68642", label: "Brown / Malayan" },
  { color: "#4A2912", label: "Black / Ethiopian" },
  { color: "#C06040", label: "Red / American" },
];

export function Sidebar({ activePanel, setActivePanel }) {
  const {
    activeCategory, setActiveCategory,
    selectedClothing, selectClothingItem, removeClothingItem,
    skinTone, setSkinTone,
    visibilityOverrides, toggleItemVisibility,
    getTotalPrice,
    addToCart,
  } = useClothingStore();

  const [expandedCategory, setExpandedCategory] = useState(activeCategory);

  const handleCategoryClick = (cat) => {
    setExpandedCategory(expandedCategory === cat ? null : cat);
    setActiveCategory(cat);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-tabs">
        <button
          className={`sidebar-tab ${activePanel === "categories" ? "active" : ""}`}
          onClick={() => setActivePanel("categories")}
        >
          Clothes
        </button>
        <button
          className={`sidebar-tab ${activePanel === "customize" ? "active" : ""}`}
          onClick={() => setActivePanel("customize")}
        >
          Avatar
        </button>
      </div>

      <div className="sidebar-content">
        {activePanel === "categories" && (
          <div className="categories-panel">
            {Object.keys(CLOTHING_CATALOG).map((category) => (
              <div key={category} className="category-group">
                <button
                  className={`category-header ${expandedCategory === category ? "expanded" : ""}`}
                  onClick={() => handleCategoryClick(category)}
                >
                  <span className="category-icon">{CATEGORY_ICONS[category]}</span>
                  <span className="category-label">{CATEGORY_LABELS[category]}</span>
                  {selectedClothing[category] && (
                    <span className="category-badge">✓</span>
                  )}
                  <span className="category-chevron">
                    {expandedCategory === category ? "▾" : "▸"}
                  </span>
                </button>

                {expandedCategory === category && (
                  <div className="items-grid">
                    <button
                      className={`item-card none-card ${!selectedClothing[category] ? "selected" : ""}`}
                      onClick={() => removeClothingItem(category)}
                    >
                      <span className="none-icon">✕</span>
                      <span className="item-name">None</span>
                    </button>

                    {CLOTHING_CATALOG[category].map((item) => {
                      const isSelected = selectedClothing[category]?.id === item.id;
                      const isHidden = visibilityOverrides[category];

                      return (
                        <div key={item.id} className="item-card-wrapper">
                          <button
                            className={`item-card ${isSelected ? "selected" : ""}`}
                            onClick={() => selectClothingItem(category, item)}
                          >
                            <div
                              className="item-thumbnail"
                              style={{ background: item.defaultColor }}
                            >
                              {item.thumbnail ? (
                                <img src={item.thumbnail} alt={item.name} />
                              ) : (
                                <span className="thumbnail-placeholder">
                                  {CATEGORY_ICONS[category]}
                                </span>
                              )}
                            </div>
                            <span className="item-name">{item.name}</span>
                            <span className="item-price">${item.price}</span>
                          </button>

                          {isSelected && (
                            <button
                              className={`visibility-toggle ${isHidden ? "hidden" : ""}`}
                              onClick={() => toggleItemVisibility(category)}
                              title={isHidden ? "Show" : "Hide"}
                            >
                              {isHidden ? "◻" : "◼"}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            ))}

            <div className="cart-section">
              <div className="total-price">
                Total: <strong>${getTotalPrice()}</strong>
              </div>
              <button className="add-to-cart-btn" onClick={addToCart}>
                Add Outfit to Cart 🛒
              </button>
            </div>
          </div>
        )}

        {activePanel === "customize" && (
          <div className="avatar-panel">
            <div className="panel-section">
              <h3 className="panel-title">Skin Tone</h3>
              <div className="skin-tone-grid">
                {SKIN_TONES.map(({ color, label }) => (
                  <button
                    key={color}
                    className={`skin-tone-btn ${skinTone === color ? "selected" : ""}`}
                    style={{ background: color }}
                    onClick={() => setSkinTone(color)}
                    title={label}
                  />
                ))}
              </div>
              <input
                type="color"
                value={skinTone}
                onChange={(e) => setSkinTone(e.target.value)}
                className="color-picker-input"
                title="Custom skin tone"
              />
            </div>

          </div>
        )}
      </div>
    </aside>
  );
}

