
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import type { Product } from "../../data/products";
import "./GroceriesPage.css";

const getGrocerySubcategory = (id: number): string => {
  if ([301, 305].includes(id)) return "Fruits";
  if ([302, 306].includes(id)) return "Vegetables";
  if ([303, 307].includes(id)) return "Dairy";
  if (id === 304) return "Bakery";
  if (id === 308) return "Beverages";
  return "Groceries";
};

const categories = [
  "All",
  "Fruits",
  "Vegetables",
  "Dairy",
  "Bakery",
  "Beverages",
];

function GroceriesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  // Fetch grocery products from MongoDB
  useEffect(() => {
    let cancelled = false;

    const fetchGroceryProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/products`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load grocery products."
          );
        }

        const groceryProducts: Product[] = data.products.filter(
          (product: Product) => product.category === "Groceries"
        );

        if (!cancelled) {
          setProducts(groceryProducts);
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

    fetchGroceryProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const subcategory = getGrocerySubcategory(product.id);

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
          category: "Groceries",
        },
      },
    });
  };

  return (
    <div className="groceries-page">

      {/* HERO SECTION */}
      <section className="groceries-hero">
        <div className="groceries-hero-content">
          <span>FRESHNESS DELIVERED DAILY</span>

          <h1>Fresh Choices, Healthy Living</h1>

          <p>
            Shop fresh fruits, vegetables, dairy products,
            bakery items and everyday grocery essentials.
          </p>

          <button
            onClick={() =>
              document
                .getElementById("grocery-products")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Shop Groceries
          </button>
        </div>

        <div className="groceries-hero-decoration">
          🥑 🍎 🥦

          <h2>
            Eat Fresh.
            <br />
            Live Healthy.
          </h2>
        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section
        className="groceries-container"
        id="grocery-products"
      >
        <div className="groceries-heading">
          <div>
            <span>FRESH PICKS FOR YOU</span>
            <h2>Daily Grocery Essentials</h2>
          </div>

          <div className="groceries-cart">
            🛒 Cart: {cartCount}
          </div>
        </div>

        {/* SEARCH */}
        <input
          className="groceries-search"
          type="text"
          placeholder="Search grocery products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {/* CATEGORY FILTERS */}
        <div className="groceries-filters">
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
        <div className="groceries-product-grid">
          {loading ? (
            <p>Loading grocery products...</p>
          ) : error ? (
            <p className="groceries-no-results">
              {error}
              <br />
              Please check that your backend is running.
            </p>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div
                className="groceries-product-card"
                key={product.id}
              >
                <div
                  className="groceries-product-image"
                  onClick={() => openProductDetails(product)}
                  style={{ cursor: "pointer" }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  <span>{product.tag || "Fresh Pick"}</span>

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
                        category: "Groceries",
                      });
                    }}
                  >
                    {isWishlisted(product.id) ? "❤️" : "♡"}
                  </button>
                </div>

                <div className="groceries-product-info">
                  <p>{getGrocerySubcategory(product.id)}</p>

                  <h3
                    onClick={() => openProductDetails(product)}
                    style={{ cursor: "pointer" }}
                  >
                    {product.name}
                  </h3>

                  <div className="groceries-rating">
                    ⭐ {product.rating} / 5
                  </div>

                  <div className="groceries-price">
                    <strong>
                      ₹{product.price.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <button
                    className="groceries-add-button"
                    onClick={() =>
                      addToCart({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        category: "Groceries",
                      })
                    }
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="groceries-no-results">
              No grocery products found.
            </p>
          )}
        </div>
      </section>

      {/* BENEFITS */}
      <section className="groceries-benefits">
        <div>
          <span>🥬</span>
          <h3>Fresh Products</h3>
          <p>Fresh grocery essentials for your family.</p>
        </div>

        <div>
          <span>🚚</span>
          <h3>Quick Delivery</h3>
          <p>Convenient delivery to your doorstep.</p>
        </div>

        <div>
          <span>💚</span>
          <h3>Healthy Choices</h3>
          <p>Make everyday shopping healthier.</p>
        </div>
      </section>
    </div>
  );
}

export default GroceriesPage;
