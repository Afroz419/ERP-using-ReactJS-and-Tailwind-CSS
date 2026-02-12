import React, { useState, useEffect, createContext, useContext } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Package, TrendingUp, ShoppingCart, BarChart3, Plus, Trash2, ArrowDown, ArrowUp } from 'lucide-react';

// Context for global state management
const ERPContext = createContext();

const useERP = () => {
  const context = useContext(ERPContext);
  if (!context) throw new Error('useERP must be used within ERPProvider');
  return context;
};

// Initial data setup
const initialProducts = [
  { id: 'SKU001', name: 'Wireless Mouse', price: 25.99 },
  { id: 'SKU002', name: 'Mechanical Keyboard', price: 89.99 },
  { id: 'SKU003', name: 'USB-C Cable', price: 12.99 },
];

const initialStock = {
  'SKU001': 50,
  'SKU002': 30,
  'SKU003': 100,
};

const initialSales = [
  { id: 1, productId: 'SKU001', quantity: 5, timestamp: new Date('2026-01-28T10:30:00').getTime() },
  { id: 2, productId: 'SKU002', quantity: 2, timestamp: new Date('2026-01-28T14:20:00').getTime() },
  { id: 3, productId: 'SKU001', quantity: 3, timestamp: new Date('2026-01-29T09:15:00').getTime() },
  { id: 4, productId: 'SKU003', quantity: 10, timestamp: new Date('2026-01-29T16:45:00').getTime() },
  { id: 5, productId: 'SKU002', quantity: 1, timestamp: new Date('2026-01-30T11:00:00').getTime() },
];

// ERP Provider Component
const ERPProvider = ({ children }) => {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('erp_products');
    return saved ? JSON.parse(saved) : initialProducts;
  });

  const [stock, setStock] = useState(() => {
    const saved = localStorage.getItem('erp_stock');
    return saved ? JSON.parse(saved) : initialStock;
  });

  const [sales, setSales] = useState(() => {
    const saved = localStorage.getItem('erp_sales');
    return saved ? JSON.parse(saved) : initialSales;
  });

  useEffect(() => {
    localStorage.setItem('erp_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('erp_stock', JSON.stringify(stock));
  }, [stock]);

  useEffect(() => {
    localStorage.setItem('erp_sales', JSON.stringify(sales));
  }, [sales]);

  const addProduct = (product) => {
    setProducts([...products, product]);
    setStock({ ...stock, [product.id]: 0 });
  };

  const deleteProduct = (id) => {
    setProducts(products.filter(p => p.id !== id));
    const newStock = { ...stock };
    delete newStock[id];
    setStock(newStock);
    setSales(sales.filter(s => s.productId !== id));
  };

  const updateStock = (productId, quantity) => {
    setStock({ ...stock, [productId]: (stock[productId] || 0) + quantity });
  };

  const recordSale = (productId, quantity) => {
    if ((stock[productId] || 0) < quantity) {
      alert('Insufficient stock!');
      return false;
    }
    
    const newSale = {
      id: Date.now(),
      productId,
      quantity,
      timestamp: Date.now(),
    };
    
    setSales([...sales, newSale]);
    setStock({ ...stock, [productId]: stock[productId] - quantity });
    return true;
  };

  return (
    <ERPContext.Provider value={{
      products,
      stock,
      sales,
      addProduct,
      deleteProduct,
      updateStock,
      recordSale,
    }}>
      {children}
    </ERPContext.Provider>
  );
};

// Navigation Component
const Navigation = ({ currentPage, setCurrentPage }) => {
  const navItems = [
    { id: 'products', label: 'Products', icon: Package },
    { id: 'instock', label: 'In Stock', icon: ArrowDown },
    { id: 'sold', label: 'Sales', icon: ShoppingCart },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <nav className="nav-container">
      <div className="nav-brand">
        <TrendingUp size={32} strokeWidth={2.5} />
        <span>ShopERP</span>
      </div>
      <div className="nav-links">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => setCurrentPage(item.id)}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

// Products Page
const ProductsPage = () => {
  const { products, deleteProduct, addProduct } = useERP();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ id: '', name: '', price: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.id || !formData.name || !formData.price) {
      alert('Please fill all fields');
      return;
    }
    
    if (products.find(p => p.id === formData.id)) {
      alert('Product ID already exists!');
      return;
    }

    addProduct({
      id: formData.id,
      name: formData.name,
      price: parseFloat(formData.price),
    });
    
    setFormData({ id: '', name: '', price: '' });
    setShowForm(false);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Product Catalog</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={20} />
          Add Product
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Product SKU/ID</label>
              <input
                type="text"
                value={formData.id}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                placeholder="e.g., SKU004"
              />
            </div>
            <div className="form-group">
              <label>Product Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Gaming Headset"
              />
            </div>
            <div className="form-group">
              <label>Price (NPR)</label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="e.g., 49.99"
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">Save Product</button>
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product Name</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={product.id} style={{ animationDelay: `${index * 0.05}s` }}>
                <td><code>{product.id}</code></td>
                <td><strong>{product.name}</strong></td>
                <td className="price">Rs{product.price.toFixed(2)}</td>
                <td>
                  <button className="btn-delete" onClick={() => deleteProduct(product.id)}>
                    <Trash2 size={16} />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Inventory Page
const InventoryPage = () => {
  const { products, stock, updateStock } = useERP();
  const [quantities, setQuantities] = useState({});

  const handleAddStock = (productId) => {
    const qty = parseInt(quantities[productId] || 0);
    if (qty > 0) {
      updateStock(productId, qty);
      setQuantities({ ...quantities, [productId]: '' });
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Inventory Management</h1>
        <div className="stats-mini">
          <div className="stat-item">
            <span>Total Products</span>
            <strong>{products.length}</strong>
          </div>
          <div className="stat-item">
            <span>Total Units</span>
            <strong>{Object.values(stock).reduce((a, b) => a + b, 0)}</strong>
          </div>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product Name</th>
              <th>Current Stock</th>
              <th>Add Stock</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={product.id} style={{ animationDelay: `${index * 0.05}s` }}>
                <td><code>{product.id}</code></td>
                <td><strong>{product.name}</strong></td>
                <td>
                  <span className={`stock-badge ${(stock[product.id] || 0) < 10 ? 'low' : ''}`}>
                    {stock[product.id] || 0} units
                  </span>
                </td>
                <td>
                  <input
                    type="number"
                    className="stock-input"
                    min="1"
                    value={quantities[product.id] || ''}
                    onChange={(e) => setQuantities({ ...quantities, [product.id]: e.target.value })}
                    placeholder="Qty"
                  />
                </td>
                <td>
                  <button className="btn-primary-sm" onClick={() => handleAddStock(product.id)}>
                    <ArrowUp size={16} />
                    Add
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Sales Page
const SalesPage = () => {
  const { products, stock, recordSale } = useERP();
  const [saleData, setSaleData] = useState({ productId: '', quantity: '' });

  const handleRecordSale = (e) => {
    e.preventDefault();
    if (!saleData.productId || !saleData.quantity) {
      alert('Please select product and quantity');
      return;
    }

    const success = recordSale(saleData.productId, parseInt(saleData.quantity));
    if (success) {
      setSaleData({ productId: '', quantity: '' });
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Record Sales</h1>
      </div>

      <div className="form-card">
        <h3>New Sale</h3>
        <form onSubmit={handleRecordSale}>
          <div className="form-group">
            <label>Select Product</label>
            <select
              value={saleData.productId}
              onChange={(e) => setSaleData({ ...saleData, productId: e.target.value })}
            >
              <option value="">-- Choose Product --</option>
              {products.map(product => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.id}) - Stock: {stock[product.id] || 0}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Quantity Sold</label>
            <input
              type="number"
              min="1"
              value={saleData.quantity}
              onChange={(e) => setSaleData({ ...saleData, quantity: e.target.value })}
              placeholder="Enter quantity"
            />
          </div>
          <button type="submit" className="btn-primary">Record Sale</button>
        </form>
      </div>

      <div className="inventory-grid">
        {products.map((product, index) => {
          const currentStock = stock[product.id] || 0;
          const isLow = currentStock < 10;
          return (
            <div key={product.id} className="inventory-card" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="inventory-card-header">
                <Package size={24} />
                <code>{product.id}</code>
              </div>
              <h4>{product.name}</h4>
              <div className="inventory-card-stock">
                <span className={isLow ? 'text-warning' : 'text-success'}>
                  {currentStock} units
                </span>
                {isLow && <span className="badge-warning">Low Stock</span>}
              </div>
              <div className="inventory-card-price">Rs{product.price.toFixed(2)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Reports Page
const ReportsPage = () => {
  const { products, sales } = useERP();

  // Process sales data
  const getSalesData = () => {
    const dailyData = {};
    const monthlyData = {};
    const yearlyData = {};
    const productSales = {};

    sales.forEach(sale => {
      const date = new Date(sale.timestamp);
      const dayKey = date.toISOString().split('T')[0];
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const yearKey = String(date.getFullYear());

      const product = products.find(p => p.id === sale.productId);
      const revenue = product ? product.price * sale.quantity : 0;

      // Daily
      if (!dailyData[dayKey]) dailyData[dayKey] = { date: dayKey, quantity: 0, revenue: 0 };
      dailyData[dayKey].quantity += sale.quantity;
      dailyData[dayKey].revenue += revenue;

      // Monthly
      if (!monthlyData[monthKey]) monthlyData[monthKey] = { month: monthKey, quantity: 0, revenue: 0 };
      monthlyData[monthKey].quantity += sale.quantity;
      monthlyData[monthKey].revenue += revenue;

      // Yearly
      if (!yearlyData[yearKey]) yearlyData[yearKey] = { year: yearKey, quantity: 0, revenue: 0 };
      yearlyData[yearKey].quantity += sale.quantity;
      yearlyData[yearKey].revenue += revenue;

      // Product sales
      if (!productSales[sale.productId]) {
        productSales[sale.productId] = {
          name: product?.name || 'Unknown',
          quantity: 0,
          revenue: 0,
        };
      }
      productSales[sale.productId].quantity += sale.quantity;
      productSales[sale.productId].revenue += revenue;
    });

    return {
      daily: Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date)),
      monthly: Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month)),
      yearly: Object.values(yearlyData).sort((a, b) => a.year.localeCompare(b.year)),
      byProduct: Object.entries(productSales).map(([id, data]) => ({
        id,
        name: data.name,
        quantity: data.quantity,
        revenue: data.revenue,
      })),
    };
  };

  const salesData = getSalesData();
  const totalRevenue = salesData.byProduct.reduce((sum, p) => sum + p.revenue, 0);
  const totalQuantity = salesData.byProduct.reduce((sum, p) => sum + p.quantity, 0);

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Sales Analytics</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <ShoppingCart size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Sales</span>
            <span className="stat-value">{totalQuantity}</span>
            <span className="stat-subtitle">units sold</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Revenue</span>
            <span className="stat-value">Rs{totalRevenue.toFixed(2)}</span>
            <span className="stat-subtitle">all time</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <Package size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Products</span>
            <span className="stat-value">{products.length}</span>
            <span className="stat-subtitle">in catalog</span>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Daily Sales</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesData.daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
              />
              <Legend />
              <Line type="monotone" dataKey="quantity" stroke="#6366f1" strokeWidth={2} name="Units Sold" />
              <Line type="monotone" dataKey="revenue" stroke="#ec4899" strokeWidth={2} name="Revenue (Rs)" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Monthly Sales</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesData.monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
              />
              <Legend />
              <Bar dataKey="quantity" fill="#8b5cf6" name="Units Sold" />
              <Bar dataKey="revenue" fill="#10b981" name="Revenue (Rs)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Sales by Product</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={salesData.byProduct}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.quantity}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="quantity"
              >
                {salesData.byProduct.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Product Performance</h3>
          <div className="product-performance">
            {salesData.byProduct.map((product, index) => (
              <div key={product.id} className="performance-item" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="performance-header">
                  <span className="performance-name">{product.name}</span>
                  <span className="performance-revenue">Rs{product.revenue.toFixed(2)}</span>
                </div>
                <div className="performance-bar">
                  <div 
                    className="performance-fill" 
                    style={{ 
                      width: `${(product.quantity / totalQuantity) * 100}%`,
                      background: COLORS[index % COLORS.length]
                    }}
                  />
                </div>
                <div className="performance-footer">
                  <span>{product.quantity} units</span>
                  <span>{((product.quantity / totalQuantity) * 100).toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
export default function ERPSystem() {
  const [currentPage, setCurrentPage] = useState('products');

  const renderPage = () => {
    switch (currentPage) {
      case 'products':
        return <ProductsPage />;
      case 'instock':
        return <InventoryPage />;
      case 'sold':
        return <SalesPage />;
      case 'reports':
        return <ReportsPage />;
      default:
        return <ProductsPage />;
    }
  };

  return (
    <ERPProvider>
      <div className="app">
        <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <main className="main-content">
          {renderPage()}
        </main>
      </div>

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #e2e8f0;
          min-height: 100vh;
        }

        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        /* Navigation */
        .nav-container {
          background: rgba(30, 41, 59, 0.8);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
          padding: 1rem 2rem;
          display: flex;
          align-items: center;
          gap: 3rem;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .nav-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.5rem;
          font-weight: 700;
          background: linear-gradient(135deg, #6366f1 0%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .nav-links {
          display: flex;
          gap: 0.5rem;
          flex: 1;
        }

        .nav-link {
          background: transparent;
          border: none;
          color: #94a3b8;
          padding: 0.75rem 1.5rem;
          border-radius: 0.75rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.95rem;
          font-weight: 500;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          opacity: 0;
          animation: slideIn 0.5s forwards;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .nav-link:hover {
          background: rgba(99, 102, 241, 0.1);
          color: #e2e8f0;
          transform: translateY(-2px);
        }

        .nav-link.active {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
        }

        /* Main Content */
        .main-content {
          flex: 1;
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
        }

        .page-container {
          animation: fadeInUp 0.6s ease-out;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .page-header h1 {
          font-size: 2.5rem;
          font-weight: 700;
          background: linear-gradient(135deg, #f8fafc 0%, #94a3b8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* Buttons */
        .btn-primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          border: none;
          padding: 0.875rem 1.75rem;
          border-radius: 0.75rem;
          cursor: pointer;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(99, 102, 241, 0.4);
        }

        .btn-primary-sm {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          cursor: pointer;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          transition: all 0.3s;
          font-size: 0.875rem;
        }

        .btn-secondary {
          background: rgba(148, 163, 184, 0.1);
          color: #cbd5e1;
          border: 1px solid rgba(148, 163, 184, 0.2);
          padding: 0.875rem 1.75rem;
          border-radius: 0.75rem;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s;
        }

        .btn-delete {
          background: rgba(239, 68, 68, 0.1);
          color: #f87171;
          border: 1px solid rgba(239, 68, 68, 0.2);
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          transition: all 0.3s;
          font-size: 0.875rem;
        }

        .btn-delete:hover {
          background: rgba(239, 68, 68, 0.2);
          border-color: rgba(239, 68, 68, 0.3);
        }

        /* Form Card */
        .form-card {
          background: rgba(30, 41, 59, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(148, 163, 184, 0.1);
          border-radius: 1rem;
          padding: 2rem;
          margin-bottom: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }

        .form-card h3 {
          margin-bottom: 1.5rem;
          color: #f1f5f9;
          font-size: 1.25rem;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          color: #cbd5e1;
          font-weight: 500;
          font-size: 0.95rem;
        }

        .form-group input,
        .form-group select {
          width: 100%;
          padding: 0.875rem;
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 0.5rem;
          color: #e2e8f0;
          font-size: 1rem;
          transition: all 0.3s;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          margin-top: 2rem;
        }

        /* Table */
        .table-container {
          background: rgba(30, 41, 59, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(148, 163, 184, 0.1);
          border-radius: 1rem;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        thead {
          background: rgba(99, 102, 241, 0.1);
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }

        th {
          padding: 1rem 1.5rem;
          text-align: left;
          font-weight: 600;
          color: #cbd5e1;
          font-size: 0.875rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        tbody tr {
          border-bottom: 1px solid rgba(148, 163, 184, 0.05);
          transition: all 0.3s;
          opacity: 0;
          animation: slideIn 0.5s forwards;
        }

        tbody tr:hover {
          background: rgba(99, 102, 241, 0.05);
        }

        td {
          padding: 1.25rem 1.5rem;
          color: #e2e8f0;
        }

        td code {
          background: rgba(99, 102, 241, 0.2);
          padding: 0.25rem 0.5rem;
          border-radius: 0.375rem;
          font-size: 0.875rem;
          color: #a5b4fc;
          font-family: 'Monaco', monospace;
        }

        .price {
          font-weight: 600;
          color: #10b981;
          font-size: 1.1rem;
        }

        .stock-badge {
          background: rgba(16, 185, 129, 0.2);
          color: #6ee7b7;
          padding: 0.375rem 0.75rem;
          border-radius: 0.5rem;
          font-weight: 500;
          font-size: 0.875rem;
        }

        .stock-badge.low {
          background: rgba(251, 191, 36, 0.2);
          color: #fbbf24;
        }

        .stock-input {
          width: 80px;
          padding: 0.5rem;
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 0.5rem;
          color: #e2e8f0;
        }

        /* Stats */
        .stats-mini {
          display: flex;
          gap: 2rem;
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .stat-item span {
          color: #94a3b8;
          font-size: 0.875rem;
        }

        .stat-item strong {
          color: #f1f5f9;
          font-size: 1.5rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: rgba(30, 41, 59, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(148, 163, 184, 0.1);
          border-radius: 1rem;
          padding: 1.5rem;
          display: flex;
          gap: 1rem;
          align-items: center;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
          transition: all 0.3s;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
        }

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 0.75rem;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .stat-content {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .stat-label {
          color: #94a3b8;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: #f1f5f9;
        }

        .stat-subtitle {
          color: #64748b;
          font-size: 0.75rem;
        }

        /* Charts */
        .charts-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
          gap: 1.5rem;
        }

        .chart-card {
          background: rgba(30, 41, 59, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(148, 163, 184, 0.1);
          border-radius: 1rem;
          padding: 1.5rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }

        .chart-card h3 {
          margin-bottom: 1.5rem;
          color: #f1f5f9;
          font-size: 1.25rem;
        }

        /* Inventory Grid */
        .inventory-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-top: 2rem;
        }

        .inventory-card {
          background: rgba(30, 41, 59, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(148, 163, 184, 0.1);
          border-radius: 1rem;
          padding: 1.5rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
          transition: all 0.3s;
          opacity: 0;
          animation: slideIn 0.5s forwards;
        }

        .inventory-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
          border-color: rgba(99, 102, 241, 0.3);
        }

        .inventory-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          color: #6366f1;
        }

        .inventory-card h4 {
          color: #f1f5f9;
          font-size: 1.125rem;
          margin-bottom: 1rem;
        }

        .inventory-card-stock {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
        }

        .inventory-card-price {
          font-size: 1.5rem;
          font-weight: 700;
          color: #10b981;
        }

        .text-warning {
          color: #fbbf24;
        }

        .text-success {
          color: #10b981;
        }

        .badge-warning {
          background: rgba(251, 191, 36, 0.2);
          color: #fbbf24;
          padding: 0.25rem 0.5rem;
          border-radius: 0.375rem;
          font-size: 0.75rem;
          font-weight: 600;
        }

        /* Product Performance */
        .product-performance {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .performance-item {
          opacity: 0;
          animation: slideIn 0.5s forwards;
        }

        .performance-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }

        .performance-name {
          font-weight: 600;
          color: #e2e8f0;
        }

        .performance-revenue {
          color: #10b981;
          font-weight: 600;
        }

        .performance-bar {
          height: 8px;
          background: rgba(148, 163, 184, 0.1);
          border-radius: 9999px;
          overflow: hidden;
          margin-bottom: 0.5rem;
        }

        .performance-fill {
          height: 100%;
          border-radius: 9999px;
          transition: width 1s ease-out;
        }

        .performance-footer {
          display: flex;
          justify-content: space-between;
          font-size: 0.875rem;
          color: #94a3b8;
        }

        @media (max-width: 768px) {
          .nav-container {
            flex-direction: column;
            gap: 1rem;
          }

          .nav-links {
            width: 100%;
            justify-content: space-around;
          }

          .nav-link span {
            display: none;
          }

          .page-header h1 {
            font-size: 1.75rem;
          }

          .charts-grid {
            grid-template-columns: 1fr;
          }

          .inventory-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </ERPProvider>
  );
}