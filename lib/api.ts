import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// For Expo development, use your computer's local IP address
// Find it with: ipconfig (Windows) or ifconfig (Mac/Linux)
// Example: http://192.168.1.100:8080
// const API_BASE_URL = 'http://localhost:8080';
// const API_BASE_URL = 'http://192.168.1.100:8080';
const API_BASE_URL = 'http://10.233.186.165:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000,
});

// Request interceptor to add userId header and token
api.interceptors.request.use(
  async (config) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const token = await AsyncStorage.getItem('token');

      if (userId) {
        config.headers.userId = userId;
      }
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error reading from AsyncStorage:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - logout user
      await AsyncStorage.multiRemove(['token', 'userId', 'userData']);
    }
    return Promise.reject(error);
  }
);

export default api;