import { VenueResponse, VoteResponse } from '@/lib/types';
import { midpointService } from '@/services/midpointService';
import { votingService } from '@/services/votingService';
import { MaterialIcons as Icon } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const VenuesScreen: React.FC = () => {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();

  const [venues, setVenues] = useState<VenueResponse[]>([]);
  const [votes, setVotes] = useState<VoteResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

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

      const [venueData, voteData] = await Promise.all([
        midpointService.getGroupVenues(Number.parseInt(groupId)),
        votingService.getGroupVotes(Number.parseInt(groupId)),
      ]);

      setVenues(venueData.sort((a, b) => b.voteCount - a.voteCount));
      setVotes(voteData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load venues');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleRefreshVenues = async (category: string = 'restaurant') => {
    if (!groupId) return;
    Alert.alert(
      'Refresh Venues',
      'This will fetch new venue suggestions. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Refresh',
          onPress: async () => {
            setLoading(true);
            try {
              const newVenues = await midpointService.refreshVenues(
                Number.parseInt(groupId),
                category,
                5000 // 5km radius
              );
              setVenues(newVenues.sort((a, b) => b.voteCount - a.voteCount));
              Alert.alert('Success', 'Venues refreshed!');
            } catch (error) {
              Alert.alert('Error', 'Failed to refresh venues');
              console.error(error);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleVote = async (venueId: number) => {
  try {
    // Check if user already has a vote in this group
    const existingVote = votes.find(
      (vote) => vote.userId.toString() === currentUserId
    );

    if (existingVote && existingVote.venueId !== venueId) {
      // User is changing their vote
      Alert.alert(
        'Change Vote',
        `You already voted for "${existingVote.venueName}". Do you want to change your vote to this venue?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Change Vote',
            onPress: async () => {
              try {
                await votingService.voteForVenue(venueId);
                Alert.alert('Success', 'Vote changed!');
                loadData();
              } catch (error: any) {
                Alert.alert('Error', error.response?.data || 'Failed to change vote');
              }
            },
          },
        ]
      );
    } else {
      // New vote
      await votingService.voteForVenue(venueId);
      Alert.alert('Success', 'Vote recorded!');
      loadData();
    }
  } catch (error: any) {
    Alert.alert('Error', error.response?.data || 'Failed to vote');
  }
};

  const handleDeleteVote = async (voteId: number) => {
    try {
      await votingService.deleteVote(voteId);
      Alert.alert('Success', 'Vote removed!');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to remove vote');
      console.error(error);
    }
  };

  const getUserVoteForVenue = (venueId: number): VoteResponse | undefined => {
    return votes.find(
      (vote) =>
        vote.venueId === venueId && vote.userId.toString() === currentUserId
    );
  };

  const renderVenueItem = ({ item }: { item: VenueResponse }) => {
    const userVote = getUserVoteForVenue(item.id);
    const hasVoted = !!userVote;

    return (
      <View style={styles.venueCard}>
        <View style={styles.venueHeader}>
          <View style={styles.venueIcon}>
            <Icon name="restaurant" size={24} color="#2196F3" />
          </View>
          <View style={styles.venueInfo}>
            <Text style={styles.venueName}>{item.name}</Text>
            <Text style={styles.venueAddress}>{item.address}</Text>
            <View style={styles.venueStats}>
              <View style={styles.statItem}>
                <Icon name="star" size={16} color="#FFA726" />
                <Text style={styles.statText}>
                  {item.rating?.toFixed(1) || 'N/A'}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Icon name="category" size={16} color="#666" />
                <Text style={styles.statText}>{item.category}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.voteSection}>
          <View style={styles.voteCount}>
            <Icon name="thumb-up" size={20} color="#2196F3" />
            <Text style={styles.voteCountText}>
              {item.voteCount} {item.voteCount === 1 ? 'vote' : 'votes'}
            </Text>
          </View>

          {hasVoted ? (
            <TouchableOpacity
              style={[styles.voteButton, styles.votedButton]}
              onPress={() => handleDeleteVote(userVote!.id)}
            >
              <Icon name="check-circle" size={20} color="#4CAF50" />
              <Text style={styles.votedButtonText}>Voted</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.voteButton}
              onPress={() => handleVote(item.id)}
            >
              <Icon name="thumb-up-alt" size={20} color="#fff" />
              <Text style={styles.voteButtonText}>Vote</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header is now managed by the layout, but you can keep this
          as a sub-header if you want. For now, I'll comment it out. */}
      {/* <View style={styles.header}>
        <Text style={styles.headerTitle}>Venue Suggestions</Text>
        <TouchableOpacity
          style={styles.refreshIconButton}
          onPress={() => handleRefreshVenues()}
        >
          <Icon name="refresh" size={24} color="#2196F3" />
        </TouchableOpacity>
      </View> */}

      {venues.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="restaurant-menu" size={80} color="#ccc" />
          <Text style={styles.emptyText}>No venues found</Text>
          <Text style={styles.emptySubtext}>
            Try refreshing, or ensure members have shared locations.
          </Text>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => handleRefreshVenues()}
          >
            <Text style={styles.refreshButtonText}>Find Venues</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={venues}
          renderItem={renderVenueItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      {venues.length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.footerText}>🎯 Venues ranked by votes</Text>
        </View>
      )}
    </View>
  );
};

// ... (Your styles remain exactly the same)
// I've removed the .header style as it's now handled by the layout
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
  listContent: {
    padding: 15,
  },
  venueCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  venueHeader: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  venueIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  venueInfo: {
    flex: 1,
  },
  venueName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  venueAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  venueStats: {
    flexDirection: 'row',
    gap: 15,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: '#666',
  },
  voteSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  voteCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  voteCountText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  voteButton: {
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  voteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  votedButton: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  votedButtonText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
    textAlign: 'center',
  },
  refreshButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 20,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#666',
  },
});

export default VenuesScreen;