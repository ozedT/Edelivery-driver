import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const VEHICLE_TYPES = [
  { id: 'moto', label: 'Moto', icon: 'speedometer-outline', description: 'Deux roues motorisé' },
  { id: 'tricycle', label: 'Tricycle', icon: 'triangle-outline', description: 'Trois roues motorisé' },
  { id: 'voiture', label: 'Voiture', icon: 'car-sport-outline', description: 'Véhicule léger' },
  { id: 'minibus', label: 'Mini Bus', icon: 'bus-outline', description: 'Transport collectif' },
  { id: 'poids_lourds', label: 'Poids Lourds', icon: 'cube-outline', description: 'Camion / Semi-remorque' },
];

const ID_TYPES = [
  { id: 'permis', label: 'Permis de conduire' },
  { id: 'cnib', label: 'CNIB (Carte Nationale d\'Identité)' },
  { id: 'passeport', label: 'Passeport' },
];

export default function RegisterLicenseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [formData, setFormData] = useState({
    idType: '',
    idNumber: '',
    idExpiryDate: '',
    vehicleType: '',
    vehicleBrand: '',
    vehicleModel: '',
    vehicleYear: '',
    vehiclePlate: '',
  });

  const updateField = (field: string, value: string) => {
    if (field === 'idExpiryDate') {
      value = value.replace(/\D/g, '');
      if (value.length > 2) value = value.slice(0, 2) + '/' + value.slice(2);
      if (value.length > 5) value = value.slice(0, 5) + '/' + value.slice(5, 9);
    }
    if (field === 'vehicleYear') {
      value = value.replace(/\D/g, '').slice(0, 4);
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isFormValid =
    formData.idType !== '' &&
    formData.idNumber.length >= 5 &&
    formData.idExpiryDate.length === 10 &&
    formData.vehicleType !== '' &&
    formData.vehicleBrand.length >= 2 &&
    formData.vehicleModel.length >= 1 &&
    formData.vehicleYear.length === 4 &&
    formData.vehiclePlate.length >= 3;

  const handleContinue = () => {
    if (isFormValid) {
      router.push({
        pathname: '/(auth)/register-experience',
        params: {
          ...params,
          ...formData,
        },
      });
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>← Retour</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.logo}>eDelivery</Text>
          <View style={styles.stepsContainer}>
            <View style={[styles.stepDot, styles.stepCompleted]} />
            <View style={[styles.stepLine, styles.stepLineCompleted]} />
            <View style={[styles.stepDot, styles.stepActive]} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
          </View>
          <Text style={styles.stepText}>Étape 2/4 - Identité & Véhicule</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>Pièce d'identité</Text>
          <Text style={styles.description}>
            Sélectionnez votre type de pièce d'identité
          </Text>

          <View style={styles.idTypeContainer}>
            {ID_TYPES.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.idTypeButton,
                  formData.idType === type.id && styles.idTypeButtonSelected,
                ]}
                onPress={() => updateField('idType', type.id)}
              >
                <Text
                  style={[
                    styles.idTypeText,
                    formData.idType === type.id && styles.idTypeTextSelected,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Numéro de la pièce</Text>
              <TextInput
                style={styles.input}
                placeholder="B12345678"
                placeholderTextColor="#999"
                value={formData.idNumber}
                onChangeText={(text) => updateField('idNumber', text)}
                autoCapitalize="characters"
              />
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Date d'expiration</Text>
              <TextInput
                style={styles.input}
                placeholder="JJ/MM/AAAA"
                placeholderTextColor="#999"
                value={formData.idExpiryDate}
                onChangeText={(text) => updateField('idExpiryDate', text)}
                keyboardType="number-pad"
                maxLength={10}
              />
            </View>
          </View>

          <Text style={styles.sectionTitle}>Type de véhicule</Text>
          <Text style={styles.description}>
            Sélectionnez le type de véhicule que vous utiliserez
          </Text>

          <View style={styles.vehicleGrid}>
            {VEHICLE_TYPES.map((vehicle) => (
              <TouchableOpacity
                key={vehicle.id}
                style={[
                  styles.vehicleCard,
                  formData.vehicleType === vehicle.id && styles.vehicleCardSelected,
                ]}
                onPress={() => updateField('vehicleType', vehicle.id)}
              >
                <Ionicons
                  name={vehicle.icon as any}
                  size={32}
                  color={formData.vehicleType === vehicle.id ? '#0a7ea4' : '#687076'}
                />
                <Text
                  style={[
                    styles.vehicleLabel,
                    formData.vehicleType === vehicle.id && styles.vehicleLabelSelected,
                  ]}
                >
                  {vehicle.label}
                </Text>
                <Text style={styles.vehicleDescription}>{vehicle.description}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Informations du véhicule</Text>

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Marque</Text>
              <TextInput
                style={styles.input}
                placeholder="Toyota"
                placeholderTextColor="#999"
                value={formData.vehicleBrand}
                onChangeText={(text) => updateField('vehicleBrand', text)}
              />
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Modèle</Text>
              <TextInput
                style={styles.input}
                placeholder="Hilux"
                placeholderTextColor="#999"
                value={formData.vehicleModel}
                onChangeText={(text) => updateField('vehicleModel', text)}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Année</Text>
              <TextInput
                style={styles.input}
                placeholder="2020"
                placeholderTextColor="#999"
                value={formData.vehicleYear}
                onChangeText={(text) => updateField('vehicleYear', text)}
                keyboardType="number-pad"
                maxLength={4}
              />
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Plaque d'immatriculation</Text>
              <TextInput
                style={styles.input}
                placeholder="11 A 1234 BF"
                placeholderTextColor="#999"
                value={formData.vehiclePlate}
                onChangeText={(text) => updateField('vehiclePlate', text)}
                autoCapitalize="characters"
              />
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.continueButton,
              !isFormValid && styles.continueButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!isFormValid}
          >
            <Text style={styles.continueButtonText}>Continuer</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  backButton: {
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  backButtonText: {
    fontSize: 16,
    color: '#0a7ea4',
    fontWeight: '500',
  },
  header: {
    paddingTop: 20,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  logo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0a7ea4',
  },
  stepsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e0e0e0',
  },
  stepActive: {
    backgroundColor: '#0a7ea4',
  },
  stepCompleted: {
    backgroundColor: '#4CAF50',
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: '#e0e0e0',
  },
  stepLineCompleted: {
    backgroundColor: '#4CAF50',
  },
  stepText: {
    fontSize: 14,
    color: '#687076',
    marginTop: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#11181C',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#11181C',
    marginTop: 24,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#687076',
    lineHeight: 20,
    marginBottom: 16,
  },
  idTypeContainer: {
    gap: 8,
    marginBottom: 20,
  },
  idTypeButton: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  idTypeButtonSelected: {
    borderColor: '#0a7ea4',
    backgroundColor: '#e8f4f8',
  },
  idTypeText: {
    fontSize: 15,
    color: '#11181C',
    textAlign: 'center',
  },
  idTypeTextSelected: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  halfInput: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#11181C',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#11181C',
  },
  vehicleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  vehicleCard: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  vehicleCardSelected: {
    borderColor: '#0a7ea4',
    backgroundColor: '#e8f4f8',
  },
  vehicleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#11181C',
    marginTop: 8,
  },
  vehicleLabelSelected: {
    color: '#0a7ea4',
  },
  vehicleDescription: {
    fontSize: 12,
    color: '#687076',
    marginTop: 4,
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: '#0a7ea4',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  continueButtonDisabled: {
    backgroundColor: '#ccc',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
