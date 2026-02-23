# Product Edit API Integration - Quick Reference

## API Endpoint

```
PUT https://backend.sscomputerbkn.in/api/products/{id}
```

## Request Headers

```
Accept: application/json
Authorization: Bearer {token}
Content-Type: multipart/form-data (auto-set)
```

## Request Body Structure

### Required Fields

| Field               | Type | Example                   |
| ------------------- | ---- | ------------------------- |
| category_code       | Text | "sd-3338"                 |
| product_title       | Text | "HP Gaming Keyboard"      |
| product_sku         | Text | "KB-231"                  |
| product_description | Text | "This is gaming Keyboard" |
| product_brand       | Text | "HP"                      |
| product_price       | Text | "900.00"                  |
| product_quantity    | Text | "20"                      |
| product_status      | Text | "1" or "0" (Boolean)      |

### Optional Fields

| Field                 | Type | Example                          |
| --------------------- | ---- | -------------------------------- |
| product_discount      | Text | "50.00"                          |
| product_discount_end  | Text | "2025-12-31T23:59:59"            |
| product_specification | Text | HTML from TinyMCE                |
| existing_images       | Text | JSON array: `["path1", "path2"]` |
| product_images[0]     | File | Image file (max 250kb)           |
| product_images[1]     | File | Image file (max 250kb)           |

## Implementation Summary

### Files Created

1. **src/pages/EditProduct.js** - Complete edit product component
2. **docs/EDIT_PRODUCT_IMPLEMENTATION.md** - Full documentation

### Files Modified

1. **src/App.js**

   - Added `import EditProduct`
   - Added route: `/products/edit/:id`

2. **src/pages/Products.js**
   - Updated `handleEditProduct()` to navigate to edit page

## Key Features

✅ **Data Loading**

- Fetches product data from GET `/api/products/{id}`
- Pre-populates all form fields
- Displays existing images

✅ **Form Editing**

- All fields editable
- TinyMCE rich text editor for specifications
- Dropdown for subcategories
- Switch for product status

✅ **Image Management**

- Display existing images with remove option
- Upload new images (compressed to 500KB)
- Maximum 5 total images
- Separate existing and new image arrays

✅ **Validation**

- All required fields checked
- At least 1 image required
- 2MB individual file size limit
- 5 total images limit

✅ **Submission**

- PUT request to `/api/products/{id}`
- FormData with all fields
- existing_images as JSON string
- new images as multipart files
- Success redirects to products list

## Usage

### Navigate to Edit

```javascript
// From Products list
navigate(`/products/edit/${productId}`);

// URL pattern
/products/edit/1
/products/edit/123
```

### Data Structure

```javascript
// Existing images (from API)
["/storage/products/image1.png", "/storage/products/image2.png"]

// Sent in FormData as:
existing_images: JSON.stringify(existingImages)

// New images sent as:
product_images[0]: File object
product_images[1]: File object
```

## Quick Test

1. Navigate to Products page
2. Click Edit button (blue icon) on any product
3. Verify form loads with existing data
4. Modify any field
5. Try removing an existing image
6. Try adding a new image
7. Submit form
8. Verify product updated and redirects to list

## Error Scenarios

- **Load Error:** Shows error alert, form disabled
- **Network Error:** User-friendly message
- **Validation Error:** Specific field error shown
- **Submit Error:** Alert shown, form stays populated
- **Image Too Large:** Alert per file
- **Too Many Images:** Alert with current count

## Notes

- Uses same styling as AddProduct (`AddProduct.css`)
- Reuses image compression utility
- Supports optional fields (discount, specifications)
- Go back confirmation prevents data loss
- Loading states for better UX
- Bearer token authentication required
