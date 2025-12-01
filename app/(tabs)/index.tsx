import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Animated,
  Easing,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// Position par défaut : Ouagadougou, Burkina Faso
const DEFAULT_LOCATION = {
  latitude: 12.3714,
  longitude: -1.5197,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export default function HomeScreen() {
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTime, setSearchTime] = useState(0);

  // Animation pour le radar
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setLocation({
            latitude: DEFAULT_LOCATION.latitude,
            longitude: DEFAULT_LOCATION.longitude,
          });
          setIsLoading(false);
          return;
        }

        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setLocation({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        });
      } catch (error) {
        console.log('Erreur de localisation, utilisation position par défaut');
        setLocation({
          latitude: DEFAULT_LOCATION.latitude,
          longitude: DEFAULT_LOCATION.longitude,
        });
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // Animation du radar quand on recherche
  useEffect(() => {
    if (isSearching) {
      // Animation de pulsation
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 1000,
            easing: Easing.ease,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            easing: Easing.ease,
            useNativeDriver: true,
          }),
        ])
      );

      // Animation de rotation
      const rotate = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );

      pulse.start();
      rotate.start();

      return () => {
        pulse.stop();
        rotate.stop();
      };
    } else {
      pulseAnim.setValue(1);
      rotateAnim.setValue(0);
    }
  }, [isSearching]);

  // Timer pour le temps de recherche (continue même si modal masquée)
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isOnline) {
      interval = setInterval(() => {
        setSearchTime((prev) => prev + 1);
      }, 1000);
    } else {
      setSearchTime(0);
    }
    return () => clearInterval(interval);
  }, [isOnline]);

  const toggleOnlineStatus = () => {
    if (!isOnline) {
      // Commencer le shift - ouvrir la modal de recherche
      setIsOnline(true);
      setIsSearching(true);
    } else {
      // Terminer le shift
      setIsOnline(false);
      setIsSearching(false);
    }
  };

  const stopSearching = () => {
    setIsSearching(false);
  };

  const centerOnLocation = async () => {
    try {
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    } catch (error) {
      console.log('Impossible de récupérer la position');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Bonjour, Livreur</Text>
          <View style={[styles.statusBadge, isOnline ? styles.statusOnline : styles.statusOffline]}>
            <View style={[styles.statusDot, isOnline ? styles.dotOnline : styles.dotOffline]} />
            <Text style={[styles.statusText, isOnline ? styles.textOnline : styles.textOffline]}>
              {isOnline ? 'En ligne' : 'Hors ligne'}
            </Text>
          </View>
        </View>
      </View>

      {/* Map */}
      {!isLoading && location ? (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          showsUserLocation={true}
          showsMyLocationButton={false}
        >
          <Marker
            coordinate={{
              latitude: location.latitude,
              longitude: location.longitude,
            }}
            title="Ma position"
          >
            <View style={styles.markerContainer}>
              <Ionicons name="navigate" size={24} color="#0a7ea4" />
            </View>
          </Marker>
        </MapView>
      ) : (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0a7ea4" />
          <Text style={styles.loadingText}>Chargement de la carte...</Text>
        </View>
      )}

      {/* Floating Controls */}
      <View style={styles.floatingControls}>
        <TouchableOpacity style={styles.locationButton} onPress={centerOnLocation}>
          <Ionicons name="locate" size={24} color="#0a7ea4" />
        </TouchableOpacity>
      </View>

      {/* Bottom Card */}
      <View style={styles.bottomCard}>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>Livraisons</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>0 FCFA</Text>
            <Text style={styles.statLabel}>Gains du jour</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>0 km</Text>
            <Text style={styles.statLabel}>Distance</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.toggleButton, isOnline ? styles.toggleOffline : styles.toggleOnline]}
          onPress={toggleOnlineStatus}
        >
          <Ionicons
            name={isOnline ? 'power' : 'power'}
            size={24}
            color="#fff"
          />
          <Text style={styles.toggleButtonText}>
            {isOnline ? 'Terminer le shift' : 'Commencer le shift'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal de recherche de commande */}
      <Modal
        visible={isSearching}
        animationType="slide"
        transparent={true}
        onRequestClose={stopSearching}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.searchModal}>
            {/* Bouton fermer */}
            <TouchableOpacity style={styles.minimizeButton} onPress={stopSearching}>
              <Ionicons name="chevron-down" size={24} color="#687076" />
            </TouchableOpacity>

            {/* Animation radar */}
            <View style={styles.radarContainer}>
              <Animated.View
                style={[
                  styles.radarPulse,
                  {
                    transform: [{ scale: pulseAnim }],
                    opacity: pulseAnim.interpolate({
                      inputRange: [1, 1.3],
                      outputRange: [0.6, 0],
                    }),
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.radarCircle,
                  { transform: [{ rotate: spin }] },
                ]}
              >
                <View style={styles.radarLine} />
              </Animated.View>
              <View style={styles.radarCenter}>
                <Ionicons name="bicycle" size={32} color="#0a7ea4" />
              </View>
            </View>

            <Text style={styles.searchTitle}>Recherche de commandes...</Text>
            <Text style={styles.searchSubtitle}>
              Nous recherchons des commandes à proximité
            </Text>

            {/* Timer */}
            <View style={styles.timerContainer}>
              <Ionicons name="time-outline" size={20} color="#687076" />
              <Text style={styles.timerText}>{formatTime(searchTime)}</Text>
            </View>

            {/* Zone de recherche */}
            <View style={styles.searchInfoContainer}>
              <View style={styles.searchInfoItem}>
                <Ionicons name="location-outline" size={20} color="#0a7ea4" />
                <Text style={styles.searchInfoText}>Zone: Ouagadougou Centre</Text>
              </View>
              <View style={styles.searchInfoItem}>
                <Ionicons name="radio-outline" size={20} color="#0a7ea4" />
                <Text style={styles.searchInfoText}>Rayon: 5 km</Text>
              </View>
            </View>

            {/* Conseils */}
            <View style={styles.tipsContainer}>
              <Text style={styles.tipsTitle}>Conseils</Text>
              <Text style={styles.tipsText}>
                • Restez dans une zone à forte demande{'\n'}
                • Les heures de pointe: 11h-14h et 18h-21h{'\n'}
                • Gardez votre téléphone chargé
              </Text>
            </View>

            {/* Bouton masquer */}
            <TouchableOpacity style={styles.hideButton} onPress={stopSearching}>
              <Ionicons name="eye-off-outline" size={24} color="#0a7ea4" />
              <Text style={styles.hideButtonText}>Masquer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Mini indicateur quand la modal est fermée mais toujours en recherche */}
      {isOnline && !isSearching && (
        <TouchableOpacity
          style={styles.miniSearchIndicator}
          onPress={() => setIsSearching(true)}
        >
          <ActivityIndicator size="small" color="#fff" />
          <Text style={styles.miniSearchText}>Recherche en cours...</Text>
          <Ionicons name="chevron-up" size={20} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#11181C',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusOnline: {
    backgroundColor: '#e8f5e9',
  },
  statusOffline: {
    backgroundColor: '#ffebee',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  dotOnline: {
    backgroundColor: '#4CAF50',
  },
  dotOffline: {
    backgroundColor: '#e53935',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  textOnline: {
    color: '#4CAF50',
  },
  textOffline: {
    color: '#e53935',
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#687076',
  },
  markerContainer: {
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#0a7ea4',
  },
  floatingControls: {
    position: 'absolute',
    right: 20,
    top: 130,
    zIndex: 10,
  },
  locationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  bottomCard: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#11181C',
  },
  statLabel: {
    fontSize: 12,
    color: '#687076',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
  },
  toggleOnline: {
    backgroundColor: '#4CAF50',
  },
  toggleOffline: {
    backgroundColor: '#e53935',
  },
  toggleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  searchModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: 'center',
    minHeight: '70%',
  },
  minimizeButton: {
    position: 'absolute',
    top: 12,
    right: 20,
    padding: 8,
  },
  radarContainer: {
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 24,
  },
  radarPulse: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#0a7ea4',
  },
  radarCircle: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#0a7ea4',
    borderStyle: 'dashed',
  },
  radarLine: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 60,
    height: 3,
    backgroundColor: '#0a7ea4',
    marginTop: -1.5,
  },
  radarCenter: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#e8f4f8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#11181C',
    marginBottom: 8,
  },
  searchSubtitle: {
    fontSize: 14,
    color: '#687076',
    textAlign: 'center',
    marginBottom: 20,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
    marginBottom: 24,
  },
  timerText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#11181C',
  },
  searchInfoContainer: {
    width: '100%',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  searchInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInfoText: {
    fontSize: 14,
    color: '#11181C',
  },
  tipsContainer: {
    width: '100%',
    backgroundColor: '#fff8e1',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF9800',
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 13,
    color: '#6d6d6d',
    lineHeight: 20,
  },
  hideButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f4f8',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
    width: '100%',
  },
  hideButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0a7ea4',
  },
  // Mini indicateur
  miniSearchIndicator: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: '#0a7ea4',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    zIndex: 10,
  },
  miniSearchText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
});
