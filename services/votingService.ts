import api from '@/lib/api';
import { VoteResponse } from '@/lib/types';

export const votingService = {
  // POST /api/venues/{venueId}/vote - Vote for a venue (requires userId header)
  voteForVenue: async (venueId: number): Promise<VoteResponse> => {
    const { data } = await api.post<VoteResponse>(
      `/api/venues/${venueId}/vote`
    );
    return data;
  },

  // GET /api/groups/{groupId}/votes - Get all group votes
  getGroupVotes: async (groupId: number): Promise<VoteResponse[]> => {
    const { data } = await api.get<VoteResponse[]>(
      `/api/groups/${groupId}/votes`
    );
    return data;
  },

  // DELETE /api/votes/{voteId} - Delete a specific vote (requires userId header)
  deleteVote: async (voteId: number): Promise<string> => {
    const { data } = await api.delete<string>(`/api/votes/${voteId}`);
    return data;
  },

  // DELETE /api/groups/{groupId}/votes - Clear all votes for a group (requires userId header)
  clearAllVotes: async (groupId: number): Promise<string> => {
    const { data } = await api.delete<string>(
      `/api/groups/${groupId}/votes`
    );
    return data;
  },
};