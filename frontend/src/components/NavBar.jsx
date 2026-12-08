import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, logout } = useAuth();
  const location = useLocation();

  // Only show when logged in
  if (!customer) return null;

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      height: '64px',
      background: '#FFFFFF',
      borderBottom: '1.5px solid #141619',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      zIndex: 100,
      boxShadow: '4px 4px 0 #141619'
    }}>
      {/* Left: Logo/Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M2 8L12 3L22 8V20L12 15L2 20V8Z" stroke="#FF4D1C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M12 15L12 20" stroke="#FF4D1C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="12" cy="10" r="1" fill="#FF4D1C"/>
        </svg>
        <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: '18px' }}>
          SWIFTPARCEL
        </span>
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', color: '#5C626E' }}>v1.0</span>
      </div>

      {/* Center: Navigation Links */}
      <div style={{
        display: 'flex',
        gap: '24px',
        alignItems: 'center',
        overflowX: 'auto',
        padding: '0 16px'
      }}>
        {customer.role === 'customer' && (
          <>
            <Link
              to="/book"
              style={{
                fontFamily: 'Inter, sans-serif',
                textDecoration: 'none',
                color: '#141619',
                position: 'relative',
                paddingBottom: '4px'
              }}
            >
              Book Parcel
              {isActive('/book') && (
                <span style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: '100%',
                  height: '3px',
                  backgroundColor: '#FF4D1C'
                }} />
              )}
            </Link>
            <Link
              to="/my-parcels"
              style={{
                fontFamily: 'Inter, sans-serif',
                textDecoration: 'none',
                color: '#141619',
                position: 'relative',
                paddingBottom: '4px'
              }}
            >
              My Parcels
              {isActive('/my-parcels') && (
                <span style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: '100%',
                  height: '3px',
                  backgroundColor: '#FF4D1C'
                }} />
              )}
            </Link>
          </>
        )}
        {customer.role === 'agent' && (
          <>
            <Link
              to="/my-parcels"
              style={{
                fontFamily: 'Inter, sans-serif',
                textDecoration: 'none',
                color: '#141619',
                position: 'relative',
                paddingBottom: '4px'
              }}
            >
              My Parcels
              {isActive('/my-parcels') && (
                <span style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: '100%',
                  height: '3px',
                  backgroundColor: '#FF4D1C'
                }} />
              )}
            </Link>
            <Link
              to="/agent"
              style={{
                fontFamily: 'Inter, sans-serif',
                textDecoration: 'none',
                color: '#141619',
                position: 'relative',
                paddingBottom: '4px'
              }}
            >
              Agent Desk
              {isActive('/agent') && (
                <span style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: '100%',
                  height: '3px',
                  backgroundColor: '#FF4D1C'
                }} />
              )}
            </Link>
          </>
        )}
      </div>

      {/* Right: User Pill + Logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 16px',
          background: '#F5F4EF',
          borderRadius: '999px'
        }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 500 }}>
            {customer.name}
          </span>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '10px',
            background: '#FF4D1C',
            color: '#FFFFFF',
            padding: '2px 8px',
            borderRadius: '999px',
            textTransform: 'uppercase'
          }}>
            {customer.role.toUpperCase()}
          </span>
        </div>
        <button
          onClick={logout}
          style={{
            fontFamily: 'Inter, sans-serif',
            padding: '8px 16px',
            border: '1.5px solid #141619',
            borderRadius: '6px',
            background: '#FFFFFF',
            cursor: 'pointer',
            color: '#141619',
            transition: 'transform 0.1s, box-shadow 0.1s'
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}