import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Alert,
  Spinner,
  Badge,
} from "react-bootstrap";
import { Editor } from "@tinymce/tinymce-react";
import { compressImage, formatFileSize } from "../utils/imageCompression";
import { getApiUrl, API_ENDPOINTS } from "../config/api";
import "./AddProduct.css";

const AddProduct = () => {
  const navigate = useNavigate();
  const [availableSubCategories, setAvailableSubCategories] = useState([]);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    subcategory: "",
    sku: "",
    brand: "",
    price: "",
    stock: "",
    status: "active",
    description: "",
    specifications: "", // New field for product specifications
  });

  // Image upload states
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // TinyMCE editor ref
  const editorRef = useRef(null);

  // Fetch subcategories from API
  useEffect(() => {
    fetchSubCategories();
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
        const activeSubCategories = data.subcategories
          .filter((subCat) => subCat.status === 1)
          .map((subCat) => ({
            id: subCat.subcategory_code,
            name: subCat.subcategory_name,
          }));
        setAvailableSubCategories(activeSubCategories);
      }
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      setAvailableSubCategories([]);
    }
  };

  /**
   * Handle form input changes
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /**
   * Handle TinyMCE editor changes for specifications
   */
  const handleSpecificationsChange = (content) => {
    setFormData((prev) => ({
      ...prev,
      specifications: content,
    }));
  };

  /**
   * Handle multiple image uploads with automatic compression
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
          // Compress image to 250KB if larger, allow up to 4MB upload
          const compressedFile = await compressImage(file, 250, 4);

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
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (images.length === 0) {
      alert("❌ Please upload at least one product image.");
      return;
    }

    setIsSaving(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("❌ Authentication token not found. Please login again.");
        navigate("/login");
        return;
      }

      // Prepare FormData for multipart/form-data submission
      const formDataToSend = new FormData();

      // Add text fields according to API structure
      formDataToSend.append("category_code", formData.subcategory); // subcategory contains subcategory_code
      formDataToSend.append("product_title", formData.name);
      formDataToSend.append("product_sku", formData.sku);
      formDataToSend.append("product_description", formData.description);
      formDataToSend.append("product_brand", formData.brand);
      formDataToSend.append("product_price", formData.price);
      formDataToSend.append("product_quantity", formData.stock);
      formDataToSend.append(
        "product_status",
        formData.status === "active" ? "1" : "0"
      );

      // Add optional fields
      if (formData.specifications) {
        formDataToSend.append("product_specification", formData.specifications);
      }

      // Add product_discount as empty string if not provided (nullable)
      formDataToSend.append("product_discount", "");

      // Add product_discount_end as empty string if not provided (nullable timestamp)
      formDataToSend.append("product_discount_end", "");

      // Add images - the API expects 'product_images' field
      // Since we have multiple images, we'll send them as an array or multiple files
      images.forEach((imageData, index) => {
        formDataToSend.append("product_images[]", imageData.file);
      });

      // Submit to API
      const response = await fetch(getApiUrl(API_ENDPOINTS.PRODUCT_STORE), {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type for FormData, browser will set it automatically with boundary
        },
        body: formDataToSend,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }

      // Success
      alert("✅ Product added successfully!");
      navigate("/products");
    } catch (error) {
      console.error("Error saving product:", error);
      alert(`❌ Failed to save product: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Handle go back
   */
  const handleGoBack = () => {
    if (
      window.confirm(
        "Are you sure you want to go back? Any unsaved changes will be lost."
      )
    ) {
      navigate("/products");
    }
  };

  return (
    <div className="add-product-page">
      <Container fluid>
        {/* Page Header with Go Back Button */}
        <div className="page-header mb-4">
          <Row className="align-items-center">
            <Col>
              <div className="d-flex align-items-center gap-3">
                <Button
                  variant="outline-secondary"
                  onClick={handleGoBack}
                  className="back-button"
                  disabled={isSaving}
                >
                  <i className="fas fa-arrow-left me-2"></i>
                  Go Back
                </Button>
                <div>
                  <h1 className="page-title mb-0">
                    <i className="fas fa-plus-circle me-3"></i>
                    Add New Product
                  </h1>
                  <p className="page-subtitle text-muted mb-0">
                    Fill in the details to add a new product to your inventory
                  </p>
                </div>
              </div>
            </Col>
          </Row>
        </div>

        {/* Add Product Form */}
        <Card>
          <Card.Body className="p-4">
            <Form onSubmit={handleSubmit}>
              {/* Basic Information Section */}
              <div className="form-section mb-4">
                <div className="d-flex align-items-center mb-3">
                  <i className="fas fa-info-circle me-2 text-primary"></i>
                  <h5 className="mb-0">Basic Information</h5>
                </div>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Product Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        placeholder="Enter product name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Subcategory <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Select
                        name="subcategory"
                        value={formData.subcategory}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select subcategory</option>
                        {availableSubCategories.map((subCategory) => (
                          <option key={subCategory.id} value={subCategory.id}>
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
                      <Form.Label>
                        SKU <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="sku"
                        placeholder="Enter SKU"
                        value={formData.sku}
                        onChange={handleInputChange}
                        required
                      />
                      <Form.Text className="text-muted">
                        Stock Keeping Unit - Unique identifier
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Brand Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="brand"
                        placeholder="Enter brand name"
                        value={formData.brand}
                        onChange={handleInputChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Price (₹) <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="number"
                        name="price"
                        placeholder="Enter price"
                        value={formData.price}
                        onChange={handleInputChange}
                        min="0"
                        step="0.01"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Stock Quantity <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="number"
                        name="stock"
                        placeholder="Enter stock quantity"
                        value={formData.stock}
                        onChange={handleInputChange}
                        min="0"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Status</Form.Label>
                      <Form.Select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>
                    Description <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    name="description"
                    rows={4}
                    placeholder="Enter product description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>

                {/* Product Specifications - Rich Text Editor */}
                <Form.Group className="mb-3">
                  <Form.Label>
                    Product Specifications / Configuration{" "}
                    <Badge bg="secondary" className="ms-2">
                      Optional
                    </Badge>
                  </Form.Label>
                  <Form.Text className="d-block mb-2 text-muted">
                    <i className="fas fa-info-circle me-1"></i>
                    Add detailed specifications, configuration, or features. For
                    example: CPU, RAM, Storage, GPU specs for a PC build.
                  </Form.Text>
                  <div className="tinymce-wrapper">
                    <Editor
                      apiKey="hfs27vstvytifg40pe2ppwzsqk2fszym2ees1sm8spoobi26"
                      onInit={(evt, editor) => (editorRef.current = editor)}
                      value={formData.specifications}
                      onEditorChange={handleSpecificationsChange}
                      init={{
                        height: 400,
                        menubar: false,
                        plugins: [
                          "advlist",
                          "autolink",
                          "lists",
                          "link",
                          "charmap",
                          "preview",
                          "anchor",
                          "searchreplace",
                          "visualblocks",
                          "code",
                          "fullscreen",
                          "insertdatetime",
                          "table",
                          "code",
                          "help",
                          "wordcount",
                        ],
                        toolbar:
                          "undo redo | blocks | " +
                          "bold italic forecolor | alignleft aligncenter " +
                          "alignright alignjustify | bullist numlist outdent indent | " +
                          "table | removeformat | help",
                        content_style:
                          "body { font-family: 'Poppins', sans-serif; font-size: 14px }",
                        placeholder:
                          "Enter product specifications here...\n\nExample for PC:\n• Processor: Intel Core i7-12700K\n• RAM: 16GB DDR4 3200MHz\n• Storage: 512GB NVMe SSD\n• Graphics: NVIDIA RTX 3060 Ti\n• Motherboard: ASUS ROG Strix B660\n• Power Supply: 650W 80+ Gold",
                        branding: false,
                        resize: true,
                        promotion: false,
                      }}
                    />
                  </div>
                  <Form.Text className="text-muted">
                    Use the rich text editor to format your specifications with
                    lists, tables, and formatting.
                  </Form.Text>
                </Form.Group>
              </div>

              {/* Product Images Section */}
              <hr className="my-4" />
              <div className="form-section">
                <div className="d-flex align-items-center mb-3">
                  <i className="fas fa-images me-2 text-primary"></i>
                  <h5 className="mb-0">Product Images</h5>
                </div>

                <Form.Group className="mb-3">
                  <Form.Label>
                    Upload Images <span className="text-danger">*</span>
                    <small className="text-muted ms-2">
                      ({images.length}/5 images uploaded)
                    </small>
                  </Form.Label>

                  <Form.Control
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    disabled={isCompressing || images.length >= 5}
                  />

                  <Form.Text className="text-muted d-block mt-2">
                    <i className="fas fa-info-circle me-1"></i>
                    {images.length < 5 ? (
                      <>
                        Select up to {5 - images.length} more image(s). Maximum
                        4MB per image. Images will be compressed to 250KB.
                      </>
                    ) : (
                      <>
                        Maximum 5 images reached. Remove an image to add more.
                      </>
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
                {images.length > 0 && (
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
                                    Compressed:{" "}
                                    {formatFileSize(
                                      imageData.originalSize
                                    )} →{" "}
                                    {formatFileSize(imageData.compressedSize)}
                                  </div>
                                ) : (
                                  <div className="text-muted">
                                    Size:{" "}
                                    {formatFileSize(imageData.compressedSize)}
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
                    <li>
                      Upload 1-5 images (first image will be the primary image)
                    </li>
                    <li>
                      Maximum file size: <strong>4MB per image</strong>
                    </li>
                    <li>
                      Images will be automatically compressed to{" "}
                      <strong>250KB</strong>
                    </li>
                    <li>Supported formats: JPG, PNG, GIF, WebP</li>
                  </ul>
                </Alert>
              </div>

              {/* Form Actions */}
              <hr className="my-4" />
              <div className="d-flex gap-2 justify-content-end">
                <Button
                  variant="outline-secondary"
                  onClick={handleGoBack}
                  disabled={isSaving || isCompressing}
                >
                  <i className="fas fa-times me-2"></i>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={isSaving || isCompressing || images.length === 0}
                >
                  {isSaving ? (
                    <>
                      <Spinner size="sm" animation="border" className="me-2" />
                      Saving Product...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save me-2"></i>
                      Save Product
                    </>
                  )}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default AddProduct;
