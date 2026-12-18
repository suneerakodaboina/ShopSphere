
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import type { Product } from "../../data/products";
import "./ElectronicsPage.css";

const categories = [
  "All",
  "Mobiles",
  "Computers",
  "Audio",
  "Cameras",
  "Accessories",
];

function ElectronicsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const { addToCart, cartCount } = useCart();

  const { toggleWishlist, isWishlisted } = useWishlist();

  // FETCH ELECTRONICS PRODUCTS FROM MONGODB
  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/products`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load electronics products."
          );
        }

        const electronicsProducts: Product[] = data.products.filter(
          (product: Product) => product.category === "Electronics"
        );

        if (!cancelled) {
          setProducts(electronicsProducts);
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

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // FILTER PRODUCTS
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "All" ||
      product.tag === selectedCategory ||
      product.name.toLowerCase().includes(selectedCategory.toLowerCase());

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.category.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // OPEN PRODUCT DETAILS
  const openProductDetails = (product: Product) => {
    navigate(`/product/${product.id}`, {
      state: { product },
    });
  };

  // ADD TO WISHLIST
  const handleWishlist = (product: Product) => {
    toggleWishlist({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
    });
  };

  // ADD TO CART
  const handleAddToCart = (product: Product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
    });
  };

  return (
    <div className="electronics-page">
      {/* PAGE HEADING */}
      <section className="electronics-heading">
        <div className="electronics-heading-text">
          <span className="electronics-eyebrow">
            FIND YOUR FAVORITES
          </span>

          <h1>Explore Electronics</h1>

          <p>
            Discover the latest technology, gadgets and accessories
            at exciting prices.
          </p>
        </div>

        <div className="electronics-cart">
          <span className="cart-icon">🛒</span>

          <div>
            <span className="cart-label">Your Cart</span>
            <strong>{cartCount} Items</strong>
          </div>
        </div>
      </section>

      {/* CATEGORY AND SEARCH */}
      <section className="electronics-toolbar">
        <div className="electronics-categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                selectedCategory === category
                  ? "category-btn active"
                  : "category-btn"
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="electronics-search">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search electronics..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="electronics-products">
        <div className="products-heading">
          <div>
            <h2>Popular Electronics</h2>
            <p>Explore our handpicked products for you.</p>
          </div>

          <span>{filteredProducts.length} Products</span>
        </div>

        <div className="electronics-product-grid">
          {loading ? (
            <p className="no-products">
              Loading electronics products...
            </p>
          ) : error ? (
            <p className="no-products">{error}</p>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const saved = isWishlisted(product.id);

              return (
                <article
                  className="electronics-product-card"
                  key={product.id}
                >
                  {/* PRODUCT IMAGE */}
                  <div
                    className="product-image-area"
                    onClick={() => openProductDetails(product)}
                    style={{ cursor: "pointer" }}
                  >
                    {product.tag && (
                      <span className="product-tag">
                        {product.tag}
                      </span>
                    )}

                    {/* WISHLIST BUTTON */}
                    <button
                      type="button"
                      className={`wishlist-btn ${saved ? "active" : ""}`}
                      aria-label={
                        saved
                          ? `Remove ${product.name} from wishlist`
                          : `Add ${product.name} to wishlist`
                      }
                      aria-pressed={saved}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        handleWishlist(product);
                      }}
                    >
                      {saved ? "♥" : "♡"}
                    </button>

                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                    />
                  </div>

                  {/* PRODUCT INFORMATION */}
                  <div className="product-details">
                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3
                      onClick={() => openProductDetails(product)}
                      style={{ cursor: "pointer" }}
                    >
                      {product.name}
                    </h3>

                    <p className="product-rating">
                      ★ {product.rating} Customer Rating
                    </p>

                    <div className="product-bottom">
                      <strong>
                        ₹{product.price.toLocaleString("en-IN")}
                      </strong>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                      >
                        + Add to Cart
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <p className="no-products">
              No products found. Try another search.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default ElectronicsPage;
