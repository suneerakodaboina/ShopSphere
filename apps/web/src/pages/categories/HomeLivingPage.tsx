
import "./HomeLivingPage.css";
import { API_BASE_URL } from "../../config/api";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import type { Product } from "../../data/products";

const getLivingSubcategory = (id: number): string => {
  if ([401, 402, 408].includes(id)) return "Furniture";
  if (id === 403) return "Lighting";
  if ([404, 407].includes(id)) return "Decor";
  if (id === 405) return "Bedding";
  if (id === 406) return "Kitchen";
  return "Home & Living";
};

const categories = [
  "All",
  "Furniture",
  "Lighting",
  "Decor",
  "Bedding",
  "Kitchen",
];

function HomeLivingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();
  const { toggleWishlist, isWishlisted, wishlistCount } = useWishlist();

  // Fetch Home & Living products from MongoDB
  useEffect(() => {
    let cancelled = false;

    const fetchLivingProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/products`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load Home & Living products."
          );
        }

        const livingProducts: Product[] = data.products.filter(
          (product: Product) => product.category === "Home & Living"
        );

        if (!cancelled) {
          setProducts(livingProducts);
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

    fetchLivingProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Search, category filtering and sorting
  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const subcategory = getLivingSubcategory(product.id);

      const matchesCategory =
        selectedCategory === "All" ||
        subcategory === selectedCategory;

      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        subcategory.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });

    if (sort === "low") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result = [...result].sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, selectedCategory, search, sort]);

  // Open product details
  const openProductDetails = (product: Product) => {
    navigate(`/product/${product.id}`, {
      state: {
        product: {
          ...product,
          category: "Home & Living",
        },
      },
    });
  };

  // Wishlist
  const handleWishlist = (product: Product) => {
    toggleWishlist({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: "Home & Living",
    });
  };

  // Add to cart
  const handleAddToCart = (product: Product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: "Home & Living",
    });
  };

  return (
    <div className="living-page">
      {/* HERO SECTION */}
      <section className="living-hero">
        <div className="living-hero-content">
          <span className="living-eyebrow">
            THE ART OF BEAUTIFUL LIVING
          </span>

          <h1>
            Create a Home
            <br />
            <span>You Love.</span>
          </h1>

          <p>
            Discover thoughtfully selected furniture, elegant decor,
            and everyday essentials that bring comfort and character
            to your space.
          </p>

          <a href="#living-products" className="living-hero-btn">
            Explore Collection <span>↗</span>
          </a>

          <div className="living-hero-caption">
            <span>01 / HOME COLLECTION</span>
            <span>Comfort meets timeless design</span>
          </div>
        </div>

        <div className="living-hero-decoration">
          <span className="living-decoration-circle" />
          <div className="living-hero-note">
            <span>LIVE BEAUTIFULLY</span>
            <strong>Designed for living.</strong>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="living-intro">
        <div>
          <span className="living-section-label">
            DISCOVER OUR COLLECTION
          </span>
          <h2>Find Your Home Style</h2>
          <p>Thoughtful details. Beautiful spaces. Better living.</p>
        </div>

        <div className="living-stats">
          <div>
            <strong>{cartCount}</strong>
            <span>Cart items</span>
          </div>

          <div>
            <strong>{wishlistCount}</strong>
            <span>Saved items</span>
          </div>
        </div>
      </section>

      {/* CATEGORY CARDS */}
      <section className="living-categories">
        {categories.slice(1).map((category, index) => (
          <button
            type="button"
            key={category}
            className={`living-category-card ${
              selectedCategory === category ? "selected" : ""
            }`}
            onClick={() => {
              setSelectedCategory(category);
              document
                .getElementById("living-products")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <span className="living-category-number">
              0{index + 1}
            </span>

            <strong>{category}</strong>

            <span className="living-category-arrow">↗</span>
          </button>
        ))}
      </section>

      {/* PRODUCTS SECTION */}
      <section
        className="living-products-section"
        id="living-products"
      >
        <div className="living-products-heading">
          <div>
            <span className="living-section-label">
              CURATED FOR YOUR SPACE
            </span>

            <h2>Explore Home Essentials</h2>

            <p>
              Beautiful pieces to transform your everyday living.
            </p>
          </div>

          <span className="living-product-count">
            {loading ? "Loading..." : `${filteredProducts.length} Products`}
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="living-toolbar">
          <div className="living-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search home products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(event) =>
              setSelectedCategory(event.target.value)
            }
            aria-label="Filter by category"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "All" ? "All Categories" : category}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort products"
          >
            <option value="default">Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {/* PRODUCT GRID */}
        {loading ? (
          <p>Loading Home & Living products...</p>
        ) : error ? (
          <div className="living-empty">
            <h3>Unable to load products</h3>
            <p>{error}</p>
            <p>Please check that your backend is running.</p>
          </div>
        ) : (
          <div className="living-product-grid">
            {filteredProducts.map((product) => (
              <article
                className="living-product-card"
                key={product.id}
              >
                <div
                  className="living-product-image"
                  onClick={() => openProductDetails(product)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" ||
                      event.key === " "
                    ) {
                      event.preventDefault();
                      openProductDetails(product);
                    }
                  }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                  />

                  <span className="living-product-tag">
                    {product.tag || "Popular"}
                  </span>

                  <button
                    type="button"
                    className={`living-wishlist ${
                      isWishlisted(product.id) ? "active" : ""
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      handleWishlist(product);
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

                  <button
                    type="button"
                    className="living-quick-view"
                    onClick={(event) => {
                      event.stopPropagation();
                      openProductDetails(product);
                    }}
                  >
                    View Details ↗
                  </button>
                </div>

                <div className="living-product-info">
                  <span className="living-product-category">
                    {getLivingSubcategory(product.id)}
                  </span>

                  <h3
                    onClick={() => openProductDetails(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        openProductDetails(product);
                      }
                    }}
                  >
                    {product.name}
                  </h3>

                  <div className="living-rating">
                    <span>★</span> {product.rating}

                    <span className="living-rating-label">
                      Customer rating
                    </span>
                  </div>

                  <div className="living-price-row">
                    <strong>
                      ₹{product.price.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <button
                    type="button"
                    className="living-add-btn"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart <span>+</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className="living-empty">
            <span>⌕</span>
            <h3>No products found</h3>
            <p>Try another search or category.</p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
                setSort("default");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>

      {/* PROMOTIONAL SECTION */}
      <section className="living-promo">
        <div className="living-promo-content">
          <span>THE ART OF BEAUTIFUL LIVING</span>

          <h2>
            Small Details.
            <br />
            Big Difference.
          </h2>

          <p>Give your home the refresh it deserves.</p>

          <a href="#living-products">
            Find Your Favorites ↗
          </a>
        </div>

        <div className="living-promo-symbol">⌂</div>
      </section>

      {/* BENEFITS */}
      <section className="living-benefits">
        <div>
          <span>✦</span>
          <strong>Quality Products</strong>
          <p>Selected for your home</p>
        </div>

        <div>
          <span>↗</span>
          <strong>Fast Delivery</strong>
          <p>Delivered to your doorstep</p>
        </div>

        <div>
          <span>↻</span>
          <strong>Easy Returns</strong>
          <p>Simple return experience</p>
        </div>

        <div>
          <span>♡</span>
          <strong>Made for You</strong>
          <p>Style meets comfort</p>
        </div>
      </section>
    </div>
  );
}

export default HomeLivingPage;
