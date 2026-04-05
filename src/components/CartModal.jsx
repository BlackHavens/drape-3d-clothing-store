import { useState, useMemo } from "react";
import { useClothingStore } from "../store/clothingStore";
import { CheckoutModal } from "./CheckoutModal";

export function CartModal({ onClose }) {
  const { cart, removeFromCart, clearCart } = useClothingStore();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const total = useMemo(() => cart.reduce((sum, i) => sum + i.price, 0), [cart]);

  const handleOrderDone = () => {
    clearCart();
    setCheckoutOpen(false);
    onClose();
  };

  return (
    <>
      <div className="cart-overlay" onClick={onClose}>
        <div className="cart-modal" onClick={(e) => e.stopPropagation()}>
          <div className="cart-modal-header">
            <h2 className="cart-modal-title">Your Cart</h2>
            <button className="cart-modal-close" onClick={onClose}>✕</button>
          </div>

          {cart.length === 0 ? (
            <p className="cart-modal-empty">Your cart is empty.</p>
          ) : (
            <>
              <ul className="cart-modal-list">
                {cart.map((item) => (
                  <li key={item.cartId} className="cart-modal-item">
                    <div
                      className="cart-modal-swatch"
                      style={{ background: item.customization?.color || item.defaultColor || "#888" }}
                    />
                    <div className="cart-modal-info">
                      <span className="cart-modal-name">{item.name}</span>
                      <span className="cart-modal-category">{item.category}</span>
                      {item.customization?.material && (
                        <span className="cart-modal-material">{item.customization.material}</span>
                      )}
                    </div>
                    <span className="cart-modal-price">${item.price}</span>
                    <button
                      className="cart-modal-remove"
                      onClick={() => removeFromCart(item.cartId)}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>

              <div className="cart-modal-footer">
                <div className="cart-modal-total">
                  <span>Total</span>
                  <strong>${total}</strong>
                </div>
                <button
                  className="cart-modal-checkout"
                  onClick={() => setCheckoutOpen(true)}
                >
                  Buy Now
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {checkoutOpen && (
        <CheckoutModal
          total={total}
          onClose={() => setCheckoutOpen(false)}
          onConfirm={handleOrderDone}
        />
      )}
    </>
  );
}
