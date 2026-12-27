// App.tsx
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Landingpage from "./Pages/LandingPage";
import BuildCvPage from "./features/cv/pages/BuildCvPage";
import CvScoringPage from "./Pages/CvScoringPage";
import CvOptimizationPage from "./Pages/CvOptimizationPage";
import AtsResultsPage from "./Pages/AtsResultsPage";
import MainLayout from "./components/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
// @ts-expect-error JSX file imported from legacy editor module.
import CVEditor from "./features/cv/pages/CVEditor";
import Profile from "./Pages/Profile";
import PortfolioPage from "./features/portfolio/PortfolioPage";
import OptimizedCvPage from "./features/cv-optimization/Pages/OptmizedCv";
import PublicPortfolioView from "./features/portfolio/PublicPortfolioView";

const HomePage = lazy(() => import("./Pages/HomePage"));

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p className="text-gray-600">Loading...</p>
    </div>
  </div>
);

export default function App() {
  return (
    <Routes>
      {/* 1. PUBLIC ROUTE (No Sidebar) */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Landingpage />} />
        <Route path="/editor" element={<CVEditor />} />
        <Route path="/editor/:id" element={<CVEditor />} />
      </Route>

      {/* Standalone Routes */}
      {/* <Route path="/cv-optimization" element={<CvOptimizationPage />} /> */}
      <Route path="/cv-optimization/editor" element={<OptimizedCvPage />} />
      <Route path="/view/:id" element={<PublicPortfolioView />} />

      {/* 2. DASHBOARD ROUTES */}
      <Route element={<DashboardLayout />}>
          <Route path="/build-cv" element={<BuildCvPage />} />
        <Route path="/build-cv" element={<BuildCvPage />} />
        <Route path="/cv-scoring" element={<CvScoringPage />} />
        <Route path="/cv-scoring/results" element={<AtsResultsPage />} />
        <Route path="/cv-optimization" element={<CvOptimizationPage />} />

        <Route
          path="/portfolio-generation"
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingFallback />}>
                <PortfolioPage />
              </Suspense>
            </ProtectedRoute>
          }
        />

        <Route
          path="/Home"
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingFallback />}>
                <HomePage />
              </Suspense>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}