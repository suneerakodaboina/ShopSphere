
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import "./WishlistPage.css";

function WishlistPage() {
  const navigate = useNavigate();

  const {
    wishlistItems,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();

  const { addToCart } = useCart();

  const handleAddToCart = (product: (typeof wishlistItems)[number]) => {
    addToCart(product);
    alert(`${product.name} added to your cart!`);
  };

  return (
    <main className="wishlist-page">
      <div className="wishlist-header">
        <div>
          <span>YOUR FAVOURITES</span>
          <h1>My Wishlist ♡</h1>
          <p>
            Your favourite products, all in one place.
          </p>
        </div>

        {wishlistItems.length > 0 && (
          <button
            className="wishlist-clear-btn"
            onClick={() => {
              if (window.confirm("Clear your entire wishlist?")) {
                clearWishlist();
              }
            }}
          >
            Clear Wishlist
          </button>
        )}
      </div>

      {wishlistItems.length === 0 ? (
        <section className="wishlist-empty">
          <div className="wishlist-empty-icon">♡</div>
          <h2>Your wishlist is empty</h2>
          <p>
            You haven't saved any products yet.
            Explore ShopSphere and add your favourite products!
          </p>

          <button onClick={() => navigate("/")}>
            Explore Products
          </button>
        </section>
      ) : (
        <section className="wishlist-grid">
          {wishlistItems.map((product) => (
            <article className="wishlist-card" key={product.id}>
              <button
                className="wishlist-remove-icon"
                onClick={() => removeFromWishlist(product.id)}
                aria-label={`Remove ${product.name} from wishlist`}
                title="Remove from wishlist"
              >
                ×
              </button>

              <img
                src={product.image}
                alt={product.name}
                onClick={() => navigate(`/product/${product.id}`)}
              />

              <div className="wishlist-card-info">
                <span>{product.category}</span>

                <h3>{product.name}</h3>

                <strong>
                  ₹{product.price.toLocaleString("en-IN")}
                </strong>

                <div className="wishlist-card-actions">
                  <button
                    className="wishlist-cart-btn"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
                  </button>

                  <button
                    className="wishlist-view-btn"
                    onClick={() =>
                      navigate(`/product/${product.id}`)
                    }
                  >
                    View Product
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default WishlistPage;
