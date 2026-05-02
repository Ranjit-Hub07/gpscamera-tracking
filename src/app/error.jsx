'use client';

import { useEffect } from 'react';
import { HiExclamationTriangle, HiArrowPath, HiHome } from 'react-icons/hi2';

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error('Unhandled Application Error:', error);
  }, [error]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      background: 'var(--color-surface)',
      textAlign: 'center'
    }}>
      <div style={{
        width: 80, height: 80, borderRadius: '50%',
        background: 'var(--color-error-bg)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 24, border: '2px solid var(--color-error)'
      }}>
        <HiExclamationTriangle size={40} color="var(--color-error)" />
      </div>

      <h1 style={{ fontSize: 24, fontWeight: 900, color: 'var(--color-on-surface)', marginBottom: 8 }}>
        System Interruption
      </h1>
      <p style={{ fontSize: 15, color: 'var(--color-on-surface-subtle)', marginBottom: 32, maxWidth: 300 }}>
        An unexpected protocol error occurred. Operational integrity is maintained, but we need to reset the view.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 280 }}>
        <button
          onClick={() => reset()}
          style={{
            padding: '16px', borderRadius: 16, background: 'var(--color-primary)',
            color: '#fff', border: 'none', fontWeight: 800, fontSize: 15,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            cursor: 'pointer', boxShadow: '0 8px 20px rgba(99, 102, 241, 0.2)'
          }}
        >
          <HiArrowPath size={20} /> Attempt Recovery
        </button>
        
        <button
          onClick={() => window.location.href = '/'}
          style={{
            padding: '16px', borderRadius: 16, background: 'var(--color-surface-container-low)',
            color: 'var(--color-on-surface)', border: '1.5px solid var(--color-outline)',
            fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: 10, cursor: 'pointer'
          }}
        >
          <HiHome size={20} /> Return to Base
        </button>
      </div>
    </div>
  );
}
