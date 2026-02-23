# Products Listing API Integration

## Overview

Successfully integrated the Products page with the backend API to fetch and display products from the database dynamically.

## API Details

### Endpoint

```
GET https://backend.sscomputerbkn.in/api/products/
```

### Authentication

- **Type**: Bearer Token
- **Header**: `Authorization: Bearer {token}`
- **Token Source**: Retrieved from `localStorage.getItem("token")`

## Implementation Details

### State Management

```javascript
const [products, setProducts] = useState([]);
const [isLoadingProducts, setIsLoadingProducts] = useState(true);
```

### API Response Structure

Expected response format:

```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": {
    "current_page": 1,
    "data": [
      {
        "id": 1,
        "category_code": "sd-3338",
        "product_title": "HP Gaming Keyboard",
        "product_sku": "KB-231",
        "product_description": "This is gaming Keyboard",
        "product_images": [
          "/storage/products/1760027453_0_68e7e33df2d4d.png"
        ],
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
          "status": 1,
          "created_at": "2025-10-08T17:29:59.000000Z",
          "updated_at": "2025-10-08T17:35:10.000000Z"
        }
      }
    ],
    "first_page_url": "https://backend.sscomputerbkn.in/api/products?page=1",
    "from": 1,
    "last_page": 1,
    "last_page_url": "https://backend.sscomputerbkn.in/api/products?page=1",
    "links": [...],
    "next_page_url": null,
    "path": "https://backend.sscomputerbkn.in/api/products",
    "per_page": 30,
    "prev_page_url": null,
    "to": 1,
    "total": 1
  }
}
```

### Data Mapping

API fields are mapped to the application's internal structure:

| API Field                      | App Field        | Type          | Transformation                          |
| ------------------------------ | ---------------- | ------------- | --------------------------------------- |
| `id`                           | `id`             | Number        | Direct                                  |
| `product_title`                | `name`           | String        | Direct                                  |
| `product_sku`                  | `sku`            | String        | Direct                                  |
| `product_description`          | `description`    | String        | Direct                                  |
| `product_brand`                | `brand`          | String        | Direct                                  |
| `product_price`                | `price`          | Number        | `parseFloat()`                          |
| `product_quantity`             | `stock`          | Number        | `parseInt()`                            |
| `product_status`               | `status`         | String        | `true → "active"`, `false → "inactive"` |
| `product_specification`        | `specifications` | String (HTML) | Direct (nullable)                       |
| `subcategory.subcategory_name` | `category`       | String        | Default: "Uncategorized"                |
| `product_images`               | `images`         | Array         | Direct (array of strings)               |
| `product_images[0]`            | `image`          | String        | Via `getImageUrl()`                     |

### fetchProducts Function

```javascript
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
            ? getImageUrl(product.product_images[0])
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
```

## Features Implemented

### 1. **Dynamic Product Listing**

- ✅ Fetches products from database on component mount
- ✅ Displays real product data in table
- ✅ Shows product images from server
- ✅ Handles missing or null data gracefully

### 2. **Loading States**

```javascript
{isLoadingProducts ? (
  <tr>
    <td colSpan="7" className="text-center py-5">
      <Spinner animation="border" variant="primary" />
      <p className="mt-3 text-muted">Loading products...</p>
    </td>
  </tr>
) : ...}
```

### 3. **Empty States**

- **No products in database**: Shows "No products available. Click 'Add Product' to get started."
- **No search results**: Shows "Try adjusting your search criteria"

### 4. **Image Handling**

- Uses `getImageUrl()` helper to construct full image URLs
- Falls back to placeholder image if no images exist
- Displays first image as product thumbnail

### 5. **Status Badge Logic**

```javascript
const getStatusBadge = (status, stock) => {
  if (stock === 0) return { variant: "danger", text: "Out of Stock" };
  if (stock <= 5) return { variant: "warning", text: "Low Stock" };
  return { variant: "success", text: "In Stock" };
};
```

### 6. **Search & Filter**

- Client-side filtering by product name and SKU
- Category filter using subcategory names
- Works with dynamically loaded products

## Product Display

### Table Columns

1. **Product** - Image + Name
2. **Category** - Subcategory badge
3. **SKU** - Product code
4. **Price** - Formatted with ₹ symbol
5. **Stock** - Quantity with low stock indicator
6. **Status** - Badge (In Stock / Low Stock / Out of Stock)
7. **Actions** - Dropdown menu (Edit, View, Duplicate, Delete)

### Sample Product Card

```
┌─────────────────────────────────────────────────────────────┐
│ [IMG] Intel Core i7-13700K                                  │
│ Category: Processors | SKU: CPU-INT-i7-13700K              │
│ Price: ₹32,000 | Stock: 15 | Status: In Stock             │
│ Actions: [...] Edit | View Details | Duplicate | Delete    │
└─────────────────────────────────────────────────────────────┘
```

## Error Handling

### Network Errors

```javascript
catch (error) {
  console.error("Error fetching products:", error);
  setProducts([]); // Show empty state
}
```

### Missing Data Handling

- **No subcategory**: Displays "Uncategorized"
- **No images**: Shows placeholder image
- **Missing fields**: Uses fallback values

### Authentication

- Includes Bearer token in all requests
- Graceful handling if token is missing

## Integration Points

### On Component Mount

```javascript
useEffect(() => {
  fetchSubCategories(); // For filters
  fetchProducts(); // Load products
}, []);
```

### After Adding Product

Products list should be refreshed when user returns from Add Product page (handled by navigation).

### Future: Real-time Updates

When implementing product add/edit/delete, call `fetchProducts()` to refresh the list.

## Performance Considerations

### Initial Load

1. Shows loading spinner immediately
2. Fetches products from API
3. Maps data to internal format
4. Renders table with products
5. Hides loading spinner

### Data Transformation

- Minimal processing: only type conversions (string → number)
- Image URLs constructed efficiently
- Single map operation for all products

### Filtering

- Client-side filtering (fast for reasonable dataset sizes)
- Filters by name, SKU, and category
- Case-insensitive search

## Sample Data Flow

### 1. User Opens Products Page

```
Component Mount
    ↓
fetchProducts() called
    ↓
Loading state: true
    ↓
API Request to /api/products/
    ↓
Response received
    ↓
Map products to internal format
    ↓
Update state with products
    ↓
Loading state: false
    ↓
Render product table
```

### 2. User Searches for "Intel"

```
User types in search box
    ↓
searchTerm state updated
    ↓
filteredProducts recalculated
    ↓
Table re-renders with filtered results
```

## Testing

### Test Cases

1. **✅ Successful Load**

   - Fresh page load
   - Products fetch from API
   - Table displays all products

2. **✅ Empty Database**

   - No products in database
   - Shows "No products available" message
   - "Add Product" button visible

3. **✅ Network Error**

   - API is unreachable
   - Shows empty state
   - Error logged to console

4. **✅ Missing Images**

   - Product has no images
   - Placeholder image displayed
   - No broken image links

5. **✅ Search Functionality**

   - Search by product name
   - Search by SKU
   - Case-insensitive matching

6. **✅ Category Filter**
   - Filter by subcategory
   - "All Categories" shows everything
   - Works with search simultaneously

## Files Modified

### src/pages/Products.js

- ✅ Added `products` and `isLoadingProducts` state
- ✅ Added `fetchProducts()` function
- ✅ Removed static dummy product data
- ✅ Added loading spinner display
- ✅ Updated empty state messages
- ✅ Integrated with API

### src/config/api.js

- ✅ Already had `PRODUCTS: "/api/products"` endpoint

## Next Steps (Future Enhancements)

1. **Pagination**

   - Server-side pagination for large datasets
   - Page size controls
   - Page navigation

2. **Sorting**

   - Sort by price, stock, name
   - Ascending/descending toggle

3. **Bulk Actions**

   - Select multiple products
   - Bulk delete, bulk status change

4. **Product Details Modal**

   - View full product details
   - See all images
   - View specifications

5. **Edit Functionality**

   - Edit product inline or in modal
   - Update API integration

6. **Delete Functionality**

   - Delete confirmation modal
   - API integration for deletion
   - Refresh list after delete

7. **Real-time Updates**

   - WebSocket for live product updates
   - Optimistic UI updates

8. **Export**
   - Export products to CSV/Excel
   - Print product list

## API Response Examples

### Success Response

```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": {
    "current_page": 1,
    "data": [
      {
        "id": 1,
        "product_title": "HP Gaming Keyboard",
        "product_sku": "KB-231",
        "product_price": "900.00",
        "product_quantity": 20,
        "product_status": true,
        "product_images": ["/storage/products/image.png"],
        "subcategory": {
          "subcategory_name": "Keyboard"
        }
      }
    ],
    "per_page": 30,
    "total": 1
  }
}
```

### Empty Response

```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": {
    "current_page": 1,
    "data": [],
    "per_page": 30,
    "total": 0
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

## Benefits

1. **✅ Real Data**: Shows actual products from database
2. **✅ Dynamic**: Automatically updates when database changes
3. **✅ Fast**: Client-side filtering for quick searches
4. **✅ User-Friendly**: Loading states and empty states
5. **✅ Scalable**: Ready for pagination and sorting
6. **✅ Maintainable**: Clean data mapping and error handling
