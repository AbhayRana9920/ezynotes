// This is a client-side only auth service with hardcoded credentials
// In a real application, this would make API calls to a secure backend

const ADMIN_USERNAME = 'admin_ezynotes_2024';
const ADMIN_PASSWORD = 'S3cur3@P@ssw0rd!2024';
const AUTH_KEY = 'ezynotes_admin_auth';

const authService = {
  login: (username, password) => {
    return new Promise((resolve, reject) => {
      // Simulate API delay
      setTimeout(() => {
        if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
          // Store auth state in localStorage
          localStorage.setItem(AUTH_KEY, 'true');
          resolve({ success: true });
        } else {
          reject({ message: 'Invalid username or password' });
        }
      }, 500);
    });
  },

  logout: () => {
    localStorage.removeItem(AUTH_KEY);
    return Promise.resolve({ success: true });
  },

  isAuthenticated: () => {
    return localStorage.getItem(AUTH_KEY) === 'true';
  }
};

export default authService; 