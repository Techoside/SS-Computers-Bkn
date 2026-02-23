import React, { useState, useEffect } from "react";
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
  Alert,
} from "react-bootstrap";
import Swal from "sweetalert2";
import { getApiUrl, API_ENDPOINTS } from "../config/api";
import "./SubCategories.css";

const SubCategories = () => {
  const [subCategories, setSubCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filteredSubCategories, setFilteredSubCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingSubCategories, setIsFetchingSubCategories] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const [newSubCategory, setNewSubCategory] = useState({
    name: "",
    categoryId: "",
    subCategoryCode: "",
    status: "active",
  });

  // Fetch categories for dropdown
  useEffect(() => {
    fetchCategories();
  }, []);

  // Fetch sub-categories on component mount
  useEffect(() => {
    fetchSubCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(getApiUrl(API_ENDPOINTS.CATEGORIES), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const data = await response.json();

      if (response.ok) {
        const categoriesArray = data.category || [];
        setCategories(categoriesArray);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchSubCategories = async () => {
    try {
      setIsFetchingSubCategories(true);
      setFetchError(null);
      console.log("Fetching sub-categories from API...");

      const token = localStorage.getItem("token");
      const response = await fetch(getApiUrl(API_ENDPOINTS.SUBCATEGORIES), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      console.log("Response status:", response.status);
      const data = await response.json();
      console.log("Response data:", data);

      if (response.ok) {
        const subCategoriesArray = data.subcategories || [];

        if (
          Array.isArray(subCategoriesArray) &&
          subCategoriesArray.length > 0
        ) {
          const transformedSubCategories = subCategoriesArray.map((subCat) => ({
            id: subCat.id,
            name: subCat.subcategory_name,
            categoryId: subCat.category_code,
            categoryName: subCat.category?.category_name || "N/A",
            subCategoryCode: subCat.subcategory_code,
            status: subCat.status === 1 ? "active" : "inactive",
            createdDate: subCat.created_at
              ? subCat.created_at.split("T")[0]
              : new Date().toISOString().split("T")[0],
          }));
          console.log("Transformed sub-categories:", transformedSubCategories);
          setSubCategories(transformedSubCategories);
        } else {
          console.warn("No sub-categories in response");
          setSubCategories([]);
        }
      } else {
        const errorMsg = data.message || `HTTP Error ${response.status}`;
        console.warn("Failed to fetch sub-categories from API:", errorMsg);
        setFetchError(errorMsg);
        setSubCategories([]);
      }
    } catch (error) {
      console.error("Error fetching sub-categories:", error);
      setFetchError(error.message || "Failed to connect to server");
      setSubCategories([]);
    } finally {
      setIsFetchingSubCategories(false);
    }
  };

  // Filter sub-categories based on search, status, and category
  useEffect(() => {
    let filtered = subCategories;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (subCat) =>
          subCat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          subCat.categoryName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== "all") {
      filtered = filtered.filter((subCat) => subCat.status === filterStatus);
    }

    // Filter by category
    if (filterCategory !== "all") {
      filtered = filtered.filter(
        (subCat) => subCat.categoryId.toString() === filterCategory
      );
    }

    setFilteredSubCategories(filtered);
  }, [searchTerm, filterStatus, filterCategory, subCategories]);

  const handleAddSubCategory = () => {
    setSelectedSubCategory(null);
    setNewSubCategory({
      name: "",
      categoryId: "",
      subCategoryCode: "",
      status: "active",
    });
    setShowAddModal(true);
  };

  const handleEditSubCategory = (subCategory) => {
    setSelectedSubCategory(subCategory);
    setNewSubCategory({
      name: subCategory.name,
      categoryId: subCategory.categoryId,
      subCategoryCode: subCategory.subCategoryCode || "",
      status: subCategory.status,
    });
    setShowEditModal(true);
  };

  const handleDeleteSubCategory = async (subCategory) => {
    try {
      // Show confirmation dialog
      const result = await Swal.fire({
        title: "Are you sure!",
        text: `Do you want to delete "${subCategory.name}"? This action cannot be undone!`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "Cancel",
      });

      // If user confirmed
      if (result.isConfirmed) {
        const token = localStorage.getItem("token");

        const response = await fetch(
          getApiUrl(API_ENDPOINTS.SUBCATEGORY_DELETE),
          {
            method: "DELETE",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              subcategory_code: subCategory.subCategoryCode,
            }),
          }
        );

        const data = await response.json();

        if (response.ok) {
          // Show success message
          await Swal.fire({
            title: "Deleted!",
            text: "Sub-category has been deleted successfully.",
            icon: "success",
            confirmButtonColor: "#3085d6",
          });

          // Refresh sub-categories list
          fetchSubCategories();
        } else {
          throw new Error(data.message || "Failed to delete sub-category");
        }
      }
    } catch (error) {
      console.error("Error deleting sub-category:", error);
      Swal.fire({
        title: "Error!",
        text:
          error.message || "Failed to delete sub-category. Please try again.",
        icon: "error",
        confirmButtonColor: "#3085d6",
      });
    }
  };

  const handleSaveSubCategory = async () => {
    if (selectedSubCategory) {
      // Update existing sub-category via API
      try {
        if (!newSubCategory.name.trim()) {
          alert("Sub-category name is required");
          return;
        }

        if (!newSubCategory.categoryId) {
          alert("Please select a category");
          return;
        }

        if (!newSubCategory.subCategoryCode) {
          alert("Sub-category code is missing");
          return;
        }

        setIsLoading(true);

        const token = localStorage.getItem("token");
        const formData = new FormData();
        formData.append("subcategory_code", newSubCategory.subCategoryCode);
        formData.append("subcategory_name", newSubCategory.name.trim());
        formData.append(
          "status",
          newSubCategory.status === "active" ? "1" : "0"
        );

        const response = await fetch(
          getApiUrl(API_ENDPOINTS.SUBCATEGORY_UPDATE),
          {
            method: "POST",
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
            },
            body: formData,
          }
        );

        const data = await response.json();

        if (response.ok) {
          await fetchSubCategories();
          setShowEditModal(false);
          alert("Sub-category updated successfully!");
        } else {
          alert(
            data.message || "Failed to update sub-category. Please try again."
          );
        }
      } catch (error) {
        console.error("Error updating sub-category:", error);
        alert(
          "An error occurred while updating the sub-category. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    } else {
      // Add new sub-category via API
      try {
        if (!newSubCategory.name.trim()) {
          alert("Sub-category name is required");
          return;
        }

        if (!newSubCategory.categoryId) {
          alert("Please select a category");
          return;
        }

        setIsLoading(true);

        const token = localStorage.getItem("token");
        const formData = new FormData();
        formData.append("category_code", newSubCategory.categoryId);
        formData.append("subcategory_name", newSubCategory.name.trim());
        formData.append(
          "status",
          newSubCategory.status === "active" ? "1" : "0"
        );

        const response = await fetch(
          getApiUrl(API_ENDPOINTS.SUBCATEGORY_STORE),
          {
            method: "POST",
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
            },
            body: formData,
          }
        );

        const data = await response.json();

        if (response.ok) {
          await fetchSubCategories();
          setShowAddModal(false);
          alert("Sub-category added successfully!");
        } else {
          alert(
            data.message || "Failed to add sub-category. Please try again."
          );
        }
      } catch (error) {
        console.error("Error adding sub-category:", error);
        alert(
          "An error occurred while adding the sub-category. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    }

    setNewSubCategory({
      name: "",
      categoryId: "",
      subCategoryCode: "",
      status: "active",
    });
  };

  const stats = {
    total: subCategories.length,
    active: subCategories.filter((sc) => sc.status === "active").length,
    inactive: subCategories.filter((sc) => sc.status === "inactive").length,
  };

  return (
    <Container fluid className="sub-categories-page">
      <div className="page-header mb-4">
        <Row className="align-items-center">
          <Col>
            <h1 className="page-title">
              <i className="fas fa-layer-group me-3"></i>
              Sub Categories Management
            </h1>
            <p className="page-subtitle text-muted">
              Manage your product sub-categories
            </p>
          </Col>
          <Col xs="auto">
            <Button variant="primary" onClick={handleAddSubCategory}>
              <i className="fas fa-plus me-2"></i>
              Add Sub Category
            </Button>
          </Col>
        </Row>
      </div>

      {fetchError && (
        <Alert variant="danger" dismissible onClose={() => setFetchError(null)}>
          <i className="fas fa-exclamation-triangle me-2"></i>
          {fetchError}
        </Alert>
      )}

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon bg-primary">
                <i className="fas fa-layer-group"></i>
              </div>
              <div className="stat-details">
                <h3>{stats.total}</h3>
                <p>Total Sub Categories</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon bg-success">
                <i className="fas fa-check-circle"></i>
              </div>
              <div className="stat-details">
                <h3>{stats.active}</h3>
                <p>Active</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon bg-secondary">
                <i className="fas fa-pause-circle"></i>
              </div>
              <div className="stat-details">
                <h3>{stats.inactive}</h3>
                <p>Inactive</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters and Search */}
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
                  placeholder="Search sub-categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col lg={4}>
              <Form.Select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.category_code}>
                    {cat.category_name}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col lg={4}>
              <Form.Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Sub Categories Table */}
      <Card>
        <Card.Body>
          {isFetchingSubCategories ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-muted">Loading sub-categories...</p>
            </div>
          ) : filteredSubCategories.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-layer-group fa-3x text-muted mb-3"></i>
              <p className="text-muted">No sub-categories found</p>
            </div>
          ) : (
            <Table responsive hover className="sub-categories-table">
              <thead>
                <tr>
                  <th>Sub Category</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubCategories.map((subCat) => (
                  <tr key={subCat.id}>
                    <td>
                      <strong>{subCat.name}</strong>
                    </td>
                    <td>
                      <Badge bg="info">{subCat.categoryName}</Badge>
                    </td>
                    <td>
                      <Badge
                        bg={
                          subCat.status === "active" ? "success" : "secondary"
                        }
                      >
                        {subCat.status}
                      </Badge>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleEditSubCategory(subCat)}
                          title="Edit"
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteSubCategory(subCat)}
                          title="Delete"
                          className="ms-1"
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Add Sub Category Modal */}
      <Modal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-plus me-2"></i>
            Add New Sub Category
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Sub Category Name *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Keyboard"
                    value={newSubCategory.name}
                    onChange={(e) =>
                      setNewSubCategory({
                        ...newSubCategory,
                        name: e.target.value,
                      })
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category *</Form.Label>
                  <Form.Select
                    value={newSubCategory.categoryId}
                    onChange={(e) =>
                      setNewSubCategory({
                        ...newSubCategory,
                        categoryId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.category_code}>
                        {cat.category_name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={newSubCategory.status}
                onChange={(e) =>
                  setNewSubCategory({
                    ...newSubCategory,
                    status: e.target.value,
                  })
                }
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSaveSubCategory}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Saving...
              </>
            ) : (
              <>
                <i className="fas fa-save me-2"></i>
                Save Sub Category
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Sub Category Modal */}
      <Modal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-edit me-2"></i>
            Edit Sub Category
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Sub Category Name *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Keyboard"
                    value={newSubCategory.name}
                    onChange={(e) =>
                      setNewSubCategory({
                        ...newSubCategory,
                        name: e.target.value,
                      })
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category *</Form.Label>
                  <Form.Select
                    value={newSubCategory.categoryId}
                    onChange={(e) =>
                      setNewSubCategory({
                        ...newSubCategory,
                        categoryId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.category_code}>
                        {cat.category_name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={newSubCategory.status}
                onChange={(e) =>
                  setNewSubCategory({
                    ...newSubCategory,
                    status: e.target.value,
                  })
                }
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSaveSubCategory}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Updating...
              </>
            ) : (
              <>
                <i className="fas fa-save me-2"></i>
                Update Sub Category
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default SubCategories;
