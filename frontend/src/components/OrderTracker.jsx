import React from 'react';

const OrderTracker = ({ status }) => {
  const steps = [
    {
      key: 'Pending',
      label: 'Order Placed',
      desc: 'We have received your order details and payment.',
    },
    {
      key: 'Processing',
      label: 'Processing',
      desc: 'Our logistics team is packing your luxury items.',
    },
    {
      key: 'Shipped',
      label: 'Shipped',
      desc: 'Your order has been handed to our express courier service.',
    },
    {
      key: 'Delivered',
      label: 'Delivered',
      desc: 'Successfully dispatched and signed at address.',
    },
  ];

  // Helper index maps
  const statusIndices = {
    'Pending': 0,
    'Processing': 1,
    'Shipped': 2,
    'Delivered': 3,
    'Cancelled': -1,
  };

  const currentIndex = statusIndices[status] !== undefined ? statusIndices[status] : 0;

  if (status === 'Cancelled') {
    return (
      <div
        className="glass-panel"
        style={{
          border: '1px solid hsla(0, 85%, 60%, 0.3)',
          background: 'hsla(0, 85%, 60%, 0.05)',
          padding: '16px 20px',
          borderRadius: 'var(--radius-md)',
          color: 'var(--error)',
          fontWeight: '600',
          fontSize: '14px',
          textAlign: 'center',
          marginTop: '16px'
        }}
      >
        This order has been cancelled and refunded.
      </div>
    );
  }

  return (
    <div className="tracker-timeline animate-fade">
      {steps.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;
        
        let nodeClass = '';
        if (isCompleted) nodeClass = 'completed';
        else if (isActive) nodeClass = 'active';

        return (
          <div className={`tracker-node ${nodeClass}`} key={step.key}>
            <div className="tracker-bullet" />
            <h4 className="tracker-title">{step.label}</h4>
            <p className="tracker-desc">{step.desc}</p>
          </div>
        );
      })}
    </div>
  );
};

export default OrderTracker;
