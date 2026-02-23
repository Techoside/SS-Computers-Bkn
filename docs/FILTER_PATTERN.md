# Filter Pattern Documentation

## Standard Filter Layout

All pages in the SS Computer Admin Panel now follow a consistent filter pattern with three columns: Search, Category filter, and Status filter.

## Structure

```jsx
{
  /* Search and Filters */
}
<Card className="mb-4">
  <Card.Body>
    <Row className="g-3">
      <Col lg={4}>
        <InputGroup>
          <InputGroup.Text>
            <i className="fas fa-search"></i>
          </InputGroup.Text>
          <Form.Control
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </InputGroup>
      </Col>
      <Col lg={4}>
        <Form.Select value={categoryFilter} onChange={handleCategoryChange}>
          <option value="all">All Categories</option>
          {/* Category options */}
        </Form.Select>
      </Col>
      <Col lg={4}>
        <Form.Select value={statusFilter} onChange={handleStatusChange}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Form.Select>
      </Col>
    </Row>
  </Card.Body>
</Card>;
```

## Implemented Pages

### ✅ Products Management

- **Search**: Products by name or SKU
- **Filter 1**: Category dropdown (All Categories, Processors, Graphics Cards, etc.)
- **Filter 2**: Status dropdown (All Status, Active, Inactive)

### ✅ Categories Management

- **Search**: Categories by name or description
- **Filter 1**: All Categories (placeholder for future subcategory filtering)
- **Filter 2**: Status dropdown (All Status, Active, Inactive)

### ✅ Sub Categories Management

- **Search**: Sub-categories by name
- **Filter 1**: Parent Category dropdown (All Categories, dynamic from API)
- **Filter 2**: Status dropdown (All Status, Active, Inactive)

### ✅ Appointments Management

- **Search**: By customer name, service type, or phone
- **Filter 1**: Service Type (All Categories, PC Repair, Laptop Cleaning, etc.)
- **Filter 2**: Status dropdown (All Status, Pending, Confirmed, Completed, Cancelled)

## Removed Elements

The following elements have been removed from all pages for consistency:

- ❌ "Filter" button
- ❌ "Export" button
- ❌ "More Filters" button
- ❌ "Today" button (from Appointments)

## Layout Details

- **Three equal columns**: Each filter takes up `lg={4}` (33.33% width on large screens)
- **Responsive**: Uses Bootstrap's grid system (`Row` and `Col`)
  - Desktop (lg+): 3 columns side by side
  - Tablet (md): May stack depending on content
  - Mobile (sm): Stacks vertically
- **Spacing**: `g-3` class adds consistent gap between columns
- **Card wrapper**: Filters are wrapped in a Card component for visual grouping

## Filter Structure

1. **Search Box** (Left)

   - Always includes search icon
   - Placeholder text specific to the page context
   - Full-width input field

2. **Category Filter** (Middle)

   - Dropdown select menu
   - First option is always "All Categories"
   - Context-specific category options

3. **Status Filter** (Right)
   - Dropdown select menu
   - First option is always "All Status"
   - Common statuses: Active, Inactive
   - Additional statuses for specific pages (e.g., Pending, Confirmed for Appointments)

## Benefits

1. **Consistency**: Same layout and spacing across all pages
2. **Clean UI**: Removed unnecessary buttons, focus on essential filters
3. **Responsive**: Works well on all screen sizes
4. **Intuitive**: Users always know where to find filters
5. **Maintainable**: Easy to update and extend

## Guidelines for Future Pages

When creating new pages with filters:

1. Copy the filter structure from any existing page
2. Update the search placeholder text
3. Customize the category dropdown options for your context
4. Use standard status options (Active/Inactive) or add page-specific statuses
5. Ensure the filter state variables are properly defined
6. Wire up the onChange handlers to update state and filter data

## State Management Pattern

```jsx
// State variables
const [searchTerm, setSearchTerm] = useState("");
const [selectedCategory, setSelectedCategory] = useState("all");
const [selectedStatus, setSelectedStatus] = useState("all");

// Filtering logic
const filteredData = data.filter((item) => {
  const matchesSearch = item.name
    .toLowerCase()
    .includes(searchTerm.toLowerCase());
  const matchesCategory =
    selectedCategory === "all" || item.category === selectedCategory;
  const matchesStatus =
    selectedStatus === "all" || item.status === selectedStatus;
  return matchesSearch && matchesCategory && matchesStatus;
});
```
