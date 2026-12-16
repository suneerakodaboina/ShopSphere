
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./CartPage.css";

function CartPage() {
  const navigate = useNavigate();

  const {
    cartItems,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const deliveryCharge = subtotal >= 999 ? 0 : 49;
  const total = subtotal + deliveryCharge;

  return (
    <main className="cart-page">
      <div className="cart-heading">
        <div>
          <h1>My Shopping Cart</h1>
          <p>
            {cartItems.length} different product
            {cartItems.length !== 1 ? "s" : ""} in your cart
          </p>
        </div>

        <Link to="/" className="continue-shopping">
          ← Continue Shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <section className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>
            Looks like you haven't added anything to your cart yet.
          </p>
          <Link to="/electronics" className="shop-now-btn">
            Start Shopping
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-items-section">
            <div className="cart-section-heading">
              <h2>Shopping Items ({cartItems.length})</h2>

              <button
                className="clear-cart-btn"
                onClick={clearCart}
              >
                Clear Cart
              </button>
            </div>

            {cartItems.map((item) => (
              <article className="cart-item" key={item.id}>
                <div className="cart-product-image">
                  <img src={item.image} alt={item.name} />
                </div>

                <div className="cart-item-info">
                  <span className="cart-product-category">
                    {item.category}
                  </span>

                  <h3>{item.name}</h3>

                  <p className="cart-product-price">
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>

                  <button
                    className="remove-cart-item"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>

                <div className="cart-item-total">
                  <div className="cart-quantity">
                    <button
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          item.quantity - 1
                        )
                      }
                      aria-label={`Decrease ${item.name} quantity`}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          item.quantity + 1
                        )
                      }
                      aria-label={`Increase ${item.name} quantity`}
                    >
                      +
                    </button>
                  </div>

                  <strong>
                    ₹
                    {(item.price * item.quantity).toLocaleString(
                      "en-IN"
                    )}
                  </strong>
                </div>
              </article>
            ))}
          </section>

          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="summary-row">
              <span>Delivery Charges</span>
              <span>
                {deliveryCharge === 0
                  ? "FREE"
                  : `₹${deliveryCharge}`}
              </span>
            </div>

            {deliveryCharge > 0 && (
              <p className="free-delivery-note">
                Add products worth ₹
                {(999 - subtotal).toLocaleString("en-IN")} more
                for free delivery.
              </p>
            )}

            <div className="summary-divider" />

            <div className="summary-total">
              <strong>Total Amount</strong>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>

            <button
              className="checkout-btn"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout →
            </button>

            <p className="secure-checkout">
              🔒 Safe and secure checkout
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}

export default CartPage;
