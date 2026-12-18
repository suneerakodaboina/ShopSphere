
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import type { Product } from "../../data/products";
import "./SportsPage.css";

function SportsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const categories = [
    "All",
    "Outdoor",
    "Fitness",
    "Gym",
    "Accessories",
  ];

  // Map backend product IDs to Sports subcategories
  const getSportsSubcategory = (id: number): string => {
    if ([501, 502, 506].includes(id)) return "Outdoor";
    if ([503, 504].includes(id)) return "Fitness";
    if (id === 505) return "Gym";
    if ([507, 508].includes(id)) return "Accessories";

    return "Sports";
  };

  // Fetch Sports products from MongoDB through the backend
  useEffect(() => {
    const fetchSportsProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/products`
        );

        if (!response.ok) {
          throw new Error("Unable to fetch products.");
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error("Failed to load sports products.");
        }

        const sportsProducts: Product[] = data.products.filter(
          (product: Product) => product.category === "Sports"
        );

        setProducts(sportsProducts);
      } catch (err) {
        console.error("Sports products error:", err);
        setError(
          "Unable to load sports products. Please check whether the backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSportsProducts();
  }, []);

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "All" ||
      getSportsSubcategory(product.id) === selectedCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Open product details
  const openProductDetails = (product: Product) => {
    navigate(`/product/${product.id}`, {
      state: {
        product: { ...product },
      },
    });
  };

  return (
    <div className="sports-page">
      <section className="sports-hero">
        <div>
          <p>PLAY STRONG. LIVE STRONG.</p>
          <h1>Sports & Fitness</h1>
          <h2>Gear Up for Greatness</h2>
          <p>
            Discover quality sports and fitness products for every activity.
          </p>
          <a href="#sports-products">Explore Products</a>
        </div>
      </section>

      <section className="sports-section" id="sports-products">
        <div className="sports-heading">
          <div>
            <p>OUR COLLECTION</p>
            <h2>Explore Sports Products</h2>
          </div>

          <div className="sports-cart">
            🛒 Cart: {cartCount}
          </div>
        </div>

        <input
          className="sports-search"
          type="text"
          placeholder="Search sports products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="sports-filters">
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

        {loading && (
          <p className="sports-empty">Loading sports products...</p>
        )}

        {error && (
          <p className="sports-empty">{error}</p>
        )}

        {!loading && !error && (
          <>
            <div className="sports-grid">
              {filteredProducts.map((product) => (
                <article className="sports-card" key={product.id}>
                  <div className="sports-product-image">
                    <img
                      src={product.image}
                      alt={product.name}
                      onClick={() => openProductDetails(product)}
                      style={{ cursor: "pointer" }}
                    />

                    <button
                      type="button"
                      className={`wishlist-btn ${
                        isWishlisted(product.id) ? "active" : ""
                      }`}
                      onClick={() => {
                        toggleWishlist({
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          image: product.image,
                          category: "Sports",
                        });
                      }}
                      aria-label={
                        isWishlisted(product.id)
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                      aria-pressed={isWishlisted(product.id)}
                    >
                      {isWishlisted(product.id) ? "♥" : "♡"}
                    </button>
                  </div>

                  <div className="sports-card-content">
                    <span>
                      {getSportsSubcategory(product.id)}
                    </span>

                    <h3
                      onClick={() => openProductDetails(product)}
                      style={{ cursor: "pointer" }}
                    >
                      {product.name}
                    </h3>

                    <strong>
                      ₹{product.price.toLocaleString("en-IN")}
                    </strong>

                    <button
                      onClick={() =>
                        addToCart({
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          image: product.image,
                          category: "Sports",
                        })
                      }
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <p className="sports-empty">
                No products found.
              </p>
            )}
          </>
        )}
      </section>

      <section className="sports-benefits">
        <div>
          <h3>🏆 Quality Gear</h3>
          <p>Products for your active lifestyle</p>
        </div>

        <div>
          <h3>🚚 Easy Delivery</h3>
          <p>Convenient shopping experience</p>
        </div>

        <div>
          <h3>💪 Stay Active</h3>
          <p>Find your motivation</p>
        </div>
      </section>
    </div>
  );
}

export default SportsPage;
