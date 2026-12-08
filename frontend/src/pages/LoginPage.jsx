import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('signin');
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [prefilledEmail, setPrefilledEmail] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const demoAccounts = [
    { label: 'Customer', email: 'customer@swiftparcel.com', password: 'Customer@123' },
    { label: 'Agent', email: 'agent@swiftparcel.com', password: 'Agent@123' }
  ];

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const fillDemo = (account) => {
    setFormData(prev => ({ ...prev, email: account.email, password: account.password, name: account.label.toLowerCase() }));
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError('');
    setShowSuccess(false);
    setFormData({ name: '', email: '', password: '', phone: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (activeTab === 'signin') {
        // Sign In - Login
        const response = await client.post('/auth/login', {
          email: formData.email,
          password: formData.password
        });

        login({ customer: response.data.data.customer, token: response.data.data.token });
        const from = location.state?.from?.pathname || '/my-parcels';
        navigate(from, { replace: true });
      } else {
        // Create Account - Register
        const response = await client.post('/auth/register', {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone
        });

        // Show success, then switch to sign in with prefilled email
        setShowSuccess(true);
        setPrefilledEmail(formData.email);
        setTimeout(() => {
          switchTab('signin');
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      <div style={{
        display: 'flex',
        width: '100%',
        maxWidth: '1000px',
        background: '#FFFFFF',
        borderRadius: '10px',
        boxShadow: '4px 4px 0 #141619',
        overflow: 'hidden'
      }}>
        {/* Left: Brand Panel */}
        <div style={{
          flex: 1,
          background: '#141619',
          color: '#FFFFFF',
          padding: '32px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '24px'
        }}>
          <div style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 700,
            fontSize: '32px',
            lineHeight: '1.2',
            textAlign: 'center'
          }}>
            SHIP FAST. TRACK LIVE.
          </div>

          {/* Sample Label */}
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '14px',
            color: '#5C626E',
            padding: '8px 16px',
            border: '1px solid #5C626E',
            borderRadius: '6px',
            textTransform: 'uppercase'
          }}>
            Sample Courier
          </div>

          {/* Stats Callouts */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            width: '100%',
            padding: '16px 0'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: '1px solid #333'
            }}>
              <div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', color: '#5C626E' }}>ACTIVE SHIPMENTS</div>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '28px', fontWeight: 600 }}>1,247</div>
              </div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', color: '#5C626E' }}>TRACKING</div>
              <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '28px', fontWeight: 600 }}>98.7%</div>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: '1px solid #333'
            }}>
              <div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', color: '#5C626E' }}>AVG DELIVERY</div>
                <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '28px', fontWeight: 600 }}>2.3 days</div>
              </div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '10px', color: '#5C626E' }}>SUPPORT</div>
              <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '28px', fontWeight: 600 }}>24/7</div>
            </div>
          </div>

          <div style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: '12px',
            color: '#5C626E',
            textAlign: 'center',
            marginTop: '16px'
          }}>
            Trusted by businesses across Gujarat
          </div>
        </div>

        {/* Right: Auth Card */}
        <div style={{
          flex: 1,
          padding: '32px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          <h1 style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 600,
            fontSize: '24px',
            marginBottom: '24px',
            textAlign: 'center'
          }}>
            {activeTab === 'signin' ? 'Sign In' : 'Create Account'}
          </h1>

          {/* Tab Switcher */}
          <div style={{
            display: 'flex',
            marginBottom: '24px',
            gap: '4px'
          }}>
            <button
              type="button"
              onClick={() => switchTab('signin')}
              style={{
                flex: 1,
                padding: '12px',
                borderBottom: activeTab === 'signin' ? '2px solid #FF4D1C' : '1px solid #D8D5CB',
                background: 'transparent',
                fontFamily: 'Inter, sans-serif',
                cursor: 'pointer',
                color: activeTab === 'signin' ? '#FF4D1C' : '#5C626E',
                transition: 'all 0.1s'
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchTab('register')}
              style={{
                flex: 1,
                padding: '12px',
                borderBottom: activeTab === 'register' ? '2px solid #FF4D1C' : '1px solid #D8D5CB',
                background: 'transparent',
                fontFamily: 'Inter, sans-serif',
                cursor: 'pointer',
                color: activeTab === 'register' ? '#FF4D1C' : '#5C626E',
                transition: 'all 0.1s'
              }}
            >
              Create Account
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="error-banner" style={{ marginBottom: '16px' }}>
              {error}
            </div>
          )}

          {/* Success Banner */}
          {showSuccess && (
            <div className="success-banner" style={{ marginBottom: '16px' }}>
              Account created successfully! Redirecting...
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeTab === 'register' && (
              <div>
                <label className="field-label" htmlFor="name">NAME</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input"
                  placeholder="John Doe"
                  required
                />
              </div>
            )}

            <div>
              <label className="field-label" htmlFor="email">EMAIL</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input"
                placeholder="john@example.com"
                required
              />
            </div>

            <div>
              <label className="field-label" htmlFor="password">PASSWORD</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="input"
                placeholder="Enter password"
                required
              />
            </div>

            {activeTab === 'register' && (
              <div>
                <label className="field-label" htmlFor="phone">PHONE</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="input"
                  placeholder="+91 98765 43210"
                  pattern="\+91\s?\d{4}\s?\d{6}"
                  required
                />
              </div>
            )}

            <button type="submit" style={{
              ...{
                fontFamily: 'Inter, sans-serif',
                padding: '12px 24px',
                border: '1.5px solid #141619',
                borderRadius: '6px',
                background: '#FF4D1C',
                color: '#FFFFFF',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500
              }
            }}>
              {activeTab === 'signin' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Demo Quick-Fill Buttons */}
          <div style={{
            marginTop: '24px',
            padding: '16px',
            borderTop: '1px solid #D8D5CB',
            borderLeft: '1px solid #D8D5CB',
            borderRight: '1px solid #D8D5CB'
          }}>
            <div style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '12px',
              color: '#5C626E',
              marginBottom: '12px',
              textAlign: 'center'
            }}>
              DEMO ACCOUNTS
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {demoAccounts.map((account) => (
                <button
                  key={account.label}
                  type="button"
                  onClick={() => fillDemo(account)}
                  style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    padding: '8px 16px',
                    border: '1px solid #FF4D1C',
                    borderRadius: '6px',
                    background: '#FFFFFF',
                    color: '#141619',
                    cursor: 'pointer',
                    fontSize: '12px',
                    transition: 'transform 0.1s'
                  }}
                >
                  {account.label}: {account.email}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}