import React, { useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Form,
  InputGroup,
  Badge,
  Modal,
  Dropdown,
} from "react-bootstrap";
import "./Appointments.css";

const Appointments = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [newAppointment, setNewAppointment] = useState({
    customerName: "",
    email: "",
    phone: "",
    serviceType: "",
    date: "",
    time: "",
    notes: "",
    status: "pending",
  });

  // Sample appointments data
  const [appointments, setAppointments] = useState([
    {
      id: 1,
      customerName: "John Doe",
      email: "john.doe@email.com",
      phone: "+91 9876543210",
      serviceType: "PC Repair",
      date: "2025-09-11",
      time: "10:00 AM",
      status: "confirmed",
      notes: "Computer not booting, blue screen error",
      estimatedDuration: "2 hours",
      technician: "Raj Kumar",
      createdDate: "2025-09-08",
    },
    {
      id: 2,
      customerName: "Jane Smith",
      email: "jane.smith@email.com",
      phone: "+91 9876543211",
      serviceType: "Laptop Cleaning",
      date: "2025-09-11",
      time: "02:00 PM",
      status: "pending",
      notes: "General cleaning and maintenance",
      estimatedDuration: "1 hour",
      technician: "Amit Singh",
      createdDate: "2025-09-09",
    },
    {
      id: 3,
      customerName: "Mike Johnson",
      email: "mike.johnson@email.com",
      phone: "+91 9876543212",
      serviceType: "Hardware Upgrade",
      date: "2025-09-12",
      time: "11:30 AM",
      status: "confirmed",
      notes: "RAM and SSD upgrade for gaming PC",
      estimatedDuration: "3 hours",
      technician: "Raj Kumar",
      createdDate: "2025-09-07",
    },
    {
      id: 4,
      customerName: "Sarah Wilson",
      email: "sarah.wilson@email.com",
      phone: "+91 9876543213",
      serviceType: "Software Installation",
      date: "2025-09-10",
      time: "03:00 PM",
      status: "completed",
      notes: "Windows 11 and Office installation",
      estimatedDuration: "2 hours",
      technician: "Amit Singh",
      createdDate: "2025-09-05",
    },
    {
      id: 5,
      customerName: "Robert Brown",
      email: "robert.brown@email.com",
      phone: "+91 9876543214",
      serviceType: "Data Recovery",
      date: "2025-09-13",
      time: "09:00 AM",
      status: "pending",
      notes: "Hard disk crashed, need data recovery",
      estimatedDuration: "4 hours",
      technician: "Raj Kumar",
      createdDate: "2025-09-10",
    },
    {
      id: 6,
      customerName: "Emily Davis",
      email: "emily.davis@email.com",
      phone: "+91 9876543215",
      serviceType: "Virus Removal",
      date: "2025-09-09",
      time: "01:00 PM",
      status: "cancelled",
      notes: "Computer infected with malware",
      estimatedDuration: "2 hours",
      technician: "Amit Singh",
      createdDate: "2025-09-06",
    },
  ]);

  const serviceTypes = [
    "PC Repair",
    "Laptop Cleaning",
    "Hardware Upgrade",
    "Software Installation",
    "Data Recovery",
    "Virus Removal",
    "System Optimization",
    "Network Setup",
    "Component Replacement",
    "Consultation",
  ];

  const timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
    "06:00 PM",
  ];

  // Filter appointments based on search and status
  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch =
      appointment.customerName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      appointment.serviceType
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      appointment.phone.includes(searchTerm);
    const matchesStatus =
      statusFilter === "all" || appointment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { variant: "warning", icon: "fas fa-clock" },
      confirmed: { variant: "info", icon: "fas fa-check-circle" },
      completed: { variant: "success", icon: "fas fa-check-double" },
      cancelled: { variant: "danger", icon: "fas fa-times-circle" },
    };
    return (
      statusMap[status] || { variant: "secondary", icon: "fas fa-question" }
    );
  };

  const getStatusCounts = () => {
    return {
      total: appointments.length,
      pending: appointments.filter((a) => a.status === "pending").length,
      confirmed: appointments.filter((a) => a.status === "confirmed").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      cancelled: appointments.filter((a) => a.status === "cancelled").length,
    };
  };

  const handleAddAppointment = () => {
    setNewAppointment({
      customerName: "",
      email: "",
      phone: "",
      serviceType: "",
      date: "",
      time: "",
      notes: "",
      status: "pending",
    });
    setShowAddModal(true);
  };

  const handleSaveAppointment = () => {
    const appointment = {
      id: appointments.length + 1,
      ...newAppointment,
      technician: "Raj Kumar",
      estimatedDuration: "2 hours",
      createdDate: new Date().toISOString().split("T")[0],
    };
    setAppointments([...appointments, appointment]);
    setShowAddModal(false);
  };

  const handleStatusUpdate = (appointmentId, newStatus) => {
    setAppointments(
      appointments.map((appointment) =>
        appointment.id === appointmentId
          ? { ...appointment, status: newStatus }
          : appointment
      )
    );
  };

  const handleViewDetails = (appointment) => {
    setSelectedAppointment(appointment);
    setShowDetailsModal(true);
  };

  const handleDeleteAppointment = (appointmentId) => {
    if (window.confirm("Are you sure you want to delete this appointment?")) {
      setAppointments(appointments.filter((a) => a.id !== appointmentId));
    }
  };

  const stats = getStatusCounts();

  return (
    <div className="appointments-page">
      <Container fluid>
        {/* Page Header */}
        <div className="page-header mb-4">
          <Row className="align-items-center">
            <Col>
              <h1 className="page-title">
                <i className="fas fa-calendar-check me-3"></i>
                Appointments Management
              </h1>
              <p className="page-subtitle text-muted">
                Schedule and manage on-site service appointments for customers
              </p>
            </Col>
            <Col xs="auto">
              <Button variant="primary" onClick={handleAddAppointment}>
                <i className="fas fa-plus me-2"></i>
                Schedule Appointment
              </Button>
            </Col>
          </Row>
        </div>

        {/* Statistics Cards */}
        <Row className="mb-4">
          <Col lg={3} md={6} className="mb-3">
            <Card className="stat-card">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon bg-primary">
                  <i className="fas fa-calendar"></i>
                </div>
                <div className="stat-content ms-3">
                  <h3 className="stat-value">{stats.total}</h3>
                  <p className="stat-title">Total Appointments</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="stat-card">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon bg-warning">
                  <i className="fas fa-clock"></i>
                </div>
                <div className="stat-content ms-3">
                  <h3 className="stat-value">{stats.pending}</h3>
                  <p className="stat-title">Pending</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="stat-card">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon bg-info">
                  <i className="fas fa-check-circle"></i>
                </div>
                <div className="stat-content ms-3">
                  <h3 className="stat-value">{stats.confirmed}</h3>
                  <p className="stat-title">Confirmed</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="stat-card">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon bg-success">
                  <i className="fas fa-check-double"></i>
                </div>
                <div className="stat-content ms-3">
                  <h3 className="stat-value">{stats.completed}</h3>
                  <p className="stat-title">Completed</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Search and Filters */}
        <Card className="mb-4">
          <Card.Body>
            <Row className="g-3">
              <Col lg={4}>
                <InputGroup>
                  <InputGroup.Text>
                    <i className="fas fa-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search by customer name, service type, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col lg={4}>
                <Form.Select>
                  <option value="all">All Categories</option>
                  <option value="pc-repair">PC Repair</option>
                  <option value="laptop-cleaning">Laptop Cleaning</option>
                  <option value="software-install">
                    Software Installation
                  </option>
                  <option value="hardware-upgrade">Hardware Upgrade</option>
                  <option value="data-recovery">Data Recovery</option>
                </Form.Select>
              </Col>
              <Col lg={4}>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </Form.Select>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Appointments Table */}
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              <i className="fas fa-list me-2"></i>
              Appointments List ({filteredAppointments.length})
            </h5>
          </Card.Header>
          <Card.Body className="p-0">
            <Table responsive hover className="mb-0">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service Type</th>
                  <th>Date & Time</th>
                  <th>Technician</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4">
                      <div className="empty-state">
                        <i className="fas fa-calendar-times fa-3x mb-3"></i>
                        <h5>No appointments found</h5>
                        <p className="text-muted">
                          Try adjusting your search criteria or schedule a new
                          appointment
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((appointment) => {
                    const statusBadge = getStatusBadge(appointment.status);
                    return (
                      <tr
                        key={appointment.id}
                        className={`appointment-row status-${appointment.status}`}
                      >
                        <td>
                          <div className="customer-info">
                            <div className="customer-avatar">
                              <i className="fas fa-user"></i>
                            </div>
                            <div>
                              <div className="customer-name">
                                {appointment.customerName}
                              </div>
                              <small className="customer-phone text-muted">
                                <i className="fas fa-phone me-1"></i>
                                {appointment.phone}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="service-info">
                            <Badge
                              bg="light"
                              text="dark"
                              className="service-badge"
                            >
                              {appointment.serviceType}
                            </Badge>
                            <small className="d-block text-muted mt-1">
                              Est. {appointment.estimatedDuration}
                            </small>
                          </div>
                        </td>
                        <td>
                          <div className="datetime-info">
                            <div className="appointment-date">
                              <i className="fas fa-calendar me-1"></i>
                              {appointment.date}
                            </div>
                            <small className="appointment-time text-muted">
                              <i className="fas fa-clock me-1"></i>
                              {appointment.time}
                            </small>
                          </div>
                        </td>
                        <td>
                          <div className="technician-info">
                            <i className="fas fa-user-cog me-2"></i>
                            {appointment.technician}
                          </div>
                        </td>
                        <td>
                          <Badge
                            bg={statusBadge.variant}
                            className={`status-badge status-${appointment.status}`}
                          >
                            <i className={`${statusBadge.icon} me-1`}></i>
                            {appointment.status.charAt(0).toUpperCase() +
                              appointment.status.slice(1)}
                          </Badge>
                        </td>
                        <td>
                          <Dropdown>
                            <Dropdown.Toggle
                              variant="outline-secondary"
                              size="sm"
                            >
                              <i className="fas fa-ellipsis-v"></i>
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Item
                                onClick={() => handleViewDetails(appointment)}
                              >
                                <i className="fas fa-eye me-2"></i>
                                View Details
                              </Dropdown.Item>
                              <Dropdown.Divider />
                              <Dropdown.Header>Change Status</Dropdown.Header>
                              <Dropdown.Item
                                onClick={() =>
                                  handleStatusUpdate(
                                    appointment.id,
                                    "confirmed"
                                  )
                                }
                                disabled={appointment.status === "confirmed"}
                              >
                                <i className="fas fa-check-circle me-2 text-info"></i>
                                Confirm
                              </Dropdown.Item>
                              <Dropdown.Item
                                onClick={() =>
                                  handleStatusUpdate(
                                    appointment.id,
                                    "completed"
                                  )
                                }
                                disabled={appointment.status === "completed"}
                              >
                                <i className="fas fa-check-double me-2 text-success"></i>
                                Complete
                              </Dropdown.Item>
                              <Dropdown.Item
                                onClick={() =>
                                  handleStatusUpdate(
                                    appointment.id,
                                    "cancelled"
                                  )
                                }
                                disabled={appointment.status === "cancelled"}
                              >
                                <i className="fas fa-times-circle me-2 text-danger"></i>
                                Cancel
                              </Dropdown.Item>
                              <Dropdown.Divider />
                              <Dropdown.Item
                                className="text-danger"
                                onClick={() =>
                                  handleDeleteAppointment(appointment.id)
                                }
                              >
                                <i className="fas fa-trash me-2"></i>
                                Delete
                              </Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </Container>

      {/* Add Appointment Modal */}
      <Modal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-plus me-2"></i>
            Schedule New Appointment
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Customer Name *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter customer name"
                    value={newAppointment.customerName}
                    onChange={(e) =>
                      setNewAppointment({
                        ...newAppointment,
                        customerName: e.target.value,
                      })
                    }
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone Number *</Form.Label>
                  <Form.Control
                    type="tel"
                    placeholder="Enter phone number"
                    value={newAppointment.phone}
                    onChange={(e) =>
                      setNewAppointment({
                        ...newAppointment,
                        phone: e.target.value,
                      })
                    }
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter email address"
                    value={newAppointment.email}
                    onChange={(e) =>
                      setNewAppointment({
                        ...newAppointment,
                        email: e.target.value,
                      })
                    }
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Service Type *</Form.Label>
                  <Form.Select
                    value={newAppointment.serviceType}
                    onChange={(e) =>
                      setNewAppointment({
                        ...newAppointment,
                        serviceType: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Select service type</option>
                    {serviceTypes.map((service, index) => (
                      <option key={index} value={service}>
                        {service}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={newAppointment.status}
                    onChange={(e) =>
                      setNewAppointment({
                        ...newAppointment,
                        status: e.target.value,
                      })
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Appointment Date *</Form.Label>
                  <Form.Control
                    type="date"
                    value={newAppointment.date}
                    onChange={(e) =>
                      setNewAppointment({
                        ...newAppointment,
                        date: e.target.value,
                      })
                    }
                    min={new Date().toISOString().split("T")[0]}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Time Slot *</Form.Label>
                  <Form.Select
                    value={newAppointment.time}
                    onChange={(e) =>
                      setNewAppointment({
                        ...newAppointment,
                        time: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Select time slot</option>
                    {timeSlots.map((time, index) => (
                      <option key={index} value={time}>
                        {time}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter any additional notes about the service required"
                value={newAppointment.notes}
                onChange={(e) =>
                  setNewAppointment({
                    ...newAppointment,
                    notes: e.target.value,
                  })
                }
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSaveAppointment}
            disabled={
              !newAppointment.customerName ||
              !newAppointment.phone ||
              !newAppointment.serviceType ||
              !newAppointment.date ||
              !newAppointment.time
            }
          >
            <i className="fas fa-save me-2"></i>
            Schedule Appointment
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Appointment Details Modal */}
      <Modal
        show={showDetailsModal}
        onHide={() => setShowDetailsModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-eye me-2"></i>
            Appointment Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedAppointment && (
            <div>
              <Row>
                <Col md={6}>
                  <h6 className="fw-bold">Customer Information</h6>
                  <p>
                    <strong>Name:</strong> {selectedAppointment.customerName}
                  </p>
                  <p>
                    <strong>Phone:</strong> {selectedAppointment.phone}
                  </p>
                  <p>
                    <strong>Email:</strong> {selectedAppointment.email}
                  </p>
                </Col>
                <Col md={6}>
                  <h6 className="fw-bold">Appointment Details</h6>
                  <p>
                    <strong>Service:</strong> {selectedAppointment.serviceType}
                  </p>
                  <p>
                    <strong>Date:</strong> {selectedAppointment.date}
                  </p>
                  <p>
                    <strong>Time:</strong> {selectedAppointment.time}
                  </p>
                  <p>
                    <strong>Duration:</strong>{" "}
                    {selectedAppointment.estimatedDuration}
                  </p>
                </Col>
              </Row>
              <hr />
              <Row>
                <Col md={6}>
                  <h6 className="fw-bold">Service Information</h6>
                  <p>
                    <strong>Technician:</strong>{" "}
                    {selectedAppointment.technician}
                  </p>
                  <p>
                    <strong>Status:</strong>
                    <Badge
                      bg={getStatusBadge(selectedAppointment.status).variant}
                      className="ms-2"
                    >
                      {selectedAppointment.status.charAt(0).toUpperCase() +
                        selectedAppointment.status.slice(1)}
                    </Badge>
                  </p>
                </Col>
                <Col md={6}>
                  <h6 className="fw-bold">Additional Information</h6>
                  <p>
                    <strong>Created:</strong> {selectedAppointment.createdDate}
                  </p>
                </Col>
              </Row>
              {selectedAppointment.notes && (
                <>
                  <hr />
                  <h6 className="fw-bold">Notes</h6>
                  <p className="text-muted">{selectedAppointment.notes}</p>
                </>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowDetailsModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Appointments;
