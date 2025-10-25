

export interface GroupResponse {
  id: number;
  name: string;
  memberCount: number;
  ownerName: string;
  ownerId: number;
  members: Array<{
    userId: number;
    username: string;
    email: string;
  }>;
}

export interface LocationResponse {
  id: number;
  userId: number;
  username: string;
  latitude: number;
  longitude: number;
}

export interface MidpointResponse {
  latitude: number;
  longitude: number;
  totalLocations: number;
}

export interface VenueResponse {
  id: number;
  foursquareId: string;
  name: string;
  address: string;
  category: string;
  rating?: number;
  voteCount: number;
}

export interface VoteResponse {
  id: number;
  userId: number;
  venueId: number;
  venueName: String;
}