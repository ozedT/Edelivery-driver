import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

interface DocumentUpload {
  id: string;
  label: string;
  description: string;
  icon: string;
  required: boolean;
  uri?: string;
}

const REQUIRED_DOCUMENTS: DocumentUpload[] = [
  {
    id: 'id_front',
    label: 'Pièce d\'identité (Recto)',
    description: 'CNIB, Permis ou Passeport - Face avant',
    icon: 'card-outline',
    required: true,
  },
  {
    id: 'id_back',
    label: 'Pièce d\'identité (Verso)',
    description: 'CNIB, Permis ou Passeport - Face arrière',
    icon: 'card-outline',
    required: true,
  },
  {
    id: 'vehicle_photo',
    label: 'Photo du véhicule',
    description: 'Photo claire de votre véhicule',
    icon: 'car-outline',
    required: true,
  },
  {
    id: 'vehicle_registration',
    label: 'Carte grise',
    description: 'Certificat d\'immatriculation',
    icon: 'document-text-outline',
    required: true,
  },
  {
    id: 'selfie',
    label: 'Photo de profil (Selfie)',
    description: 'Photo claire de votre visage',
    icon: 'person-circle-outline',
    required: true,
  },
];

export default function RegisterDocumentsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [documents, setDocuments] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<string | null>(null);

  const pickImage = async (docId: string) => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          'Permission requise',
          'Veuillez autoriser l\'accès à la galerie pour téléverser des documents.'
        );
        return;
      }

      setUploading(docId);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setDocuments((prev) => ({
          ...prev,
          [docId]: result.assets[0].uri,
        }));
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger l\'image');
    } finally {
      setUploading(null);
    }
  };

  const takePhoto = async (docId: string) => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          'Permission requise',
          'Veuillez autoriser l\'accès à la caméra pour prendre des photos.'
        );
        return;
      }

      setUploading(docId);

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setDocuments((prev) => ({
          ...prev,
          [docId]: result.assets[0].uri,
        }));
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de prendre la photo');
    } finally {
      setUploading(null);
    }
  };

  const showUploadOptions = (docId: string) => {
    Alert.alert(
      'Téléverser un document',
      'Comment souhaitez-vous ajouter ce document ?',
      [
        { text: 'Prendre une photo', onPress: () => takePhoto(docId) },
        { text: 'Choisir depuis la galerie', onPress: () => pickImage(docId) },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  const removeDocument = (docId: string) => {
    setDocuments((prev) => {
      const newDocs = { ...prev };
      delete newDocs[docId];
      return newDocs;
    });
  };

  const requiredCount = REQUIRED_DOCUMENTS.filter((d) => d.required).length;
  const uploadedCount = REQUIRED_DOCUMENTS.filter(
    (d) => d.required && documents[d.id]
  ).length;
  const isFormValid = uploadedCount === requiredCount;

  const handleSubmit = () => {
    if (isFormValid) {
      // TODO: Envoyer les données au backend
      Alert.alert(
        'Inscription soumise !',
        'Votre demande d\'inscription a été envoyée. Nous examinerons vos documents et vous contacterons dans les 24-48 heures.',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(auth)/welcome'),
          },
        ]
      );
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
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
            <View style={[styles.stepDot, styles.stepCompleted]} />
            <View style={[styles.stepLine, styles.stepLineCompleted]} />
            <View style={[styles.stepDot, styles.stepCompleted]} />
            <View style={[styles.stepLine, styles.stepLineCompleted]} />
            <View style={[styles.stepDot, styles.stepActive]} />
          </View>
          <Text style={styles.stepText}>Étape 4/4 - Documents</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>Téléversez vos documents</Text>
          <Text style={styles.description}>
            Nous avons besoin de vérifier votre identité et votre véhicule.
            Tous les documents sont obligatoires.
          </Text>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${(uploadedCount / requiredCount) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {uploadedCount}/{requiredCount} documents téléversés
            </Text>
          </View>

          <View style={styles.documentsContainer}>
            {REQUIRED_DOCUMENTS.map((doc) => (
              <View key={doc.id} style={styles.documentCard}>
                <View style={styles.documentInfo}>
                  <View
                    style={[
                      styles.documentIcon,
                      documents[doc.id] && styles.documentIconUploaded,
                    ]}
                  >
                    <Ionicons
                      name={documents[doc.id] ? 'checkmark' : (doc.icon as any)}
                      size={24}
                      color={documents[doc.id] ? '#fff' : '#687076'}
                    />
                  </View>
                  <View style={styles.documentText}>
                    <Text style={styles.documentLabel}>{doc.label}</Text>
                    <Text style={styles.documentDescription}>{doc.description}</Text>
                  </View>
                </View>

                {documents[doc.id] ? (
                  <View style={styles.documentActions}>
                    <TouchableOpacity
                      style={styles.changeButton}
                      onPress={() => showUploadOptions(doc.id)}
                    >
                      <Text style={styles.changeButtonText}>Modifier</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeDocument(doc.id)}
                    >
                      <Ionicons name="trash-outline" size={20} color="#e53935" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.uploadButton}
                    onPress={() => showUploadOptions(doc.id)}
                    disabled={uploading === doc.id}
                  >
                    {uploading === doc.id ? (
                      <Text style={styles.uploadButtonText}>...</Text>
                    ) : (
                      <>
                        <Ionicons name="cloud-upload-outline" size={20} color="#0a7ea4" />
                        <Text style={styles.uploadButtonText}>Ajouter</Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>

          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={24} color="#0a7ea4" />
            <Text style={styles.infoText}>
              Vos documents seront vérifiés par notre équipe dans un délai de 24 à 48 heures.
              Vous recevrez une notification dès que votre compte sera activé.
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              !isFormValid && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!isFormValid}
          >
            <Text style={styles.submitButtonText}>Soumettre mon inscription</Text>
          </TouchableOpacity>

          <Text style={styles.termsText}>
            En soumettant votre inscription, vous acceptez nos{' '}
            <Text style={styles.termsLink}>Conditions d'utilisation</Text> et notre{' '}
            <Text style={styles.termsLink}>Politique de confidentialité</Text>.
          </Text>
        </View>
      </ScrollView>
    </View>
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
  description: {
    fontSize: 14,
    color: '#687076',
    lineHeight: 20,
    marginBottom: 20,
  },
  progressContainer: {
    marginBottom: 24,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    color: '#687076',
    marginTop: 8,
    textAlign: 'center',
  },
  documentsContainer: {
    gap: 12,
  },
  documentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
  },
  documentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  documentIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  documentIconUploaded: {
    backgroundColor: '#4CAF50',
  },
  documentText: {
    flex: 1,
  },
  documentLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#11181C',
  },
  documentDescription: {
    fontSize: 12,
    color: '#687076',
    marginTop: 2,
  },
  documentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  changeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e8f4f8',
    borderRadius: 6,
  },
  changeButtonText: {
    fontSize: 13,
    color: '#0a7ea4',
    fontWeight: '500',
  },
  removeButton: {
    padding: 6,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#e8f4f8',
    borderRadius: 8,
    gap: 6,
  },
  uploadButtonText: {
    fontSize: 14,
    color: '#0a7ea4',
    fontWeight: '600',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#e8f4f8',
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#11181C',
    lineHeight: 18,
  },
  submitButton: {
    backgroundColor: '#0a7ea4',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  termsText: {
    fontSize: 12,
    color: '#687076',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 18,
  },
  termsLink: {
    color: '#0a7ea4',
    fontWeight: '500',
  },
});
