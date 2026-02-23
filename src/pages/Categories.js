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
import { getApiUrl, API_ENDPOINTS, getImageUrl } from "../config/api";
import "./Categories.css";
import "./Categories.css";

const Categories = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
    image: null,
    imagePreview: "",
    status: "active",
  });

  // Sample categories data
  const [categories, setCategories] = useState([]);
  const [isFetchingCategories, setIsFetchingCategories] = useState(true);

  // Fetch categories from API
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setIsFetchingCategories(true);
      setFetchError(null);
      console.log("Fetching categories from API...");

      const response = await fetch(getApiUrl(API_ENDPOINTS.CATEGORIES), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });

      console.log("Response status:", response.status);
      const data = await response.json();
      console.log("Response data:", data);

      if (response.ok) {
        // API returns 'category' array (not 'categories')
        const categoriesArray = data.category || [];

        if (Array.isArray(categoriesArray) && categoriesArray.length > 0) {
          // Transform API data to match our local format
          const transformedCategories = categoriesArray.map((cat) => ({
            id: cat.id,
            name: cat.category_name,
            categoryCode: cat.category_code,
            description: "",
            image: getImageUrl(cat.category_image),
            productCount: 0, // Will be updated when product API is integrated
            status: cat.status === 1 ? "active" : "inactive",
            createdDate: cat.created_at
              ? cat.created_at.split("T")[0]
              : new Date().toISOString().split("T")[0],
            color: "#2563eb",
          }));
          console.log("Transformed categories:", transformedCategories);
          setCategories(transformedCategories);
        } else {
          console.warn("No categories in response");
          setCategories([]);
        }
      } else {
        // Failed to fetch categories
        const errorMsg = data.message || `HTTP Error ${response.status}`;
        console.warn("Failed to fetch categories from API:", errorMsg);
        setFetchError(errorMsg);
        setCategories([]);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      setFetchError(error.message || "Failed to connect to server");
      setCategories([]);
    } finally {
      setIsFetchingCategories(false);
    }
  };

  // Icon options for categories - REMOVED

  // Filter categories based on search and status
  const filteredCategories = categories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || category.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAddCategory = () => {
    setNewCategory({
      name: "",
      description: "",
      image: null,
      imagePreview: "",
      status: "active",
    });
    setShowAddModal(true);
  };

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setNewCategory({
      name: category.name,
      description: category.description,
      categoryCode: category.categoryCode || "", // Store category_code
      image: null,
      imagePreview: category.image || "",
      status: category.status,
    });
    setShowEditModal(true);
  };

  const handleDeleteCategory = async (category) => {
    try {
      // Show confirmation dialog
      const result = await Swal.fire({
        title: "Are you sure!",
        text: `Do you want to delete "${category.name}"? This action cannot be undone!`,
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

        const response = await fetch(getApiUrl(API_ENDPOINTS.CATEGORY_DELETE), {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            category_code: category.categoryCode,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          // Show success message
          await Swal.fire({
            title: "Deleted!",
            text: "Category has been deleted successfully.",
            icon: "success",
            confirmButtonColor: "#3085d6",
          });

          // Refresh categories list
          fetchCategories();
        } else {
          throw new Error(data.message || "Failed to delete category");
        }
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete category. Please try again.",
        icon: "error",
        confirmButtonColor: "#3085d6",
      });
    }
  };

  const handleSaveCategory = async () => {
    if (selectedCategory) {
      // Update existing category via API
      try {
        // Validate required fields
        if (!newCategory.name.trim()) {
          alert("Category name is required");
          return;
        }

        if (!newCategory.categoryCode) {
          alert("Category code is missing");
          return;
        }

        setIsLoading(true);

        // Prepare FormData for API
        const formData = new FormData();
        formData.append("category_code", newCategory.categoryCode);
        formData.append("category_name", newCategory.name.trim());
        formData.append("status", newCategory.status === "active" ? "1" : "0");

        // Only append image if a new one was selected
        if (newCategory.image) {
          formData.append("category_image", newCategory.image);
        }

        // Make API call
        const response = await fetch(getApiUrl(API_ENDPOINTS.CATEGORY_UPDATE), {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (response.ok) {
          // Success - refresh categories from API
          await fetchCategories();
          setShowEditModal(false);
          alert("Category updated successfully!");
        } else {
          // Error from API
          alert(data.message || "Failed to update category. Please try again.");
        }
      } catch (error) {
        console.error("Error updating category:", error);
        alert(
          "An error occurred while updating the category. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    } else {
      // Add new category via API
      try {
        // Validate required fields
        if (!newCategory.name.trim()) {
          alert("Category name is required");
          return;
        }

        if (!newCategory.image) {
          alert("Category image is required");
          return;
        }

        setIsLoading(true);

        // Prepare FormData for API
        const formData = new FormData();
        formData.append("category_name", newCategory.name.trim());
        formData.append("status", newCategory.status === "active" ? "1" : "0");
        formData.append("category_image", newCategory.image);

        // Make API call
        const response = await fetch(getApiUrl(API_ENDPOINTS.CATEGORY_STORE), {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (response.ok) {
          // Success - refresh categories from API
          await fetchCategories();
          setShowAddModal(false);
          alert("Category added successfully!");
        } else {
          // Error from API
          alert(data.message || "Failed to add category. Please try again.");
        }
      } catch (error) {
        console.error("Error adding category:", error);
        alert("An error occurred while adding the category. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    setSelectedCategory(null);
    setNewCategory({
      name: "",
      description: "",
      image: null,
      imagePreview: "",
      status: "active",
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check if file size is less than 500KB as per API requirement
      if (file.size > 500 * 1024) {
        alert("Image size must be less than 500KB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCategory({
          ...newCategory,
          image: file,
          imagePreview: reader.result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const getTotalProducts = () => {
    return categories.reduce((sum, cat) => sum + cat.productCount, 0);
  };

  return (
    <div className="categories-page">
      <Container fluid>
        {/* Page Header */}
        <div className="page-header mb-4">
          <Row className="align-items-center">
            <Col>
              <h1 className="page-title">
                <i className="fas fa-tags me-3"></i>
                Categories Management
              </h1>
              <p className="page-subtitle text-muted">
                Organize and manage product categories for better inventory
                organization
              </p>
            </Col>
            <Col xs="auto">
              <Button
                variant="outline-primary"
                onClick={fetchCategories}
                className="me-2"
                disabled={isFetchingCategories}
              >
                <i
                  className={`fas fa-sync-alt me-2 ${
                    isFetchingCategories ? "fa-spin" : ""
                  }`}
                ></i>
                Refresh
              </Button>
              <Button variant="primary" onClick={handleAddCategory}>
                <i className="fas fa-plus me-2"></i>
                Add Category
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
                  <i className="fas fa-tags"></i>
                </div>
                <div className="stat-content ms-3">
                  <h3 className="stat-value">{categories.length}</h3>
                  <p className="stat-title">Total Categories</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="stat-card">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon bg-success">
                  <i className="fas fa-check-circle"></i>
                </div>
                <div className="stat-content ms-3">
                  <h3 className="stat-value">
                    {categories.filter((c) => c.status === "active").length}
                  </h3>
                  <p className="stat-title">Active Categories</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="stat-card">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon bg-info">
                  <i className="fas fa-box"></i>
                </div>
                <div className="stat-content ms-3">
                  <h3 className="stat-value">{getTotalProducts()}</h3>
                  <p className="stat-title">Total Products</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="stat-card">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon bg-warning">
                  <i className="fas fa-chart-line"></i>
                </div>
                <div className="stat-content ms-3">
                  <h3 className="stat-value">
                    {Math.round(getTotalProducts() / categories.length)}
                  </h3>
                  <p className="stat-title">Avg Products/Category</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Search and Filters */}
        <Card className="mb-4">
          <Card.Body>
            <Row className="g-3">
              <Col lg={6}>
                <InputGroup>
                  <InputGroup.Text>
                    <i className="fas fa-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search categories by name or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col lg={6}>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Form.Select>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Categories Table */}
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              <i className="fas fa-list me-2"></i>
              Categories List ({filteredCategories.length})
            </h5>
          </Card.Header>
          <Card.Body className="p-0">
            {fetchError && (
              <Alert variant="danger" className="m-3">
                <i className="fas fa-exclamation-circle me-2"></i>
                <strong>Error loading categories:</strong> {fetchError}
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="ms-3"
                  onClick={fetchCategories}
                >
                  <i className="fas fa-redo me-1"></i>
                  Retry
                </Button>
              </Alert>
            )}
            <Table responsive hover className="mb-0">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Products</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isFetchingCategories ? (
                  <tr>
                    <td colSpan="4" className="text-center py-5">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                      >
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <p className="mt-3 text-muted">Loading categories...</p>
                    </td>
                  </tr>
                ) : filteredCategories.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-4">
                      <div className="empty-state">
                        <i className="fas fa-search fa-3x mb-3"></i>
                        <h5>No categories found</h5>
                        <p className="text-muted">
                          Try adjusting your search criteria or add a new
                          category
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((category) => (
                    <tr key={category.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="category-image-wrapper me-3">
                            <img
                              src={category.image}
                              alt={category.name}
                              className="category-image"
                            />
                          </div>
                          <div>
                            <div className="category-name">{category.name}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge
                          bg={
                            category.productCount > 0 ? "primary" : "secondary"
                          }
                          className="product-count-badge"
                        >
                          {category.productCount} products
                        </Badge>
                      </td>
                      <td>
                        <Badge
                          bg={
                            category.status === "active"
                              ? "success"
                              : "secondary"
                          }
                        >
                          {category.status.charAt(0).toUpperCase() +
                            category.status.slice(1)}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleEditCategory(category)}
                            title="Edit"
                          >
                            <i className="fas fa-edit"></i>
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDeleteCategory(category)}
                            title="Delete"
                          >
                            <i className="fas fa-trash"></i>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </Container>

      {/* Add Category Modal */}
      <Modal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-plus me-2"></i>
            Add New Category
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>Category Name *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter category name"
                    value={newCategory.name}
                    onChange={(e) =>
                      setNewCategory({ ...newCategory, name: e.target.value })
                    }
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={newCategory.status}
                    onChange={(e) =>
                      setNewCategory({ ...newCategory, status: e.target.value })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Category Image</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                required
              />
              <Form.Text className="text-muted">
                Upload an image for the category (Max 500KB, JPG/PNG/GIF)
              </Form.Text>
              {newCategory.imagePreview && (
                <div className="mt-3">
                  <p className="mb-2">Image Preview:</p>
                  <img
                    src={newCategory.imagePreview}
                    alt="Preview"
                    style={{
                      maxWidth: "200px",
                      maxHeight: "200px",
                      borderRadius: "8px",
                      border: "2px solid #dee2e6",
                    }}
                  />
                </div>
              )}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowAddModal(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSaveCategory}
            disabled={
              !newCategory.name.trim() || !newCategory.image || isLoading
            }
          >
            {isLoading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Saving...
              </>
            ) : (
              <>
                <i className="fas fa-save me-2"></i>
                Save Category
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Category Modal */}
      <Modal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-edit me-2"></i>
            Edit Category
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCategory && selectedCategory.productCount > 0 && (
            <Alert variant="warning" className="mb-3">
              <i className="fas fa-exclamation-triangle me-2"></i>
              This category contains {selectedCategory.productCount} products.
              Changes may affect existing products.
            </Alert>
          )}
          <Form>
            <Row>
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>Category Name *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter category name"
                    value={newCategory.name}
                    onChange={(e) =>
                      setNewCategory({ ...newCategory, name: e.target.value })
                    }
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={newCategory.status}
                    onChange={(e) =>
                      setNewCategory({ ...newCategory, status: e.target.value })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Category Image</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              <Form.Text className="text-muted">
                Upload an image for the category (Max 500KB, JPG/PNG/GIF)
              </Form.Text>
              {newCategory.imagePreview && (
                <div className="mt-3">
                  <p className="mb-2">Current/Preview Image:</p>
                  <img
                    src={newCategory.imagePreview}
                    alt="Preview"
                    style={{
                      maxWidth: "200px",
                      maxHeight: "200px",
                      borderRadius: "8px",
                      border: "2px solid #dee2e6",
                    }}
                  />
                </div>
              )}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSaveCategory}
            disabled={!newCategory.name.trim()}
          >
            <i className="fas fa-save me-2"></i>
            Update Category
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Categories;
