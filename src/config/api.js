// API Configuration
export const API_BASE_URL = "https://backend.sscomputerbkn.in";

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  LOGIN: "/api/login",

  // Categories
  CATEGORIES: "/api/category",
  CATEGORY_STORE: "/api/category-store",
  CATEGORY_UPDATE: "/api/category-update",
  CATEGORY_DELETE: "/api/category-delete",

  // Sub Categories
  SUBCATEGORIES: "/api/subcategory",
  SUBCATEGORY_STORE: "/api/subcategory-store",
  SUBCATEGORY_UPDATE: "/api/subcategory-update",
  SUBCATEGORY_DELETE: "/api/subcategory-delete",

  // Products
  PRODUCTS: "/api/products",
  PRODUCT_STORE: "/api/products/store",
  PRODUCT_UPDATE: "/api/product-update",
  PRODUCT_DELETE: "/api/products",

  // Users
  USERS: "/api/fetch-users",
};

// Helper function to get full URL
export const getApiUrl = (endpoint) => {
  return `${API_BASE_URL}${endpoint}`;
};

// Helper function for API calls with better error handling
export const apiCall = async (endpoint, options = {}) => {
  const url = getApiUrl(endpoint);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API call failed for ${endpoint}:`, error);

    // Check for network errors
    if (
      error.message.includes("Failed to fetch") ||
      error.message.includes("NetworkError")
    ) {
      throw new Error(
        "Cannot connect to server. Please check your internet connection or try again later."
      );
    }

    throw error;
  }
};

// Get image URL
export const getImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (imagePath.startsWith("http")) return imagePath;
  return `${API_BASE_URL}/${imagePath}`;
};
