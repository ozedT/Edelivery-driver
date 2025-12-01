import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const EXPERIENCE_OPTIONS = [
  { id: 'none', label: 'Aucune expérience', description: 'Je débute dans la livraison' },
  { id: 'less_1', label: 'Moins d\'1 an', description: 'Quelques mois d\'expérience' },
  { id: '1_3', label: '1 à 3 ans', description: 'Expérience confirmée' },
  { id: 'more_3', label: 'Plus de 3 ans', description: 'Livreur expérimenté' },
];

const EQUIPMENT_OPTIONS = [
  { id: 'delivery_bag', label: 'Sac de livraison isotherme', icon: 'bag-handle-outline' },
  { id: 'phone_holder', label: 'Support téléphone', icon: 'phone-portrait-outline' },
  { id: 'gps', label: 'GPS / Navigation', icon: 'navigate-outline' },
  { id: 'cargo_box', label: 'Caisse de transport', icon: 'cube-outline' },
  { id: 'straps', label: 'Sangles d\'arrimage', icon: 'git-commit-outline' },
  { id: 'dolly', label: 'Chariot / Diable', icon: 'cart-outline' },
];

const FRAGILE_QUESTIONS = [
  {
    id: 'fragileExperience',
    question: 'Avez-vous de l\'expérience avec les colis fragiles ?',
    options: [
      { id: 'yes', label: 'Oui, régulièrement' },
      { id: 'sometimes', label: 'Parfois' },
      { id: 'no', label: 'Non, jamais' },
    ],
  },
  {
    id: 'fragileHandling',
    question: 'Comment manipulez-vous les colis fragiles ?',
    options: [
      { id: 'careful', label: 'Avec précaution et délicatesse' },
      { id: 'standard', label: 'Comme les autres colis' },
      { id: 'unsure', label: 'Je ne sais pas' },
    ],
  },
  {
    id: 'largeItems',
    question: 'Pouvez-vous transporter des articles volumineux ?',
    options: [
      { id: 'yes', label: 'Oui, sans problème' },
      { id: 'depends', label: 'Selon la taille' },
      { id: 'no', label: 'Non' },
    ],
  },
];

const AVAILABILITY_OPTIONS = [
  { id: 'morning', label: 'Matin (6h-12h)' },
  { id: 'afternoon', label: 'Après-midi (12h-18h)' },
  { id: 'evening', label: 'Soir (18h-22h)' },
  { id: 'night', label: 'Nuit (22h-6h)' },
  { id: 'weekend', label: 'Week-ends' },
];

export default function RegisterExperienceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [formData, setFormData] = useState({
    experience: '',
    equipment: [] as string[],
    fragileExperience: '',
    fragileHandling: '',
    largeItems: '',
    availability: [] as string[],
    weeklyHours: '',
  });

  const toggleEquipment = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      equipment: prev.equipment.includes(id)
        ? prev.equipment.filter((e) => e !== id)
        : [...prev.equipment, id],
    }));
  };

  const toggleAvailability = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.includes(id)
        ? prev.availability.filter((a) => a !== id)
        : [...prev.availability, id],
    }));
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isFormValid =
    formData.experience !== '' &&
    formData.fragileExperience !== '' &&
    formData.fragileHandling !== '' &&
    formData.largeItems !== '' &&
    formData.availability.length > 0;

  const handleContinue = () => {
    if (isFormValid) {
      router.push({
        pathname: '/(auth)/register-documents',
        params: {
          ...params,
          experience: formData.experience,
          equipment: formData.equipment.join(','),
          fragileExperience: formData.fragileExperience,
          fragileHandling: formData.fragileHandling,
          largeItems: formData.largeItems,
          availability: formData.availability.join(','),
        },
      });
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
            <View style={[styles.stepDot, styles.stepActive]} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
          </View>
          <Text style={styles.stepText}>Étape 3/4 - Expérience & Équipement</Text>
        </View>

        <View style={styles.content}>
          {/* Expérience de livraison */}
          <Text style={styles.title}>Expérience de livraison</Text>
          <Text style={styles.description}>
            Quelle est votre expérience en tant que livreur ?
          </Text>

          <View style={styles.optionsContainer}>
            {EXPERIENCE_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionCard,
                  formData.experience === option.id && styles.optionCardSelected,
                ]}
                onPress={() => updateField('experience', option.id)}
              >
                <View style={styles.optionContent}>
                  <Text
                    style={[
                      styles.optionLabel,
                      formData.experience === option.id && styles.optionLabelSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text style={styles.optionDescription}>{option.description}</Text>
                </View>
                <View
                  style={[
                    styles.radioOuter,
                    formData.experience === option.id && styles.radioOuterSelected,
                  ]}
                >
                  {formData.experience === option.id && <View style={styles.radioInner} />}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Équipement */}
          <Text style={styles.sectionTitle}>Équipement disponible</Text>
          <Text style={styles.description}>
            Sélectionnez les équipements que vous possédez
          </Text>

          <View style={styles.equipmentGrid}>
            {EQUIPMENT_OPTIONS.map((equipment) => (
              <TouchableOpacity
                key={equipment.id}
                style={[
                  styles.equipmentCard,
                  formData.equipment.includes(equipment.id) && styles.equipmentCardSelected,
                ]}
                onPress={() => toggleEquipment(equipment.id)}
              >
                <Ionicons
                  name={equipment.icon as any}
                  size={24}
                  color={formData.equipment.includes(equipment.id) ? '#0a7ea4' : '#687076'}
                />
                <Text
                  style={[
                    styles.equipmentLabel,
                    formData.equipment.includes(equipment.id) && styles.equipmentLabelSelected,
                  ]}
                >
                  {equipment.label}
                </Text>
                {formData.equipment.includes(equipment.id) && (
                  <View style={styles.checkMark}>
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Questions sur les colis fragiles */}
          <Text style={styles.sectionTitle}>Gestion des colis</Text>

          {FRAGILE_QUESTIONS.map((q) => (
            <View key={q.id} style={styles.questionContainer}>
              <Text style={styles.questionText}>{q.question}</Text>
              <View style={styles.questionOptions}>
                {q.options.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.questionOption,
                      formData[q.id as keyof typeof formData] === option.id &&
                        styles.questionOptionSelected,
                    ]}
                    onPress={() => updateField(q.id, option.id)}
                  >
                    <Text
                      style={[
                        styles.questionOptionText,
                        formData[q.id as keyof typeof formData] === option.id &&
                          styles.questionOptionTextSelected,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}

          {/* Disponibilité */}
          <Text style={styles.sectionTitle}>Disponibilité</Text>
          <Text style={styles.description}>
            Quand êtes-vous disponible pour effectuer des livraisons ?
          </Text>

          <View style={styles.availabilityContainer}>
            {AVAILABILITY_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.availabilityOption,
                  formData.availability.includes(option.id) && styles.availabilityOptionSelected,
                ]}
                onPress={() => toggleAvailability(option.id)}
              >
                <Ionicons
                  name={formData.availability.includes(option.id) ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={formData.availability.includes(option.id) ? '#0a7ea4' : '#687076'}
                />
                <Text
                  style={[
                    styles.availabilityText,
                    formData.availability.includes(option.id) && styles.availabilityTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#11181C',
    marginTop: 28,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#687076',
    lineHeight: 20,
    marginBottom: 16,
  },
  optionsContainer: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderColor: '#0a7ea4',
    backgroundColor: '#e8f4f8',
  },
  optionContent: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#11181C',
  },
  optionLabelSelected: {
    color: '#0a7ea4',
  },
  optionDescription: {
    fontSize: 13,
    color: '#687076',
    marginTop: 2,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: '#0a7ea4',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#0a7ea4',
  },
  equipmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  equipmentCard: {
    width: '47%',
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  equipmentCardSelected: {
    borderColor: '#0a7ea4',
    backgroundColor: '#e8f4f8',
  },
  equipmentLabel: {
    fontSize: 12,
    color: '#11181C',
    marginTop: 8,
    textAlign: 'center',
  },
  equipmentLabelSelected: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
  checkMark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionContainer: {
    marginTop: 16,
  },
  questionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#11181C',
    marginBottom: 12,
  },
  questionOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  questionOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  questionOptionSelected: {
    backgroundColor: '#e8f4f8',
    borderColor: '#0a7ea4',
  },
  questionOptionText: {
    fontSize: 13,
    color: '#687076',
  },
  questionOptionTextSelected: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
  availabilityContainer: {
    gap: 10,
  },
  availabilityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    gap: 12,
  },
  availabilityOptionSelected: {
    backgroundColor: '#e8f4f8',
  },
  availabilityText: {
    fontSize: 15,
    color: '#11181C',
  },
  availabilityTextSelected: {
    color: '#0a7ea4',
    fontWeight: '500',
  },
  continueButton: {
    backgroundColor: '#0a7ea4',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 32,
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
