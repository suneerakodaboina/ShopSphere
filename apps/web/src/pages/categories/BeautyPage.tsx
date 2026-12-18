
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import type { Product } from "../../data/products";
import "./BeautyPage.css";

const getBeautySubcategory = (id: number): string => {
  if ([101, 103, 107].includes(id)) return "Skincare";
  if ([102, 105, 108].includes(id)) return "Makeup";
  if (id === 104) return "Fragrance";
  if (id === 106) return "Haircare";
  return "Beauty";
};

const categories = [
  "All",
  "Skincare",
  "Makeup",
  "Fragrance",
  "Haircare",
];

function BeautyPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  // Fetch Beauty products from MongoDB
  useEffect(() => {
    let cancelled = false;

    const fetchBeautyProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/products`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load beauty products."
          );
        }

        const beautyProducts: Product[] = data.products.filter(
          (product: Product) => product.category === "Beauty"
        );

        if (!cancelled) {
          setProducts(beautyProducts);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading products."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchBeautyProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const subcategory = getBeautySubcategory(product.id);

    const matchesCategory =
      selectedCategory === "All" ||
      subcategory === selectedCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      subcategory.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Navigate to product details
  const openProductDetails = (product: Product) => {
    navigate(`/product/${product.id}`, {
      state: {
        product: {
          ...product,
          category: "Beauty",
        },
      },
    });
  };

  return (
    <div className="beauty-page">

      {/* HERO SECTION */}
      <section className="beauty-hero">
        <div className="beauty-hero-content">
          <span className="beauty-tag">
            BEAUTY COLLECTION 2026
          </span>

          <h1>Discover Your Natural Beauty</h1>

          <p>
            Explore premium skincare, makeup, fragrances and
            haircare products to bring out your best look.
          </p>

          <button
            onClick={() =>
              document
                .getElementById("beauty-products")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Explore Collection
          </button>
        </div>

        <div className="beauty-hero-decoration">
          ✨ Beauty begins with you ✨
        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section
        className="beauty-container"
        id="beauty-products"
      >
        <div className="beauty-heading">
          <div>
            <span className="beauty-subtitle">
              OUR COLLECTION
            </span>

            <h2>Beauty Products</h2>
          </div>

          <div className="beauty-cart">
            🛍️ Cart: {cartCount}
          </div>
        </div>

        {/* SEARCH */}
        <input
          className="beauty-search"
          type="text"
          placeholder="Search beauty products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {/* CATEGORY FILTER */}
        <div className="beauty-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={
                selectedCategory === category ? "active" : ""
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* PRODUCT GRID */}
        <div className="beauty-product-grid">
          {loading ? (
            <p>Loading beauty products...</p>
          ) : error ? (
            <p className="beauty-no-results">
              {error}
              <br />
              Please check that your backend is running.
            </p>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div
                className="beauty-product-card"
                key={product.id}
              >
                <div
                  className="beauty-product-image"
                  onClick={() => openProductDetails(product)}
                  style={{ cursor: "pointer" }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  <span>{product.tag || "Beauty Pick"}</span>

                  {/* WISHLIST BUTTON */}
                  <button
                    type="button"
                    className="wishlist-btn"
                    aria-label={
                      isWishlisted(product.id)
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                    aria-pressed={isWishlisted(product.id)}
                    onClick={(event) => {
                      event.stopPropagation();

                      toggleWishlist({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        category: "Beauty",
                      });
                    }}
                  >
                    {isWishlisted(product.id) ? "❤️" : "♡"}
                  </button>
                </div>

                <div className="beauty-product-info">
                  <p className="beauty-product-category">
                    {getBeautySubcategory(product.id)}
                  </p>

                  <h3
                    onClick={() => openProductDetails(product)}
                    style={{ cursor: "pointer" }}
                  >
                    {product.name}
                  </h3>

                  <p className="beauty-rating">
                    ⭐ {product.rating} / 5
                  </p>

                  <div className="beauty-price">
                    <strong>
                      ₹{product.price.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <button
                    className="beauty-add-button"
                    onClick={() =>
                      addToCart({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        category: "Beauty",
                      })
                    }
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="beauty-no-results">
              No products found. Try another search.
            </p>
          )}
        </div>
      </section>

      {/* BENEFITS */}
      <section className="beauty-benefits">
        <div>
          <span>🌸</span>
          <h3>Quality Products</h3>
          <p>Carefully selected beauty essentials.</p>
        </div>

        <div>
          <span>🚚</span>
          <h3>Fast Delivery</h3>
          <p>Get your favourite products delivered.</p>
        </div>

        <div>
          <span>💖</span>
          <h3>Customer Happiness</h3>
          <p>Your satisfaction is our priority.</p>
        </div>
      </section>
    </div>
  );
}

export default BeautyPage;
