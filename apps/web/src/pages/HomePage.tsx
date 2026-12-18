
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config/api";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import type { Product } from "../data/products";
import "./HomePage.css";

const categories = [
  { name: "Electronics", image: "photo-1498049794561-7780e7231661", path: "/electronics" },
  { name: "Fashion", image: "photo-1445205170230-053b83016050", path: "/fashion" },
  { name: "Beauty", image: "photo-1596462502278-27bfdc403348", path: "/beauty" },
  { name: "Home & Living", image: "photo-1600210492486-724fe5c67fb0", path: "/home-living" },
  { name: "Groceries", image: "photo-1542838132-92c53300491e", path: "/groceries" },
  { name: "Sports", image: "photo-1461896836934-ffe607ba8211", path: "/sports" },
];

const featuredProductIds = [601, 602, 603, 604];

const imageUrl = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=85`;

function HomePage() {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const { addToCart, cartCount } = useCart();
  const { toggleWishlist, isWishlisted, wishlistCount } = useWishlist();

  // FETCH FEATURED PRODUCTS FROM MONGODB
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
            data.message || "Unable to load products."
          );
        }

        const featuredProducts: Product[] = data.products.filter(
          (product: Product) => featuredProductIds.includes(product.id)
        );

        if (!cancelled) {
          setProducts(featuredProducts);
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

  // SEARCH FEATURED PRODUCTS
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // OPEN PRODUCT DETAILS
  const openProductDetails = (product: Product) => {
    navigate(`/product/${product.id}`, {
      state: { product },
    });
  };

  // ADD PRODUCT TO WISHLIST
  const handleWishlist = (product: Product) => {
    toggleWishlist({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
    });
  };

  return (
    <div className="shop-home">
      <div className="announcement">
        ✨ Welcome to ShopSphere! Free delivery on orders above ₹999
      </div>

      <header className="shop-header">
        <a className="shop-logo" href="/">
          Shop<span>Sphere</span>
          <small>YOUR WORLD OF SHOPPING</small>
        </a>

        <div className="shop-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search for products, brands and more..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button">Search</button>
        </div>

        <div className="header-actions">
          <a href="/profile">👤 <span>Account</span></a>
          <a href="/wishlist">♡ <span>Wishlist ({wishlistCount})</span></a>
          <a href="/cart">🛒 <span>Cart ({cartCount})</span></a>
        </div>
      </header>

      <nav className="shop-nav">
        <a href="/">Home</a>
        <a href="/electronics">Electronics</a>
        <a href="/fashion">Fashion</a>
        <a href="/beauty">Beauty</a>
        <a href="/home-living">Home & Living</a>
        <a href="/groceries">Groceries</a>
        <a href="/sports">Sports</a>
        <a href="/contact">Contact</a>
      </nav>

      <main>
        <section className="shop-hero">
          <div className="hero-content">
            <span className="hero-label">THE BIG SHOPPING EXPERIENCE</span>

            <h1>
              Discover Your
              <br />
              <span>Perfect Style.</span>
            </h1>

            <p>
              Explore amazing products, discover new favourites, and enjoy
              shopping with ShopSphere.
            </p>

            <a href="#featured" className="hero-button">
              Explore Collection <span>→</span>
            </a>

            <div className="hero-note">
              <span>✦</span> Quality products. Amazing prices.
            </div>
          </div>

          <div className="hero-image">
            <img
              src={imageUrl("photo-1441986300917-64674bd600d8")}
              alt="Beautiful shopping collection"
            />

            <div className="hero-floating-card">
              <span>✨</span>
              <div>
                <strong>Special Offers</strong>
                <small>Discover something amazing</small>
              </div>
            </div>
          </div>
        </section>

        <section className="shop-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">EXPLORE OUR COLLECTION</span>
              <h2>Shop by Category</h2>
              <p>Find everything you love, all in one place.</p>
            </div>

            <a href="#categories" className="view-link">
              Explore all →
            </a>
          </div>

          <div className="category-grid" id="categories">
            {categories.map((category) => (
              <a
                className="category-card"
                href={category.path}
                key={category.name}
              >
                <img
                  src={imageUrl(category.image)}
                  alt={category.name}
                />

                <div className="category-overlay">
                  <h3>{category.name}</h3>
                  <span>Discover →</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="featured-section" id="featured">
          <div className="section-heading">
            <div>
              <span className="section-kicker">HANDPICKED FOR YOU</span>
              <h2>Trending Products</h2>
              <p>Popular picks that everyone is loving.</p>
            </div>

            <a href="#featured" className="view-link">
              View all →
            </a>
          </div>

          <div className="product-grid">
            {loading ? (
              <p className="no-products">
                Loading featured products...
              </p>
            ) : error ? (
              <p className="no-products">
                {error}
              </p>
            ) : filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <article className="shop-product-card" key={product.id}>
                  <div
                    className="product-photo"
                    onClick={() => openProductDetails(product)}
                    style={{ cursor: "pointer" }}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                    />

                    {product.tag && (
                      <span className="product-tag">
                        {product.tag}
                      </span>
                    )}

                    <button
                      className="wishlist-button"
                      type="button"
                      aria-label={
                        isWishlisted(product.id)
                          ? `Remove ${product.name} from wishlist`
                          : `Add ${product.name} to wishlist`
                      }
                      aria-pressed={isWishlisted(product.id)}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleWishlist(product);
                      }}
                    >
                      {isWishlisted(product.id) ? "❤️" : "♡"}
                    </button>
                  </div>

                  <div className="product-info">
                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3
                      onClick={() => openProductDetails(product)}
                      style={{ cursor: "pointer" }}
                    >
                      {product.name}
                    </h3>

                    <div className="product-rating">
                      ★ {product.rating}
                      <span> | Customer rating</span>
                    </div>

                    <div className="product-price">
                      <strong>
                        ₹{product.price.toLocaleString("en-IN")}
                      </strong>
                    </div>

                    <button
                      className="add-cart-button"
                      type="button"
                      onClick={() =>
                        addToCart({
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          image: product.image,
                          category: product.category,
                        })
                      }
                    >
                      + Add to Cart
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <p className="no-products">
                No products found. Try another search.
              </p>
            )}
          </div>
        </section>

        <section className="offer-banner">
          <div>
            <span>SHOP MORE, SAVE MORE</span>
            <h2>A little treat for your shopping cart.</h2>
            <p>Explore our collections and find your next favourite.</p>
            <a href="#categories">Start Shopping →</a>
          </div>

          <div className="offer-decoration">✦</div>
        </section>

        <section className="benefits-section">
          <div>
            <span>🚚</span>
            <strong>Free Delivery</strong>
            <small>On orders above ₹999</small>
          </div>

          <div>
            <span>🔒</span>
            <strong>Secure Shopping</strong>
            <small>Shop with confidence</small>
          </div>

          <div>
            <span>↩️</span>
            <strong>Easy Returns</strong>
            <small>Hassle-free experience</small>
          </div>

          <div>
            <span>💬</span>
            <strong>Customer Support</strong>
            <small>We're here to help</small>
          </div>
        </section>
      </main>

      <footer className="shop-footer">
        <div>
          <a className="shop-logo footer-logo" href="/">
            Shop<span>Sphere</span>
          </a>

          <p>Your world of shopping, all in one place.</p>
        </div>

        <div className="footer-copy">
          © 2026 ShopSphere. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default HomePage;
