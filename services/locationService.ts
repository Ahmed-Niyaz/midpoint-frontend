import api from '@/lib/api';
import { LocationResponse } from '@/lib/types';
import * as Location from 'expo-location';

export const locationService = {
  // Request location permissions
  requestPermissions: async (): Promise<boolean> => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  },

  // Get current device location (returns dummy data for now)
  getCurrentLocation: async (): Promise<{ latitude: number; longitude: number }> => {
    // Dummy coordinates for testing (Delhi area)
    const dummyLocations = [
      { latitude: 28.6139, longitude: 77.2090 }, // New Delhi
      { latitude: 28.7041, longitude: 77.1025 }, // North Delhi
      { latitude: 28.5355, longitude: 77.3910 }, // Noida
      { latitude: 28.4595, longitude: 77.0266 }, // Gurugram
    ];
    
    const randomLocation = dummyLocations[Math.floor(Math.random() * dummyLocations.length)];
    console.log('Using dummy location:', randomLocation);
    
    return randomLocation;
    
    /* 
    // Uncomment this when you want to use real GPS location:
    const hasPermission = await locationService.requestPermissions();
    
    if (!hasPermission) {
      throw new Error('Location permission denied');
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
    */
  },

  // GET /api/groups/{groupId}/locations - Get all group locations
  getGroupLocations: async (groupId: number): Promise<LocationResponse[]> => {
    const { data } = await api.get<LocationResponse[]>(
      `/api/groups/${groupId}/locations`
    );
    return data;
  },

  // POST /api/groups/{groupId}/location - Share user's location (requires userId header)
  shareLocation: async (
    groupId: number, 
    location: { latitude: number; longitude: number }
  ): Promise<LocationResponse> => {
    const { data } = await api.post<LocationResponse>(
      `/api/groups/${groupId}/location`,
      location
    );
    return data;
  },
  
  // DELETE /api/groups/{groupId}/locations - Delete user's location (requires userId header)
  deleteMyLocation: async (groupId: number): Promise<string> => {
    const { data } = await api.delete<string>(
      `/api/groups/${groupId}/locations`
    );
    return data;
  },
};