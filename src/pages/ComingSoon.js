import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import './ComingSoon.css';

const ComingSoon = ({ title = "Feature" }) => {
  const getFeatureIcon = (featureTitle) => {
    const iconMap = {
      'Billing': 'fas fa-file-invoice-dollar',
      'Stocks': 'fas fa-warehouse',
      'Employee Management': 'fas fa-users',
      'Employee': 'fas fa-users',
      'Revenue/Selling': 'fas fa-chart-line',
      'Sale/Purchase': 'fas fa-shopping-cart'
    };
    return iconMap[featureTitle] || 'fas fa-rocket';
  };

  const getFeatureDescription = (featureTitle) => {
    const descriptionMap = {
      'Billing': 'Comprehensive billing and invoicing system with payment tracking, tax calculations, and automated receipt generation.',
      'Stocks': 'Advanced inventory management with real-time stock tracking, low stock alerts, and automated reorder points.',
      'Employee Management': 'Complete employee management system with payroll, attendance tracking, and performance monitoring.',
      'Employee': 'Complete employee management system with payroll, attendance tracking, and performance monitoring.',
      'Revenue/Selling': 'Detailed revenue analytics, sales reports, and profit tracking with interactive charts and insights.',
      'Sale/Purchase': 'Streamlined sales and purchase order management with supplier integration and transaction history.'
    };
    return descriptionMap[featureTitle] || 'This exciting feature is currently under development and will be available soon.';
  };

  const getEstimatedFeatures = (featureTitle) => {
    const featuresMap = {
      'Billing': [
        'Invoice Generation & Management',
        'Payment Tracking & Reminders',
        'Tax Calculations & Reports',
        'Customer Payment History',
        'Automated Receipt Generation',
        'Multiple Payment Methods'
      ],
      'Stocks': [
        'Real-time Inventory Tracking',
        'Low Stock Alerts',
        'Automated Reorder Points',
        'Supplier Management',
        'Stock Movement History',
        'Barcode Integration'
      ],
      'Employee Management': [
        'Employee Profiles & Documents',
        'Payroll Management',
        'Attendance Tracking',
        'Performance Reviews',
        'Leave Management',
        'Role-based Access Control'
      ],
      'Employee': [
        'Employee Profiles & Documents',
        'Payroll Management',
        'Attendance Tracking',
        'Performance Reviews',
        'Leave Management',
        'Role-based Access Control'
      ],
      'Revenue/Selling': [
        'Sales Analytics Dashboard',
        'Revenue Trend Analysis',
        'Profit Margin Reports',
        'Product Performance Metrics',
        'Customer Analysis',
        'Forecasting Tools'
      ],
      'Sale/Purchase': [
        'Sales Order Management',
        'Purchase Order Processing',
        'Supplier Integration',
        'Transaction History',
        'Order Tracking',
        'Automated Notifications'
      ]
    };
    return featuresMap[featureTitle] || [
      'Feature Planning',
      'Development',
      'Testing',
      'Integration',
      'Documentation',
      'Deployment'
    ];
  };

  return (
    <div className="coming-soon-page">
      <Container>
        <Row className="justify-content-center">
          <Col lg={8} xl={6}>
            <Card className="coming-soon-card text-center">
              <Card.Body className="p-5">
                {/* Icon */}
                <div className="coming-soon-icon mb-4">
                  <i className={getFeatureIcon(title)}></i>
                </div>

                {/* Title */}
                <h1 className="coming-soon-title mb-3">
                  {title}
                </h1>
                
                <h2 className="coming-soon-subtitle mb-4">
                  Coming Soon
                </h2>

                {/* Description */}
                <p className="coming-soon-description mb-4">
                  {getFeatureDescription(title)}
                </p>

                {/* Status Badge */}
                <div className="status-badge mb-4">
                  <i className="fas fa-code me-2"></i>
                  Currently in Development
                </div>

                {/* Features List */}
                <div className="upcoming-features mb-4">
                  <h5 className="features-title mb-3">
                    <i className="fas fa-list-check me-2"></i>
                    Planned Features
                  </h5>
                  <Row>
                    {getEstimatedFeatures(title).map((feature, index) => (
                      <Col md={6} key={index} className="mb-2">
                        <div className="feature-item">
                          <i className="fas fa-check-circle me-2"></i>
                          {feature}
                        </div>
                      </Col>
                    ))}
                  </Row>
                </div>

                {/* Progress Bar */}
                <div className="development-progress mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="progress-label">Development Progress</span>
                    <span className="progress-percentage">25%</span>
                  </div>
                  <div className="progress" style={{ height: '8px' }}>
                    <div 
                      className="progress-bar" 
                      role="progressbar" 
                      style={{ width: '25%' }}
                      aria-valuenow="25" 
                      aria-valuemin="0" 
                      aria-valuemax="100"
                    ></div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="coming-soon-actions">
                  <Button variant="primary" className="me-3" disabled>
                    <i className="fas fa-bell me-2"></i>
                    Notify Me When Ready
                  </Button>
                  <Button variant="outline-secondary" href="/dashboard">
                    <i className="fas fa-arrow-left me-2"></i>
                    Back to Dashboard
                  </Button>
                </div>

                {/* Timeline */}
                <div className="development-timeline mt-5">
                  <h6 className="timeline-title mb-3">
                    <i className="fas fa-calendar-alt me-2"></i>
                    Development Timeline
                  </h6>
                  <div className="timeline">
                    <div className="timeline-item completed">
                      <div className="timeline-marker"></div>
                      <div className="timeline-content">
                        <h6>Planning & Design</h6>
                        <small>Completed</small>
                      </div>
                    </div>
                    <div className="timeline-item active">
                      <div className="timeline-marker"></div>
                      <div className="timeline-content">
                        <h6>Development</h6>
                        <small>In Progress</small>
                      </div>
                    </div>
                    <div className="timeline-item">
                      <div className="timeline-marker"></div>
                      <div className="timeline-content">
                        <h6>Testing</h6>
                        <small>Upcoming</small>
                      </div>
                    </div>
                    <div className="timeline-item">
                      <div className="timeline-marker"></div>
                      <div className="timeline-content">
                        <h6>Launch</h6>
                        <small>Q4 2025</small>
                      </div>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default ComingSoon;
