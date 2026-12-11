import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [restaurants, setRestaurants] = useState([]);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [token, setToken] = useState(() => localStorage.getItem('foodfleet_token') || '');
  const [username, setUsername] = useState(() => localStorage.getItem('foodfleet_username') || '');
  const [authOpen, setAuthOpen] = useState(false);
  const [registerMode, setRegisterMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest('/restaurants/'), apiRequest('/menu/')])
      .then(([restaurantData, menuData]) => {
        if (!active) return;
        setRestaurants(restaurantData);
        setMenu(menuData);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const cartTotal = useMemo(() => cart.reduce(
    (total, entry) => total + Number(entry.item.price) * entry.quantity,
    0,
  ), [cart]);
  const itemCount = useMemo(
    () => cart.reduce((total, entry) => total + entry.quantity, 0),
    [cart],
  );
  const cartRestaurantId = cart.length ? String(cart[0].item.restaurant) : '';
  const cartRestaurant = restaurants.find(
    (restaurant) => String(restaurant.id) === cartRestaurantId,
  );

  function addToCart(item) {
    if (cartRestaurantId && cartRestaurantId !== String(item.restaurant)) {
      setNotice('Your bag has items from another restaurant. Clear it before starting a new order.');
      return false;
    }

    setCart((current) => {
      const existing = current.find((entry) => entry.item.id === item.id);
      if (existing) {
        return current.map((entry) => (
          entry.item.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
        ));
      }
      return [...current, { item, quantity: 1 }];
    });
    setNotice(`${item.name} added to your bag`);
    return true;
  }

  function changeQuantity(itemId, difference) {
    setCart((current) => current
      .map((entry) => (
        entry.item.id === itemId
          ? { ...entry, quantity: entry.quantity + difference }
          : entry
      ))
      .filter((entry) => entry.quantity > 0));
  }

  async function submitAuth(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const credentials = {
      username: String(formData.get('username') || '').trim(),
      password: formData.get('password'),
    };
    const email = String(formData.get('email') || '').trim();

    setBusy(true);
    setError('');
    try {
      if (registerMode) {
        await apiRequest('/register/', {
          method: 'POST',
          body: JSON.stringify({ ...credentials, email }),
        });
      }
      const login = await apiRequest('/login/', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      localStorage.setItem('foodfleet_token', login.token);
      localStorage.setItem('foodfleet_username', login.username);
      setToken(login.token);
      setUsername(login.username);
      setAuthOpen(false);
      setNotice(`Welcome${registerMode ? '' : ' back'}, ${login.username}!`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem('foodfleet_token');
    localStorage.removeItem('foodfleet_username');
    setToken('');
    setUsername('');
    setNotice('You have been signed out.');
  }

  const value = {
    restaurants,
    menu,
    cart,
    cartTotal,
    itemCount,
    cartRestaurant,
    cartRestaurantId,
    token,
    username,
    authOpen,
    setAuthOpen,
    registerMode,
    setRegisterMode,
    loading,
    busy,
    setBusy,
    error,
    setError,
    notice,
    setNotice,
    addToCart,
    changeQuantity,
    setCart,
    submitAuth,
    logout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
