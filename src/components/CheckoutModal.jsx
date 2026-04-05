import { useState } from "react";

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria",
  "Bangladesh", "Belgium", "Bolivia", "Brazil", "Cambodia", "Canada", "Chile",
  "China", "Colombia", "Croatia", "Czech Republic", "Denmark", "Ecuador",
  "Egypt", "Ethiopia", "Finland", "France", "Germany", "Ghana", "Greece",
  "Guatemala", "Hungary", "India", "Indonesia", "Iran", "Iraq", "Ireland",
  "Israel", "Italy", "Japan", "Jordan", "Kazakhstan", "Kenya", "Malaysia",
  "Mexico", "Morocco", "Myanmar", "Nepal", "Netherlands", "New Zealand",
  "Nigeria", "Norway", "Pakistan", "Peru", "Philippines", "Poland", "Portugal",
  "Romania", "Russia", "Saudi Arabia", "Serbia", "Singapore", "South Africa",
  "South Korea", "Spain", "Sri Lanka", "Sweden", "Switzerland", "Taiwan",
  "Thailand", "Turkey", "Ukraine", "United Arab Emirates", "United Kingdom",
  "United States", "Venezuela", "Vietnam", "Zimbabwe",
];

const EMPTY_FORM = {
  firstName: "", lastName: "", email: "", phone: "",
  address: "", city: "", zip: "", country: "",
  cardName: "", cardNumber: "", expiry: "", cvv: "",
};

export function CheckoutModal({ total, onClose, onConfirm }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [step, setStep] = useState("details"); // "details" | "payment" | "success"
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const digitsOnly = (val, max) => val.replace(/\D/g, "").slice(0, max ?? Infinity);
  const formatCard = (val) => digitsOnly(val, 16).replace(/(.{4})/g, "$1 ").trim();
  const formatExpiry = (val) => digitsOnly(val, 4).replace(/^(\d{2})(\d)/, "$1/$2");

  const validateDetails = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "Required";
    if (!form.lastName.trim()) e.lastName = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email";
    if (!form.address.trim()) e.address = "Required";
    if (!form.city.trim()) e.city = "Required";
    if (!form.zip.trim()) e.zip = "Required";
    if (!form.country.trim()) e.country = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePayment = () => {
    const e = {};
    if (!form.cardName.trim()) e.cardName = "Required";
    if (form.cardNumber.replace(/\s/g, "").length < 16) e.cardNumber = "Invalid card number";
    if (!/^\d{2}\/\d{2}$/.test(form.expiry)) e.expiry = "Invalid expiry";
    if (form.cvv.length < 3) e.cvv = "Invalid CVV";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (validateDetails()) { setErrors({}); setStep("payment"); }
  };

  const handleConfirm = () => {
    if (validatePayment()) { setStep("success"); }
  };

  return (
    <div className="checkout-overlay" onClick={onClose}>
      <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>

        <div className="checkout-header">
          <div className="checkout-steps">
            <span className={`checkout-step ${step !== "success" ? "active" : "done"}`}>Details</span>
            <span className="checkout-step-sep">›</span>
            <span className={`checkout-step ${step === "payment" ? "active" : step === "success" ? "done" : ""}`}>Payment</span>
            <span className="checkout-step-sep">›</span>
            <span className={`checkout-step ${step === "success" ? "active" : ""}`}>Confirm</span>
          </div>
          <button className="cart-modal-close" onClick={onClose}>✕</button>
        </div>

        {step === "details" && (
          <div className="checkout-body">
            <h3 className="checkout-section-title">Shipping Details</h3>
            <div className="checkout-row">
              <Field label="First Name" value={form.firstName} onChange={set("firstName")} error={errors.firstName} placeholder="e.g. Juan" />
              <Field label="Last Name" value={form.lastName} onChange={set("lastName")} error={errors.lastName} placeholder="e.g. dela Cruz" />
            </div>
            <Field label="Email" type="email" value={form.email} onChange={set("email")} error={errors.email} placeholder="e.g. juan@email.com" />
            <Field label="Phone" type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: digitsOnly(e.target.value) }))} placeholder="e.g. 09171234567" />
            <Field label="Address" value={form.address} onChange={set("address")} error={errors.address} placeholder="e.g. 123 Rizal St, Brgy. San Antonio" />
            <div className="checkout-row">
              <Field label="City" value={form.city} onChange={set("city")} error={errors.city} placeholder="e.g. Makati" />
              <Field label="ZIP / Postal" value={form.zip} onChange={(e) => setForm((f) => ({ ...f, zip: digitsOnly(e.target.value) }))} error={errors.zip} placeholder="e.g. 1200" />
            </div>
            <div className="checkout-field">
              <label className="checkout-field-label">Country</label>
              <select
                className={`checkout-field-input ${errors.country ? "error" : ""}`}
                value={form.country}
                onChange={set("country")}
              >
                <option value="">Select a country...</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.country && <span className="checkout-field-error">{errors.country}</span>}
            </div>
          </div>
        )}

        {step === "payment" && (
          <div className="checkout-body">
            <h3 className="checkout-section-title">Payment</h3>
            <div className="checkout-card-preview">
              <div className="card-chip" />
              <div className="card-number">{form.cardNumber || "•••• •••• •••• ••••"}</div>
              <div className="card-bottom">
                <div>
                  <div className="card-label">Card Holder</div>
                  <div className="card-value">{form.cardName || "YOUR NAME"}</div>
                </div>
                <div>
                  <div className="card-label">Expires</div>
                  <div className="card-value">{form.expiry || "MM/YY"}</div>
                </div>
              </div>
            </div>
            <Field label="Name on Card" value={form.cardName} onChange={set("cardName")} error={errors.cardName} />
            <Field
              label="Card Number"
              value={form.cardNumber}
              onChange={(e) => setForm((f) => ({ ...f, cardNumber: formatCard(e.target.value) }))}
              error={errors.cardNumber}
              placeholder="1234 5678 9012 3456"
            />
            <div className="checkout-row">
              <Field
                label="Expiry"
                value={form.expiry}
                onChange={(e) => setForm((f) => ({ ...f, expiry: formatExpiry(e.target.value) }))}
                error={errors.expiry}
                placeholder="MM/YY"
              />
              <Field
                label="CVV"
                value={form.cvv}
                onChange={(e) => setForm((f) => ({ ...f, cvv: digitsOnly(e.target.value, 4) }))}
                error={errors.cvv}
                placeholder="•••"
              />
            </div>
            <div className="checkout-total-row">
              <span>Total to charge</span>
              <strong>${total}</strong>
            </div>
          </div>
        )}

        {step === "success" && (
          <div className="checkout-body checkout-success">
            <div className="success-icon">✓</div>
            <h3 className="success-title">Order Placed!</h3>
            <p className="success-sub">
              A confirmation has been sent to<br />
              <strong>{form.email}</strong>
            </p>
            <p className="success-address">
              Shipping to {form.firstName} {form.lastName},<br />
              {form.address}, {form.city} {form.zip}, {form.country}
            </p>
          </div>
        )}

        <div className="checkout-footer">
          {step === "details" && (
            <>
              <button className="checkout-btn-secondary" onClick={onClose}>Cancel</button>
              <button className="checkout-btn-primary" onClick={handleNext}>Continue to Payment →</button>
            </>
          )}
          {step === "payment" && (
            <>
              <button className="checkout-btn-secondary" onClick={() => { setErrors({}); setStep("details"); }}>← Back</button>
              <button className="checkout-btn-primary" onClick={handleConfirm}>Pay ${total}</button>
            </>
          )}
          {step === "success" && (
            <button className="checkout-btn-primary" style={{ width: "100%" }} onClick={onConfirm}>Done</button>
          )}
        </div>

      </div>
    </div>
  );
}

function Field({ label, value, onChange, error, type = "text", placeholder }) {
  return (
    <div className="checkout-field">
      <label className="checkout-field-label">{label}</label>
      <input
        className={`checkout-field-input ${error ? "error" : ""}`}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      {error && <span className="checkout-field-error">{error}</span>}
    </div>
  );
}
