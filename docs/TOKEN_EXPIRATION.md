# Authentication Token Expiration - 24 Hours

## Overview

The admin panel now implements a **24-hour token expiration** system for enhanced security. After logging in, the authentication token is valid for exactly 24 hours, after which the user will be automatically logged out.

## How It Works

### 1. **Login Process** (`Login.js`)

When a user successfully logs in:

- The current timestamp is captured
- An expiration time is calculated: `current time + 24 hours`
- The expiration timestamp is stored in `localStorage` as `tokenExpiration`
- The token, user data, and authentication status are also stored

```javascript
const expirationTime = new Date().getTime() + 24 * 60 * 60 * 1000; // 24 hours
localStorage.setItem("tokenExpiration", expirationTime.toString());
```

### 2. **Protected Route Validation** (`ProtectedRoute.js`)

Every time a user navigates to a protected route:

- The token expiration time is checked
- If the current time exceeds the expiration time, the user is logged out
- All authentication data is cleared from localStorage
- User is redirected to the login page

### 3. **Automatic Background Checks** (`App.js`)

The app automatically checks token validity:

- Immediately when the app loads
- Every 60 seconds (1 minute) while the app is running
- If token expires while user is active, they're automatically logged out

```javascript
// Checks every minute
const interval = setInterval(checkTokenExpiration, 60000);
```

### 4. **Logout Process**

When logging out (manual or automatic):

- All authentication data is removed:
  - `isAuthenticated`
  - `user`
  - `token`
  - `tokenExpiration`
- User is redirected to login page

## Implementation Details

### Files Modified

1. **`src/pages/Login.js`**

   - Added token expiration calculation on successful login
   - Stores `tokenExpiration` timestamp in localStorage

2. **`src/components/ProtectedRoute.js`**

   - Validates token on every route access
   - Uses utility functions from `auth.js`
   - Auto-clears expired sessions

3. **`src/App.js`**

   - Moved `handleLogout` function before useEffect
   - Added periodic token expiration checking (every 60 seconds)
   - Clears `tokenExpiration` on logout

4. **`src/utils/auth.js`** (New File)
   - `isTokenValid()` - Check if token is still valid
   - `getRemainingTokenTime()` - Get remaining time in milliseconds
   - `getFormattedRemainingTime()` - Human-readable time format
   - `isTokenExpiringSoon()` - Check if expires within 1 hour
   - `clearAuthData()` - Clear all auth data
   - `getTokenExpirationDate()` - Get expiration as Date object

### LocalStorage Data Structure

```javascript
{
  "isAuthenticated": "true",
  "user": "{...user object...}",
  "token": "actual-jwt-token",
  "tokenExpiration": "1728345600000"  // Unix timestamp in milliseconds
}
```

## Security Features

✅ **Automatic Expiration**: Token expires exactly 24 hours after login
✅ **Background Monitoring**: Checks every minute for expired tokens
✅ **Route Protection**: All protected routes validate token before access
✅ **Clean Logout**: All auth data is properly cleared
✅ **Immediate Validation**: Token checked on app load and route changes

## Future Enhancements (Optional)

1. **Session Warning**: Show a notification when token is about to expire (e.g., 15 minutes before)
2. **Token Refresh**: Implement automatic token refresh before expiration
3. **Activity-Based Expiration**: Reset expiration time on user activity
4. **Remember Me**: Option for longer session duration
5. **Session Display**: Show remaining session time in user profile dropdown

## Testing the Feature

### Test Scenario 1: Normal Login

1. Login with valid admin credentials
2. Check localStorage - should see `tokenExpiration` timestamp
3. Use the app normally - should remain logged in

### Test Scenario 2: Token Expiration

1. Login successfully
2. Manually modify `tokenExpiration` in localStorage to a past timestamp
3. Navigate to any page or wait 1 minute
4. Should be automatically logged out and redirected to login

### Test Scenario 3: Manual Logout

1. Login successfully
2. Click logout
3. Check localStorage - all auth data should be cleared including `tokenExpiration`

### Development Testing (Quick Expiration)

To test quickly, temporarily change the expiration to 1 minute:

```javascript
// In Login.js, change:
const expirationTime = new Date().getTime() + 60 * 1000; // 1 minute
```

## Utility Function Usage Examples

```javascript
import {
  isTokenValid,
  getRemainingTokenTime,
  getFormattedRemainingTime,
  isTokenExpiringSoon,
} from "../utils/auth";

// Check if token is valid
if (isTokenValid()) {
  console.log("Token is still valid");
}

// Get remaining time
const remaining = getRemainingTokenTime();
console.log(`Token expires in ${remaining}ms`);

// Get formatted time
const formatted = getFormattedRemainingTime();
console.log(`Session expires in: ${formatted}`);
// Output: "Session expires in: 5 hours 30 minutes"

// Check if expiring soon
if (isTokenExpiringSoon()) {
  alert("Your session will expire in less than 1 hour!");
}
```

## Browser Developer Tools

To inspect token expiration:

1. Open DevTools (F12)
2. Go to Application/Storage → Local Storage
3. Look for `tokenExpiration` key
4. Convert the value: `new Date(1728345600000)` to see expiration date

---

**Note**: The 24-hour duration is configurable. To change it, modify the calculation in `Login.js`:

```javascript
// For different durations:
const expirationTime = new Date().getTime() + 12 * 60 * 60 * 1000; // 12 hours
const expirationTime = new Date().getTime() + 7 * 24 * 60 * 60 * 1000; // 7 days
```
