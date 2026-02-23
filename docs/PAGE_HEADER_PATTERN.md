# Page Header Pattern Documentation

## Standard Header Layout

All pages in the SS Computer Admin Panel now follow a consistent header pattern with action buttons aligned to the right.

## Structure

```jsx
<div className="page-header mb-4">
  <Row className="align-items-center">
    <Col>
      <h1 className="page-title">
        <i className="fas fa-[icon-name] me-3"></i>
        [Page Title]
      </h1>
      <p className="page-subtitle text-muted">[Page Description]</p>
    </Col>
    <Col xs="auto">
      <Button variant="primary" onClick={handleAction}>
        <i className="fas fa-plus me-2"></i>
        [Action Button Text]
      </Button>
    </Col>
  </Row>
</div>
```

## CSS Styling

```css
.page-header {
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
}

.page-title i {
  color: var(--primary-color);
}

.page-subtitle {
  font-size: 1rem;
  margin-bottom: 0;
}
```

## Implemented Pages

### ✅ Products Management

- **Button**: "Add Product"
- **Icon**: `fa-box`
- **Action**: Opens modal to add new product

### ✅ Categories Management

- **Buttons**: "Refresh" + "Add Category"
- **Icon**: `fa-tags`
- **Action**: Refreshes data and opens modal to add new category

### ✅ Sub Categories Management

- **Button**: "Add Sub Category"
- **Icon**: `fa-layer-group`
- **Action**: Opens modal to add new sub-category

### ✅ Appointments Management

- **Button**: "Schedule Appointment"
- **Icon**: `fa-calendar-check`
- **Action**: Opens modal to schedule new appointment

### ℹ️ Dashboard

- **No action button** (displays overview only)
- **Icon**: `fa-tachometer-alt`

## Benefits

1. **Consistency**: All pages follow the same visual pattern
2. **Responsive**: Uses Bootstrap's responsive grid system
3. **Accessibility**: Proper semantic HTML structure
4. **Maintainability**: Centralized CSS variables for easy theming
5. **User Experience**: Action buttons are always in the expected location (top-right)

## Responsive Behavior

- **Desktop**: Title on left, button(s) on right (single row)
- **Tablet/Mobile**: Bootstrap automatically stacks elements when needed
- **The `xs="auto"` on the button column ensures it only takes the space it needs**

## Guidelines for Future Pages

When creating new pages:

1. Copy the header structure from any existing page
2. Update the icon, title, subtitle, and button text
3. Ensure the CSS file includes the standard `.page-header`, `.page-title`, and `.page-subtitle` classes
4. Use Bootstrap's `Row` and `Col` components for layout
5. Place action buttons in `<Col xs="auto">` for right alignment
