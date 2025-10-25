import api from '@/lib/api';
import { GroupResponse } from '@/lib/types';

export const groupService = {
  // GET /api/groups - Get all user's groups (requires userId header)
  getAllGroups: async (): Promise<GroupResponse[]> => {
    const { data } = await api.get<GroupResponse[]>('/api/groups');
    return data;
  },

  // GET /api/groups/{groupId} - Get group details
  getGroupDetails: async (groupId: number): Promise<GroupResponse> => {
    const { data } = await api.get<GroupResponse>(`/api/groups/${groupId}`);
    return data;
  },

  // POST /api/groups - Create new group (requires userId header)
  createGroup: async (groupData: { name: string }): Promise<GroupResponse> => {
    const { data } = await api.post<GroupResponse>('/api/groups', groupData);
    return data;
  },
  
  // POST /api/groups/{groupId}/members - Add member by email
  addMember: async (groupId: number, email: string): Promise<string> => {
    const { data } = await api.post<string>(
      `/api/groups/${groupId}/members`,
      { email }
    );
    return data;
  },
  
  // DELETE /api/groups/{groupId}/members/{userId} - Remove member
  removeMember: async (groupId: number, userId: number): Promise<string> => {
    const { data } = await api.delete<string>(
      `/api/groups/${groupId}/members/${userId}`
    );
    return data;
  },

  // DELETE /api/groups/{groupId} - Delete group
  deleteGroup: async (groupId: number): Promise<string> => {
    const { data } = await api.delete<string>(`/api/groups/${groupId}`);
    return data;
  },
};