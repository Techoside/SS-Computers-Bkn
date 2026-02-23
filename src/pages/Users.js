import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Form,
  InputGroup,
  Spinner,
  Alert,
  Badge,
} from "react-bootstrap";
import { getApiUrl, API_ENDPOINTS } from "../config/api";
import "./Users.css";

const Users = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      const response = await fetch(getApiUrl(API_ENDPOINTS.USERS), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const data = await response.json();

      if (response.ok && data.success && data.data && data.data.data) {
        setUsers(data.data.data);
      } else {
        throw new Error(data.message || "Failed to fetch users");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setError("Failed to load users. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  // Filter users based on search term
  const filteredUsers = users.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="users-page">
      <Container fluid>
        {/* Page Header */}
        <div className="page-header mb-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <div>
              <h1 className="page-title">
                <i className="fas fa-users me-3"></i>
                All Users
              </h1>
              <p className="page-subtitle text-muted">
                View and manage all registered users
              </p>
            </div>
            <div className="header-actions">
              <Badge bg="primary" className="fs-6 px-3 py-2">
                Total Users: {users.length}
              </Badge>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            <i className="fas fa-exclamation-circle me-2"></i>
            {error}
          </Alert>
        )}

        {/* Search and Filter Section */}
        <Card className="mb-4">
          <Card.Body>
            <Row className="align-items-center">
              <Col lg={6} md={12} className="mb-3 mb-lg-0">
                <InputGroup>
                  <InputGroup.Text>
                    <i className="fas fa-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search by name, email, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col lg={6} md={12} className="text-lg-end">
                <div className="d-flex justify-content-lg-end gap-2">
                  <button
                    className="btn btn-outline-primary"
                    onClick={fetchUsers}
                  >
                    <i className="fas fa-sync-alt me-2"></i>
                    Refresh
                  </button>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Users Table */}
        <Card>
          <Card.Body className="p-0">
            {isLoading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3 text-muted">Loading users...</p>
              </div>
            ) : filteredUsers.length > 0 ? (
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone Number</th>
                      <th>Registered Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user, index) => (
                      <tr key={user.id}>
                        <td>{index + 1}</td>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="user-avatar me-2">
                              <i className="fas fa-user"></i>
                            </div>
                            <strong>{user.name || "N/A"}</strong>
                          </div>
                        </td>
                        <td>
                          <i className="fas fa-envelope text-muted me-2"></i>
                          {user.email || "N/A"}
                        </td>
                        <td>
                          <i className="fas fa-phone text-muted me-2"></i>
                          {user.contact_number || "N/A"}
                        </td>
                        <td>
                          <i className="fas fa-calendar text-muted me-2"></i>
                          {user.created_at
                            ? new Date(user.created_at).toLocaleDateString()
                            : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-5">
                <i className="fas fa-users fa-3x text-muted mb-3"></i>
                <p className="text-muted">
                  {searchTerm
                    ? "No users found matching your search"
                    : "No users registered yet"}
                </p>
              </div>
            )}
          </Card.Body>
        </Card>

        {/* Stats Cards */}
        <Row className="mt-4">
          <Col md={4} className="mb-3">
            <Card className="text-center">
              <Card.Body>
                <i className="fas fa-users fa-3x text-primary mb-3"></i>
                <h4>{users.length}</h4>
                <p className="text-muted">Total Users</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card className="text-center">
              <Card.Body>
                <i className="fas fa-user-check fa-3x text-success mb-3"></i>
                <h4>{filteredUsers.length}</h4>
                <p className="text-muted">Filtered Results</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card className="text-center">
              <Card.Body>
                <i className="fas fa-envelope fa-3x text-info mb-3"></i>
                <h4>{users.filter((u) => u.email).length}</h4>
                <p className="text-muted">Users with Email</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Users;
