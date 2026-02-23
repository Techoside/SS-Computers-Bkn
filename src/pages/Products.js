import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  Spinner,
} from "react-bootstrap";
import Swal from "sweetalert2";
import { compressImage, formatFileSize } from "../utils/imageCompression";
import { getApiUrl, API_ENDPOINTS } from "../config/api";
import "./Products.css";

const Products = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [availableSubCategories, setAvailableSubCategories] = useState([]);

  // Products state
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  // View Product Modal states
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isLoadingProductDetails, setIsLoadingProductDetails] = useState(false);

  // Image upload states - now using array for multiple images
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isCompressing, setIsCompressing] = useState(false);

  // Fetch subcategories and products from API
  useEffect(() => {
    fetchSubCategories();
    fetchProducts();
  }, []);

  const fetchSubCategories = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(getApiUrl(API_ENDPOINTS.SUBCATEGORIES), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const data = await response.json();

      if (response.ok && data.subcategories) {
        // Filter only active subcategories and get their names
        const activeSubCategories = data.subcategories
          .filter((subCat) => subCat.status === 1)
          .map((subCat) => ({
            id: subCat.id,
            name: subCat.subcategory_name,
          }));
        setAvailableSubCategories(activeSubCategories);
      }
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      setAvailableSubCategories([]);
    }
  };

  const fetchProducts = async () => {
    setIsLoadingProducts(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(getApiUrl(API_ENDPOINTS.PRODUCTS), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json();

      if (response.ok && result.success && result.data && result.data.data) {
        // Map API products to our format
        const mappedProducts = result.data.data.map((product) => ({
          id: product.id,
          name: product.product_title,
          category: product.subcategory?.subcategory_name || "Uncategorized",
          price: parseFloat(product.product_price),
          stock: parseInt(product.product_quantity),
          sku: product.product_sku,
          status: product.product_status === true ? "active" : "inactive",
          brand: product.product_brand,
          description: product.product_description,
          specifications: product.product_specification,
          images: product.product_images || [],
          image:
            product.product_images && product.product_images.length > 0
              ? `https://backend.sscomputerbkn.in${product.product_images[0]}`
              : "https://via.placeholder.com/50x50/6366f1/ffffff?text=IMG",
        }));
        setProducts(mappedProducts);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  /**
   * Handle multiple image uploads with automatic compression
   * - Rejects images over 2MB
   * - Compresses images under 2MB to 500KB
   * - Allows multiple selection at once
   * - Maximum 5 images total
   */
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const input = e.target;

    // Check if adding these files would exceed the limit
    const remainingSlots = 5 - images.length;
    if (files.length > remainingSlots) {
      alert(
        `❌ You can only upload ${remainingSlots} more image(s). Maximum 5 images allowed.`
      );
      input.value = "";
      return;
    }

    try {
      setIsCompressing(true);

      const compressedImages = [];
      const previewUrls = [];

      for (const file of files) {
        // Validate file type
        if (!file.type.startsWith("image/")) {
          alert(
            `❌ Skipping ${file.name}: Please upload valid image files (JPG, PNG, GIF, WebP)`
          );
          continue;
        }

        try {
          // Compress image (will throw error if > 2MB)
          const compressedFile = await compressImage(file, 500, 2);

          // Create preview
          const previewUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(compressedFile);
          });

          compressedImages.push({
            file: compressedFile,
            originalSize: file.size,
            compressedSize: compressedFile.size,
            name: file.name,
          });
          previewUrls.push(previewUrl);
        } catch (error) {
          console.error(`Error processing ${file.name}:`, error);
          if (error.message.includes("exceeds maximum")) {
            alert(`❌ ${file.name}: ${error.message}`);
          } else {
            alert(
              `❌ Failed to process ${file.name}. Please try another image.`
            );
          }
        }
      }

      // Add new images to existing ones
      if (compressedImages.length > 0) {
        setImages((prev) => [...prev, ...compressedImages]);
        setImagePreviews((prev) => [...prev, ...previewUrls]);
      }

      input.value = "";
    } catch (error) {
      console.error("Image processing error:", error);
      alert("❌ An error occurred while processing images.");
      input.value = "";
    } finally {
      setIsCompressing(false);
    }
  };

  /**
   * Remove uploaded image by index
   */
  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  /**
   * Render image upload field with previews
   */
  const renderImageUploadField = () => {
    const canAddMore = images.length < 5;
    const hasImages = images.length > 0;

    return (
      <div className="image-upload-section">
        <Form.Group className="mb-3">
          <Form.Label>
            Product Images <span className="text-danger">*</span>
            <small className="text-muted ms-2">
              ({images.length}/5 images uploaded)
            </small>
          </Form.Label>

          <Form.Control
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            disabled={isCompressing || !canAddMore}
            required={!hasImages}
          />

          <Form.Text className="text-muted d-block mt-2">
            <i className="fas fa-info-circle me-1"></i>
            {canAddMore ? (
              <>
                Select up to {5 - images.length} more image(s). Maximum 2MB per
                image. Images will be compressed to 500KB.
              </>
            ) : (
              <>Maximum 5 images reached. Remove an image to add more.</>
            )}
          </Form.Text>

          {isCompressing && (
            <Alert
              variant="info"
              className="mt-3 py-2 px-3 d-flex align-items-center"
            >
              <Spinner size="sm" animation="border" className="me-2" />
              <span>Compressing images...</span>
            </Alert>
          )}
        </Form.Group>

        {/* Image Previews Grid */}
        {hasImages && (
          <div className="mt-3">
            <div className="row g-3">
              {imagePreviews.map((preview, index) => {
                const imageData = images[index];
                const wasCompressed =
                  imageData.compressedSize < imageData.originalSize;

                return (
                  <div key={index} className="col-md-4 col-sm-6">
                    <div className="image-preview-card position-relative">
                      <div className="image-preview-wrapper border rounded p-2 bg-light">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="img-fluid rounded"
                          style={{
                            width: "100%",
                            height: "200px",
                            objectFit: "cover",
                          }}
                        />

                        {/* Remove Button */}
                        <Button
                          variant="danger"
                          size="sm"
                          className="position-absolute"
                          onClick={() => handleRemoveImage(index)}
                          style={{
                            top: "5px",
                            right: "5px",
                            borderRadius: "50%",
                            width: "32px",
                            height: "32px",
                            padding: "0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                          }}
                          title="Remove image"
                        >
                          <i className="fas fa-times"></i>
                        </Button>

                        {/* Primary Badge */}
                        {index === 0 && (
                          <Badge
                            bg="primary"
                            className="position-absolute"
                            style={{ top: "5px", left: "5px" }}
                          >
                            Primary
                          </Badge>
                        )}
                      </div>

                      {/* Image Info */}
                      <div className="mt-2 small">
                        <div className="text-truncate">
                          <i className="fas fa-image me-1"></i>
                          {imageData.name}
                        </div>
                        {wasCompressed ? (
                          <div className="text-success">
                            <i className="fas fa-check-circle me-1"></i>
                            Compressed: {formatFileSize(
                              imageData.originalSize
                            )}{" "}
                            → {formatFileSize(imageData.compressedSize)}
                          </div>
                        ) : (
                          <div className="text-muted">
                            Size: {formatFileSize(imageData.compressedSize)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Requirements Info */}
        <Alert variant="info" className="mt-3">
          <i className="fas fa-info-circle me-2"></i>
          <strong>Image Requirements:</strong>
          <ul className="mb-0 mt-2 small">
            <li>Upload 1-5 images (first image will be the primary image)</li>
            <li>
              Maximum file size: <strong>2MB per image</strong>
            </li>
            <li>
              Images will be automatically compressed to <strong>500KB</strong>
            </li>
            <li>Supported formats: JPG, PNG, GIF, WebP</li>
            <li>You can select multiple images at once or add more later</li>
          </ul>
        </Alert>
      </div>
    );
  };

  const categories = [
    "All Categories",
    ...availableSubCategories.map((sc) => sc.name),
  ];

  // Filter products based on search and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" ||
      selectedCategory === "All Categories" ||
      product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getStatusBadge = (status, stock) => {
    if (stock === 0) return { variant: "danger", text: "Out of Stock" };
    if (stock <= 5) return { variant: "warning", text: "Low Stock" };
    return { variant: "success", text: "In Stock" };
  };

  const handleAddProduct = () => {
    navigate("/products/add");
  };

  const handleEditProduct = (productId) => {
    navigate(`/products/edit/${productId}`);
  };

  const handleViewProduct = async (productId) => {
    setIsLoadingProductDetails(true);
    setShowViewModal(true);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(getApiUrl(`/api/products/${productId}`), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSelectedProduct(result.data);
      } else {
        alert("❌ Failed to load product details");
        setShowViewModal(false);
      }
    } catch (error) {
      console.error("Error fetching product details:", error);
      alert("❌ An error occurred while loading product details");
      setShowViewModal(false);
    } finally {
      setIsLoadingProductDetails(false);
    }
  };

  const handleCloseViewModal = () => {
    setShowViewModal(false);
    setSelectedProduct(null);
  };

  const handleDeleteProduct = async (productId) => {
    try {
      // Show confirmation dialog
      const result = await Swal.fire({
        title: "Are you sure!",
        text: "You won't be able to revert this!",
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
          `${getApiUrl(API_ENDPOINTS.PRODUCT_DELETE)}/${productId}`,
          {
            method: "DELETE",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.ok) {
          // Show success message
          await Swal.fire({
            title: "Deleted!",
            text: "Product has been deleted successfully.",
            icon: "success",
            confirmButtonColor: "#3085d6",
          });

          // Refresh products list
          fetchProducts();
        } else {
          throw new Error(data.message || "Failed to delete product");
        }
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      Swal.fire({
        title: "Error!",
        text: error.message || "Failed to delete product. Please try again.",
        icon: "error",
        confirmButtonColor: "#3085d6",
      });
    }
  };

  return (
    <div className="products-page">
      <Container fluid>
        {/* Page Header */}
        <div className="page-header mb-4">
          <Row className="align-items-center">
            <Col>
              <h1 className="page-title">
                <i className="fas fa-box me-3"></i>
                Products Management
              </h1>
              <p className="page-subtitle text-muted">
                Manage your computer hardware and accessories inventory
              </p>
            </Col>
            <Col xs="auto">
              <Button variant="primary" onClick={handleAddProduct}>
                <i className="fas fa-plus me-2"></i>
                Add Product
              </Button>
            </Col>
          </Row>
        </div>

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
                    placeholder="Search products by name or SKU..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col lg={4}>
                <Form.Select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map((category, index) => (
                    <option
                      key={index}
                      value={category === "All Categories" ? "all" : category}
                    >
                      {category}
                    </option>
                  ))}
                </Form.Select>
              </Col>
              <Col lg={4}>
                <Form.Select>
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Form.Select>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Products Table */}
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              <i className="fas fa-list me-2"></i>
              Products List ({filteredProducts.length})
            </h5>
            <div className="d-flex gap-2">
              <Button variant="outline-primary" size="sm">
                <i className="fas fa-th me-1"></i>
                Grid View
              </Button>
              <Button variant="primary" size="sm">
                <i className="fas fa-list me-1"></i>
                List View
              </Button>
            </div>
          </Card.Header>
          <Card.Body className="p-0">
            <Table responsive hover className="mb-0">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingProducts ? (
                  <tr>
                    <td colSpan="7" className="text-center py-5">
                      <Spinner animation="border" variant="primary" />
                      <p className="mt-3 text-muted">Loading products...</p>
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4">
                      <div className="empty-state">
                        <i className="fas fa-search fa-3x mb-3"></i>
                        <h5>No products found</h5>
                        <p className="text-muted">
                          {products.length === 0
                            ? "No products available. Click 'Add Product' to get started."
                            : "Try adjusting your search criteria"}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const statusBadge = getStatusBadge(
                      product.status,
                      product.stock
                    );
                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="product-image me-3"
                            />
                            <div>
                              <div className="product-name">{product.name}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <Badge
                            bg="light"
                            text="dark"
                            className="category-badge"
                          >
                            {product.category}
                          </Badge>
                        </td>
                        <td>
                          <code className="sku-code">{product.sku}</code>
                        </td>
                        <td>
                          <strong className="price">
                            ₹{product.price.toLocaleString()}
                          </strong>
                        </td>
                        <td>
                          <span
                            className={`stock-count ${
                              product.stock <= 5 ? "low-stock" : ""
                            }`}
                          >
                            {product.stock}
                          </span>
                        </td>
                        <td>
                          <Badge bg={statusBadge.variant}>
                            {statusBadge.text}
                          </Badge>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="action-btn edit-btn"
                              onClick={() => handleEditProduct(product.id)}
                              title="Edit"
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            <button
                              className="action-btn view-btn"
                              onClick={() => handleViewProduct(product.id)}
                              title="View"
                            >
                              <i className="fas fa-eye"></i>
                            </button>
                            <button
                              className="action-btn delete-btn"
                              onClick={() => handleDeleteProduct(product.id)}
                              title="Delete"
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>

        {/* Pagination */}
        {filteredProducts.length > 0 && (
          <div className="d-flex justify-content-between align-items-center mt-3">
            <small className="text-muted">
              Showing {filteredProducts.length} of {products.length} products
            </small>
            <nav>
              <ul className="pagination pagination-sm mb-0">
                <li className="page-item disabled">
                  <span className="page-link">Previous</span>
                </li>
                <li className="page-item active">
                  <span className="page-link">1</span>
                </li>
                <li className="page-item disabled">
                  <span className="page-link">Next</span>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </Container>

      {/* Add Product Modal */}
      <Modal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-plus me-2"></i>
            Add New Product
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Product Name</Form.Label>
                  <Form.Control type="text" placeholder="Enter product name" />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Subcategory *</Form.Label>
                  <Form.Select required>
                    <option value="">Select subcategory</option>
                    {availableSubCategories.map((subCategory, index) => (
                      <option key={index} value={subCategory.id}>
                        {subCategory.name}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Text className="text-muted">
                    Choose from {availableSubCategories.length} available
                    subcategories
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>SKU</Form.Label>
                  <Form.Control type="text" placeholder="Enter SKU" />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Brand Name</Form.Label>
                  <Form.Control type="text" placeholder="Enter brand name" />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Price (₹)</Form.Label>
                  <Form.Control type="number" placeholder="Enter price" />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Stock Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="Enter stock quantity"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter product description"
              />
            </Form.Group>

            {/* Product Images Section */}
            <hr className="my-4" />
            <div className="d-flex align-items-center mb-3">
              <i className="fas fa-images me-2 text-primary"></i>
              <h6 className="mb-0">Product Images</h6>
            </div>

            <Alert variant="info" className="mb-3">
              <i className="fas fa-info-circle me-2"></i>
              <strong>Image Requirements:</strong>
              <ul className="mb-0 mt-2">
                <li>
                  Maximum file size: <strong>2MB</strong>
                </li>
                <li>
                  Images will be automatically compressed to{" "}
                  <strong>500KB</strong>
                </li>
                <li>Supported formats: JPG, PNG, GIF, WebP</li>
              </ul>
            </Alert>

            {/* Single Image Upload Field with Gallery */}
            {renderImageUploadField()}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowAddModal(false)}
            disabled={isCompressing}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={isCompressing || images.length === 0}
          >
            {isCompressing ? (
              <>
                <Spinner size="sm" animation="border" className="me-2" />
                Processing Images...
              </>
            ) : (
              <>
                <i className="fas fa-save me-2"></i>
                Save Product
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* View Product Modal */}
      <Modal
        show={showViewModal}
        onHide={handleCloseViewModal}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-eye me-2"></i>
            Product Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {isLoadingProductDetails ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3 text-muted">Loading product details...</p>
            </div>
          ) : selectedProduct ? (
            <div className="product-details">
              {/* Product Images */}
              {selectedProduct.product_images &&
                selectedProduct.product_images.length > 0 && (
                  <div className="mb-4">
                    <h6 className="mb-3">
                      <i className="fas fa-images me-2 text-primary"></i>
                      Product Images
                    </h6>
                    <div className="product-images-grid">
                      {selectedProduct.product_images.map((image, index) => (
                        <div key={index} className="product-image-item">
                          <img
                            src={`https://backend.sscomputerbkn.in${image}`}
                            alt={`${selectedProduct.product_title} - ${
                              index + 1
                            }`}
                            className="img-fluid rounded"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Basic Information */}
              <div className="mb-4">
                <h6 className="mb-3">
                  <i className="fas fa-info-circle me-2 text-primary"></i>
                  Basic Information
                </h6>
                <Row>
                  <Col md={6} className="mb-3">
                    <strong>Product Name:</strong>
                    <p className="mb-0 text-muted">
                      {selectedProduct.product_title}
                    </p>
                  </Col>
                  <Col md={6} className="mb-3">
                    <strong>SKU:</strong>
                    <p className="mb-0 text-muted">
                      {selectedProduct.product_sku}
                    </p>
                  </Col>
                  <Col md={6} className="mb-3">
                    <strong>Brand:</strong>
                    <p className="mb-0 text-muted">
                      {selectedProduct.product_brand}
                    </p>
                  </Col>
                  <Col md={6} className="mb-3">
                    <strong>Category:</strong>
                    <p className="mb-0 text-muted">
                      {selectedProduct.subcategory?.subcategory_name || "N/A"}
                    </p>
                  </Col>
                  <Col md={12} className="mb-3">
                    <strong>Description:</strong>
                    <p className="mb-0 text-muted">
                      {selectedProduct.product_description}
                    </p>
                  </Col>
                </Row>
              </div>

              {/* Pricing & Stock */}
              <div className="mb-4">
                <h6 className="mb-3">
                  <i className="fas fa-dollar-sign me-2 text-primary"></i>
                  Pricing & Stock
                </h6>
                <Row>
                  <Col md={4} className="mb-3">
                    <strong>Price:</strong>
                    <p className="mb-0 text-success fw-bold fs-5">
                      ₹{parseFloat(selectedProduct.product_price).toFixed(2)}
                    </p>
                  </Col>
                  <Col md={4} className="mb-3">
                    <strong>Stock Quantity:</strong>
                    <p className="mb-0 text-muted">
                      {selectedProduct.product_quantity} units
                    </p>
                  </Col>
                  <Col md={4} className="mb-3">
                    <strong>Status:</strong>
                    <p className="mb-0">
                      <Badge
                        bg={
                          selectedProduct.product_status ? "success" : "danger"
                        }
                      >
                        {selectedProduct.product_status
                          ? "In Stock"
                          : "Out of Stock"}
                      </Badge>
                    </p>
                  </Col>
                  {selectedProduct.product_discount > 0 && (
                    <>
                      <Col md={6} className="mb-3">
                        <strong>Discount:</strong>
                        <p className="mb-0 text-muted">
                          ₹
                          {parseFloat(selectedProduct.product_discount).toFixed(
                            2
                          )}
                        </p>
                      </Col>
                      <Col md={6} className="mb-3">
                        <strong>Discount End Date:</strong>
                        <p className="mb-0 text-muted">
                          {selectedProduct.product_discount_end
                            ? new Date(
                                selectedProduct.product_discount_end
                              ).toLocaleDateString()
                            : "N/A"}
                        </p>
                      </Col>
                    </>
                  )}
                </Row>
              </div>

              {/* Specifications */}
              {selectedProduct.product_specification && (
                <div className="mb-4">
                  <h6 className="mb-3">
                    <i className="fas fa-list-ul me-2 text-primary"></i>
                    Specifications
                  </h6>
                  <div
                    className="specifications-content p-3 bg-light rounded"
                    dangerouslySetInnerHTML={{
                      __html: selectedProduct.product_specification,
                    }}
                  />
                </div>
              )}

              {/* Additional Information */}
              <div className="mb-3">
                <h6 className="mb-3">
                  <i className="fas fa-clock me-2 text-primary"></i>
                  Additional Information
                </h6>
                <Row>
                  <Col md={6} className="mb-2">
                    <strong>Category Code:</strong>
                    <p className="mb-0 text-muted">
                      {selectedProduct.category_code}
                    </p>
                  </Col>
                  <Col md={6} className="mb-2">
                    <strong>Created At:</strong>
                    <p className="mb-0 text-muted">
                      {new Date(selectedProduct.created_at).toLocaleString()}
                    </p>
                  </Col>
                  <Col md={6} className="mb-2">
                    <strong>Last Updated:</strong>
                    <p className="mb-0 text-muted">
                      {new Date(selectedProduct.updated_at).toLocaleString()}
                    </p>
                  </Col>
                </Row>
              </div>
            </div>
          ) : (
            <Alert variant="danger">
              <i className="fas fa-exclamation-triangle me-2"></i>
              Failed to load product details
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseViewModal}>
            <i className="fas fa-times me-2"></i>
            Close
          </Button>
          {selectedProduct && (
            <Button
              variant="primary"
              onClick={() => {
                handleCloseViewModal();
                handleEditProduct(selectedProduct.id);
              }}
            >
              <i className="fas fa-edit me-2"></i>
              Edit Product
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Products;
