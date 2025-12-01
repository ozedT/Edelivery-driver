import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

interface Shift {
  id: string;
  date: string;
  dayName: string;
  startTime: string;
  endTime: string;
  zone: string;
  status: 'available' | 'booked' | 'completed';
}

const AVAILABLE_SHIFTS: Shift[] = [
  {
    id: '1',
    date: '2024-12-02',
    dayName: 'Lundi',
    startTime: '08:00',
    endTime: '12:00',
    zone: 'Ouaga 2000',
    status: 'available',
  },
  {
    id: '2',
    date: '2024-12-02',
    dayName: 'Lundi',
    startTime: '12:00',
    endTime: '18:00',
    zone: 'Centre-ville',
    status: 'available',
  },
  {
    id: '3',
    date: '2024-12-02',
    dayName: 'Lundi',
    startTime: '18:00',
    endTime: '22:00',
    zone: 'Pissy',
    status: 'booked',
  },
  {
    id: '4',
    date: '2024-12-03',
    dayName: 'Mardi',
    startTime: '08:00',
    endTime: '12:00',
    zone: 'Tanghin',
    status: 'available',
  },
  {
    id: '5',
    date: '2024-12-03',
    dayName: 'Mardi',
    startTime: '12:00',
    endTime: '18:00',
    zone: 'Ouaga 2000',
    status: 'available',
  },
  {
    id: '6',
    date: '2024-12-04',
    dayName: 'Mercredi',
    startTime: '08:00',
    endTime: '14:00',
    zone: 'Patte d\'Oie',
    status: 'available',
  },
];

export default function ShiftsScreen() {
  const [shifts, setShifts] = useState<Shift[]>(AVAILABLE_SHIFTS);
  const [selectedTab, setSelectedTab] = useState<'available' | 'my_shifts'>('available');

  const bookShift = (shiftId: string) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId ? { ...shift, status: 'booked' } : shift
      )
    );
  };

  const cancelShift = (shiftId: string) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.id === shiftId ? { ...shift, status: 'available' } : shift
      )
    );
  };

  const availableShifts = shifts.filter((s) => s.status === 'available');
  const myShifts = shifts.filter((s) => s.status === 'booked');

  const displayedShifts = selectedTab === 'available' ? availableShifts : myShifts;

  // Group shifts by date
  const groupedShifts = displayedShifts.reduce((acc, shift) => {
    const key = `${shift.dayName} ${shift.date}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(shift);
    return acc;
  }, {} as Record<string, Shift[]>);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Mes Shifts</Text>
        <Text style={styles.subtitle}>Gérez vos créneaux de livraison</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'available' && styles.tabActive]}
          onPress={() => setSelectedTab('available')}
        >
          <Text style={[styles.tabText, selectedTab === 'available' && styles.tabTextActive]}>
            Disponibles ({availableShifts.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'my_shifts' && styles.tabActive]}
          onPress={() => setSelectedTab('my_shifts')}
        >
          <Text style={[styles.tabText, selectedTab === 'my_shifts' && styles.tabTextActive]}>
            Mes shifts ({myShifts.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Shifts List */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {Object.keys(groupedShifts).length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              {selectedTab === 'available'
                ? 'Aucun shift disponible'
                : 'Vous n\'avez pas encore de shift réservé'}
            </Text>
          </View>
        ) : (
          Object.entries(groupedShifts).map(([dateKey, dateShifts]) => (
            <View key={dateKey} style={styles.dateGroup}>
              <Text style={styles.dateHeader}>{dateKey}</Text>
              {dateShifts.map((shift) => (
                <View key={shift.id} style={styles.shiftCard}>
                  <View style={styles.shiftTime}>
                    <Ionicons name="time-outline" size={20} color="#0a7ea4" />
                    <Text style={styles.timeText}>
                      {shift.startTime} - {shift.endTime}
                    </Text>
                  </View>
                  <View style={styles.shiftZone}>
                    <Ionicons name="location-outline" size={20} color="#687076" />
                    <Text style={styles.zoneText}>{shift.zone}</Text>
                  </View>
                  <View style={styles.shiftActions}>
                    {shift.status === 'available' ? (
                      <TouchableOpacity
                        style={styles.bookButton}
                        onPress={() => bookShift(shift.id)}
                      >
                        <Ionicons name="add-circle" size={20} color="#fff" />
                        <Text style={styles.bookButtonText}>Réserver</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => cancelShift(shift.id)}
                      >
                        <Ionicons name="close-circle" size={20} color="#fff" />
                        <Text style={styles.cancelButtonText}>Annuler</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </View>
          ))
        )}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#11181C',
  },
  subtitle: {
    fontSize: 16,
    color: '#687076',
    marginTop: 4,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#0a7ea4',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#687076',
  },
  tabTextActive: {
    color: '#fff',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  dateGroup: {
    marginBottom: 24,
  },
  dateHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#11181C',
    marginBottom: 12,
  },
  shiftCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#0a7ea4',
  },
  shiftTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  timeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#11181C',
  },
  shiftZone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  zoneText: {
    fontSize: 14,
    color: '#687076',
  },
  shiftActions: {
    alignItems: 'flex-start',
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#e53935',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 16,
    color: '#687076',
    marginTop: 16,
    textAlign: 'center',
  },
  bottomPadding: {
    height: 100,
  },
});
