import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

interface Order {
  id: string;
  orderNumber: string;
  date: string;
  time: string;
  pickupAddress: string;
  deliveryAddress: string;
  clientName: string;
  amount: number;
  tip: number;
  distance: string;
  duration: string;
  status: 'completed' | 'cancelled';
}

const ORDERS_HISTORY: Order[] = [
  {
    id: '1',
    orderNumber: 'CMD-2024-001',
    date: '01 Dec 2024',
    time: '14:30',
    pickupAddress: 'Restaurant Le Délice, Ouaga 2000',
    deliveryAddress: 'Résidence Palm, Zone du Bois',
    clientName: 'Aminata K.',
    amount: 1500,
    tip: 500,
    distance: '3.2 km',
    duration: '15 min',
    status: 'completed',
  },
  {
    id: '2',
    orderNumber: 'CMD-2024-002',
    date: '01 Dec 2024',
    time: '12:15',
    pickupAddress: 'Pharmacie du Centre, Avenue Kwamé',
    deliveryAddress: 'Cité An III, Secteur 27',
    clientName: 'Ibrahim S.',
    amount: 2000,
    tip: 0,
    distance: '5.1 km',
    duration: '22 min',
    status: 'completed',
  },
  {
    id: '3',
    orderNumber: 'CMD-2024-003',
    date: '30 Nov 2024',
    time: '19:45',
    pickupAddress: 'Supermarché Marina, Koulouba',
    deliveryAddress: 'Villa 45, Ouaga 2000',
    clientName: 'Fatou D.',
    amount: 1800,
    tip: 200,
    distance: '4.0 km',
    duration: '18 min',
    status: 'completed',
  },
  {
    id: '4',
    orderNumber: 'CMD-2024-004',
    date: '30 Nov 2024',
    time: '18:00',
    pickupAddress: 'Boulangerie La Parisienne',
    deliveryAddress: 'Secteur 15, Pissy',
    clientName: 'Jean P.',
    amount: 1200,
    tip: 0,
    distance: '2.5 km',
    duration: '12 min',
    status: 'cancelled',
  },
  {
    id: '5',
    orderNumber: 'CMD-2024-005',
    date: '29 Nov 2024',
    time: '13:20',
    pickupAddress: 'Fast Food Tasty, Zogona',
    deliveryAddress: 'Université de Ouagadougou',
    clientName: 'Moussa T.',
    amount: 1000,
    tip: 300,
    distance: '2.8 km',
    duration: '14 min',
    status: 'completed',
  },
];

export default function HistoryScreen() {
  const [orders] = useState<Order[]>(ORDERS_HISTORY);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'completed' | 'cancelled'>('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const onRefresh = () => {
    setRefreshing(true);
    // Simuler un rafraîchissement
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const filteredOrders = orders.filter((order) => {
    if (selectedFilter === 'all') return true;
    return order.status === selectedFilter;
  });

  const totalEarnings = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + o.amount + o.tip, 0);

  const totalDeliveries = orders.filter((o) => o.status === 'completed').length;

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Historique</Text>
        <Text style={styles.subtitle}>Consultez vos commandes passées</Text>
      </View>

      {/* Stats Summary */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
          <Text style={styles.statValue}>{totalDeliveries}</Text>
          <Text style={styles.statLabel}>Livraisons</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="cash" size={24} color="#0a7ea4" />
          <Text style={styles.statValue}>{totalEarnings.toLocaleString()}</Text>
          <Text style={styles.statLabel}>FCFA gagnés</Text>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <TouchableOpacity
          style={[styles.filterButton, selectedFilter === 'all' && styles.filterButtonActive]}
          onPress={() => setSelectedFilter('all')}
        >
          <Text style={[styles.filterText, selectedFilter === 'all' && styles.filterTextActive]}>
            Toutes
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, selectedFilter === 'completed' && styles.filterButtonActive]}
          onPress={() => setSelectedFilter('completed')}
        >
          <Text style={[styles.filterText, selectedFilter === 'completed' && styles.filterTextActive]}>
            Complétées
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, selectedFilter === 'cancelled' && styles.filterButtonActive]}
          onPress={() => setSelectedFilter('cancelled')}
        >
          <Text style={[styles.filterText, selectedFilter === 'cancelled' && styles.filterTextActive]}>
            Annulées
          </Text>
        </TouchableOpacity>
      </View>

      {/* Orders List */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0a7ea4']} />
        }
      >
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Aucune commande trouvée</Text>
          </View>
        ) : (
          filteredOrders.map((order) => (
            <TouchableOpacity
              key={order.id}
              style={styles.orderCard}
              onPress={() => toggleOrderExpand(order.id)}
              activeOpacity={0.7}
            >
              {/* Order Header */}
              <View style={styles.orderHeader}>
                <View style={styles.orderInfo}>
                  <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                  <View style={styles.orderDateTime}>
                    <Text style={styles.orderDate}>{order.date}</Text>
                    <Text style={styles.orderTime}> • {order.time}</Text>
                  </View>
                </View>
                <View style={styles.orderRight}>
                  <View
                    style={[
                      styles.statusBadge,
                      order.status === 'completed' ? styles.statusCompleted : styles.statusCancelled,
                    ]}
                  >
                    <Ionicons
                      name={order.status === 'completed' ? 'checkmark' : 'close'}
                      size={14}
                      color={order.status === 'completed' ? '#4CAF50' : '#e53935'}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        order.status === 'completed' ? styles.statusTextCompleted : styles.statusTextCancelled,
                      ]}
                    >
                      {order.status === 'completed' ? 'Livrée' : 'Annulée'}
                    </Text>
                  </View>
                  <Ionicons
                    name={expandedOrder === order.id ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="#687076"
                  />
                </View>
              </View>

              {/* Order Summary */}
              <View style={styles.orderSummary}>
                <View style={styles.summaryItem}>
                  <Ionicons name="person-outline" size={16} color="#687076" />
                  <Text style={styles.summaryText}>{order.clientName}</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Ionicons name="navigate-outline" size={16} color="#687076" />
                  <Text style={styles.summaryText}>{order.distance}</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Ionicons name="cash-outline" size={16} color="#0a7ea4" />
                  <Text style={styles.summaryAmount}>
                    {(order.amount + order.tip).toLocaleString()} FCFA
                  </Text>
                </View>
              </View>

              {/* Expanded Details */}
              {expandedOrder === order.id && (
                <View style={styles.orderDetails}>
                  <View style={styles.divider} />

                  <View style={styles.addressContainer}>
                    <View style={styles.addressRow}>
                      <View style={styles.addressDot}>
                        <Ionicons name="radio-button-on" size={12} color="#4CAF50" />
                      </View>
                      <View style={styles.addressInfo}>
                        <Text style={styles.addressLabel}>Point de collecte</Text>
                        <Text style={styles.addressText}>{order.pickupAddress}</Text>
                      </View>
                    </View>

                    <View style={styles.addressLine} />

                    <View style={styles.addressRow}>
                      <View style={styles.addressDot}>
                        <Ionicons name="location" size={14} color="#e53935" />
                      </View>
                      <View style={styles.addressInfo}>
                        <Text style={styles.addressLabel}>Point de livraison</Text>
                        <Text style={styles.addressText}>{order.deliveryAddress}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.detailsGrid}>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Course</Text>
                      <Text style={styles.detailValue}>{order.amount.toLocaleString()} FCFA</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Pourboire</Text>
                      <Text style={styles.detailValue}>{order.tip.toLocaleString()} FCFA</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Durée</Text>
                      <Text style={styles.detailValue}>{order.duration}</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailLabel}>Distance</Text>
                      <Text style={styles.detailValue}>{order.distance}</Text>
                    </View>
                  </View>
                </View>
              )}
            </TouchableOpacity>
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
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#11181C',
  },
  subtitle: {
    fontSize: 14,
    color: '#687076',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#11181C',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#687076',
    marginTop: 4,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    gap: 10,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
  },
  filterButtonActive: {
    backgroundColor: '#0a7ea4',
  },
  filterText: {
    fontSize: 14,
    color: '#687076',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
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
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderInfo: {
    flex: 1,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#11181C',
  },
  orderDateTime: {
    flexDirection: 'row',
    marginTop: 4,
  },
  orderDate: {
    fontSize: 13,
    color: '#687076',
  },
  orderTime: {
    fontSize: 13,
    color: '#687076',
  },
  orderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusCompleted: {
    backgroundColor: '#e8f5e9',
  },
  statusCancelled: {
    backgroundColor: '#ffebee',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusTextCompleted: {
    color: '#4CAF50',
  },
  statusTextCancelled: {
    color: '#e53935',
  },
  orderSummary: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 16,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  summaryText: {
    fontSize: 13,
    color: '#687076',
  },
  summaryAmount: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0a7ea4',
  },
  orderDetails: {
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginBottom: 16,
  },
  addressContainer: {
    marginBottom: 16,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  addressDot: {
    width: 24,
    alignItems: 'center',
    paddingTop: 2,
  },
  addressLine: {
    width: 1,
    height: 20,
    backgroundColor: '#e0e0e0',
    marginLeft: 11,
    marginVertical: 4,
  },
  addressInfo: {
    flex: 1,
    marginLeft: 8,
  },
  addressLabel: {
    fontSize: 11,
    color: '#687076',
    textTransform: 'uppercase',
  },
  addressText: {
    fontSize: 14,
    color: '#11181C',
    marginTop: 2,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
  },
  detailItem: {
    width: '50%',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#687076',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#11181C',
    marginTop: 2,
  },
  bottomPadding: {
    height: 100,
  },
});
