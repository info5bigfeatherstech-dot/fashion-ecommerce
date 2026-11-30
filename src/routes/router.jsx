import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { RouteErrorBoundary } from '@/components/routing/RouteErrorBoundary'
import { lazyWithRetry } from '@/lib/lazyWithRetry'
import Home from './Home'
import ProductListing from './ProductListing'
import ProductDetail from './ProductDetail'
import Wishlist from './Wishlist'
import Login from './Login'
import Register from './Register'
import Checkout from './Checkout'
import NotFound from './NotFound'
import Gifting from './Gifting'
import ProductAll from './ProductAll'

const Account = lazyWithRetry(() => import('./Account'))
const Wholesale = lazyWithRetry(() => import('./Wholesale'))
const ContactUs = lazyWithRetry(() => import('./ContactUs'))
const Policy = lazyWithRetry(() => import('./Policy'))
const JewellerySpotted = lazyWithRetry(() => import('./JewellerySpotted'))
const AdminLogin = lazy(() => import('./admin/AdminLogin'))
const AdminDashboardPage = lazy(() => import('./admin/AdminDashboardPage'))
const AdminOrdersPage = lazy(() => import('./admin/AdminOrdersPage'))
const AdminReturnsPage = lazy(() => import('./admin/AdminReturnsPage'))
const AdminRtoPage = lazy(() => import('./admin/AdminRtoPage'))
const AdminProductsPage = lazy(() => import('./admin/AdminProductsPage'))
const AdminArchivedPage = lazy(() => import('./admin/AdminArchivedPage'))
const AdminAnalyticsPage = lazy(() => import('./admin/AdminAnalyticsPage'))
const AdminOutOfStockPage = lazy(() => import('./admin/AdminOutOfStockPage'))
const AdminLeadsPage = lazy(() => import('./admin/AdminLeadsPage'))
const AdminCustomersPage = lazy(() => import('./admin/AdminCustomersPage'))
const AdminCartsPage = lazy(() => import('./admin/AdminCartsPage'))
const AdminWishlistsPage = lazy(() => import('./admin/AdminWishlistsPage'))
const AdminCouponsPage = lazy(() => import('./admin/AdminCouponsPage'))
const AdminLoyaltyBadgesPage = lazy(() => import('./admin/AdminLoyaltyBadgesPage'))
const AdminLoyaltyPointsPage = lazy(() => import('./admin/AdminLoyaltyPointsPage'))
const AdminReferralPage = lazy(() => import('./admin/AdminReferralPage'))
const AdminOffersPage = lazy(() => import('./admin/AdminOffersPage'))
const AdminStaffPage = lazy(() => import('./admin/AdminStaffPage'))
const AdminPaymentSettingsPage = lazy(() => import('./admin/AdminPaymentSettingsPage'))
const AdminProductCodePrefixSettingsPage = lazy(() => import('./admin/AdminProductCodePrefixSettingsPage'))
const AdminDeliverySettingsPage = lazy(() => import('./admin/AdminDeliverySettingsPage'))
const AdminUtilitiesPage = lazy(() => import('./admin/AdminUtilitiesPage'))
const AdminEcommercePage = lazy(() => import('./admin/AdminEcommercePage'))
const AdminMarketingPage = lazy(() => import('./admin/AdminMarketingPage'))
const AdminSupportPage = lazy(() => import('./admin/AdminSupportPage'))
const AdminWebsiteSeoPage = lazy(() => import('./admin/AdminWebsiteSeoPage'))
const AdminWebsiteBlogsPage = lazy(() => import('./admin/AdminWebsiteBlogsPage'))
const AdminReviewsSubmissionsPage = lazy(() => import('./admin/AdminReviewsSubmissionsPage'))
const AdminReviewsGeneratedPage = lazy(() => import('./admin/AdminReviewsGeneratedPage'))
const AdminSettingsSectionPage = lazy(() => import('./admin/AdminSettingsSectionPage'))
const AdminHeaderBadgesPage = lazy(() => import('./admin/AdminHeaderBadgesPage'))
const AdminHeaderBadgeEditPage = lazy(() => import('./admin/AdminHeaderBadgeEditPage'))
const AdminDropshippersPage = lazy(() => import('./admin/AdminDropshippersPage'))
const AdminShell = lazy(() => import('@/features/admin/components/AdminShell').then((m) => ({ default: m.AdminShell })))

// Dropshipper Dashboard
const DropshipperLayout = lazy(() => import('@/dropshipper-dashboard/components/layout/Layout'))
const DropshipperLoginPage = lazy(() => import('@/dropshipper-dashboard/pages/LoginPage'))
const DropshipperRegisterPage = lazy(() => import('@/dropshipper-dashboard/pages/RegisterPage'))
const DropshipperActivatePage = lazy(() => import('@/dropshipper-dashboard/pages/ActivatePage'))
const DropshipperProductsPage = lazy(() => import('@/dropshipper-dashboard/pages/ProductsPage'))
const DropshipperProductDetailPage = lazy(() => import('@/dropshipper-dashboard/pages/ProductDetailPage'))
const DropshipperOrdersPage = lazy(() => import('@/dropshipper-dashboard/pages/OrdersPage'))
const DropshipperCreateOrderPage = lazy(() => import('@/dropshipper-dashboard/pages/CreateOrderPage'))
const DropshipperServiceabilityPage = lazy(() => import('@/dropshipper-dashboard/pages/ServiceabilityPage'))
import { useAdminStore } from '@/features/admin/store'
import { getSettingsDefaultPath } from '@/features/admin/config/nav'

function AdminSettingsRedirect() {
  const user = useAdminStore((s) => s.user)
  const defaultPath = getSettingsDefaultPath(user?.role)
  return <Navigate to={defaultPath} replace />
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <Home /> },
      { path: 'shop', element: <ProductListing /> },
      { path: 'shop/:category', element: <ProductListing /> },
      { path: 'shop/:category/:subcategory', element: <ProductListing /> },
      { path: 'product/:slug', element: <ProductDetail /> },
      { path: 'cart', element: <Navigate to="/account/cart" replace /> },
      { path: 'checkout', element: <Checkout /> },
      { path: 'wishlist', element: <Wishlist /> },
      { path: 'add-to-cart', element: <Navigate to="/account/cart" replace /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'profile', element: <Navigate to="/account/profile" replace /> },
      { path: 'account', element: <Navigate to="/account/orders" replace /> },
      { path: 'account/:section', element: <Account /> },
      { path: 'wholesale', element: <Wholesale /> },
      { path: 'contact', element: <ContactUs /> },
      { path: 'gifting', element: <Gifting /> },
      { path: 'jewellery-spotted', element: <Navigate to="/shop/jewellery-spotted" replace /> },
      { path: 'bestsellers', element: <Navigate to="/shop/bestsellers" replace /> },
      { path: 'bestselling-jewelry', element: <Navigate to="/shop/bestsellers" replace /> },
      { path: 'product-all', element: <ProductAll /> },
      { path: 'policies/:slug', element: <Policy /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  { path: '/dropshipper', element: <DropshipperRegisterPage defaultView="landing" /> },
  { path: '/dropshipper/login', element: <DropshipperLoginPage /> },
  { path: '/dropshipper/register', element: <DropshipperRegisterPage defaultView="apply" /> },
  { path: '/dropshipper/activate', element: <DropshipperActivatePage /> },
  { path: '/dropship', element: <Navigate to="/dropshipper/products" replace /> },
  {
    path: '/dropshipper',
    element: <DropshipperLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: 'products', element: <DropshipperProductsPage /> },
      { path: 'products/:id', element: <DropshipperProductDetailPage /> },
      { path: 'orders', element: <DropshipperOrdersPage /> },
      { path: 'orders/create', element: <DropshipperCreateOrderPage /> },
      { path: 'orders/serviceability', element: <DropshipperServiceabilityPage /> },
      { path: '*', element: <Navigate to="products" replace /> },
    ],
  },
  { path: '/admin/login', element: <AdminLogin /> },
  {
    path: '/admin',
    element: <AdminShell />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <AdminDashboardPage /> },
      { path: 'orders', element: <AdminOrdersPage /> },
      { path: 'returns', element: <AdminReturnsPage /> },
      { path: 'rto', element: <AdminRtoPage /> },
      { path: 'dropshippers', element: <AdminDropshippersPage /> },
      { path: 'products', element: <AdminProductsPage /> },
      { path: 'archived', element: <AdminArchivedPage /> },
      { path: 'analytics', element: <AdminAnalyticsPage /> },
      { path: 'out-of-stock', element: <AdminOutOfStockPage /> },
      { path: 'leads', element: <AdminLeadsPage /> },
      { path: 'customers', element: <AdminCustomersPage /> },
      { path: 'carts', element: <AdminCartsPage /> },
      { path: 'wishlists', element: <AdminWishlistsPage /> },
      { path: 'utilities', element: <AdminUtilitiesPage /> },
      { path: 'website/seo', element: <AdminWebsiteSeoPage /> },
      { path: 'website/blogs', element: <AdminWebsiteBlogsPage /> },
      { path: 'ecommerce', element: <AdminEcommercePage /> },
      { path: 'marketing', element: <AdminMarketingPage /> },
      { path: 'marketing/offers', element: <AdminOffersPage /> },
      { path: 'marketing/loyalty', element: <AdminLoyaltyBadgesPage /> },
      { path: 'marketing/loyalty-points', element: <AdminLoyaltyPointsPage /> },
      { path: 'marketing/referrals', element: <AdminReferralPage /> },
      { path: 'coupons', element: <AdminCouponsPage /> },
      { path: 'reviews/submissions', element: <AdminReviewsSubmissionsPage /> },
      { path: 'reviews/generated', element: <AdminReviewsGeneratedPage /> },
      { path: 'staff', element: <AdminStaffPage /> },
      { path: 'support', element: <AdminSupportPage /> },
      { path: 'settings', element: <AdminSettingsRedirect /> },
      { path: 'settings/profile', element: <AdminSettingsSectionPage section="profile" /> },
      { path: 'settings/controls', element: <AdminSettingsSectionPage section="controls" /> },
      { path: 'settings/product-display', element: <AdminSettingsSectionPage section="product-display" /> },
      { path: 'settings/header-badge', element: <AdminHeaderBadgesPage /> },
      { path: 'settings/header-badge/:badgeId', element: <AdminHeaderBadgeEditPage /> },
      { path: 'settings/product-code-prefix', element: <AdminProductCodePrefixSettingsPage /> },
      { path: 'settings/delivery', element: <AdminDeliverySettingsPage /> },
      { path: 'settings/label', element: <AdminSettingsSectionPage section="label" /> },
      { path: 'settings/payment', element: <AdminPaymentSettingsPage /> },
      { path: 'settings/orders', element: <AdminSettingsSectionPage section="orders" /> },
      { path: 'settings/customer', element: <AdminSettingsSectionPage section="customer" /> },
      { path: 'settings/staff', element: <AdminStaffPage /> },
      { path: 'settings/policies', element: <AdminSettingsSectionPage section="policies" /> },
      { path: 'settings/help', element: <AdminSettingsSectionPage section="help" /> },
      { path: 'settings/ideas', element: <AdminSettingsSectionPage section="ideas" /> },
      { path: 'settings/other', element: <AdminSettingsSectionPage section="other" /> },
    ],
  },
])
