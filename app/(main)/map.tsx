import { LocationResponse, MidpointResponse } from '@/lib/types';
import { locationService } from '@/services/locationService';
import { midpointService } from '@/services/midpointService';
import { MaterialIcons as Icon } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Circle, Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const MapScreen: React.FC = () => {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();

  const [locations, setLocations] = useState<LocationResponse[]>([]);
  const [midpoint, setMidpoint] = useState<MidpointResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  useEffect(() => {
    if (groupId) {
      loadData();
    }
  }, [groupId]);

  const loadData = async () => {
    if (!groupId) return;
    try {
      const [locationData, midpointData] = await Promise.all([
        locationService.getGroupLocations(groupId),
        midpointService.calculateMidpoint(groupId),
      ]);

      setLocations(locationData);
      setMidpoint(midpointData);

      if (midpointData && locationData.length > 0) {
        // Calculate region to fit all markers
        const lats = locationData.map((loc) => Number(loc.latitude));
        const lngs = locationData.map((loc) => Number(loc.longitude));

        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);

        const latDelta = (maxLat - minLat) * 1.5 || 0.0922;
        const lngDelta = (maxLng - minLng) * 1.5 || 0.0421;

        setRegion({
          latitude: Number(midpointData.latitude),
          longitude: Number(midpointData.longitude),
          latitudeDelta: Math.max(latDelta, 0.05),
          longitudeDelta: Math.max(lngDelta, 0.05),
        });
      } else if (midpointData) {
        // Only midpoint, center on it
        setRegion({
          latitude: Number(midpointData.latitude),
          longitude: Number(midpointData.longitude),
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load map data');
      console.log(error);
    } finally {
      setLoading(false);
    }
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
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={region}
        showsUserLocation={true}
      >
        {/* User locations */}
        {locations.map((location) => (
          <Marker
            key={location.id}
            coordinate={{
              latitude: Number(location.latitude),
              longitude: Number(location.longitude),
            }}
            title={location.username}
            pinColor="blue"
          />
        ))}

        {/* Midpoint marker */}
        {midpoint && (
          <>
            <Marker
              coordinate={{
                latitude: Number(midpoint.latitude),
                longitude: Number(midpoint.longitude),
              }}
              title="Midpoint"
              description="The perfect meeting spot"
            >
              <View style={styles.midpointMarker}>
                <Icon name="place" size={40} color="#f44336" />
              </View>
            </Marker>

            {/* Circle around midpoint */}
            <Circle
              center={{
                latitude: Number(midpoint.latitude),
                longitude: Number(midpoint.longitude),
              }}
              radius={1000} // 1km radius
              strokeColor="rgba(244, 67, 54, 0.5)"
              fillColor="rgba(244, 67, 54, 0.1)"
            />
          </>
        )}
      </MapView>

      {/* Info card */}
      {midpoint && (
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Icon name="place" size={24} color="#f44336" />
            <Text style={styles.infoTitle}>Midpoint Location</Text>
          </View>
          <Text style={styles.infoText}>
            Based on {midpoint.totalLocations} shared locations
          </Text>
          <Text style={styles.coords}>
            {Number(midpoint.latitude).toFixed(6)},{' '}
            {Number(midpoint.longitude).toFixed(6)}
          </Text>
          <Text style={styles.hint}>
            This is the optimal meeting point for your group!
          </Text>
        </View>
      )}

      {/* Refresh button */}
      <TouchableOpacity style={styles.refreshButton} onPress={loadData}>
        <Icon name="refresh" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    flex: 1,
  },
  midpointMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCard: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  coords: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'monospace',
    marginBottom: 10,
  },
  hint: {
    fontSize: 12,
    color: '#2196F3',
    fontStyle: 'italic',
  },
  refreshButton: {
    position: 'absolute',
    top: 20, // This might need adjustment based on header height
    right: 20,
    backgroundColor: '#2196F3',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});

export default MapScreen;