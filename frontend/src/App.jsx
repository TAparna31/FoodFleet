import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import { AppLayout } from './components/AppLayout.jsx';
import { CartPage } from './pages/CartPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { ItemDetailsPage } from './pages/ItemDetailsPage.jsx';
import { RestaurantPage } from './pages/RestaurantPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="restaurants/:restaurantId" element={<RestaurantPage />} />
            <Route path="items/:itemId" element={<ItemDetailsPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
