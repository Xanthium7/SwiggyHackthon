import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AppShell } from './components/AppShell';
import { PageTransition } from './components/PageTransition';
import { AdminScreen } from './screens/AdminScreen';
import { CartScreen } from './screens/CartScreen';
import { HomeScreen } from './screens/HomeScreen';
import { JoinedScreen } from './screens/JoinedScreen';
import { MenuScreen } from './screens/MenuScreen';
import { OrdersScreen } from './screens/OrdersScreen';
import { PayScreen } from './screens/PayScreen';
import { PickupScreen } from './screens/PickupScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RestaurantPartnerScreen } from './screens/RestaurantPartnerScreen';
import { RestaurantsScreen } from './screens/RestaurantsScreen';
import { SplashScreen } from './screens/SplashScreen';
import { SwarmDetailScreen } from './screens/SwarmDetailScreen';
import { TrackScreen } from './screens/TrackScreen';
import { VerifyScreen } from './screens/VerifyScreen';

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/verify" element={<VerifyScreen />} />
          <Route path="/home" element={<HomeScreen />} />
          <Route path="/swarm/:id" element={<SwarmDetailScreen />} />
          <Route path="/swarm/:id/restaurants" element={<RestaurantsScreen />} />
          <Route path="/swarm/:id/restaurant/:rid" element={<MenuScreen />} />
          <Route path="/cart" element={<CartScreen />} />
          <Route path="/pay" element={<PayScreen />} />
          <Route path="/joined/:orderId" element={<JoinedScreen />} />
          <Route path="/track/:orderId" element={<TrackScreen />} />
          <Route path="/pickup/:orderId" element={<PickupScreen />} />
          <Route path="/orders" element={<OrdersScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/admin" element={<AdminScreen />} />
          <Route path="/restaurant" element={<RestaurantPartnerScreen />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </PageTransition>
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppShell>
        <AnimatedRoutes />
      </AppShell>
    </BrowserRouter>
  );
};

export default App;
