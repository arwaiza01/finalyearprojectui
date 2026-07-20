import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Layout } from './components/Layout';
import { AuthProvider } from './lib/auth';
import { ThemeProvider } from './lib/theme';
import { ToastProvider } from './lib/toast';
import { WishlistProvider } from './lib/wishlist';
import { CompareProvider } from './lib/compare';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const CarsPage = lazy(() => import('./pages/CarsPage').then((m) => ({ default: m.CarsPage })));
const CarDetailPage = lazy(() => import('./pages/CarDetailPage').then((m) => ({ default: m.CarDetailPage })));
const ComparePage = lazy(() => import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })));
const RecommendPage = lazy(() => import('./pages/RecommendPage').then((m) => ({ default: m.RecommendPage })));
const MechanicsPage = lazy(() => import('./pages/MechanicsPage').then((m) => ({ default: m.MechanicsPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('./pages/SignupPage').then((m) => ({ default: m.SignupPage })));
const BuyerDashboard = lazy(() => import('./pages/BuyerDashboard').then((m) => ({ default: m.BuyerDashboard })));
const SellerDashboard = lazy(() => import('./pages/SellerDashboard').then((m) => ({ default: m.SellerDashboard })));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));

function Fallback() {
  return (
    <div className="container-app py-20 flex justify-center">
      <div className="h-8 w-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <WishlistProvider>
            <CompareProvider>
              <BrowserRouter>
                <Layout>
                  <Suspense fallback={<Fallback />}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/cars" element={<CarsPage />} />
                      <Route path="/cars/:id" element={<CarDetailPage />} />
                      <Route path="/compare" element={<ComparePage />} />
                      <Route path="/recommend" element={<RecommendPage />} />
                      <Route path="/mechanics" element={<MechanicsPage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/signup" element={<SignupPage />} />
                      <Route path="/buyer" element={<BuyerDashboard />} />
                      <Route path="/seller" element={<SellerDashboard />} />
                      <Route path="/admin" element={<AdminDashboard />} />
                      <Route path="*" element={<HomePage />} />
                    </Routes>
                  </Suspense>
                </Layout>
              </BrowserRouter>
            </CompareProvider>
          </WishlistProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
