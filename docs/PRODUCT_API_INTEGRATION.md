# Product Addition API Integration

## Overview

Successfully integrated the Add Product page with the backend API for storing new products.

## API Details

### Endpoint

```
POST https://backend.sscomputerbkn.in/api/products/store
```

### Authentication

- **Type**: Bearer Token
- **Header**: `Authorization: Bearer {token}`
- **Token Source**: Retrieved from `localStorage.getItem("token")`

## Data Structure

### Required Fields

| Field         | API Key               | Type          | Description                                        |
| ------------- | --------------------- | ------------- | -------------------------------------------------- |
| Product Name  | `product_title`       | Text          | Product name/title                                 |
| SKU           | `product_sku`         | Text          | Stock Keeping Unit                                 |
| Description   | `product_description` | Text          | Product description                                |
| Brand         | `product_brand`       | Text          | Brand name                                         |
| Price         | `product_price`       | Text          | Product price                                      |
| Quantity      | `product_quantity`    | Text          | Stock quantity                                     |
| Category Code | `category_code`       | Text          | Subcategory ID                                     |
| Status        | `product_status`      | Boolean (0/1) | Active (1) or Inactive (0)                         |
| Images        | `product_images[]`    | File Array    | Product images (max 2MB each, compressed to 500KB) |

### Optional Fields

| Field          | API Key                 | Type        | Description                      |
| -------------- | ----------------------- | ----------- | -------------------------------- |
| Specifications | `product_specification` | Text (HTML) | Rich text product specifications |
| Discount       | `product_discount`      | Text        | Discount amount (nullable)       |
| Discount End   | `product_discount_end`  | Timestamp   | Discount end date (nullable)     |

## Implementation Details

### Form Submission Flow

1. **Validation**

   - Check if at least 1 image is uploaded
   - Validate all required fields via HTML5 validation
   - Check for authentication token

2. **Data Preparation**

   - Create `FormData` object for multipart/form-data
   - Map form fields to API keys
   - Convert status from "active"/"inactive" to 1/0
   - Add images as file array
   - Add optional specifications (HTML from TinyMCE)

3. **API Request**

   - Method: POST
   - Headers: `Accept: application/json`, `Authorization: Bearer {token}`
   - Body: FormData (browser sets Content-Type with boundary automatically)

4. **Response Handling**
   - Success: Show success alert, navigate to `/products`
   - Error: Show error alert with message
   - Token missing: Redirect to login

### Field Mapping

```javascript
// Form Data → API Keys
{
  name → product_title
  sku → product_sku
  description → product_description
  brand → product_brand
  price → product_price
  stock → product_quantity
  subcategory → category_code
  status → product_status (converted: "active" → 1, "inactive" → 0)
  specifications → product_specification (HTML from TinyMCE)

  // Default values
  product_discount → "" (empty string)
  product_discount_end → "" (empty string)

  // Images
  images[] → product_images[] (array of compressed File objects)
}
```

## Code Example

### API Call Structure

```javascript
const formDataToSend = new FormData();

// Add text fields
formDataToSend.append("category_code", formData.subcategory);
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

// Add optional specification
if (formData.specifications) {
  formDataToSend.append("product_specification", formData.specifications);
}

// Add nullable fields
formDataToSend.append("product_discount", "");
formDataToSend.append("product_discount_end", "");

// Add images
images.forEach((imageData) => {
  formDataToSend.append("product_images[]", imageData.file);
});

// Send request
const response = await fetch(
  "https://backend.sscomputerbkn.in/api/products/store",
  {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: formDataToSend,
  }
);
```

## Image Handling

### Image Compression

- **Before Upload**: Images are automatically compressed to 500KB
- **Max Size**: 2MB per image (rejected if larger)
- **Formats**: JPG, PNG, GIF, WebP
- **Quantity**: 1-5 images per product
- **Field Name**: `product_images[]` (array notation for multiple files)

### Image Storage

```javascript
// Images are stored in state as:
{
  file: File,              // Compressed file object
  originalSize: Number,    // Original file size
  compressedSize: Number,  // Compressed file size
  name: String            // File name
}

// Sent to API as:
product_images[]: File[]   // Array of compressed File objects
```

## Error Handling

### Client-Side Validation

- ✅ Required fields checked by HTML5 validation
- ✅ At least 1 image required
- ✅ Image size validation (max 2MB)
- ✅ Image format validation
- ✅ Authentication token check

### API Error Handling

```javascript
try {
  // API call
  const response = await fetch(...);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `HTTP error! status: ${response.status}`);
  }

  // Success
  alert("✅ Product added successfully!");
  navigate("/products");

} catch (error) {
  console.error("Error saving product:", error);
  alert(`❌ Failed to save product: ${error.message}`);
}
```

### Common Error Scenarios

1. **No Token**: Redirect to login page
2. **Invalid Token**: Show error, redirect to login
3. **Network Error**: Show error message
4. **Validation Error**: Show server validation message
5. **File Upload Error**: Show file-specific error

## Response Format

### Success Response

```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": 123,
    "product_title": "Gaming PC - RTX 3060 Ti"
    // ... other product data
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Validation error message",
  "errors": {
    "product_title": ["The product title field is required."]
    // ... other validation errors
  }
}
```

## Security Features

1. **Bearer Token Authentication**: All requests include JWT token
2. **Token Validation**: Checks for token before API call
3. **Automatic Redirect**: Sends to login if token missing
4. **CORS Headers**: Accept header for proper content negotiation
5. **File Size Limits**: Client-side validation prevents oversized uploads

## Testing

### Test Cases

1. **Valid Submission**

   - Fill all required fields
   - Upload 1-5 images
   - Submit form
   - ✅ Expect: Success alert and redirect to products page

2. **Missing Images**

   - Fill all fields but no images
   - Submit form
   - ✅ Expect: Error alert "Please upload at least one product image"

3. **With Specifications**

   - Fill all fields
   - Add rich text specifications
   - Submit form
   - ✅ Expect: Specifications saved as HTML

4. **Without Specifications**

   - Fill all fields except specifications
   - Submit form
   - ✅ Expect: Product saved successfully (field is optional)

5. **No Authentication**

   - Clear localStorage token
   - Try to submit
   - ✅ Expect: Redirect to login page

6. **Network Error**
   - Disconnect internet
   - Submit form
   - ✅ Expect: Error message displayed

## Configuration Updates

### api.js Changes

```javascript
// Updated endpoint
PRODUCT_STORE: "/api/products/store"; // Changed from "/api/product-store"
```

## Form Validation Updates

### Updated Required Fields

- ✅ Product Name (was already required)
- ✅ Subcategory (was already required)
- ✅ SKU (was already required)
- ✅ **Brand Name** (now required - added \*)
- ✅ Price (was already required)
- ✅ Stock Quantity (was already required)
- ✅ **Description** (now required - added \*)
- ✅ Images (validated in JS - at least 1 required)

### Optional Fields

- ⚪ Product Specifications (rich text editor)
- ⚪ Status (defaults to "active")
- ⚪ Discount (sent as empty string)
- ⚪ Discount End Date (sent as empty string)

## Files Modified

1. **src/pages/AddProduct.js**

   - Updated `handleSubmit` function with API integration
   - Added FormData preparation logic
   - Added proper field mapping
   - Added authentication token handling
   - Made brand and description required fields

2. **src/config/api.js**
   - Updated `PRODUCT_STORE` endpoint to `/api/products/store`

## Next Steps (Future Enhancements)

1. Add discount and discount end date fields
2. Implement product update/edit functionality
3. Add more detailed server-side validation error display
4. Add loading progress indicator during upload
5. Add image upload progress bar
6. Implement draft save functionality
7. Add product preview before submission
