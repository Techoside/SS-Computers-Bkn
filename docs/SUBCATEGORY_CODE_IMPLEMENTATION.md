# Subcategory Code Implementation

## Overview

The AddProduct form is correctly configured to send `subcategory_code` to the API instead of `subcategory_id`.

## Implementation Details

### Data Flow

1. **Fetch Subcategories**

   ```javascript
   // API Response contains:
   {
     id: 123,
     subcategory_code: "LAP001",
     subcategory_name: "Laptops",
     status: 1
   }
   ```

2. **Store in State**

   ```javascript
   // Mapped to:
   {
     id: "LAP001",        // subcategory_code
     name: "Laptops"      // subcategory_name
   }
   ```

3. **Form Selection**

   ```html
   <option value="LAP001">Laptops</option>
   ```

   - User selects a subcategory
   - `formData.subcategory` stores the `subcategory_code` (e.g., "LAP001")

4. **Submit to API**
   ```javascript
   formDataToSend.append("category_code", formData.subcategory);
   // Sends: category_code = "LAP001"
   ```

## Code Structure

### fetchSubCategories Function

```javascript
const activeSubCategories = data.subcategories
  .filter((subCat) => subCat.status === 1)
  .map((subCat) => ({
    id: subCat.subcategory_code, // ✅ Using code, not ID
    name: subCat.subcategory_name,
  }));
```

### Form Dropdown

```javascript
<Form.Select name="subcategory" value={formData.subcategory}>
  <option value="">Select subcategory</option>
  {availableSubCategories.map((subCategory) => (
    <option key={subCategory.id} value={subCategory.id}>
      {/* value contains subcategory_code */}
      {subCategory.name}
    </option>
  ))}
</Form.Select>
```

### API Submission

```javascript
// formData.subcategory contains subcategory_code
formDataToSend.append("category_code", formData.subcategory);
// ✅ Sends subcategory_code to API
```

## Example Workflow

### User Interaction

1. User opens Add Product page
2. Subcategories are fetched from API
3. Dropdown shows: "Laptops", "Desktops", "Components", etc.
4. User selects "Laptops"
5. Form stores: `formData.subcategory = "LAP001"` (code, not ID)
6. User fills other fields and submits
7. API receives: `category_code = "LAP001"`

### Sample Data

```javascript
// User selects "Gaming Laptops"
// Stored in formData.subcategory: "LAP-GAME"
// Sent to API: category_code = "LAP-GAME"

// Form submission includes:
{
  category_code: "LAP-GAME",        // ✅ subcategory_code
  product_title: "ASUS ROG Laptop",
  product_sku: "ASUS-ROG-001",
  // ... other fields
}
```

## Verification

### How to Verify It's Working

1. **Open Browser DevTools**
2. **Go to Add Product page**
3. **Open Network tab**
4. **Fill the form and submit**
5. **Check the POST request to `/api/products/store`**
6. **View Form Data:**
   ```
   category_code: LAP001  ✅ (code, not numeric ID)
   product_title: Sample Product
   product_sku: SKU123
   ...
   ```

### Expected vs Previous Behavior

**❌ Previous (if using ID):**

```javascript
category_code: 123; // Numeric ID
```

**✅ Current (using code):**

```javascript
category_code: "LAP001"; // Alphanumeric code
```

## Benefits

1. **More Meaningful**: Codes like "LAP001" are more readable than numeric IDs
2. **Flexible**: Codes can be used across different systems
3. **Portable**: Easier to reference in documentation and support
4. **Human-Readable**: Easier to debug and trace in logs

## Notes

- ✅ The implementation is **already correct**
- ✅ No changes needed to functionality
- ✅ Comment updated for clarity
- ✅ Subcategory code is properly sent to API
- ✅ Works with existing backend structure

## Related Files

- **src/pages/AddProduct.js** - Main implementation
- **src/config/api.js** - API endpoints configuration
