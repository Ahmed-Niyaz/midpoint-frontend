import api from '@/lib/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LoginCredentials {
  username: string;
  password: string;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
}

interface User {
  id: number;
  username: string;
  email: string;
}

// Backend returns UserResponse from /login
interface UserResponse {
  userId: number;
  token: string;
  username: string;
  email: string;
}

export const authService = {
  // Register user - backend endpoint: POST /register
  register: async (credentials: RegisterData): Promise<User> => {
    try {
      console.log('Registering user:', { ...credentials, password: '***' });
      const { data } = await api.post<User>('/register', credentials);
      console.log('Registration successful:', data);
      return data;
    } catch (error: any) {
      console.error('Registration API call failed:', error.message);
      console.error('Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url,
        baseURL: error.config?.baseURL,
      });
      throw error;
    }
  },

  // Login user - backend endpoint: POST /login
  // Backend returns UserResponse object with token
  login: async (credentials: LoginCredentials): Promise<string> => {
    try {
      console.log('Attempting login with:', { 
        username: credentials.username, 
        password: '***' 
      });
      console.log('API Base URL:', api.defaults.baseURL);
      
      const response = await api.post<UserResponse>('/login', credentials);
      
      console.log('Login response received:', response.data);
      const userResponse = response.data;
      
      // Extract token from response
      const token = userResponse.token;
      const userId = userResponse.userId;
      const username = userResponse.username;
      const email = userResponse.email;
      
      if (!token || typeof token !== 'string') {
        throw new Error('Invalid token received from server');
      }
      
      // Store token and user data
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('userId', userId.toString());
      await AsyncStorage.setItem('username', username);
      await AsyncStorage.setItem('email', email);
      
      console.log('✅ Login successful!');
      console.log('Token stored');
      console.log('UserId stored:', userId);
      console.log('Username stored:', username);
      
      return token;
    } catch (error: any) {
      console.error('Login API call failed:', error.message);
      console.error('Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        code: error.code,
      });
      
      // Provide more helpful error messages
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        throw new Error('Cannot connect to server. Please check:\n1. Backend is running\n2. IP address is correct\n3. Phone and computer on same WiFi');
      } else if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
        throw new Error('Connection timeout. Server took too long to respond.');
      } else if (error.code === 'ERR_NETWORK') {
        throw new Error('Network error. Please check:\n1. Backend is accessible\n2. You are connected to WiFi\n3. Try: http://10.233.186.165:8080/ in phone browser');
      } else if (error.response?.status === 401) {
        throw new Error('Invalid username or password');
      } else if (error.response?.status === 404) {
        throw new Error('Login endpoint not found. Check backend is running.');
      } else if (error.response?.status === 500) {
        throw new Error('Server error. Check backend logs.');
      }
      
      throw error;
    }
  },

  logout: async (): Promise<void> => {
    await AsyncStorage.multiRemove(['token', 'userId', 'username', 'email', 'userData']);
    console.log('User logged out, storage cleared');
  },

  isAuthenticated: async (): Promise<boolean> => {
    try {
      const token = await AsyncStorage.getItem('token');
      return !!token;
    } catch (e) {
      return false;
    }
  },

  getUserId: async (): Promise<string | null> => {
    return await AsyncStorage.getItem('userId');
  },
  
  getUsername: async (): Promise<string | null> => {
    return await AsyncStorage.getItem('username');
  },
  
  getEmail: async (): Promise<string | null> => {
    return await AsyncStorage.getItem('email');
  },
};