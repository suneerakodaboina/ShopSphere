
import { Link, useLocation } from "react-router-dom";
import "./OrderSuccessPage.css";

export default function OrderSuccessPage() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <main className="order-success-page">
        <h2>No recent order found.</h2>
        <Link to="/profile">View your account</Link>
      </main>
    );
  }

  return (
    <main className="order-success-page">
      <section className="order-success-card">
        <div className="success-icon">✓</div>

        <h1>Order Placed Successfully!</h1>
        <p>Thank you for shopping with ShopSphere.</p>

        <div className="success-order-details">
          <p><strong>Order ID:</strong> {order.id}</p>
          <p><strong>Order Status:</strong> {order.status}</p>
          <p><strong>Payment Method:</strong> {order.paymentMethod}</p>
          <p><strong>Payment Status:</strong> {order.paymentStatus}</p>
          <p>
            <strong>Total Amount:</strong>{" "}
            ₹{order.total.toLocaleString("en-IN")}
          </p>
        </div>

        <h3>Delivery Address</h3>
        <p>{order.address.fullName}</p>
        <p>{order.address.street}</p>
        <p>{order.address.address}</p>
        <p>Phone: {order.address.phone}</p>

        <Link to="/profile" className="success-account-button">
          View My Account
        </Link>

        <Link to="/" className="success-home-link">
          Continue Shopping
        </Link>
      </section>
    </main>
  );
}
