# Product Specifications Rich Text Editor

## Overview

Added TinyMCE rich text editor for product specifications/configuration in the Add Product page. This allows users to add detailed, formatted specifications for products like PC builds, laptops, and other hardware.

## Implementation Details

### Package Installation

```bash
npm install tinymce@^8 @tinymce/tinymce-react
```

### Features Added

#### 1. **Rich Text Editor (TinyMCE)**

- **Location**: Add Product page, after the Description field
- **Field**: "Product Specifications / Configuration"
- **Status**: Optional field (marked with "Optional" badge)
- **Height**: 400px (resizable)

#### 2. **Editor Capabilities**

- ✅ Text formatting (bold, italic, colors)
- ✅ Lists (bullet points, numbered lists)
- ✅ Tables for structured data
- ✅ Text alignment
- ✅ Undo/Redo
- ✅ Code view
- ✅ Full screen mode
- ✅ Character/word count
- ✅ Search and replace
- ✅ Preview mode

#### 3. **Toolbar Options**

```
Undo/Redo | Blocks | Bold/Italic/Color | Alignment |
Lists | Indent/Outdent | Table | Remove Format | Help
```

#### 4. **Use Cases**

Perfect for specifying:

- **PC Configurations**: CPU, RAM, Storage, GPU, Motherboard, PSU
- **Laptop Specs**: Processor, Memory, Display, Battery
- **Peripheral Details**: Features, compatibility, dimensions
- **Network Equipment**: Ports, speeds, protocols
- **Any product requiring detailed specifications**

## Code Changes

### AddProduct.js

1. **Imports**

   ```javascript
   import { Editor } from "@tinymce/tinymce-react";
   import { useRef } from "react";
   ```

2. **State Management**

   ```javascript
   const editorRef = useRef(null);

   const [formData, setFormData] = useState({
     // ... other fields
     specifications: "", // New field
   });
   ```

3. **Handler Function**

   ```javascript
   const handleSpecificationsChange = (content) => {
     setFormData((prev) => ({
       ...prev,
       specifications: content,
     }));
   };
   ```

4. **Editor Component**
   - Added between Description field and Product Images section
   - Configured with helpful placeholder text
   - Custom toolbar configuration
   - No API key required (using "no-api-key" for free usage)

### AddProduct.css

- Added `.tinymce-wrapper` styling
- Focus state with primary color border
- Toolbar background customization
- Badge styling for "Optional" indicator
- Responsive design support

## Usage Example

### For a Gaming PC:

```html
<h3>System Configuration</h3>
<ul>
  <li><strong>Processor:</strong> Intel Core i7-12700K (3.6GHz, 12 cores)</li>
  <li><strong>RAM:</strong> 16GB DDR4 3200MHz (Corsair Vengeance)</li>
  <li><strong>Storage:</strong> 512GB NVMe SSD + 2TB HDD</li>
  <li><strong>Graphics Card:</strong> NVIDIA GeForce RTX 3060 Ti 8GB</li>
  <li><strong>Motherboard:</strong> ASUS ROG Strix B660-A Gaming WiFi</li>
  <li><strong>Power Supply:</strong> 650W 80+ Gold Certified</li>
  <li><strong>Cooling:</strong> RGB Tower Cooler</li>
  <li><strong>Case:</strong> Mid-Tower ATX with Tempered Glass</li>
</ul>

<h3>Performance</h3>
<table>
  <tr>
    <td>Gaming</td>
    <td>Ultra settings at 1080p, High at 1440p</td>
  </tr>
  <tr>
    <td>Content Creation</td>
    <td>Video editing, 3D rendering capable</td>
  </tr>
</table>
```

### For a Laptop:

```html
<h3>Technical Specifications</h3>
<ul>
  <li><strong>Display:</strong> 15.6" FHD (1920x1080) IPS, 144Hz</li>
  <li><strong>Processor:</strong> AMD Ryzen 7 5800H</li>
  <li><strong>RAM:</strong> 16GB DDR4 3200MHz (Upgradable to 32GB)</li>
  <li><strong>Storage:</strong> 512GB PCIe NVMe SSD</li>
  <li><strong>Graphics:</strong> NVIDIA GeForce RTX 3050 4GB</li>
  <li><strong>Battery:</strong> 56Wh, up to 8 hours</li>
  <li><strong>Weight:</strong> 2.3kg</li>
  <li><strong>Ports:</strong> 3x USB-A, 1x USB-C, HDMI 2.0, RJ45</li>
</ul>
```

## TinyMCE Configuration

### Plugins Enabled

- `advlist` - Advanced lists
- `autolink` - Auto-linking
- `lists` - List formatting
- `link` - Hyperlinks
- `charmap` - Special characters
- `preview` - Content preview
- `anchor` - Anchor points
- `searchreplace` - Find and replace
- `visualblocks` - Visual block elements
- `code` - HTML code view
- `fullscreen` - Full screen editing
- `insertdatetime` - Date/time insertion
- `table` - Table creation
- `wordcount` - Word/character counter
- `help` - Help documentation

### Custom Settings

- **No API Key Required**: Using free tier
- **No Branding**: TinyMCE branding removed
- **Custom Font**: Uses Poppins to match application
- **Resizable**: Users can adjust editor height
- **Custom Placeholder**: Example text for PC specs

## Benefits

1. **Rich Formatting**: Create professional, well-formatted specifications
2. **Structured Data**: Use tables for comparison or specs
3. **Easy to Read**: Proper formatting improves customer understanding
4. **Optional Field**: Not required, won't block product creation
5. **Professional Look**: Enhances product presentation
6. **Flexible**: Works for any product type

## Data Storage

The specifications are stored as HTML in the `formData.specifications` field. When submitting to the API:

```javascript
{
  "name": "Gaming PC - RTX 3060 Ti",
  "specifications": "<h3>System Configuration</h3><ul><li>...</li></ul>",
  // ... other fields
}
```

## Form Validation

- ✅ **Optional Field**: Not required for form submission
- ✅ **Marked Clearly**: "Optional" badge visible
- ✅ **No Impact**: Won't prevent product creation if empty
- ✅ **HTML Content**: Stores formatted HTML content

## Responsive Design

- **Desktop**: Full-width editor with all tools visible
- **Tablet**: Responsive toolbar wrapping
- **Mobile**: Touch-friendly, scrollable toolbar
- **All Devices**: Consistent editing experience

## Next Steps (Optional Enhancements)

1. Add image upload capability in specifications
2. Add preset templates for common products
3. Add specification validation/required fields
4. Create a preview mode for specifications
5. Add print-friendly specification view
6. Export specifications as PDF

## Testing

To test the feature:

1. Navigate to `/products/add`
2. Scroll to "Product Specifications / Configuration"
3. Click in the editor and start typing
4. Use toolbar to format text (bold, lists, tables, etc.)
5. Submit form to see HTML content in console
6. Verify content is saved in `formData.specifications`
