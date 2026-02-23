import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  Spinner,
  Alert,
} from "react-bootstrap";
import { getApiUrl, API_ENDPOINTS } from "../config/api";
import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  // State for dashboard data
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState([
    {
      title: "Total Products",
      value: "0",
      icon: "fas fa-box",
      color: "primary",
      change: "Loading...",
      changeType: "positive",
    },
    {
      title: "Subcategories",
      value: "0",
      icon: "fas fa-tags",
      color: "success",
      change: "Loading...",
      changeType: "positive",
    },
    {
      title: "Active Products",
      value: "0",
      icon: "fas fa-check-circle",
      color: "info",
      change: "Loading...",
      changeType: "positive",
    },
    {
      title: "Low Stock Items",
      value: "0",
      icon: "fas fa-exclamation-triangle",
      color: "warning",
      change: "Loading...",
      changeType: "positive",
    },
  ]);

  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);

  // Fetch dashboard data on component mount
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      // Fetch products, categories, and subcategories in parallel
      const [productsRes, categoriesRes, subcategoriesRes] = await Promise.all([
        fetch(getApiUrl(API_ENDPOINTS.PRODUCTS), {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
        }),
        fetch(getApiUrl(API_ENDPOINTS.CATEGORIES), {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
        }),
        fetch(getApiUrl(API_ENDPOINTS.SUBCATEGORIES), {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
        }),
      ]);

      const productsData = await productsRes.json();
      const categoriesData = await categoriesRes.json();
      const subcategoriesData = await subcategoriesRes.json();

      // Process products data
      let products = [];
      if (productsData.success && productsData.data && productsData.data.data) {
        products = productsData.data.data;
      }

      // Process categories data
      let categories = [];
      if (categoriesData.category) {
        categories = categoriesData.category;
      }

      // Process subcategories data
      let subcategories = [];
      if (subcategoriesData.subcategories) {
        subcategories = subcategoriesData.subcategories;
      }

      // Calculate statistics
      const totalProducts = products.length;
      const activeProducts = products.filter(
        (p) => p.product_status === true || p.product_status === 1
      ).length;
      const totalSubcategories = subcategories.filter(
        (s) => s.status === 1
      ).length;

      // Low stock products (quantity <= 10)
      const lowStock = products
        .filter(
          (p) =>
            parseInt(p.product_quantity) <= 10 &&
            parseInt(p.product_quantity) > 0
        )
        .sort(
          (a, b) => parseInt(a.product_quantity) - parseInt(b.product_quantity)
        )
        .slice(0, 5)
        .map((p) => ({
          name: p.product_title,
          stock: parseInt(p.product_quantity),
          category: p.subcategory?.subcategory_name || "Uncategorized",
        }));

      // Get recent products (last 5)
      const recent = products
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 4)
        .map((p) => ({
          id: p.id,
          name: p.product_title,
          category: p.subcategory?.subcategory_name || "Uncategorized",
          price: parseFloat(p.product_price),
          status:
            p.product_status === true || p.product_status === 1
              ? "active"
              : "inactive",
          addedDate: new Date(p.created_at).toLocaleDateString(),
        }));

      // Update stats
      setStats([
        {
          title: "Total Products",
          value: totalProducts.toString(),
          icon: "fas fa-box",
          color: "primary",
          change: `${activeProducts} active`,
          changeType: "positive",
        },
        {
          title: "Subcategories",
          value: totalSubcategories.toString(),
          icon: "fas fa-tags",
          color: "success",
          change: `${categories.length} categories`,
          changeType: "positive",
        },
        {
          title: "Active Products",
          value: activeProducts.toString(),
          icon: "fas fa-check-circle",
          color: "info",
          change: `${((activeProducts / totalProducts) * 100 || 0).toFixed(
            1
          )}% of total`,
          changeType: "positive",
        },
        {
          title: "Low Stock Items",
          value: lowStock.length.toString(),
          icon: "fas fa-exclamation-triangle",
          color: "warning",
          change: "Need restock",
          changeType: "negative",
        },
      ]);

      setLowStockProducts(lowStock);
      setRecentProducts(recent);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError("Failed to load dashboard data. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <Container fluid>
        {/* Page Header */}
        <div className="page-header mb-4">
          <h1 className="page-title">
            <i className="fas fa-tachometer-alt me-3"></i>
            Dashboard
          </h1>
          <p className="page-subtitle text-muted">
            Welcome to SS Computer Admin Panel - Overview of your business
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            <i className="fas fa-exclamation-circle me-2"></i>
            {error}
          </Alert>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3 text-muted">Loading dashboard data...</p>
          </div>
        ) : (
          <>
            {/* Statistics Cards */}
            <Row className="mb-4">
              {stats.map((stat, index) => (
                <Col lg={3} md={6} className="mb-3" key={index}>
                  <Card className="stat-card h-100">
                    <Card.Body className="d-flex align-items-center">
                      <div className={`stat-icon bg-${stat.color}`}>
                        <i className={stat.icon}></i>
                      </div>
                      <div className="stat-content ms-3">
                        <h3 className="stat-value">{stat.value}</h3>
                        <p className="stat-title">{stat.title}</p>
                        <small className={`stat-change ${stat.changeType}`}>
                          <i
                            className={`fas fa-${
                              stat.changeType === "positive"
                                ? "info-circle"
                                : "exclamation-triangle"
                            } me-1`}
                          ></i>
                          {stat.change}
                        </small>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* Main Content Row */}
            <Row>
              {/* Recent Products */}
              <Col lg={8} className="mb-4">
                <Card className="h-100">
                  <Card.Header className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">
                      <i className="fas fa-box me-2"></i>
                      Recently Added Products
                    </h5>
                    <a
                      href="/products"
                      className="btn btn-outline-primary btn-sm"
                    >
                      View All
                    </a>
                  </Card.Header>
                  <Card.Body className="p-0">
                    {recentProducts.length > 0 ? (
                      <Table responsive hover className="mb-0">
                        <thead>
                          <tr>
                            <th>Product Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentProducts.map((product) => (
                            <tr key={product.id}>
                              <td>
                                <div className="d-flex align-items-center">
                                  <div className="customer-avatar me-2">
                                    <i className="fas fa-box"></i>
                                  </div>
                                  <strong>{product.name}</strong>
                                </div>
                              </td>
                              <td>{product.category}</td>
                              <td>
                                <div>
                                  <div>₹{product.price.toLocaleString()}</div>
                                  <small className="text-muted">
                                    {product.addedDate}
                                  </small>
                                </div>
                              </td>
                              <td>
                                <Badge
                                  bg={
                                    product.status === "active"
                                      ? "success"
                                      : "secondary"
                                  }
                                  className={`status-${product.status}`}
                                >
                                  {product.status.charAt(0).toUpperCase() +
                                    product.status.slice(1)}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    ) : (
                      <div className="text-center py-4 text-muted">
                        <i className="fas fa-box fa-3x mb-3"></i>
                        <p>No products added yet</p>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>

              {/* Quick Actions & Low Stock */}
              <Col lg={4}>
                {/* Quick Actions */}
                <Card className="mb-4">
                  <Card.Header>
                    <h5 className="mb-0">
                      <i className="fas fa-bolt me-2"></i>
                      Quick Actions
                    </h5>
                  </Card.Header>
                  <Card.Body>
                    <div className="d-grid gap-2">
                      <button
                        className="btn btn-primary"
                        onClick={() => navigate("/products/add")}
                      >
                        <i className="fas fa-plus me-2"></i>
                        Add New Product
                      </button>
                      <button
                        className="btn btn-success"
                        onClick={() => navigate("/categories")}
                      >
                        <i className="fas fa-tags me-2"></i>
                        Manage Categories
                      </button>
                      <button
                        className="btn btn-info"
                        onClick={() => navigate("/sub-categories")}
                      >
                        <i className="fas fa-sitemap me-2"></i>
                        Manage Subcategories
                      </button>
                      <button
                        className="btn btn-warning"
                        onClick={() => fetchDashboardData()}
                      >
                        <i className="fas fa-sync-alt me-2"></i>
                        Refresh Data
                      </button>
                    </div>
                  </Card.Body>
                </Card>

                {/* Low Stock Alert */}
                <Card>
                  <Card.Header className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">
                      <i className="fas fa-exclamation-triangle text-warning me-2"></i>
                      Low Stock Alert
                    </h5>
                    <Badge bg="warning">{lowStockProducts.length}</Badge>
                  </Card.Header>
                  <Card.Body className="p-0">
                    {lowStockProducts.length > 0 ? (
                      <div className="list-group list-group-flush">
                        {lowStockProducts.map((product, index) => (
                          <div
                            key={index}
                            className="list-group-item d-flex justify-content-between align-items-center"
                          >
                            <div>
                              <div className="fw-bold">{product.name}</div>
                              <small className="text-muted">
                                {product.category}
                              </small>
                            </div>
                            <Badge bg="danger" className="stock-badge">
                              {product.stock} left
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-muted">
                        <i className="fas fa-check-circle fa-3x mb-3 text-success"></i>
                        <p>All products are well stocked!</p>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Container>
    </div>
  );
};

export default Dashboard;
