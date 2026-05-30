import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { DollarSign, ShoppingBag, TrendingUp, Plus, Edit3, Trash2, X, AlertCircle } from 'lucide-react';

const AdminPanel = () => {
  const {
    user,
    products,
    adminOrders,
    adminStats,
    fetchAdminOrders,
    fetchAdminStats,
    updateOrderStatus,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useContext(AppContext);

  const [activeTab, setActiveTab] = useState('metrics'); // metrics, products, orders
  const [isOpenForm, setIsOpenForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Form Fields State
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    imageUrl: '',
    description: '',
  });

  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminOrders();
      fetchAdminStats();
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="container flex-center" style={{ minHeight: '60vh', flexDirection: 'column', gap: '16px' }}>
        <AlertCircle size={48} style={{ color: 'var(--error)' }} />
        <h2>Access Denied</h2>
        <p style={{ color: 'var(--text-secondary)' }}>You do not have administrative privileges to access this area.</p>
      </div>
    );
  }

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category: '',
      price: '',
      stock: '',
      imageUrl: '',
      description: '',
    });
    setFormErrors({});
    setIsOpenForm(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      stock: product.stock.toString(),
      imageUrl: product.imageUrl,
      description: product.description,
    });
    setFormErrors({});
    setIsOpenForm(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: null }));
  };

  const validateForm = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Product name is required';
    if (!formData.category.trim()) errs.category = 'Category is required';
    if (!formData.price.trim() || isNaN(formData.price) || parseFloat(formData.price) < 0) {
      errs.price = 'Provide a valid positive price';
    }
    if (!formData.stock.trim() || isNaN(formData.stock) || parseInt(formData.stock) < 0) {
      errs.stock = 'Provide a valid positive stock value';
    }
    if (!formData.imageUrl.trim()) errs.imageUrl = 'Image URL is required';
    if (!formData.description.trim()) errs.description = 'Description is required';

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      name: formData.name,
      category: formData.category,
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      imageUrl: formData.imageUrl,
      description: formData.description,
    };

    let success = false;
    if (editingProduct) {
      success = await updateProduct(editingProduct._id, payload);
    } else {
      success = await createProduct(payload);
    }

    if (success) {
      setIsOpenForm(false);
      fetchAdminStats(); // refresh sales metric metrics
    }
  };

  const handleDeleteClick = async (productId) => {
    if (window.confirm('Are you sure you want to remove this product from your inventory?')) {
      await deleteProduct(productId);
    }
  };

  return (
    <div className="container animate-fade" style={{ marginTop: '40px', paddingBottom: '80px' }}>
      {/* Title */}
      <div className="admin-header">
        <div>
          <h1>Administration Hub</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
            Manage your boutique inventory catalog, fulfill client checkouts and analyze sales.
          </p>
        </div>
        
        {activeTab === 'products' && (
          <button className="btn btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} />
            <span>Add Product</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'metrics' ? 'active' : ''}`}
          onClick={() => setActiveTab('metrics')}
        >
          Overview
        </button>
        <button
          className={`admin-tab ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          Inventory Products
        </button>
        <button
          className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Client Orders
        </button>
      </div>

      {/* OVERVIEW METRICS */}
      {activeTab === 'metrics' && (
        <div className="animate-fade">
          <div className="admin-grid">
            <div className="glass-panel metric-card">
              <div className="metric-icon-box">
                <DollarSign size={24} />
              </div>
              <div className="metric-info">
                <span className="metric-title">Gross Revenue</span>
                <span className="metric-value">${(adminStats?.totalSales || 0).toFixed(2)}</span>
              </div>
            </div>

            <div className="glass-panel metric-card">
              <div className="metric-icon-box" style={{ background: 'hsla(320, 85%, 55%, 0.15)', color: 'var(--accent)' }}>
                <ShoppingBag size={24} />
              </div>
              <div className="metric-info">
                <span className="metric-title">Total Orders</span>
                <span className="metric-value">{adminStats?.totalOrders || 0}</span>
              </div>
            </div>

            <div className="glass-panel metric-card">
              <div className="metric-icon-box" style={{ background: 'hsla(145, 80%, 42%, 0.15)', color: 'var(--success)' }}>
                <TrendingUp size={24} />
              </div>
              <div className="metric-info">
                <span className="metric-title">Active Products</span>
                <span className="metric-value">{products.length}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px', marginTop: '30px' }}>
            <div className="glass-panel" style={{ padding: '30px' }}>
              <h2 style={{ marginBottom: '20px' }}>Top Selling Products</h2>
              {adminStats?.productMetrics && adminStats.productMetrics.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {adminStats.productMetrics.map((item, index) => (
                    <div
                      key={index}
                      className="flex-center"
                      style={{
                        justifyContent: 'space-between',
                        paddingBottom: '12px',
                        borderBottom: '1px solid var(--border-color)',
                      }}
                    >
                      <div className="flex-center" style={{ gap: '12px' }}>
                        <span
                          className="flex-center"
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: 'var(--bg-secondary)',
                            fontSize: '12px',
                            fontWeight: '700',
                          }}
                        >
                          {index + 1}
                        </span>
                        <span style={{ fontWeight: '600' }}>{item.name}</span>
                      </div>
                      <span className="status-badge status-processing">{item.units} Units Sold</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px 0' }}>
                  No transaction data available yet. Place an order to generate stats!
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS INVENTORY TABLE */}
      {activeTab === 'products' && (
        <div className="table-wrapper animate-fade">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod) => (
                <tr key={prod._id}>
                  <td>
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="product-row-image"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=100';
                      }}
                    />
                  </td>
                  <td style={{ fontWeight: '600' }}>{prod.name}</td>
                  <td>
                    <span className="category-chip" style={{ padding: '4px 10px', fontSize: '11px', cursor: 'default' }}>
                      {prod.category}
                    </span>
                  </td>
                  <td style={{ fontWeight: '700' }}>${prod.price.toFixed(2)}</td>
                  <td>
                    <span style={{ color: prod.stock <= 0 ? 'var(--error)' : 'inherit', fontWeight: '600' }}>
                      {prod.stock} units
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button
                        className="btn btn-secondary btn-icon"
                        style={{ width: '32px', height: '32px' }}
                        onClick={() => handleOpenEdit(prod)}
                        title="Edit Details"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        className="btn btn-danger btn-icon"
                        style={{ width: '32px', height: '32px' }}
                        onClick={() => handleDeleteClick(prod._id)}
                        title="Remove Product"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CLIENT ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="table-wrapper animate-fade">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Client</th>
                <th>Fulfillment Date</th>
                <th>Total Bill</th>
                <th>Delivery Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {adminOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>
                    No customer orders placed yet.
                  </td>
                </tr>
              ) : (
                adminOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="order-id" style={{ fontSize: '12px' }}>
                      {order._id.substring(order._id.length - 8).toUpperCase()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: '600' }}>{order.user?.username || 'Guest'}</span>
                        <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{order.user?.email}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ fontWeight: '700' }}>${order.totalAmount.toFixed(2)}</td>
                    <td>
                      <span className={`status-badge status-${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="select-dropdown"
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE / EDIT OVERLAY DIALOG */}
      {isOpenForm && (
        <div className="modal-overlay" onClick={() => setIsOpenForm(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <button className="modal-close" onClick={() => setIsOpenForm(false)} title="Close Dialog">
              <X size={20} />
            </button>

            <h2>{editingProduct ? 'Modify Product Details' : 'Add Inventory Product'}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
              Complete the parameters below to update our store inventory listings.
            </p>

            <form onSubmit={handleFormSubmit} className="dialog-form">
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="Premium Leather Wallet"
                  value={formData.name}
                  onChange={handleInputChange}
                />
                {formErrors.name && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{formErrors.name}</span>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Price ($)</label>
                  <input
                    type="text"
                    name="price"
                    className="form-input"
                    placeholder="129.99"
                    value={formData.price}
                    onChange={handleInputChange}
                  />
                  {formErrors.price && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{formErrors.price}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Stock Units</label>
                  <input
                    type="number"
                    name="stock"
                    className="form-input"
                    placeholder="25"
                    value={formData.stock}
                    onChange={handleInputChange}
                  />
                  {formErrors.stock && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{formErrors.stock}</span>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <input
                  type="text"
                  name="category"
                  className="form-input"
                  placeholder="Fashion / Tech / Accessories"
                  value={formData.category}
                  onChange={handleInputChange}
                />
                {formErrors.category && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{formErrors.category}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Stock Photo URL</label>
                <input
                  type="text"
                  name="imageUrl"
                  className="form-input"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                />
                {formErrors.imageUrl && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{formErrors.imageUrl}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Complete Description</label>
                <textarea
                  name="description"
                  className="form-input"
                  style={{ minHeight: '100px', resize: 'vertical' }}
                  placeholder="Crafted from full grain Tuscan leather, features card pockets..."
                  value={formData.description}
                  onChange={handleInputChange}
                />
                {formErrors.description && <span style={{ color: 'var(--error)', fontSize: '12px' }}>{formErrors.description}</span>}
              </div>

              <div className="dialog-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setIsOpenForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Save Changes' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
