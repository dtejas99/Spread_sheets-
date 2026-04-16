// src/components/common/Toast.jsx
import React from 'react';

export const Toast = ({ toasts }) => {
  return (
    <div className="smp-toast-container" style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    }}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`smp-toast ${toast.type}`}
          style={{
            backgroundColor: toast.type === 'err' ? '#dc2626' : '#10b981',
            color: 'white',
            padding: '10px 16px',
            borderRadius: '8px',
            fontSize: '13px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            animation: 'slideIn 0.3s ease-out',
            minWidth: '200px'
          }}
        >
          {toast.msg}
        </div>
      ))}
    </div>
  );
};