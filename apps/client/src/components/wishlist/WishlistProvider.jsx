// Shared wishlist state (React Context).
// The Navbar badge reads the count from here; adding/removing a product
// calls refreshWishlist() so every consumer updates without a page refresh.
"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { getWishlist } from "@/lib/api";

const WishlistContext = createContext({ count: 0, refreshWishlist: async () => {} });

export function useWishlist() {
  return useContext(WishlistContext);
}

export default function WishlistProvider({ children }) {
  const { data: session } = authClient.useSession();
  const userEmail = session?.user?.email || "";
  const [count, setCount] = useState(0);

  const refreshWishlist = useCallback(async () => {
    if (!userEmail) {
      setCount(0);
      return;
    }
    try {
      const items = await getWishlist(userEmail);
      setCount(items.length);
    } catch {
      setCount(0);
    }
  }, [userEmail]);

  // Load the real count whenever the signed-in user changes (login/logout)
  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  return <WishlistContext.Provider value={{ count, refreshWishlist }}>{children}</WishlistContext.Provider>;
}
