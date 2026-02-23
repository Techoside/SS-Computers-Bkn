# Edit Product Implementation

## Overview

Implemented a comprehensive Edit Product feature with a dedicated page that fetches existing product data and allows updating all product information including images.

## Date

October 9, 2025

## API Endpoints

### 1. GET Product Details

```
GET https://backend.sscomputerbkn.in/api/products/{id}
```

**Request Headers:**

- `Accept: application/json`
- `Content-Type: application/json`
- `Authorization: Bearer {token}`

**Response Structure:**

```json
{
  "success": true,
  "message": "Product retrieved successfully",
  "data": {
    "id": 1,
    "category_code": "sd-3338",
    "product_title": "HP Gaming Keyboard",
    "product_sku": "KB-231",
    "product_description": "This is gaming Keyboard",
    "product_images": ["/storage/products/1760027453_0_68e7e33df2d4d.png"],
    "product_brand": "HP",
    "product_price": "900.00",
    "product_quantity": 20,
    "product_specification": null,
    "product_discount": "0.00",
    "product_discount_end": null,
    "product_status": true,
    "created_at": "2025-10-09T16:30:54.000000Z",
    "updated_at": "2025-10-09T16:30:54.000000Z",
    "subcategory": {
      "id": 7,
      "category_code": "Peripherals-9491",
      "subcategory_code": "sd-3338",
      "subcategory_name": "Keyboard",
      "status": 1
    }
  }
}
```

### 2. PUT Update Product

```
PUT https://backend.sscomputerbkn.in/api/products/{id}
```

**Request Headers:**

- `Accept: application/json`
- `Authorization: Bearer {token}`
- `Content-Type: multipart/form-data` (automatically set by FormData)

**Request Body (FormData):**
| Key | Type | Description | Required |
|-----|------|-------------|----------|
| category_code | Text | Subcategory code | Yes |
| product_title | Text | Product name | Yes |
| product_sku | Text | Product SKU | Yes |
| product_description | Text | Product description | Yes |
| product_brand | Text | Brand name | Yes |
| product_price | Text | Price in decimal | Yes |
| product_quantity | Text | Stock quantity | Yes |
| product_status | Text | Boolean (1 or 0) | Yes |
| product_discount | Text | Discount amount | No |
| product_discount_end | Text | Timestamp (Date and time) | No |
| product_specification | Text | Rich text HTML | No |
| existing_images | Text | JSON array of image paths | No |
| product_images[0] | File | New image file (max 250kb) | No |
| product_images[1] | File | New image file (max 250kb) | No |
| ... | File | Up to 5 total images | No |

## Implementation

### 1. Component: EditProduct.js

**File Path:** `src/pages/EditProduct.js`

**Key Features:**

- Fetches existing product data on mount
- Pre-populates all form fields
- Displays existing product images
- Allows adding new images (up to 5 total)
- Allows removing existing images
- Image compression before upload
- TinyMCE rich text editor for specifications
- Form validation
- Loading states and error handling

**State Management:**

```javascript
// Form data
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

// Image management
const [existingImages, setExistingImages] = useState([]);
const [newImages, setNewImages] = useState([]);
const [newImagePreviews, setNewImagePreviews] = useState([]);

// UI states
const [isLoadingProduct, setIsLoadingProduct] = useState(true);
const [isSubmitting, setIsSubmitting] = useState(false);
const [isCompressing, setIsCompressing] = useState(false);
const [error, setError] = useState("");
const [subCategories, setSubCategories] = useState([]);
```

### 2. Key Functions

#### fetchProductDetails()

```javascript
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
      // Populate form data and existing images
      setFormData({...});
      setExistingImages(product.product_images || []);
    }
  } catch (error) {
    setError("An error occurred while loading product details");
  } finally {
    setIsLoadingProduct(false);
  }
};
```

#### handleSubmit()

```javascript
const handleSubmit = async (e) => {
  e.preventDefault();

  // Validation
  const requiredFields = [...];
  // Check all required fields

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
    // ... other fields

    // Add existing images as JSON
    if (existingImages.length > 0) {
      submitData.append("existing_images", JSON.stringify(existingImages));
    }

    // Add new images
    newImages.forEach((image, index) => {
      submitData.append(`product_images[${index}]`, image);
    });

    const response = await fetch(getApiUrl(`/api/products/${id}`), {
      method: "PUT",
      headers: {
        Accept: "application/json",
        Authorization: token ? `Bearer ${token}` : "",
      },
      body: submitData,
    });

    const result = await response.json();

    if (response.ok && result.success) {
      alert("✅ Product updated successfully!");
      navigate("/products");
    }
  } catch (error) {
    setError("An error occurred while updating the product");
  } finally {
    setIsSubmitting(false);
  }
};
```

#### Image Management

```javascript
// Remove existing image
const handleRemoveExistingImage = (index) => {
  setExistingImages((prev) => prev.filter((_, i) => i !== index));
};

// Remove new image
const handleRemoveNewImage = (index) => {
  setNewImages((prev) => prev.filter((_, i) => i !== index));
  setNewImagePreviews((prev) => prev.filter((_, i) => i !== index));
};

// Upload new images
const handleImageUpload = async (e) => {
  const files = Array.from(e.target.files);

  // Check total limit
  const totalImages = existingImages.length + newImages.length + files.length;
  if (totalImages > 5) {
    alert(`❌ Maximum 5 images allowed`);
    return;
  }

  // Compress and add images
  // ...
};
```

### 3. Routing Configuration (App.js)

**Added Import:**

```javascript
import EditProduct from "./pages/EditProduct";
```

**Added Route:**

```javascript
<Route path="/products/edit/:id" element={<EditProduct />} />
```

### 4. Navigation from Products List (Products.js)

**Updated handleEditProduct:**

```javascript
const handleEditProduct = (productId) => {
  navigate(`/products/edit/${productId}`);
};
```

**Connected to Edit Button:**

```javascript
<button
  className="action-btn edit-btn"
  onClick={() => handleEditProduct(product.id)}
  title="Edit"
>
  <i className="fas fa-edit"></i>
</button>
```

### 5. UI Components

**Form Sections:**

1. **Page Header**

   - Title with edit icon
   - Go Back button with confirmation

2. **Basic Information**

   - Product Name
   - SKU
   - Brand
   - Category (dropdown from subcategories)
   - Description

3. **Pricing & Stock**

   - Price
   - Stock Quantity
   - Status (switch)
   - Discount
   - Discount End Date

4. **Product Specifications**

   - TinyMCE rich text editor
   - Optional field

5. **Product Images**

   - Existing images grid (with remove buttons)
   - New images grid (with remove buttons)
   - Upload new images (if under 5 total)
   - Image compression

6. **Form Actions**
   - Cancel button
   - Update Product button

## User Experience

### Workflow

1. User clicks "Edit" button on product in listing
2. Navigate to `/products/edit/{id}`
3. Loading spinner while fetching product data
4. Form pre-populates with existing data
5. User can modify any field
6. User can remove existing images
7. User can add new images (up to 5 total)
8. Submit updates to backend
9. Success message and redirect to products list

### Loading States

- **Initial Load:** Spinner with "Loading product details..."
- **Submitting:** Button disabled with "Updating Product..."
- **Image Compression:** "Compressing images..." message

### Validation

- All required fields checked before submission
- At least 1 image required (existing or new)
- Individual image size limit: 2MB
- Total images limit: 5
- Images compressed to 500KB

### Image Management

- **Existing Images:** Displayed with full backend URL
- **New Images:** Displayed with blob URLs
- **Remove Buttons:** Red X button on each image
- **Upload Limit:** Only shows upload field if under 5 total images

## Data Flow

### 1. Load Product

```
Component Mount
  ↓
fetchProductDetails()
  ↓
GET /api/products/{id}
  ↓
Parse response.data
  ↓
setFormData() + setExistingImages()
  ↓
Form populated
```

### 2. Update Product

```
Form Submit
  ↓
Validate fields
  ↓
Create FormData
  ↓
Add form fields
  ↓
Add existing_images (JSON)
  ↓
Add new product_images[] (Files)
  ↓
PUT /api/products/{id}
  ↓
Success → Navigate to /products
```

### 3. Image Handling

```
Existing Images:
  - Displayed from backend URL
  - Can be removed (removed from array)
  - Sent as JSON in existing_images field

New Images:
  - Selected via file input
  - Compressed to 500KB
  - Stored as File objects
  - Previewed with blob URLs
  - Sent as multipart files
```

## Security Considerations

1. **Authentication:** Bearer token required for all API calls
2. **Validation:** Server-side validation expected
3. **Image Size:** Client-side 2MB check + compression
4. **HTML Content:** TinyMCE output trusted (admin panel)
5. **Route Protection:** Should be wrapped in ProtectedRoute

## Styling

Uses existing `AddProduct.css` for consistent styling:

- Form sections with icons
- Image preview cards
- Action buttons
- Loading spinners
- Alert messages
- Responsive layout

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

1. **Image Reordering:** Drag and drop to reorder images
2. **Crop/Resize:** Built-in image editor
3. **Bulk Edit:** Edit multiple products at once
4. **Version History:** Track product changes over time
5. **Auto-save:** Save draft changes automatically
6. **Image Optimization:** WebP conversion
7. **SEO Fields:** Meta title, description, keywords
8. **Variants:** Product variants (size, color, etc.)
9. **Related Products:** Link related products
10. **Inventory Alerts:** Low stock notifications

## Testing Checklist

- ✅ Route `/products/edit/:id` accessible
- ✅ Product data fetches correctly
- ✅ Form pre-populates with existing data
- ✅ All fields editable
- ✅ Existing images display correctly
- ✅ Can remove existing images
- ✅ Can add new images
- ✅ Image compression works
- ✅ 5 image limit enforced
- ✅ At least 1 image validation
- ✅ Required fields validation
- ✅ TinyMCE editor works
- ✅ Submit updates product
- ✅ Success redirects to products list
- ✅ Error messages display
- ✅ Go back button works with confirmation
- ✅ Loading states display correctly

## Notes

- Reuses `AddProduct.css` for styling consistency
- Uses URL parameter `:id` to identify product
- Separates existing and new images for clarity
- Sends existing images as JSON array
- Sends new images as multipart files
- All images compressed before upload
- Form validation matches Add Product
- Edit button in View Modal also navigates to edit page
- Go back confirmation prevents accidental loss of changes

## Error Handling

- **Load Failure:** Error message + empty form
- **Network Error:** User-friendly alert message
- **Validation Error:** Field-specific error messages
- **Image Upload Error:** Per-file error alerts
- **Submit Failure:** Error alert + form remains populated
- **404 Product:** Error message displayed

## Accessibility

- Semantic HTML structure
- Form labels properly associated
- Required field indicators (\*)
- ARIA labels for icon buttons
- Keyboard navigation support
- Loading state announcements
- Error messages clearly visible
