import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { CartProvider } from '@/hooks/useCart';
import { Toaster } from '@/components/ui/sonner';
import Navigation from '@/components/layout/Navigation';
import Footer from '@/components/layout/Footer';
import AdminLayout from '@/components/admin/AdminLayout';

// Route-based code splitting via dynamic imports
const Home = lazy(() => import('@/pages/Home'));
const Shop = lazy(() => import('@/pages/shop/Shop'));
const Brands = lazy(() => import('@/pages/shop/Brands'));
const BrandDetail = lazy(() => import('@/pages/shop/BrandDetail'));
const Category = lazy(() => import('@/pages/shop/Category'));
const NewArrivals = lazy(() => import('@/pages/shop/NewArrivals'));
const SummerCollection = lazy(() => import('@/pages/shop/SummerCollection'));
const TrendingNow = lazy(() => import('@/pages/shop/TrendingNow'));
const LeadingBrands = lazy(() => import('@/pages/shop/LeadingBrands'));
const DesignersSpotlight = lazy(() => import('@/pages/shop/DesignersSpotlight'));
const HandPicked = lazy(() => import('@/pages/shop/HandPicked'));
const ReadyToShip = lazy(() => import('@/pages/shop/ReadyToShip'));
const CelebrityCloset = lazy(() => import('@/pages/shop/CelebrityCloset'));
const ProductDetail = lazy(() => import('@/pages/shop/ProductDetail'));
const Wishlist = lazy(() => import('@/pages/shop/Wishlist'));
const Checkout = lazy(() => import('@/pages/checkout/Checkout'));
const OrderConfirmation = lazy(() => import('@/pages/checkout/OrderConfirmation'));
const Login = lazy(() => import('@/pages/user/Login'));
const UserDashboard = lazy(() => import('@/pages/user/UserDashboard'));
const OrderDetails = lazy(() => import('@/pages/user/OrderDetails'));
const VirtualTryOnPage = lazy(() => import('@/pages/VirtualTryOnPage'));
const AdminLogin = lazy(() => import('@/pages/admin/AdminLogin'));
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'));
const FeaturedCollectionCMS = lazy(() => import('@/pages/admin/FeaturedCollection'));
const FeaturedCollectionShop = lazy(() => import('@/pages/shop/FeaturedCollection'));
const WeddingTalesCMS = lazy(() => import('@/pages/admin/WeddingTalesCMS'));
const DesignersDiscountCMS = lazy(() => import('@/pages/admin/DesignersDiscountCMS'));
const SummerCollectionCMS = lazy(() => import('@/pages/admin/SummerCollectionCMS'));
const TrendingNowCMS = lazy(() => import('@/pages/admin/TrendingNowCMS'));
const LeadingBrandsCMS = lazy(() => import('@/pages/admin/LeadingBrandsCMS'));
const DesignersSpotlightCMS = lazy(() => import('@/pages/admin/DesignersSpotlightCMS'));
const BestSellingDesignersCMS = lazy(() => import('@/pages/admin/BestSellingDesignersCMS'));
const ReadyToShipCMS = lazy(() => import('@/pages/admin/ReadyToShipCMS'));
const HandPickedCMS = lazy(() => import('@/pages/admin/HandPickedCMS'));
const CelebrityClosetCMS = lazy(() => import('@/pages/admin/CelebrityClosetCMS'));
const Users = lazy(() => import('@/pages/admin/Users'));
const Profile = lazy(() => import('@/pages/admin/Profile'));
const AdminOrders = lazy(() => import('@/pages/admin/Orders'));
const AdminOrderDetails = lazy(() => import('@/pages/admin/OrderDetails'));

function Layout() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  // Show navigation on dashboard now
  const isAuthOnlyRoute = location.pathname === '/login' || location.pathname === '/admin/login';

  return (
    <div className="min-h-screen bg-beige-100">
      {!isAdminRoute && !isAuthOnlyRoute && <Navigation />}
      <main>
        <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-gray-900" /></div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/brands" element={<Brands />} />
            <Route path="/brand/:name" element={<BrandDetail />} />
            <Route path="/category/:name" element={<Category />} />
              <Route path="/new-arrivals" element={<NewArrivals />} />
              <Route path="/featured-collection" element={<FeaturedCollectionShop />} />
              <Route path="/summer-collection" element={<SummerCollection />} />
              <Route path="/trending-now" element={<TrendingNow />} />
              <Route path="/leading-brands" element={<LeadingBrands />} />
              <Route path="/designers-spotlight" element={<DesignersSpotlight />} />
              <Route path="/hand-picked" element={<HandPicked />} />
              <Route path="/ready-to-ship" element={<ReadyToShip />} />
              <Route path="/celebrity-closet" element={<CelebrityCloset />} />
              <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmation" element={<OrderConfirmation />} />
            <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/dashboard/orders/:orderId" element={<OrderDetails />} />
            <Route path="/try-on" element={<VirtualTryOnPage />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard minimal />} />
              <Route path="dashboard" element={<Dashboard minimal />} />
              <Route path="featured" element={<FeaturedCollectionCMS />} />
              <Route path="wedding-tales" element={<WeddingTalesCMS />} />
              <Route path="designers-discount" element={<DesignersDiscountCMS />} />
              <Route path="summer-collection" element={<SummerCollectionCMS />} />
              <Route path="trending-now" element={<TrendingNowCMS />} />
              <Route path="leading-brands" element={<LeadingBrandsCMS />} />
              <Route path="designers-spotlight" element={<DesignersSpotlightCMS />} />
              <Route path="best-selling-designers" element={<BestSellingDesignersCMS />} />
              <Route path="ready-to-ship" element={<ReadyToShipCMS />} />
              <Route path="hand-picked" element={<HandPickedCMS />} />
              <Route path="celebrity-closet" element={<CelebrityClosetCMS />} />
              <Route path="users" element={<Users />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="orders/:orderId" element={<AdminOrderDetails />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Routes>
        </Suspense>
      </main>
      {!isAdminRoute && !isAuthOnlyRoute && <Footer />}
      <Toaster position="bottom-right" richColors />
    </div>
  );
}

function App() {
  useEffect(() => {
    const syncSession = async () => {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (session) {
        localStorage.setItem('jwt_token', session.access_token);
        localStorage.setItem('user_email', session.user.email || '');
        if (session.refresh_token) localStorage.setItem('refreshToken', session.refresh_token);
      } else {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user_email');
      }
    };
    syncSession();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        localStorage.setItem('jwt_token', session.access_token);
        localStorage.setItem('user_email', session.user.email || '');
        if (session.refresh_token) localStorage.setItem('refreshToken', session.refresh_token);
      } else {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user_email');
        localStorage.removeItem('adminAuthenticated');
        localStorage.removeItem('adminEmail');
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <BrowserRouter>
      <CartProvider>
        <Layout />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
// Production Ready