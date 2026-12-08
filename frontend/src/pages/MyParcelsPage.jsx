import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCancelConfirm, setShowCancelConfirm] = useState(null);
  const navigate = useNavigate();
  const { token, logout, customer } = useAuth();

  useEffect(() => {
    // Redirect if not logged in
    if (!token) {
      logout();
      navigate('/');
      return;
    }

    fetchParcels();
  }, [token, logout, navigate]);

  const fetchParcels = () => {
    setLoading(true);
    setError('');

    client.get('/parcels/my', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        const data = res.data.data;
        setParcels(data.parcelCount > 0 ? data.parcels : []);
      })
      .catch(err => {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
        } else {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  };

  const handleCancel = (trackingId) => {
    const parcel = parcels.find(p => p.trackingId === trackingId);
    if (!parcel) return;

    client.patch(`/parcels/${parcel._id}/cancel`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(() => {
        // Update state without full re-fetch
        setParcels(prev => prev.map(p =>
          p._id === parcel._id ? { ...p, status: 'cancelled' } : p
        ));
      })
      .catch(err => {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
        } else {
          setError(err.response?.data?.message || err.message);
        }
      });
  };

  const handleRetry = () => {
    setError('');
    fetchParcels();
  };

  // Filter parcels by status
  const filteredParcels = statusFilter === 'all'
    ? parcels
    : parcels.filter(p => p.status === statusFilter);

  // Status colors
  const statusColors = {
    'booked': { bg: '#DBEAFE', text: '#1D4ED8' },
    'in-transit': { bg: '#FFEDD5', text: '#C2410C' },
    'out-for-delivery': { bg: '#F3E8FF', text: '#7E22CE' },
    'delivered': { bg: '#DCFCE7', text: '#15803D' },
    'cancelled': { bg: '#E5E7EB', text: '#4B5563' }
  };

  if (loading && !error) {
    return (
      <div style={{
        minHeight: 'calc(100vh - 64px)',
        padding: '24px',
        background: '#F5F4EF',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '14px',
          color: '#5C626E'
        }}>
          Loading parcels...
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      padding: '24px',
      background: '#F5F4EF'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <h1 style={{
          fontFamily: 'Space Grotesk, sans-serif',
          fontWeight: 600,
          fontSize: '28px'
        }}>
          My Shipments
        </h1>
        <div style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '14px',
          background: '#FF4D1C',
          color: '#FFFFFF',
          padding: '6px 12px',
          borderRadius: '6px'
        }}>
          {parcels.length} parcel{parcels.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Status Filter */}
      <div style={{ marginBottom: '24px' }}>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="input"
          style={{ minWidth: '150px' }}
        >
          <option value="all">All Statuses</option>
          <option value="booked">Booked</option>
          <option value="in-transit">In Transit</option>
          <option value="out-for-delivery">Out for Delivery</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Error State */}
      {error && (
        <div className="error-banner" style={{ marginBottom: '16px' }}>
          {error}
          <button
            onClick={handleRetry}
            style={{
              marginLeft: '12px',
              fontFamily: 'Inter, sans-serif',
              padding: '4px 8px',
              border: '1px solid #DC2626',
              borderRadius: '4px',
              background: '#FFFFFF',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '16px'
        }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} style={{
              background: '#FFFFFF',
              border: '1.5px solid #ECEAE2',
              borderRadius: '10px',
              padding: '16px',
              animation: 'pulse 1.5s ease-in-out infinite'
            }}>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '14px',
                color: '#5C626E',
                marginBottom: '12px'
              }}>
                Loading...
              </div>
              <div style={{ display: 'flex', gap: '12px 24px' }}>
                <div style={{ flex: 1, height: '12px', background: '#ECEAE2', borderRadius: '2px' }} />
                <div style={{ flex: 1, height: '12px', background: '#ECEAE2', borderRadius: '2px' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredParcels.length === 0 && !error && (
        <div style={{
          background: '#FFFFFF',
          border: '1.5px solid #141619',
          borderRadius: '10px',
          boxShadow: '4px 4px 0 #141619',
          padding: '32px',
          textAlign: 'center'
        }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '14px',
            color: '#5C626E',
            marginBottom: '12px'
          }}>
            NO PARCELS FOUND
          </div>
          <div style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 500,
            fontSize: '16px',
            color: '#5C626E',
            marginBottom: '16px'
          }}>
            {parcels.length === 0 ? 'You haven\'t booked any parcels yet.' : `No ${statusFilter} parcels found.`}
          </div>
          <button
            onClick={() => navigate('/book')}
            style={{
              fontFamily: 'Inter, sans-serif',
              padding: '10px 24px',
              border: '1.5px solid #FF4D1C',
              borderRadius: '6px',
              background: '#FF4D1C',
              color: '#FFFFFF',
              cursor: 'pointer'
            }}
          >
            Book a New Parcel
          </button>
        </div>
      )}

      {/* Parcels Grid */}
      {!loading && filteredParcels.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '16px'
        }}>
          {filteredParcels.map(parcel => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={(trackingId) => setShowCancelConfirm(trackingId)}
            />
          ))}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '10px',
            padding: '24px',
            maxWidth: '400px',
            width: '90%',
            textAlign: 'center',
            boxShadow: '4px 4px 0 #141619'
          }}>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '14px',
              color: '#5C626E',
              marginBottom: '12px'
            }}>
              CONFIRM CANCELLATION
            </div>
            <div style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '16px',
              marginBottom: '24px'
            }}>
              Are you sure you want to cancel parcel{' '}
              <strong style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {parcels.find(p => p.trackingId === showCancelConfirm)?.trackingId}
              </strong>?
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={() => setShowCancelConfirm(null)}
                style={{
                  fontFamily: 'Inter, sans-serif',
                  padding: '10px 20px',
                  border: '1.5px solid #141619',
                  borderRadius: '6px',
                  background: '#FFFFFF',
                  color: '#141619',
                  cursor: 'pointer'
                }}
              >
                No, Keep It
              </button>
              <button
                onClick={() => {
                  handleCancel(showCancelConfirm);
                  setShowCancelConfirm(null);
                }}
                style={{
                  fontFamily: 'Inter, sans-serif',
                  padding: '10px 20px',
                  border: '1.5px solid #DC2626',
                  borderRadius: '6px',
                  background: '#DC2626',
                  color: '#FFFFFF',
                  cursor: 'pointer'
                }}
              >
                Yes, Cancel Parcel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSS for pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}