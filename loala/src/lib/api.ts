import { API_BASE_URL, STORAGE_KEYS, API_ENDPOINTS } from './constants';

export const getAuthHeaders = () => {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = getAuthHeaders();
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...options.headers
    }
  });

  // Handle token refresh if needed
  if (response.status === 401) {
    const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (accessToken) {
      try {
        const refreshResponse = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH_TOKEN}`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Cookie': `token=${accessToken}`
          }
        });

        if (refreshResponse.ok) {
          const data = await refreshResponse.json();
          if (data.success && data.data) {
            localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.data);
            // Retry original request with new token
            return fetch(url, {
              ...options,
              headers: {
                ...getAuthHeaders(),
                ...options.headers
              }
            });
          }
        }
      } catch (error) {
        console.error('Token refresh failed:', error);
      }
    }
    
    // If refresh fails, clear tokens and redirect to login
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    window.location.href = '/login';
  }

  return response;
};

export { API_BASE_URL } from './constants';