import { GroupResponse, LocationResponse } from '@/lib/types';
import { groupService } from '@/services/groupService';
import { locationService } from '@/services/locationService';
import { MaterialIcons as Icon } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const GroupDetailsScreen: React.FC = () => {
  const router = useRouter();
  const { groupId } = useLocalSearchParams<{ groupId: string }>();

  const [group, setGroup] = useState<GroupResponse | null>(null);
  const [locations, setLocations] = useState<LocationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [sharingLocation, setSharingLocation] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [addMemberModal, setAddMemberModal] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  useEffect(() => {
    if (groupId) {
      loadData();
    }
  }, [groupId]);

  const loadData = async () => {
    if (!groupId) return;
    
    try {
      const userId = await AsyncStorage.getItem('userId');
      setCurrentUserId(userId);

      // Convert string groupId to number for API calls
      const groupIdNum = parseInt(groupId, 10);

      const [groupData, locationData] = await Promise.all([
        groupService.getGroupDetails(groupIdNum),
        locationService.getGroupLocations(groupIdNum),
      ]);

      setGroup(groupData);
      setLocations(locationData);
    } catch (error) {
      console.error('Failed to load group details:', error);
      Alert.alert('Error', 'Failed to load group details');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleShareLocation = async () => {
    if (!groupId) return;
    setSharingLocation(true);
    
    try {
      // Get dummy location from service
      const coords = await locationService.getCurrentLocation();
      
      // Convert string groupId to number
      const groupIdNum = parseInt(groupId, 10);
      
      await locationService.shareLocation(groupIdNum, coords);
      Alert.alert('Success', 'Location shared successfully!');
      loadData();
    } catch (error) {
      console.error('Failed to share location:', error);
      Alert.alert('Error', 'Failed to share location');
    } finally {
      setSharingLocation(false);
    }
  };

  const handleDeleteLocation = async () => {
    if (!groupId) return;
    
    Alert.alert(
      'Delete Location',
      'Are you sure you want to remove your location?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const groupIdNum = parseInt(groupId, 10);
              await locationService.deleteMyLocation(groupIdNum);
              Alert.alert('Success', 'Location deleted successfully');
              loadData();
            } catch (error) {
              console.error('Failed to delete location:', error);
              Alert.alert('Error', 'Failed to delete location');
            }
          },
        },
      ]
    );
  };

  const handleAddMember = async () => {
    if (!groupId) return;
    if (!memberEmail.trim()) {
      Alert.alert('Error', 'Please enter an email');
      return;
    }

    setAddingMember(true);
    try {
      const groupIdNum = parseInt(groupId, 10);
      await groupService.addMember(groupIdNum, memberEmail);
      Alert.alert('Success', 'Member added successfully!');
      setAddMemberModal(false);
      setMemberEmail('');
      loadData();
    } catch (error: any) {
      console.error('Failed to add member:', error);
      Alert.alert('Error', error.response?.data || 'Failed to add member');
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = (userId: number, username: string) => {
    if (!groupId) return;
    
    Alert.alert(
      'Remove Member',
      `Are you sure you want to remove ${username}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const groupIdNum = parseInt(groupId, 10);
              await groupService.removeMember(groupIdNum, userId);
              Alert.alert('Success', 'Member removed successfully');
              loadData();
            } catch (error) {
              console.error('Failed to remove member:', error);
              Alert.alert('Error', 'Failed to remove member');
            }
          },
        },
      ]
    );
  };

  const handleDeleteGroup = () => {
    if (!groupId) return;
    
    Alert.alert(
      'Delete Group',
      'Are you sure you want to delete this group? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const groupIdNum = parseInt(groupId, 10);
              await groupService.deleteGroup(groupIdNum);
              Alert.alert('Success', 'Group deleted successfully');
              router.back();
            } catch (error) {
              console.error('Failed to delete group:', error);
              Alert.alert('Error', 'Failed to delete group');
            }
          },
        },
      ]
    );
  };

  const userHasSharedLocation = locations.some(
    (loc) => loc.userId.toString() === currentUserId
  );

  const isOwner = group?.ownerId.toString() === currentUserId;

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  if (!group) {
    return (
      <View style={styles.centerContainer}>
        <Text>Group not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.groupName}>{group.name}</Text>
          <Text style={styles.ownerText}>Owner: {group.ownerName}</Text>
        </View>

        {/* Location Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Location Sharing</Text>
            <Text style={styles.badge}>{locations.length} shared</Text>
          </View>

          {userHasSharedLocation ? (
            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={handleDeleteLocation}
            >
              <Icon name="location-off" size={20} color="#fff" />
              <Text style={styles.buttonText}>Remove My Location</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.button}
              onPress={handleShareLocation}
              disabled={sharingLocation}
            >
              {sharingLocation ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Icon name="my-location" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Share My Location</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {locations.length > 0 && (
            <View style={styles.locationsList}>
              {locations.map((loc) => (
                <View key={loc.id} style={styles.locationItem}>
                  <Icon name="person-pin-circle" size={24} color="#2196F3" />
                  <View style={styles.locationInfo}>
                    <Text style={styles.locationName}>{loc.username}</Text>
                    <Text style={styles.locationCoords}>
                      {Number(loc.latitude).toFixed(4)}, {Number(loc.longitude).toFixed(4)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Actions Section */}
        {locations.length >= 2 && (
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={() =>
                router.push({
                  pathname: '/(main)/map',
                  params: { groupId },
                })
              }
            >
              <Icon name="map" size={20} color="#fff" />
              <Text style={styles.buttonText}>View Map & Midpoint</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={() =>
                router.push({
                  pathname: '/(main)/venues',
                  params: { groupId },
                })
              }
            >
              <Icon name="restaurant" size={20} color="#2196F3" />
              <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                Find Venues
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Members Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Members ({group.memberCount})</Text>
            {isOwner && (
              <TouchableOpacity onPress={() => setAddMemberModal(true)}>
                <Icon name="person-add" size={24} color="#2196F3" />
              </TouchableOpacity>
            )}
          </View>

          {group.members.map((member) => (
            <View key={member.userId} style={styles.memberItem}>
              <View style={styles.memberAvatar}>
                <Icon name="person" size={24} color="#2196F3" />
              </View>
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.username}</Text>
                <Text style={styles.memberEmail}>{member.email}</Text>
              </View>
              {isOwner && member.userId !== group.ownerId && (
                <TouchableOpacity
                  onPress={() =>
                    handleRemoveMember(member.userId, member.username)
                  }
                >
                  <Icon name="remove-circle" size={24} color="#f44336" />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Delete Group Button */}
        {isOwner && (
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.button, styles.dangerButton]}
              onPress={handleDeleteGroup}
            >
              <Icon name="delete" size={20} color="#fff" />
              <Text style={styles.buttonText}>Delete Group</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Add Member Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={addMemberModal}
        onRequestClose={() => setAddMemberModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Member</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter email address"
              value={memberEmail}
              onChangeText={setMemberEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!addingMember}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setAddMemberModal(false);
                  setMemberEmail('');
                }}
                disabled={addingMember}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.addButton]}
                onPress={handleAddMember}
                disabled={addingMember}
              >
                {addingMember ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.addButtonText}>Add</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
  },
  groupName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  ownerText: {
    fontSize: 14,
    color: '#E3F2FD',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 10,
    padding: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  badge: {
    backgroundColor: '#E3F2FD',
    color: '#2196F3',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    fontSize: 12,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: '#2196F3',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#2196F3',
  },
  deleteButton: {
    backgroundColor: '#FF9800',
  },
  dangerButton: {
    backgroundColor: '#f44336',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  secondaryButtonText: {
    color: '#2196F3',
  },
  locationsList: {
    marginTop: 10,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  locationInfo: {
    flex: 1,
    marginLeft: 10,
  },
  locationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  locationCoords: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  memberEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    width: '85%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#2196F3',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default GroupDetailsScreen;