/**
 * Authentication utility functions
 */

/**
 * Check if the authentication token is valid (not expired)
 * @returns {boolean} - True if token is valid, false otherwise
 */
export const isTokenValid = () => {
  const tokenExpiration = localStorage.getItem("tokenExpiration");
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";

  if (!isAuthenticated || !tokenExpiration) {
    return false;
  }

  const currentTime = new Date().getTime();
  const expirationTime = parseInt(tokenExpiration, 10);

  return currentTime < expirationTime;
};

/**
 * Get the remaining time until token expiration
 * @returns {number} - Remaining time in milliseconds, or 0 if expired/invalid
 */
export const getRemainingTokenTime = () => {
  const tokenExpiration = localStorage.getItem("tokenExpiration");

  if (!tokenExpiration) {
    return 0;
  }

  const currentTime = new Date().getTime();
  const expirationTime = parseInt(tokenExpiration, 10);
  const remainingTime = expirationTime - currentTime;

  return remainingTime > 0 ? remainingTime : 0;
};

/**
 * Format remaining time in a human-readable format
 * @returns {string} - Formatted time string (e.g., "5 hours 30 minutes")
 */
export const getFormattedRemainingTime = () => {
  const remaining = getRemainingTokenTime();

  if (remaining === 0) {
    return "Session expired";
  }

  const hours = Math.floor(remaining / (1000 * 60 * 60));
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 0) {
    return `${hours} hour${hours > 1 ? "s" : ""} ${minutes} minute${
      minutes !== 1 ? "s" : ""
    }`;
  }

  return `${minutes} minute${minutes !== 1 ? "s" : ""}`;
};

/**
 * Check if token is expiring soon (within 1 hour)
 * @returns {boolean} - True if token expires in less than 1 hour
 */
export const isTokenExpiringSoon = () => {
  const remaining = getRemainingTokenTime();
  const oneHour = 60 * 60 * 1000; // 1 hour in milliseconds

  return remaining > 0 && remaining < oneHour;
};

/**
 * Clear all authentication data from localStorage
 */
export const clearAuthData = () => {
  localStorage.removeItem("isAuthenticated");
  localStorage.removeItem("user");
  localStorage.removeItem("token");
  localStorage.removeItem("tokenExpiration");
};

/**
 * Get token expiration date
 * @returns {Date|null} - Expiration date or null if not available
 */
export const getTokenExpirationDate = () => {
  const tokenExpiration = localStorage.getItem("tokenExpiration");

  if (!tokenExpiration) {
    return null;
  }

  return new Date(parseInt(tokenExpiration, 10));
};
