import React from 'react';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      padding: '24px',
      background: '#F5F4EF'
    }}>
      {/* Dark Header with Badge */}
      <div style={{
        background: '#141619',
        color: '#FFFFFF',
        padding: '16px 24px',
        marginBottom: '24px',
        borderRadius: '10px 10px 0 0',
        boxShadow: '4px 4px 0 #141619'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <h1 style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 600,
            fontSize: '20px',
            margin: 0
          }}>
            Agent Dispatch Console
          </h1>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '12px',
            background: '#FFD60A',
            color: '#141619',
            padding: '4px 12px',
            borderRadius: '6px',
            fontWeight: 500
          }}>
            AGENT ACCESS
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        background: '#FFFFFF',
        borderRadius: '0 0 10px 10px',
        boxShadow: '4px 4px 0 #141619',
        padding: '24px'
      }}>
        <h2 style={{
          fontFamily: 'Space Grotesk, sans-serif',
          fontWeight: 600,
          fontSize: '18px',
          marginBottom: '16px',
          color: '#141619'
        }}>
          Agent Operations & Parcel Status Desk
        </h2>

        {/* Status Pipeline */}
        <div style={{
          fontFamily: 'JetBrains Mono, monospace',
          marginBottom: '24px'
        }}>
          <div style={{
            display: 'flex',
            gap: '12px',
            alignItems: 'center',
            padding: '16px',
            background: '#F5F4EF',
            borderRadius: '6px',
            flexWrap: 'wrap'
          }}>
            {STATUS_FLOW.map((status, index) => (
              <React.Fragment key={status}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 16px',
                  background: '#FFFFFF',
                  border: '1.5px solid #141619',
                  borderRadius: '6px',
                  boxShadow: '2px 2px 0 #141619',
                  fontFamily: 'Space Grotesk, sans-serif',
                  fontWeight: 500,
                  fontSize: '14px'
                }}>
                  <span style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: status === 'cancelled' ? '#6B7280' :
                                status === 'delivered' ? '#15803D' :
                                status === 'out-for-delivery' ? '#7E22CE' :
                                status === 'in-transit' ? '#C2410C' : '#1D4ED8'
                  }} />
                  {status.replace('-', ' ').toUpperCase()}
                </div>
                {index < STATUS_FLOW.length - 1 && (
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '14px',
                    color: '#5C626E',
                    fontWeight: 500
                  }}>
                    →
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Operations Section */}
        <div style={{
          display: 'grid',
          gap: '16px'
        }}>
          <div style={{
            background: '#F5F4EF',
            padding: '16px',
            borderRadius: '6px',
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
            color: '#5C626E'
          }}>
            <strong>Dispatch Operations:</strong> Update parcel status as they progress through delivery stages
          </div>

          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap'
          }}>
            <button style={{
              fontFamily: 'Inter, sans-serif',
              padding: '10px 16px',
              border: '1.5px solid #FF4D1C',
              borderRadius: '6px',
              background: '#FFFFFF',
              cursor: 'pointer',
              fontSize: '14px'
            }}>
              Mark In-Transit
            </button>
            <button style={{
              fontFamily: 'Inter, sans-serif',
              padding: '10px 16px',
              border: '1.5px solid #7E22CE',
              borderRadius: '6px',
              background: '#FFFFFF',
              cursor: 'pointer',
              color: '#7E22CE',
              fontSize: '14px'
            }}>
              Mark Out for Delivery
            </button>
            <button style={{
              fontFamily: 'Inter, sans-serif',
              padding: '10px 16px',
              border: '1.5px solid #15803D',
              borderRadius: '6px',
              background: '#FFFFFF',
              cursor: 'pointer',
              color: '#15803D',
              fontSize: '14px'
            }}>
              Mark Delivered
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}