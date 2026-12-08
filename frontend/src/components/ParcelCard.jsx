import React from 'react';

const STATUS_COLORS = {
  'booked':           { bg: '#DBEAFE', text: '#1D4ED8', border: '#93C5FD' },
  'in-transit':       { bg: '#FFEDD5', text: '#C2410C', border: '#FDBA74' },
  'out-for-delivery': { bg: '#F3E8FF', text: '#7E22CE', border: '#D8B4FE' },
  'delivered':        { bg: '#DCFCE7', text: '#15803D', border: '#86EFAC' },
  'cancelled':        { bg: '#E5E7EB', text: '#4B5563', border: '#D1D5DB' }
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  const statusStyle = STATUS_COLORS[status] || STATUS_COLORS['booked'];
  const canCancel = status === 'booked';

  return (
    <div style={{
      background: '#FFFFFF',
      border: '1.5px solid #141619',
      borderRadius: '10px',
      boxShadow: '4px 4px 0 #141619',
      position: 'relative',
      padding: '16px'
    }}>
      {/* Top Strip: Tracking ID + Status Pill */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <span style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 500,
          fontSize: '15px',
          color: '#141619'
        }}>
          {trackingId}
        </span>
        <span style={{
          background: statusStyle.bg,
          color: statusStyle.text,
          border: '1px solid',
          borderColor: statusStyle.border,
          borderRadius: '999px',
          padding: '4px 12px',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: statusStyle.text
          }} />
          {status}
        </span>
      </div>

      {/* Express Tag */}
      {serviceType === 'express' && (
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          background: '#141619',
          color: '#FFD60A',
          padding: '2px 8px',
          borderRadius: '6px',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '10px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 4L20 8L12 12L4 8" stroke="#FFD60A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 12V20" stroke="#FFD60A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          EXPRESS
        </div>
      )}

      {/* Dashed Perforation Divider */}
      <div style={{
        borderTop: '1.5px dashed #D8D5CB',
        margin: '16px 0',
        position: 'relative'
      }}>
        <div style={{
          position: 'absolute',
          top: '-6px',
          left: '12px',
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          border: '1.5px solid #141619',
          background: '#F5F4EF',
          borderColor: '#141619'
        }} />
        <div style={{
          position: 'absolute',
          top: '-6px',
          right: '12px',
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          border: '1.5px solid #141619',
          background: '#F5F4EF',
          borderColor: '#141619'
        }} />
      </div>

      {/* Data Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '12px 24px',
        marginBottom: '16px'
      }}>
        <div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '11px',
            color: '#5C626E',
            textTransform: 'uppercase'
          }}>
            DESTINATION
          </div>
          <div style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 600,
            fontSize: '14px',
            color: '#141619'
          }}>
            {destinationCity}
          </div>
        </div>
        <div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '11px',
            color: '#5C626E',
            textTransform: 'uppercase'
          }}>
            WEIGHT
          </div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '14px',
            color: '#141619'
          }}>
            {weightKg} kg
          </div>
        </div>
        <div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '11px',
            color: '#5C626E',
            textTransform: 'uppercase'
          }}>
            SERVICE
          </div>
          <div style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 600,
            fontSize: '14px',
            color: '#141619'
          }}>
            {serviceType.toUpperCase()}
          </div>
        </div>
        <div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '11px',
            color: '#5C626E',
            textTransform: 'uppercase'
          }}>
            CHARGE
          </div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontWeight: 600,
            fontSize: '14px',
            color: '#141619'
          }}>
            ₹{charge}
          </div>
        </div>
      </div>

      {/* Footer: Barcode + Cancel Button */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: '12px',
        borderTop: '1px solid #D8D5CB'
      }}>
        {/* Barcode */}
        <div style={{
          display: 'flex',
          gap: '2px',
          alignItems: 'center'
        }}>
          <div style={{
            width: '8px',
            height: '36px',
            background: 'repeating-linear-gradient(to right, #141619 0, #141619 2px, transparent 2px, transparent 4px)'
          }} />
        </div>

        {/* Cancel Button */}
        {canCancel && (
          <button
            onClick={() => onCancel(trackingId)}
            style={{
              fontFamily: 'Inter, sans-serif',
              padding: '6px 16px',
              border: '2px solid #DC2626',
              borderRadius: '6px',
              background: '#FFFFFF',
              color: '#DC2626',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500,
              transition: 'transform 0.1s, box-shadow 0.1s'
            }}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}