import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';

// Données du profil simulées
const DRIVER_PROFILE = {
  id: 'DRV-2024-001',
  firstName: 'Abdoul',
  lastName: 'Ouedraogo',
  phone: '+226 70 12 34 56',
  email: 'abdoul.ouedraogo@email.com',
  vehicleType: 'Moto',
  vehiclePlate: '11 A 1234 BF',
  rating: 4.8,
  totalDeliveries: 156,
  memberSince: 'Janvier 2024',
  status: 'verified',
};

export default function ProfileScreen() {
  const router = useRouter();
  const [showQRCode, setShowQRCode] = useState(false);

  const handleLogout = () => {
    // TODO: Implémenter la déconnexion
    router.replace('/(auth)/welcome');
  };

  const qrCodeData = JSON.stringify({
    driverId: DRIVER_PROFILE.id,
    name: `${DRIVER_PROFILE.firstName} ${DRIVER_PROFILE.lastName}`,
    phone: DRIVER_PROFILE.phone,
    vehiclePlate: DRIVER_PROFILE.vehiclePlate,
  });

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.profileImageContainer}>
            <View style={styles.profileImage}>
              <Ionicons name="person" size={48} color="#fff" />
            </View>
            {DRIVER_PROFILE.status === 'verified' && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              </View>
            )}
          </View>
          <Text style={styles.name}>
            {DRIVER_PROFILE.firstName} {DRIVER_PROFILE.lastName}
          </Text>
          <Text style={styles.driverId}>ID: {DRIVER_PROFILE.id}</Text>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={18} color="#FFD700" />
            <Text style={styles.ratingText}>{DRIVER_PROFILE.rating}</Text>
            <Text style={styles.deliveriesText}>
              • {DRIVER_PROFILE.totalDeliveries} livraisons
            </Text>
          </View>
        </View>

        {/* QR Code Section */}
        <TouchableOpacity
          style={styles.qrCodeSection}
          onPress={() => setShowQRCode(!showQRCode)}
        >
          <View style={styles.qrCodeHeader}>
            <View style={styles.qrCodeTitleContainer}>
              <Ionicons name="qr-code-outline" size={24} color="#0a7ea4" />
              <Text style={styles.qrCodeTitle}>Mon QR Code</Text>
            </View>
            <Ionicons
              name={showQRCode ? 'chevron-up' : 'chevron-down'}
              size={24}
              color="#687076"
            />
          </View>
          {showQRCode && (
            <View style={styles.qrCodeContainer}>
              <QRCode
                value={qrCodeData}
                size={200}
                backgroundColor="#fff"
                color="#11181C"
              />
              <Text style={styles.qrCodeHint}>
                Présentez ce code pour confirmer votre identité
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Info Sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations personnelles</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={20} color="#687076" />
              <Text style={styles.infoLabel}>Téléphone</Text>
              <Text style={styles.infoValue}>{DRIVER_PROFILE.phone}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Ionicons name="mail-outline" size={20} color="#687076" />
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{DRIVER_PROFILE.email}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={20} color="#687076" />
              <Text style={styles.infoLabel}>Membre depuis</Text>
              <Text style={styles.infoValue}>{DRIVER_PROFILE.memberSince}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Véhicule</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="speedometer-outline" size={20} color="#687076" />
              <Text style={styles.infoLabel}>Type</Text>
              <Text style={styles.infoValue}>{DRIVER_PROFILE.vehicleType}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Ionicons name="card-outline" size={20} color="#687076" />
              <Text style={styles.infoLabel}>Plaque</Text>
              <Text style={styles.infoValue}>{DRIVER_PROFILE.vehiclePlate}</Text>
            </View>
          </View>
        </View>

        {/* Menu Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Paramètres</Text>
          <View style={styles.menuCard}>
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="document-text-outline" size={22} color="#11181C" />
              <Text style={styles.menuItemText}>Mes documents</Text>
              <Ionicons name="chevron-forward" size={20} color="#687076" />
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="wallet-outline" size={22} color="#11181C" />
              <Text style={styles.menuItemText}>Historique des paiements</Text>
              <Ionicons name="chevron-forward" size={20} color="#687076" />
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="notifications-outline" size={22} color="#11181C" />
              <Text style={styles.menuItemText}>Notifications</Text>
              <Ionicons name="chevron-forward" size={20} color="#687076" />
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="help-circle-outline" size={22} color="#11181C" />
              <Text style={styles.menuItemText}>Aide & Support</Text>
              <Ionicons name="chevron-forward" size={20} color="#687076" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="#e53935" />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingBottom: 24,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#0a7ea4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#11181C',
  },
  driverId: {
    fontSize: 14,
    color: '#687076',
    marginTop: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 4,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#11181C',
  },
  deliveriesText: {
    fontSize: 14,
    color: '#687076',
    marginLeft: 8,
  },
  qrCodeSection: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 16,
    padding: 16,
  },
  qrCodeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qrCodeTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  qrCodeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#11181C',
  },
  qrCodeContainer: {
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  qrCodeHint: {
    fontSize: 12,
    color: '#687076',
    marginTop: 12,
    textAlign: 'center',
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#687076',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    flex: 1,
    fontSize: 14,
    color: '#687076',
    marginLeft: 12,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#11181C',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 4,
  },
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  menuItemText: {
    flex: 1,
    fontSize: 15,
    color: '#11181C',
    marginLeft: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 24,
    padding: 16,
    backgroundColor: '#ffebee',
    borderRadius: 12,
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e53935',
  },
  bottomPadding: {
    height: 120,
  },
});
