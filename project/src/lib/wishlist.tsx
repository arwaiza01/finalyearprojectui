import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { supabase } from './supabase';
import { useAuth } from './auth';

type WishlistContextType = {
  ids: string[];
  toggle: (carId: string) => Promise<void>;
  has: (carId: string) => boolean;
};

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    if (!user) {
      setIds([]);
      return;
    }
    const { data } = await supabase.from('wishlist').select('car_id').eq('user_id', user.id);
    setIds((data ?? []).map((r) => r.car_id));
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = useCallback(
    async (carId: string) => {
      if (!user) return;
      if (ids.includes(carId)) {
        await supabase.from('wishlist').delete().eq('user_id', user.id).eq('car_id', carId);
        setIds((p) => p.filter((i) => i !== carId));
      } else {
        await supabase.from('wishlist').insert({ user_id: user.id, car_id: carId });
        setIds((p) => [...p, carId]);
      }
    },
    [user, ids]
  );

  const has = useCallback((carId: string) => ids.includes(carId), [ids]);

  return <WishlistContext.Provider value={{ ids, toggle, has }}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
