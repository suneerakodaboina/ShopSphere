
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import type { Product } from "../../data/products";
import "./FashionPage.css";

// Fashion subcategories based on the existing product IDs
const getFashionSubcategory = (id: number): string => {
  if ([201, 203].includes(id)) return "Men";
  if ([202, 205].includes(id)) return "Women";
  if ([204, 207].includes(id)) return "Accessories";
  if ([206, 208].includes(id)) return "Footwear";
  return "Fashion";
};

const categories = ["All", "Men", "Women", "Accessories", "Footwear"];

function FashionPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  // Fetch Fashion products from MongoDB through the backend API
  useEffect(() => {
    let cancelled = false;

    const fetchFashionProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/products`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load fashion products.");
        }

        const fashionProducts: Product[] = data.products.filter(
          (product: Product) => product.category === "Fashion"
        );

        if (!cancelled) {
          setProducts(fashionProducts);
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

    fetchFashionProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const subcategory = getFashionSubcategory(product.id);

    const matchesCategory =
      selectedCategory === "All" ||
      subcategory === selectedCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      subcategory.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Open product details
  const openProductDetails = (product: Product) => {
    navigate(`/product/${product.id}`, {
      state: {
        product: {
          ...product,
          category: "Fashion",
        },
      },
    });
  };

  return (
    <div className="fashion-page">
      <section className="fashion-hero">
        <div className="fashion-hero-content">
          <span>NEW SEASON COLLECTION</span>

          <h1>Style That Defines You</h1>

          <p>
            Discover the latest fashion trends, everyday essentials
            and accessories to express your unique style.
          </p>

          <button
            onClick={() =>
              document
                .getElementById("fashion-products")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Explore Fashion
          </button>
        </div>

        <div className="fashion-hero-decoration">
          <span>FASHION</span>

          <h2>
            Look Good.
            <br />
            Feel Great.
          </h2>
        </div>
      </section>

      <section
        className="fashion-container"
        id="fashion-products"
      >
        <div className="fashion-heading">
          <div>
            <span className="fashion-subtitle">
              EXPLORE OUR COLLECTION
            </span>

            <h2>Trending Fashion</h2>
          </div>

          <div className="fashion-cart">
            🛍️ Cart: {cartCount}
          </div>
        </div>

        <input
          className="fashion-search"
          type="text"
          placeholder="Search fashion products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="fashion-filters">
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

        <div className="fashion-product-grid">
          {loading ? (
            <p>Loading fashion products...</p>
          ) : error ? (
            <p className="fashion-no-results">
              {error}
              <br />
              Please check that your backend is running.
            </p>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div
                className="fashion-product-card"
                key={product.id}
              >
                <div
                  className="fashion-product-image"
                  onClick={() => openProductDetails(product)}
                  style={{ cursor: "pointer" }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  <span>{product.tag || "Trending"}</span>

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
                        category: "Fashion",
                      });
                    }}
                  >
                    {isWishlisted(product.id) ? "❤️" : "♡"}
                  </button>
                </div>

                <div className="fashion-product-info">
                  <p className="fashion-product-category">
                    {getFashionSubcategory(product.id)}
                  </p>

                  <h3
                    onClick={() => openProductDetails(product)}
                    style={{ cursor: "pointer" }}
                  >
                    {product.name}
                  </h3>

                  <p className="fashion-rating">
                    ⭐ {product.rating} / 5
                  </p>

                  <div className="fashion-price">
                    <strong>
                      ₹{product.price.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <button
                    className="fashion-add-button"
                    onClick={() =>
                      addToCart({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        category: "Fashion",
                      })
                    }
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="fashion-no-results">
              No products found. Try another search.
            </p>
          )}
        </div>
      </section>

      <section className="fashion-benefits">
        <div>
          <span>👗</span>
          <h3>Latest Trends</h3>
          <p>Discover styles for every occasion.</p>
        </div>

        <div>
          <span>🚚</span>
          <h3>Fast Delivery</h3>
          <p>Shop your favourite styles with ease.</p>
        </div>

        <div>
          <span>💝</span>
          <h3>Great Experience</h3>
          <p>Fashion and comfort come together.</p>
        </div>
      </section>
    </div>
  );
}

export default FashionPage;
