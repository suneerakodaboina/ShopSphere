
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { CartProduct } from "./CartContext";

type WishlistContextType = {
  wishlistItems: CartProduct[];
  wishlistCount: number;
  addToWishlist: (product: CartProduct) => void;
  removeFromWishlist: (id: number) => void;
  isWishlisted: (id: number) => boolean;
  toggleWishlist: (product: CartProduct) => void;
  clearWishlist: () => void;
};

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlistItems, setWishlistItems] = useState<CartProduct[]>(() => {
    try {
      const savedItems = localStorage.getItem("shopsphereWishlist");
      return savedItems ? JSON.parse(savedItems) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "shopsphereWishlist",
      JSON.stringify(wishlistItems)
    );
  }, [wishlistItems]);

  const addToWishlist = (product: CartProduct) => {
    setWishlistItems((items) => {
      if (items.some((item) => item.id === product.id)) {
        return items;
      }

      return [...items, product];
    });
  };

  const removeFromWishlist = (id: number) => {
    setWishlistItems((items) =>
      items.filter((item) => item.id !== id)
    );
  };

  const isWishlisted = (id: number) =>
    wishlistItems.some((item) => item.id === id);

  const toggleWishlist = (product: CartProduct) => {
    setWishlistItems((items) => {
      const alreadySaved = items.some(
        (item) => item.id === product.id
      );

      return alreadySaved
        ? items.filter((item) => item.id !== product.id)
        : [...items, product];
    });
  };

  const clearWishlist = () => {
    setWishlistItems([]);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        addToWishlist,
        removeFromWishlist,
        isWishlisted,
        toggleWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }

  return context;
}
