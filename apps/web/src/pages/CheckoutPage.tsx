
import { useState, type FormEvent } from "react";
import { API_BASE_URL } from "../config/api";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./CheckoutPage.css";

type SavedAddress = {
  id: string;
  name: string;
  phone: string;
  pincode: string;
  city: string;
  state: string;
  address: string;
  type?: string;
};

type PaymentMethod =
  | "UPI"
  | "Credit/Debit Card"
  | "Net Banking"
  | "Wallets"
  | "Cash on Delivery";

function CheckoutPage() {
  const navigate = useNavigate();

  const {
    cartItems,
    subtotal,
    clearCart,
  } = useCart();

  const [savedAddresses] = useState<SavedAddress[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("shopsphereAddresses") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [selectedAddressId, setSelectedAddressId] = useState(
    savedAddresses.length > 0 ? savedAddresses[0].id : "new"
  );

  const [showNewAddress, setShowNewAddress] = useState(
    savedAddresses.length === 0
  );

  const [newAddress, setNewAddress] = useState({
    name: "",
    phone: "",
    pincode: "",
    city: "",
    state: "",
    address: "",
  });

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("UPI");

  const [paymentDetails, setPaymentDetails] = useState({
    upiId: "",
    cardNumber: "",
    cardName: "",
    expiry: "",
    cvv: "",
    bank: "",
    wallet: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deliveryCharge = subtotal >= 999 || subtotal === 0 ? 0 : 49;
  const total = subtotal + deliveryCharge;

  const handleAddressChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setNewAddress((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePaymentDetailsChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setPaymentDetails((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const getDeliveryAddress = (): SavedAddress | null => {
    if (selectedAddressId === "new" || showNewAddress) {
      const {
        name,
        phone,
        pincode,
        city,
        state,
        address,
      } = newAddress;

      if (
        !name.trim() ||
        !phone.trim() ||
        !pincode.trim() ||
        !city.trim() ||
        !state.trim() ||
        !address.trim()
      ) {
        return null;
      }

      return {
        id: `ADDR${Date.now()}`,
        name,
        phone,
        pincode,
        city,
        state,
        address,
        type: "Home",
      };
    }

    return (
      savedAddresses.find(
        (item) => item.id === selectedAddressId
      ) || null
    );
  };

  const validatePayment = (): boolean => {
    if (paymentMethod === "UPI") {
      if (!paymentDetails.upiId.trim()) {
        setError("Please enter your UPI ID.");
        return false;
      }

      if (!/^[\w.-]+@[\w.-]+$/.test(paymentDetails.upiId)) {
        setError("Please enter a valid UPI ID.");
        return false;
      }
    }

    if (paymentMethod === "Credit/Debit Card") {
      const cardNumber = paymentDetails.cardNumber.replace(/\s/g, "");

      if (
        !paymentDetails.cardName.trim() ||
        !/^\d{16}$/.test(cardNumber) ||
        !/^\d{2}\/\d{2}$/.test(paymentDetails.expiry) ||
        !/^\d{3,4}$/.test(paymentDetails.cvv)
      ) {
        setError("Please enter valid demo card details.");
        return false;
      }
    }

    if (paymentMethod === "Net Banking") {
      if (!paymentDetails.bank) {
        setError("Please select your bank.");
        return false;
      }
    }

    if (paymentMethod === "Wallets") {
      if (!paymentDetails.wallet) {
        setError("Please select a wallet.");
        return false;
      }
    }

    return true;
  };

  // PLACE ORDER - SAVE ORDER IN MONGODB

  const handlePlaceOrder = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    if (isSubmitting) {
      return;
    }

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const deliveryAddress = getDeliveryAddress();

    if (!deliveryAddress) {
      setError("Please complete or select a delivery address.");
      return;
    }

    if (!/^\d{10}$/.test(deliveryAddress.phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!/^\d{6}$/.test(deliveryAddress.pincode)) {
      setError("Please enter a valid 6-digit pincode.");
      return;
    }

    if (!validatePayment()) {
      return;
    }

    const token = localStorage.getItem("shopsphereToken");

    if (!token) {
      setError("Your login session has expired. Please log in again.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            orderItems: cartItems.map((item) => ({
              productId: item.id,
              name: item.name,
              image: item.image,
              category: item.category,
              price: item.price,
              quantity: item.quantity,
            })),

            shippingAddress: {
              name: deliveryAddress.name,
              phone: deliveryAddress.phone,
              pincode: deliveryAddress.pincode,
              city: deliveryAddress.city,
              state: deliveryAddress.state,
              address: deliveryAddress.address,
              type: deliveryAddress.type || "Home",
            },

            paymentMethod,
            subtotal,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to place your order."
        );
      }

      const savedOrder = result.order;

      if (!savedOrder) {
        throw new Error(
          "The server did not return the saved order."
        );
      }

      // Convert the MongoDB order into the format
      // used by the Order Success screen.

      const newOrder = {
        id: savedOrder.orderNumber,
        date: savedOrder.createdAt,
        estimatedDeliveryDate: savedOrder.estimatedDeliveryDate,

        items: savedOrder.orderItems.map((item: any) => ({
          id: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          category: item.category,
        })),

        subtotal: savedOrder.subtotal,
        deliveryCharge: savedOrder.deliveryCharge,
        total: savedOrder.total,

        address: {
          id: "saved-order-address",
          name: savedOrder.shippingAddress.name,
          fullName: savedOrder.shippingAddress.name,
          phone: savedOrder.shippingAddress.phone,
          pincode: savedOrder.shippingAddress.pincode,
          city: savedOrder.shippingAddress.city,
          state: savedOrder.shippingAddress.state,
          address: savedOrder.shippingAddress.address,
          street: savedOrder.shippingAddress.address,
          type: savedOrder.shippingAddress.type || "Home",
        },

        paymentMethod: savedOrder.paymentMethod,
        paymentStatus: savedOrder.paymentStatus,
        status: savedOrder.status,

        trackingHistory: savedOrder.trackingHistory || [],
      };

      // Clear the cart only after the server confirms the order.

      clearCart();

      navigate("/order-success", {
        state: { order: newOrder },
      });

    } catch (err) {
      console.error("Order placement error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to place your order. Please try again."
      );

      setIsSubmitting(false);
    }
  };

  // EMPTY CART SCREEN

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <div className="checkout-empty">
          <h2>Your cart is empty</h2>
          <p>Add some products before proceeding to checkout.</p>
          <Link to="/">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  // CHECKOUT PAGE

  return (
    <div className="checkout-page">
      <div className="checkout-heading">
        <h1>Secure Checkout</h1>
        <p>Complete your details to place your order.</p>
      </div>

      <form onSubmit={handlePlaceOrder}>
        <div className="checkout-layout">
          <div className="checkout-main">

            {/* DELIVERY ADDRESS */}

            <section className="checkout-card">
              <div className="checkout-card-heading">
                <span>1</span>
                <h2>Delivery Address</h2>
              </div>

              <div className="saved-addresses">
                {savedAddresses.length > 0 && (
                  <>
                    <h3>Select a saved address</h3>

                    {savedAddresses.map((item) => (
                      <label
                        key={item.id}
                        className={`saved-address-option ${
                          selectedAddressId === item.id && !showNewAddress
                            ? "selected"
                            : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryAddress"
                          checked={
                            selectedAddressId === item.id &&
                            !showNewAddress
                          }
                          onChange={() => {
                            setSelectedAddressId(item.id);
                            setShowNewAddress(false);
                          }}
                        />

                        <div>
                          <strong>{item.name}</strong>
                          <p>{item.address}</p>
                          <p>
                            {item.city}, {item.state} - {item.pincode}
                          </p>
                          <p>Phone: {item.phone}</p>
                        </div>
                      </label>
                    ))}
                  </>
                )}

                <button
                  type="button"
                  className="new-address-button"
                  onClick={() => {
                    setShowNewAddress(true);
                    setSelectedAddressId("new");
                  }}
                >
                  + Add a new address
                </button>
              </div>

              {showNewAddress && (
                <div className="checkout-address-form">
                  <h3>Enter delivery details</h3>

                  <label htmlFor="address-name">Full Name</label>
                  <input
                    id="address-name"
                    name="name"
                    value={newAddress.name}
                    onChange={handleAddressChange}
                    placeholder="Enter your full name"
                  />

                  <label htmlFor="address-phone">Phone Number</label>
                  <input
                    id="address-phone"
                    name="phone"
                    value={newAddress.phone}
                    onChange={handleAddressChange}
                    placeholder="10-digit phone number"
                    maxLength={10}
                  />

                  <label htmlFor="address-pincode">Pincode</label>
                  <input
                    id="address-pincode"
                    name="pincode"
                    value={newAddress.pincode}
                    onChange={handleAddressChange}
                    placeholder="6-digit pincode"
                    maxLength={6}
                  />

                  <label htmlFor="address-city">City</label>
                  <input
                    id="address-city"
                    name="city"
                    value={newAddress.city}
                    onChange={handleAddressChange}
                    placeholder="Enter your city"
                  />

                  <label htmlFor="address-state">State</label>
                  <input
                    id="address-state"
                    name="state"
                    value={newAddress.state}
                    onChange={handleAddressChange}
                    placeholder="Enter your state"
                  />

                  <label htmlFor="address-full">Full Address</label>
                  <textarea
                    id="address-full"
                    name="address"
                    value={newAddress.address}
                    onChange={handleAddressChange}
                    placeholder="House number, street, area and landmark"
                    rows={3}
                  />
                </div>
              )}
            </section>

            {/* PAYMENT METHOD */}

            <section className="checkout-card">
              <div className="checkout-card-heading">
                <span>2</span>
                <h2>Payment Method</h2>
              </div>

              <div className="payment-method-list">
                {(
                  [
                    {
                      name: "UPI",
                      icon: "📱",
                      description: "Google Pay, PhonePe, Paytm",
                    },
                    {
                      name: "Credit/Debit Card",
                      icon: "💳",
                      description: "Visa, Mastercard, RuPay",
                    },
                    {
                      name: "Net Banking",
                      icon: "🏦",
                      description: "Pay through your bank",
                    },
                    {
                      name: "Wallets",
                      icon: "👛",
                      description: "Paytm, Amazon Pay, Mobikwik",
                    },
                    {
                      name: "Cash on Delivery",
                      icon: "💵",
                      description: "Pay when your order arrives",
                    },
                  ] as {
                    name: PaymentMethod;
                    icon: string;
                    description: string;
                  }[]
                ).map((method) => (
                  <label
                    key={method.name}
                    className={`payment-method-option ${
                      paymentMethod === method.name ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.name}
                      checked={paymentMethod === method.name}
                      onChange={() => {
                        setPaymentMethod(method.name);
                        setError("");
                      }}
                    />

                    <span className="payment-method-icon">
                      {method.icon}
                    </span>

                    <span>
                      <strong>{method.name}</strong>
                      <small>{method.description}</small>
                    </span>
                  </label>
                ))}
              </div>

              {/* UPI DETAILS */}

              {paymentMethod === "UPI" && (
                <div className="payment-details-panel">
                  <h3>UPI Payment Details</h3>

                  <label htmlFor="upi-id">UPI ID</label>
                  <input
                    id="upi-id"
                    name="upiId"
                    value={paymentDetails.upiId}
                    onChange={handlePaymentDetailsChange}
                    placeholder="example@upi"
                  />

                  <p className="demo-note">
                    Demo checkout only. No real UPI payment will be processed.
                  </p>
                </div>
              )}

              {/* CARD DETAILS */}

              {paymentMethod === "Credit/Debit Card" && (
                <div className="payment-details-panel">
                  <h3>Card Details</h3>

                  <label htmlFor="card-name">Cardholder Name</label>
                  <input
                    id="card-name"
                    name="cardName"
                    value={paymentDetails.cardName}
                    onChange={handlePaymentDetailsChange}
                    placeholder="Name on card"
                  />

                  <label htmlFor="card-number">Card Number</label>
                  <input
                    id="card-number"
                    name="cardNumber"
                    value={paymentDetails.cardNumber}
                    onChange={handlePaymentDetailsChange}
                    placeholder="16-digit card number"
                    maxLength={19}
                  />

                  <div className="card-input-row">
                    <div>
                      <label htmlFor="card-expiry">Expiry Date</label>
                      <input
                        id="card-expiry"
                        name="expiry"
                        value={paymentDetails.expiry}
                        onChange={handlePaymentDetailsChange}
                        placeholder="MM/YY"
                        maxLength={5}
                      />
                    </div>

                    <div>
                      <label htmlFor="card-cvv">CVV</label>
                      <input
                        id="card-cvv"
                        name="cvv"
                        type="password"
                        value={paymentDetails.cvv}
                        onChange={handlePaymentDetailsChange}
                        placeholder="CVV"
                        maxLength={4}
                      />
                    </div>
                  </div>

                  <p className="demo-note">
                    Demo checkout only. Never enter real card details.
                  </p>
                </div>
              )}

              {/* NET BANKING */}

              {paymentMethod === "Net Banking" && (
                <div className="payment-details-panel">
                  <h3>Select Your Bank</h3>

                  <label htmlFor="bank-select">Bank</label>
                  <select
                    id="bank-select"
                    name="bank"
                    value={paymentDetails.bank}
                    onChange={handlePaymentDetailsChange}
                  >
                    <option value="">Select a bank</option>
                    <option value="SBI">State Bank of India</option>
                    <option value="HDFC">HDFC Bank</option>
                    <option value="ICICI">ICICI Bank</option>
                    <option value="Axis">Axis Bank</option>
                    <option value="Kotak">Kotak Mahindra Bank</option>
                    <option value="PNB">Punjab National Bank</option>
                    <option value="Bank of Baroda">Bank of Baroda</option>
                  </select>

                  <p className="demo-note">
                    Demo checkout only. No bank account will be accessed.
                  </p>
                </div>
              )}

              {/* WALLETS */}

              {paymentMethod === "Wallets" && (
                <div className="payment-details-panel">
                  <h3>Select Your Wallet</h3>

                  <label htmlFor="wallet-select">Wallet</label>
                  <select
                    id="wallet-select"
                    name="wallet"
                    value={paymentDetails.wallet}
                    onChange={handlePaymentDetailsChange}
                  >
                    <option value="">Select a wallet</option>
                    <option value="Paytm Wallet">Paytm Wallet</option>
                    <option value="Amazon Pay">Amazon Pay</option>
                    <option value="Mobikwik">Mobikwik</option>
                    <option value="Other Wallet">Other Wallet</option>
                  </select>

                  <p className="demo-note">
                    Demo checkout only. No actual wallet payment will occur.
                  </p>
                </div>
              )}

              {/* CASH ON DELIVERY */}

              {paymentMethod === "Cash on Delivery" && (
                <div className="payment-details-panel cod-panel">
                  <h3>Cash on Delivery</h3>
                  <p>
                    You can pay for your order when it is delivered to
                    your address.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* ORDER SUMMARY */}

          <aside className="checkout-summary">
            <h2>Order Summary</h2>

            <div className="checkout-products">
              {cartItems.map((item) => (
                <div className="checkout-product" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div>
                    <h3>{item.name}</h3>
                    <p>Quantity: {item.quantity}</p>
                  </div>

                  <strong>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="checkout-summary-row">
              <span>Delivery Charge</span>
              <span>
                {deliveryCharge === 0
                  ? "FREE"
                  : `₹${deliveryCharge}`}
              </span>
            </div>

            <div className="checkout-total">
              <strong>Total Amount</strong>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>

            <div className="selected-payment-summary">
              <span>Selected Payment Method</span>
              <strong>{paymentMethod}</strong>
            </div>

            {error && (
              <p className="checkout-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="place-order-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Placing Order..." : "Place Order"}
            </button>

            <p className="checkout-security">
              🔒 Your checkout information is handled locally in this demo.
            </p>

            <Link to="/cart" className="back-to-cart">
              <span>← Back to Cart</span>
            </Link>
          </aside>
        </div>
      </form>
    </div>
  );
}

export default CheckoutPage;
