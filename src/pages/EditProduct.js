import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Spinner,
} from "react-bootstrap";
import { Editor } from "@tinymce/tinymce-react";
import { compressImage } from "../utils/imageCompression";
import { getApiUrl, API_ENDPOINTS } from "../config/api";
import "./AddProduct.css";

const EditProduct = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  // Form states
  const [formData, setFormData] = useState({
    category_code: "",
    product_title: "",
    product_sku: "",
    product_description: "",
    product_brand: "",
    product_price: "",
    product_quantity: "",
    product_status: true,
    product_discount: "",
    product_discount_end: "",
    product_specification: "",
  });

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);

  // UI states
  const [isLoadingProduct, setIsLoadingProduct] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [error, setError] = useState("");
  const [subCategories, setSubCategories] = useState([]);

  useEffect(() => {
    fetchSubCategories();
    fetchProductDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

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
            code: subCat.subcategory_code,
            name: subCat.subcategory_name,
          }));
        setSubCategories(activeSubCategories);
      }
    } catch (error) {
      console.error("Error fetching subcategories:", error);
    }
  };

  const fetchProductDetails = async () => {
    setIsLoadingProduct(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(getApiUrl(`/api/products/${id}`), {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const result = await response.json();

      if (response.ok && result.success) {
        const product = result.data;
        setFormData({
          category_code: product.category_code || "",
          product_title: product.product_title || "",
          product_sku: product.product_sku || "",
          product_description: product.product_description || "",
          product_brand: product.product_brand || "",
          product_price: product.product_price || "",
          product_quantity: product.product_quantity || "",
          product_status: product.product_status,
          product_discount: product.product_discount || "",
          product_discount_end: product.product_discount_end || "",
          product_specification: product.product_specification || "",
        });
        setExistingImages(product.product_images || []);
      } else {
        setError("Failed to load product details");
      }
    } catch (error) {
      console.error("Error fetching product details:", error);
      setError("An error occurred while loading product details");
    } finally {
      setIsLoadingProduct(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleEditorChange = (content) => {
    setFormData((prev) => ({
      ...prev,
      product_specification: content,
    }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const totalImages = existingImages.length + newImages.length + files.length;
    if (totalImages > 5) {
      alert(
        `❌ Maximum 5 images allowed. You can only add ${
          5 - existingImages.length - newImages.length
        } more image(s).`
      );
      e.target.value = "";
      return;
    }

    setIsCompressing(true);
    const compressedImages = [];
    const previewUrls = [];

    try {
      for (const file of files) {
        if (file.size > 4 * 1024 * 1024) {
          alert(`❌ ${file.name} exceeds 4MB. Please choose a smaller file.`);
          continue;
        }

        const compressedBlob = await compressImage(file, 250, 4);
        if (compressedBlob) {
          compressedImages.push(
            new File([compressedBlob], file.name, { type: file.type })
          );
          previewUrls.push(URL.createObjectURL(compressedBlob));
        }
      }

      if (compressedImages.length > 0) {
        setNewImages((prev) => [...prev, ...compressedImages]);
        setNewImagePreviews((prev) => [...prev, ...previewUrls]);
      }

      e.target.value = "";
    } catch (error) {
      console.error("Image processing error:", error);
      alert("❌ An error occurred while processing images.");
    } finally {
      setIsCompressing(false);
    }
  };

  const handleRemoveExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveNewImage = (index) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validation
    const requiredFields = [
      "product_title",
      "product_sku",
      "product_description",
      "product_brand",
      "product_price",
      "product_quantity",
      "category_code",
    ];

    for (const field of requiredFields) {
      if (!formData[field]) {
        setError(
          `Please fill in ${field.replace("product_", "").replace("_", " ")}`
        );
        return;
      }
    }

    const totalImages = existingImages.length + newImages.length;
    if (totalImages === 0) {
      setError("Please upload at least 1 product image");
      return;
    }

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("token");
      const submitData = new FormData();

      // Add all form fields
      submitData.append("category_code", formData.category_code);
      submitData.append("product_title", formData.product_title);
      submitData.append("product_sku", formData.product_sku);
      submitData.append("product_description", formData.product_description);
      submitData.append("product_brand", formData.product_brand);
      submitData.append("product_price", formData.product_price);
      submitData.append("product_quantity", formData.product_quantity);
      submitData.append("product_status", formData.product_status ? "1" : "0");

      if (formData.product_discount) {
        submitData.append("product_discount", formData.product_discount);
      }
      if (formData.product_discount_end) {
        submitData.append(
          "product_discount_end",
          formData.product_discount_end
        );
      }
      if (formData.product_specification) {
        submitData.append(
          "product_specification",
          formData.product_specification
        );
      }

      // Add existing images as JSON string
      if (existingImages.length > 0) {
        submitData.append("existing_images", JSON.stringify(existingImages));
      }

      // Add new images
      newImages.forEach((image, index) => {
        submitData.append(`product_images[${index}]`, image);
      });

      const response = await fetch(getApiUrl(`/api/products/update/${id}`), {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: submitData,
      });

      const result = await response.json();

      // Console log the update response
      console.log("Update Product Response:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        result: result,
      });

      if (response.ok && result.success) {
        console.log("✅ Product updated successfully:", result.data);
        alert("✅ Product updated successfully!");
        navigate("/products");
      } else {
        console.error("❌ Product update failed:", result);
        setError(result.message || "Failed to update product");
      }
    } catch (error) {
      console.error("Error updating product:", error);
      setError("An error occurred while updating the product");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoBack = () => {
    if (
      window.confirm(
        "Are you sure you want to go back? Any unsaved changes will be lost."
      )
    ) {
      navigate("/products");
    }
  };

  if (isLoadingProduct) {
    return (
      <div className="add-product-page">
        <Container fluid>
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3 text-muted">Loading product details...</p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="add-product-page">
      <Container fluid>
        {/* Page Header */}
        <div className="page-header mb-4">
          <Row className="align-items-center">
            <Col>
              <h1 className="page-title">
                <i className="fas fa-edit me-3"></i>
                Edit Product
              </h1>
              <p className="text-muted">
                Update product information and details
              </p>
            </Col>
            <Col xs="auto">
              <Button
                variant="outline-secondary"
                className="back-button"
                onClick={handleGoBack}
              >
                <i className="fas fa-arrow-left me-2"></i>
                Go Back
              </Button>
            </Col>
          </Row>
        </div>

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError("")}>
            <i className="fas fa-exclamation-circle me-2"></i>
            {error}
          </Alert>
        )}

        {/* Product Form */}
        <Card className="product-form-card">
          <Card.Body>
            <Form onSubmit={handleSubmit}>
              {/* Basic Information */}
              <div className="form-section">
                <h5 className="section-title">
                  <i className="fas fa-info-circle me-2"></i>
                  Basic Information
                </h5>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Product Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="product_title"
                        value={formData.product_title}
                        onChange={handleInputChange}
                        placeholder="Enter product name"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        SKU <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="product_sku"
                        value={formData.product_sku}
                        onChange={handleInputChange}
                        placeholder="Enter SKU"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Brand <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="product_brand"
                        value={formData.product_brand}
                        onChange={handleInputChange}
                        placeholder="Enter brand name"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Category <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Select
                        name="category_code"
                        value={formData.category_code}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Category</option>
                        {subCategories.map((subCat) => (
                          <option key={subCat.code} value={subCat.code}>
                            {subCat.name}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Description <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="product_description"
                        value={formData.product_description}
                        onChange={handleInputChange}
                        placeholder="Enter product description"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </div>

              {/* Pricing & Stock */}
              <div className="form-section">
                <h5 className="section-title">
                  <i className="fas fa-dollar-sign me-2"></i>
                  Pricing & Stock
                </h5>

                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Price (₹) <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        name="product_price"
                        value={formData.product_price}
                        onChange={handleInputChange}
                        placeholder="0.00"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>
                        Stock Quantity <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="number"
                        name="product_quantity"
                        value={formData.product_quantity}
                        onChange={handleInputChange}
                        placeholder="0"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Status</Form.Label>
                      <Form.Check
                        type="switch"
                        name="product_status"
                        label={
                          formData.product_status ? "In Stock" : "Out of Stock"
                        }
                        checked={formData.product_status}
                        onChange={handleInputChange}
                        className="mt-2"
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Discount (₹)</Form.Label>
                      <Form.Control
                        type="number"
                        step="0.01"
                        name="product_discount"
                        value={formData.product_discount}
                        onChange={handleInputChange}
                        placeholder="0.00"
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Discount End Date</Form.Label>
                      <Form.Control
                        type="datetime-local"
                        name="product_discount_end"
                        value={formData.product_discount_end}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </div>

              {/* Product Specifications */}
              <div className="form-section">
                <h5 className="section-title">
                  <i className="fas fa-list-ul me-2"></i>
                  Product Specifications (Optional)
                </h5>

                <div className="tinymce-wrapper">
                  <Editor
                    apiKey="hfs27vstvytifg40pe2ppwzsqk2fszym2ees1sm8spoobi26"
                    value={formData.product_specification}
                    onEditorChange={handleEditorChange}
                    init={{
                      height: 300,
                      menubar: false,
                      plugins: [
                        "advlist",
                        "autolink",
                        "lists",
                        "link",
                        "charmap",
                        "preview",
                        "searchreplace",
                        "visualblocks",
                        "code",
                        "fullscreen",
                        "insertdatetime",
                        "table",
                        "help",
                        "wordcount",
                      ],
                      toolbar:
                        "undo redo | blocks | " +
                        "bold italic forecolor | alignleft aligncenter " +
                        "alignright alignjustify | bullist numlist outdent indent | " +
                        "removeformat | help",
                      content_style:
                        "body { font-family: Poppins, sans-serif; font-size: 14px }",
                      placeholder: "Enter product specifications...",
                    }}
                  />
                </div>
              </div>

              {/* Product Images */}
              <div className="form-section">
                <h5 className="section-title">
                  <i className="fas fa-images me-2"></i>
                  Product Images
                </h5>

                <Alert variant="info" className="mb-3">
                  <i className="fas fa-info-circle me-2"></i>
                  <strong>Image Requirements:</strong> Maximum 5 images, 4MB
                  each. Images will be compressed to 250KB.
                </Alert>

                {/* Existing Images */}
                {existingImages.length > 0 && (
                  <div className="mb-3">
                    <h6>Existing Images</h6>
                    <Row className="g-3">
                      {existingImages.map((image, index) => (
                        <Col key={index} xs={4} md={3} lg={2}>
                          <div className="image-preview-card">
                            <img
                              src={`https://backend.sscomputerbkn.in${image}`}
                              alt={`Existing ${index + 1}`}
                              className="preview-image"
                            />
                            <Button
                              variant="danger"
                              size="sm"
                              className="remove-image-btn"
                              onClick={() => handleRemoveExistingImage(index)}
                            >
                              <i className="fas fa-times"></i>
                            </Button>
                          </div>
                        </Col>
                      ))}
                    </Row>
                  </div>
                )}

                {/* New Images */}
                {newImagePreviews.length > 0 && (
                  <div className="mb-3">
                    <h6>New Images</h6>
                    <Row className="g-3">
                      {newImagePreviews.map((preview, index) => (
                        <Col key={index} xs={4} md={3} lg={2}>
                          <div className="image-preview-card">
                            <img
                              src={preview}
                              alt={`New ${index + 1}`}
                              className="preview-image"
                            />
                            <Button
                              variant="danger"
                              size="sm"
                              className="remove-image-btn"
                              onClick={() => handleRemoveNewImage(index)}
                            >
                              <i className="fas fa-times"></i>
                            </Button>
                          </div>
                        </Col>
                      ))}
                    </Row>
                  </div>
                )}

                {/* Upload New Images */}
                {existingImages.length + newImages.length < 5 && (
                  <Form.Group>
                    <Form.Label>Add More Images</Form.Label>
                    <Form.Control
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isCompressing}
                    />
                    {isCompressing && (
                      <div className="text-muted mt-2">
                        <Spinner
                          size="sm"
                          animation="border"
                          className="me-2"
                        />
                        Compressing images...
                      </div>
                    )}
                  </Form.Group>
                )}
              </div>

              {/* Form Actions */}
              <div className="form-actions">
                <Button
                  variant="secondary"
                  onClick={handleGoBack}
                  disabled={isSubmitting}
                >
                  <i className="fas fa-times me-2"></i>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting || isCompressing}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner size="sm" animation="border" className="me-2" />
                      Updating Product...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save me-2"></i>
                      Update Product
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

export default EditProduct;
