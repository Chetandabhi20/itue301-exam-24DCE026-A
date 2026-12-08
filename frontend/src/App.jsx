import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import ProtectedRoute from './components/ProtectedRoute';
import NavBar from './components/NavBar';

/**
 * Main entry point for SwiftParcel frontend
 * BrowserRouter for SPA routing
 * AuthProvider wraps entire app for auth state management
 * Routes configured per exam requirements
 */

// Lazy load AgentPanel for code splitting
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

// Loading fallback for lazy-loaded components
function LoadingBanner() {
  return (
    <div style={{
      background: '#141619',
      padding: '16px',
      fontFamily: 'JetBrains Mono, monospace',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    }}>
      {/* Vermilion left bar */}
      <span style={{
        width: '4px',
        height: '24px',
        background: '#FF4D1C',
        borderRadius: '2px'
      }} />
      <span style={{ color: '#FFD60A' }}>Loading agent tools…</span>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* ProtectedRoute handles auth checking */}
        <ProtectedRoute><NavBar /></ProtectedRoute>

        <Routes>
          {/* Login Page - Default route */}
          <Route path="/" element={<LoginPage />} />

          {/* Protected Customer Routes */}
          <Route path="/book" element={
            <ProtectedRoute roles={['customer']}>
              <BookParcelPage />
            </ProtectedRoute>
          } />

          <Route path="/my-parcels" element={
            <ProtectedRoute>
              <MyParcelsPage />
            </ProtectedRoute>
          } />

          {/* Protected Agent Route - Lazy loaded */}
          <Route path="/agent" element={
            <ProtectedRoute roles={['agent']}>
              <Suspense fallback={<LoadingBanner />}>
                <AgentPanel />
              </Suspense>
            </ProtectedRoute>
          } />

          {/* Catch-all - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;