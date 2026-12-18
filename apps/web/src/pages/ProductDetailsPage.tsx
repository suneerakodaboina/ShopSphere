
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config/api";
import { useNavigate, useParams } from "react-router-dom";
import { useCart, type CartProduct } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import type { Product } from "../data/products";
import "./ProductDetailsPage.css";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH PRODUCT FROM MONGODB THROUGH BACKEND API
  useEffect(() => {
    let cancelled = false;

    const fetchProduct = async () => {
      const productId = Number(id);

      setProduct(null);
      setQuantity(1);
      setAdded(false);
      setError("");

      if (!Number.isInteger(productId) || productId <= 0) {
        setError("Invalid product ID.");
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/products/${productId}`
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.product) {
          throw new Error(
            data.message || "Product details could not be loaded."
          );
        }

        if (!cancelled) {
          setProduct(data.product);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to connect to ShopSphere server."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="product-not-found">
        <h2>Loading Product...</h2>
        <p>Please wait while we fetch your product details.</p>
      </div>
    );
  }

  // ERROR OR PRODUCT NOT FOUND
  if (error || !product) {
    return (
      <div className="product-not-found">
        <h2>Product details not available</h2>
        <p>
          {error ||
            "This product could not be found in ShopSphere."}
        </p>
        <button onClick={() => navigate("/")}>
          Back to Home
        </button>
      </div>
    );
  }

  const stock = Math.max(0, product.stock ?? 10);

  const description =
    product.description ??
    `Explore ${product.name} from our ${product.category} collection. A great choice for your everyday needs.`;

  const cartProduct: CartProduct = {
    id: product.id,
    name: product.name,
    price: product.price,
    image: product.image,
    category: product.category,
  };

  const wishlisted = isWishlisted(product.id);

  // ADD TO CART
  const handleAddToCart = () => {
    if (stock <= 0 || quantity > stock) return;

    for (let i = 0; i < quantity; i++) {
      addToCart(cartProduct);
    }

    setAdded(true);
  };

  // BUY NOW
  const handleBuyNow = () => {
    if (stock <= 0 || quantity > stock) return;

    for (let i = 0; i < quantity; i++) {
      addToCart(cartProduct);
    }

    navigate("/cart");
  };

  // WISHLIST
  const handleWishlist = () => {
    toggleWishlist(cartProduct);
  };

  return (
    <main className="product-details-page">
      <button
        className="back-button"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <section className="product-details-container">
        <div className="product-details-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-details-info">
          <span className="product-category">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          <div className="product-rating">
            <span>★</span> {product.rating}
            <small>
              ({product.reviews ?? 0} reviews)
            </small>
          </div>

          <h2 className="product-details-price">
            ₹{product.price.toLocaleString("en-IN")}
          </h2>

          <p className="product-description">
            {description}
          </p>

          <p
            className={
              stock > 0
                ? "stock-available"
                : "stock-unavailable"
            }
          >
            {stock > 0
              ? `In Stock (${stock} available)`
              : "Out of Stock"}
          </p>

          <div className="quantity-control">
            <span>Quantity:</span>

            <button
              onClick={() => {
                setQuantity((q) => Math.max(1, q - 1));
                setAdded(false);
              }}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
            >
              −
            </button>

            <strong>{quantity}</strong>

            <button
              onClick={() => {
                setQuantity((q) => Math.min(stock, q + 1));
                setAdded(false);
              }}
              disabled={quantity >= stock}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <div className="product-details-actions">
            <button
              className="details-add-cart"
              onClick={handleAddToCart}
              disabled={stock <= 0 || quantity > stock}
            >
              {added ? "Added to Cart ✓" : "Add to Cart"}
            </button>

            <button
              className="details-buy-now"
              onClick={handleBuyNow}
              disabled={stock <= 0 || quantity > stock}
            >
              Buy Now
            </button>
          </div>

          <button
            className={`details-wishlist ${
              wishlisted ? "active" : ""
            }`}
            onClick={handleWishlist}
            aria-pressed={wishlisted}
          >
            {wishlisted
              ? "♥ Remove from Wishlist"
              : "♡ Add to Wishlist"}
          </button>

          <p className="product-delivery-note">
            ✓ Secure shopping experience
            <br />
            ✓ Easy access to your shopping cart
            <br />
            ✓ Save your favourite products to Wishlist
          </p>
        </div>
      </section>
    </main>
  );
}
