import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Plus, Info } from 'lucide-react';

const ProductCard = ({ product, onOpenDetails }) => {
  const { addToCart } = useContext(AppContext);
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="glass-panel product-card animate-fade">
      {/* Product Image Area */}
      <div className="product-card-image-box" onClick={() => onOpenDetails(product)} style={{ cursor: 'pointer' }}>
        <img
          src={product.imageUrl}
          alt={product.name}
          className="product-card-image"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400';
          }}
        />
        {isOutOfStock && (
          <div
            className="flex-center"
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.6)',
              backdropFilter: 'blur(2px)',
            }}
          >
            <span className="out-of-stock-badge" style={{ fontSize: '14px', background: 'rgba(0,0,0,0.5)', padding: '6px 12px', borderRadius: '4px' }}>
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="product-card-info">
        <span className="product-card-category">{product.category}</span>
        <h3 className="product-card-name" onClick={() => onOpenDetails(product)} style={{ cursor: 'pointer' }}>
          {product.name}
        </h3>
        <p className="product-card-desc">{product.description}</p>
        
        <div className="product-card-bottom">
          <span className="product-card-price">${product.price.toFixed(2)}</span>
          
          <div className="flex-center" style={{ gap: '8px' }}>
            {/* Specs detail query button */}
            <button
              className="btn btn-secondary btn-icon"
              style={{ width: '36px', height: '36px' }}
              onClick={() => onOpenDetails(product)}
              title="View Specifications"
            >
              <Info size={14} />
            </button>

            {/* Quick add product to cart */}
            <button
              className="btn btn-primary"
              style={{
                width: '36px',
                height: '36px',
                padding: 0,
                borderRadius: '50%',
              }}
              disabled={isOutOfStock}
              onClick={() => addToCart(product)}
              title={isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
