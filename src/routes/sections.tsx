import type { RootState } from 'src/redux/store';

import { lazy, Suspense } from 'react';
import { useSelector } from 'react-redux';
import { Outlet, Navigate, useRoutes } from 'react-router-dom';

import Box from '@mui/material/Box';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

import { varAlpha } from 'src/theme/styles';
import { AuthLayout } from 'src/layouts/auth';
import { DashboardLayout } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

export const HomePage = lazy(() => import('src/pages/home'));
export const UserPage = lazy(() => import('src/pages/user'));
export const InquiryPage = lazy(() => import('src/pages/inquiry'));
export const SignInPage = lazy(() => import('src/pages/sign-in'));
export const ProductsPage = lazy(() => import('src/pages/products'));
export const AddProductPage = lazy(() => import('src/pages/products/add'));
export const EditProductPage = lazy(() => import('src/pages/products/edit'));
export const Page404 = lazy(() => import('src/pages/page-not-found'));
export const HomeBannerPage = lazy(() => import('src/pages/homeBanner'));
export const FeaturedProductsPage = lazy(() => import('src/pages/featuredProducts'));
export const BestSellersPage = lazy(() => import('src/pages/bestSellers'));
export const SubCategoryPage = lazy(() => import('src/pages/subCategory'));
export const OrderPage = lazy(() => import('src/pages/order'));
export const OrderDetailPage = lazy(() => import('src/pages/orderDetail'));
export const ReturnOrderPage = lazy(() => import('src/pages/returnOrder'));
export const ReviewsPage = lazy(() => import('src/pages/reviews'));
export const ProductViewPage = lazy(() => import('src/pages/products/view'));
export const DiscountCodePage = lazy(() => import('src/pages/discount-code'));
export const GlobalDiscountPage = lazy(() => import('src/pages/global-discount'));

// ----------------------------------------------------------------------

const renderFallback = (
  <Box display="flex" alignItems="center" justifyContent="center" flex="1 1 auto">
    <LinearProgress
      sx={{
        width: 1,
        maxWidth: 320,
        bgcolor: (theme) => varAlpha(theme.vars.palette.text.primaryChannel, 0.16),
        [`& .${linearProgressClasses.bar}`]: { bgcolor: 'text.primary' },
      }}
    />
  </Box>
);

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);

  if (isLoading) {
    return renderFallback;
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}
export function Router() {
  return useRoutes([
    {
      element: (
        <ProtectedRoute>
          <DashboardLayout>
            <Suspense fallback={renderFallback}>
              <Outlet />
            </Suspense>
          </DashboardLayout>
        </ProtectedRoute>
      ),
      children: [
        { element: <HomePage />, index: true },
        { path: 'home-banner', element: <HomeBannerPage /> },
        { path: 'featured-products', element: <FeaturedProductsPage /> },
        { path: 'best-sellers', element: <BestSellersPage /> },
        { path: 'user', element: <UserPage /> },
        { path: 'inquiry', element: <InquiryPage /> },
        {
          path: 'products',
          children: [
            { index: true, element: <ProductsPage /> },
            { path: 'add', element: <AddProductPage /> },
            { path: 'edit/:id', element: <EditProductPage /> },
            { path: 'view/:id', element: <ProductViewPage /> },
          ],
        },

        { path: 'sub-category', element: <SubCategoryPage /> },
        { path: 'discount-codes', element: <DiscountCodePage /> },
        { path: 'global-discount', element: <GlobalDiscountPage /> },
        { path: 'order', element: <OrderPage /> },
        { path: 'order/:id', element: <OrderDetailPage /> },
        { path: 'return-order', element: <ReturnOrderPage /> },
        { path: 'reviews', element: <ReviewsPage /> },
      ],
    },
    {
      path: 'login',
      element: (
        <AuthLayout>
          <SignInPage />
        </AuthLayout>
      ),
    },
    {
      path: '404',
      element: <Page404 />,
    },
    {
      path: '*',
      element: <Navigate to="/404" replace />,
    },
  ]);
}
