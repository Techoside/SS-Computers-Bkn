# Product Images URL Configuration

## Overview

Updated the Products.js component to use the correct base URL for displaying product images.

## Image URL Structure

### API Response Format

Product images come from the API as paths starting with `/storage/`:

```json
"product_images": [
  "/storage/products/1760027453_0_68e7e33df2d4d.png"
]
```

### Full URL Construction

The application constructs full URLs by prepending the backend base URL:

```javascript
// Image path from API: "/storage/products/1760027453_0_68e7e33df2d4d.png"
// Full URL: "https://backend.sscomputerbkn.in/storage/products/1760027453_0_68e7e33df2d4d.png"
```

## Implementation

### Code

```javascript
image: product.product_images && product.product_images.length > 0
  ? `https://backend.sscomputerbkn.in${product.product_images[0]}`
  : "https://via.placeholder.com/50x50/6366f1/ffffff?text=IMG";
```

### Example

```javascript
// Input from API
product_images: ["/storage/products/1760027453_0_68e7e33df2d4d.png"];

// Constructed URL
image: "https://backend.sscomputerbkn.in/storage/products/1760027453_0_68e7e33df2d4d.png";
```

## Base URL Configuration

### Backend URL

```
https://backend.sscomputerbkn.in
```

### Storage Path

```
/storage/products/
```

### Complete Image URL Format

```
https://backend.sscomputerbkn.in/storage/products/{filename}
```

## Example Product Images

### Sample Product

```json
{
  "product_title": "HP Gaming Keyboard",
  "product_images": ["/storage/products/1760027453_0_68e7e33df2d4d.png"]
}
```

### Rendered Image URL

```html
<img
  src="https://backend.sscomputerbkn.in/storage/products/1760027453_0_68e7e33df2d4d.png"
  alt="HP Gaming Keyboard"
/>
```

## Fallback Image

When no images are available, a placeholder is shown:

```javascript
"https://via.placeholder.com/50x50/6366f1/ffffff?text=IMG";
```

## Image Handling Logic

```javascript
if (product.product_images && product.product_images.length > 0) {
  // Use first image from array
  image = `https://backend.sscomputerbkn.in${product.product_images[0]}`;
} else {
  // Show placeholder
  image = "https://via.placeholder.com/50x50/6366f1/ffffff?text=IMG";
}
```

## Multiple Images

Products can have multiple images in the array:

```json
"product_images": [
  "/storage/products/image1.png",
  "/storage/products/image2.png",
  "/storage/products/image3.png"
]
```

Currently, only the first image (`product_images[0]`) is displayed in the product list.

## Storage Directory Structure

```
backend.sscomputerbkn.in/
└── storage/
    └── products/
        ├── 1760027453_0_68e7e33df2d4d.png
        ├── 1760027454_1_98f3a44de5b6c.jpg
        └── ...
```

## Image Naming Convention

Images are stored with unique filenames:

- Format: `{timestamp}_{index}_{hash}.{extension}`
- Example: `1760027453_0_68e7e33df2d4d.png`

Where:

- `1760027453` - Timestamp
- `0` - Image index
- `68e7e33df2d4d` - Unique hash
- `png` - File extension

## CORS Configuration

Images are served from the backend server. Ensure CORS is properly configured on the backend to allow image access from the frontend domain.

## Image Loading

### Success Case

```
API Response → Extract first image path → Prepend base URL → Display image
"/storage/..." → "https://backend.sscomputerbkn.in/storage/..." → <img src="..." />
```

### No Images Case

```
API Response → No images array → Use placeholder → Display placeholder
[] → "https://via.placeholder.com/..." → <img src="placeholder" />
```

## Testing

### Verify Image URLs

Open browser DevTools → Network tab → Filter by "Img" → Check image requests:

```
Request URL: https://backend.sscomputerbkn.in/storage/products/1760027453_0_68e7e33df2d4d.png
Status: 200 OK
```

### Common Issues

1. **404 Not Found**

   - Image file doesn't exist on server
   - Incorrect path in database
   - Solution: Check file exists in storage/products/

2. **CORS Error**

   - Backend not allowing cross-origin requests
   - Solution: Configure CORS headers on backend

3. **No Image Displayed**
   - `product_images` is empty or null
   - Solution: Placeholder image shown automatically

## Future Enhancements

### 1. Image Gallery

Show all product images, not just the first:

```javascript
images: product.product_images.map(
  (path) => `https://backend.sscomputerbkn.in${path}`
);
```

### 2. Image Optimization

- Lazy loading for better performance
- Responsive images (different sizes)
- WebP format support

### 3. Error Handling

```javascript
<img
  src={imageUrl}
  alt={product.name}
  onError={(e) => {
    e.target.src = "https://via.placeholder.com/50x50/6366f1/ffffff?text=IMG";
  }}
/>
```

## Files Modified

- ✅ `src/pages/Products.js` - Updated image URL construction
- ✅ Removed unused `getImageUrl` import

## Summary

✅ **Before:** Using `getImageUrl()` helper function
✅ **After:** Direct URL construction with backend base URL
✅ **Format:** `https://backend.sscomputerbkn.in${product_images[0]}`
✅ **Fallback:** Placeholder image for products without images
