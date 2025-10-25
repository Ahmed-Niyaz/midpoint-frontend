import api from '@/lib/api';
import { MidpointResponse, VenueResponse } from '@/lib/types';

export const midpointService = {
  // GET /api/groups/{groupId}/midpoint - Calculate midpoint
  calculateMidpoint: async (groupId: number): Promise<MidpointResponse> => {
    const { data } = await api.get<MidpointResponse>(
      `/api/groups/${groupId}/midpoint`
    );
    return data;
  },

  // GET /api/groups/{groupId}/venues - Get group venues
  getGroupVenues: async (groupId: number): Promise<VenueResponse[]> => {
    const { data } = await api.get<VenueResponse[]>(
      `/api/groups/${groupId}/venues`
    );
    return data;
  },

  // POST /api/groups/{groupId}/venues/refresh?category=X&radius=Y - Refresh venues
  refreshVenues: async (
    groupId: number, 
    category: string = 'restaurant', 
    radius: number = 5000
  ): Promise<VenueResponse[]> => {
    const { data } = await api.post<VenueResponse[]>(
      `/api/groups/${groupId}/venues/refresh`,
      null, // No request body
      {
        params: {
          category,
          radius,
        },
      }
    );
    return data;
  },
};