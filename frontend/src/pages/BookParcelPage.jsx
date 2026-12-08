import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [selectedHub, setSelectedHub] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [error, setError] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [parcelData, setParcelData] = useState(null);
  const [trackingId, setTrackingId] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { token } = useAuth();

  // Quick-fill weight chips
  const quickWeights = [0.5, 2, 5, 10, 20];

  // Calculate estimate (derived, not in state)
  const estimate = Math.round((50 + 20 * parseFloat(weightKg || 0)) * (serviceType === 'express' ? 1.5 : 1));

  useEffect(() => {
    // Redirect if not logged in
    if (!token) {
      navigate('/');
      return;
    }

    // Fetch hubs
    client.get('/hubs')
      .then(res => setHubs(res.data.data))
      .catch(err => setError(err.message));
  }, [token, navigate]);

  const handleWeightSelect = (weight) => {
    setWeightKg(weight.toString());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side validation
    if (!selectedHub) {
      setError('Please select an origin hub');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Please enter destination city');
      return;
    }
    if (!weightKg || parseFloat(weightKg) < 0.1 || parseFloat(weightKg) > 30) {
      setError('Weight must be between 0.1kg and 30kg');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await client.post('/parcels', {
        originHubId: selectedHub,
        destinationCity,
        weightKg: parseFloat(weightKg),
        serviceType
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setTrackingId(response.data.data.trackingId);
      setParcelData({
        trackingId: response.data.data.trackingId,
        destinationCity,
        weightKg,
        serviceType,
        charge: response.data.data.charge
      });
      setConfirmOpen(true);
      setIsSubmitting(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to book parcel');
      setIsSubmitting(false);
    }
  };

  const handleConfirm = () => {
    if (!isSubmitting) {
      navigate('/my-parcels');
    }
  };

  const handleCancel = () => {
    setConfirmOpen(false);
    setTrackingId('');
    setParcelData(null);
  };

  // Get hub name
  const getHubName = (hubId) => {
    const hub = hubs.find(h => h._id === hubId);
    return hub ? hub.name : 'Select Hub';
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      padding: '24px',
      background: '#F5F4EF'
    }}>
      <h1 style={{
        fontFamily: 'Space Grotesk, sans-serif',
        fontWeight: 600,
        fontSize: '28px',
        marginBottom: '24px'
      }}>
        Book a Parcel
      </h1>

      {error && (
        <div className="error-banner" style={{ marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div style={{
        display: 'flex',
        gap: '24px',
        flexWrap: 'wrap'
      }}>
        {/* Form (60%) */}
        <div style={{
          flex: 1,
          minWidth: '320px',
          background: '#FFFFFF',
          borderRadius: '10px',
          boxShadow: '4px 4px 0 #141619',
          padding: '24px'
        }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Origin Hub */}
            <div>
              <label className="field-label" htmlFor="hub">ORIGIN HUB</label>
              <select
                id="hub"
                value={selectedHub}
                onChange={e => setSelectedHub(e.target.value)}
                className="input"
                disabled={hubs.length === 0}
                required
              >
                <option value="">-- Select Origin Hub --</option>
                {hubs.filter(h => h.isOperational).map(hub => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} ({hub.city})
                  </option>
                ))}
                {hubs.filter(h => !h.isOperational).map(hub => (
                  <option key={hub._id} value={hub._id} disabled>
                    {hub.name} ({hub.city}) - CLOSED
                  </option>
                ))}
              </select>
            </div>

            {/* Destination City */}
            <div>
              <label className="field-label" htmlFor="city">DESTINATION CITY</label>
              <input
                type="text"
                id="city"
                value={destinationCity}
                onChange={e => setDestinationCity(e.target.value)}
                className="input"
                placeholder="Enter destination city"
                required
              />
            </div>

            {/* Weight */}
            <div>
              <label className="field-label" htmlFor="weight">WEIGHT (kg)</label>
              <input
                type="number"
                id="weight"
                value={weightKg}
                onChange={e => setWeightKg(e.target.value)}
                className="input"
                placeholder="0.1 - 30 kg"
                min="0.1"
                max="30"
                step="0.1"
                required
              />
              {/* Quick-fill chips */}
              <div style={{
                display: 'flex',
                gap: '8px',
                marginTop: '8px',
                flexWrap: 'wrap'
              }}>
                {quickWeights.map(w => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => handleWeightSelect(w)}
                    style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      padding: '6px 12px',
                      border: '1.5px solid #141619',
                      borderRadius: '6px',
                      background: weightKg == w.toString() ? '#FF4D1C' : '#FFFFFF',
                      color: weightKg == w.toString() ? '#FFFFFF' : '#141619',
                      cursor: 'pointer',
                      fontSize: '12px',
                      transition: 'all 0.1s'
                    }}
                  >
                    {w} kg
                  </button>
                ))}
              </div>
            </div>

            {/* Service Type */}
            <div>
              <label className="field-label">SERVICE TYPE</label>
              <div style={{
                display: 'flex',
                gap: '12px',
                flexDirection: 'column'
              }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px'
                }}>
                  <input
                    type="radio"
                    name="serviceType"
                    value="standard"
                    checked={serviceType === 'standard'}
                    onChange={() => setServiceType('standard')}
                  />
                  Standard (₹50 + ₹20/kg)
                </label>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px'
                }}>
                  <input
                    type="radio"
                    name="serviceType"
                    value="express"
                    checked={serviceType === 'express'}
                    onChange={() => setServiceType('express')}
                  />
                  Express (+50% speed boost)
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                fontFamily: 'Inter, sans-serif',
                padding: '12px 24px',
                border: '1.5px solid #141619',
                borderRadius: '6px',
                background: '#FF4D1C',
                color: '#FFFFFF',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: 500,
                transition: 'transform 0.1s, box-shadow 0.1s',
                opacity: isSubmitting ? 0.7 : 1
              }}
            >
              {isSubmitting ? 'Booking...' : 'Book Parcel'}
            </button>
          </form>
        </div>

        {/* Right: Live Waybill + Estimate (40%) */}
        <div style={{
          flex: 1,
          minWidth: '320px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          {/* Live Waybill Preview */}
          <div style={{
            background: '#FFFFFF',
            border: '1.5px solid #141619',
            borderRadius: '10px',
            boxShadow: '4px 4px 0 #141619',
            padding: '16px',
            opacity: weightKg ? 1 : 0.5
          }}>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '14px',
              fontWeight: 500,
              marginBottom: '12px',
              color: '#5C626E'
            }}>
              THERMAL RECEIPT PREVIEW
            </div>

            {/* Itemized Rows */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>Base Fee</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>₹50.00</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>Weight Fee</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>₹{(20 * parseFloat(weightKg || 0)).toFixed(2)}</span>
              </div>
              {serviceType === 'express' && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  color: '#FF4D1C',
                  fontFamily: 'JetBrains Mono, monospace'
                }}>
                  <span>Express Multiplier</span>
                  <span>x1.5</span>
                </div>
              )}
            </div>

            {/* Dashed Divider */}
            <div style={{
              borderTop: '1.5px dashed #D8D5CB',
              margin: '12px 0',
              position: 'relative'
            }} />

            {/* Estimated Charge */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '18px',
              fontWeight: 600
            }}>
              <span>Estimated charge:</span>
              <span>₹{estimate}</span>
            </div>
          </div>

          {/* Service Type Summary */}
          <div style={{
            background: '#FFFFFF',
            border: '1.5px solid #141619',
            borderRadius: '10px',
            boxShadow: '4px 4px 0 #141619',
            padding: '16px'
          }}>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '12px',
              color: '#5C626E',
              marginBottom: '8px'
            }}>
              SERVICE SUMMARY
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px' }}>
                <strong>Route:</strong> {getHubName(selectedHub)} → {destinationCity || '(city)'}
              </div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px' }}>
                <strong>Weight:</strong> {weightKg || '0'} kg
              </div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px' }}>
                <strong>Service:</strong> {serviceType.toUpperCase()}
              </div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px' }}>
                <strong>Estimated Cost:</strong> ₹{estimate}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && (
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
              PARCEL BOOKED SUCCESSFULLY
            </div>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '28px',
              fontWeight: 600,
              color: '#141619',
              marginBottom: '8px'
            }}>
              {trackingId}
            </div>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '14px',
              marginBottom: '24px'
            }}>
              Tracking ID copied to clipboard
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={handleCancel}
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
                Book Another
              </button>
              <button
                onClick={handleConfirm}
                disabled={isSubmitting}
                style={{
                  fontFamily: 'Inter, sans-serif',
                  padding: '10px 20px',
                  border: '1.5px solid #141619',
                  borderRadius: '6px',
                  background: '#FF4D1C',
                  color: '#FFFFFF',
                  cursor: 'pointer'
                }}
              >
                View My Parcels
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}