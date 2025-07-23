import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  TrendingUp,
  Package,
  ChartBar as BarChart3,
  ArrowRight,
  Plus,
} from 'lucide-react-native';
import { useStatistics } from '@/hooks/useApi';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: statistics,
    isLoading: isStatsLoading,
    refetch: refetchStats,
  } = useStatistics();

  const onRefresh = async () => {
    setRefreshing(true);
    await refetchStats();
    setRefreshing(false);
  };

  if (isStatsLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="lg" />
          <Text style={styles.loadingText}>ဒေတာများ ရယူနေပါသည်...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>စျေးနှုန်း ခြေရာခံ</Text>
          <Text style={styles.headerSubtitle}>
            လူထု စျေးနှုန်း အချက်အလက်များ
          </Text>
        </View>

        {/* Statistics Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, styles.statCardPrimary]}>
              <Package size={24} color="#DC2626" />
              <Text style={styles.statNumber}>
                {statistics?.baseProductCount || 0}
              </Text>
              <Text style={styles.statLabel}>ကုန်ပစ္စည်းများ</Text>
            </View>

            <View style={[styles.statCard, styles.statCardSecondary]}>
              <BarChart3 size={24} color="#059669" />
              <Text style={styles.statNumber}>
                {statistics?.variantCount || 0}
              </Text>
              <Text style={styles.statLabel}>အမျိုးအစားများ</Text>
            </View>

            <View style={[styles.statCard, styles.statCardTertiary]}>
              <TrendingUp size={24} color="#2563EB" />
              <Text style={styles.statNumber}>
                {statistics?.priceReportCount || 0}
              </Text>
              <Text style={styles.statLabel}>စျေးနှုန်း သတင်းများ</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>လမ်းစဉ်များ</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionCard, styles.actionCardPrimary]}
              onPress={() => router.push('/products')}
            >
              <Package size={20} color="#FFFFFF" />
              <Text style={styles.actionText}>ကုန်ပစ္စည်းများ ကြည့်ရှုရန်</Text>
              <ArrowRight size={16} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, styles.actionCardSecondary]}
              onPress={() => router.push('/add-product')}
            >
              <Plus size={20} color="#FFFFFF" />
              <Text style={styles.actionText}>ကုန်ပစ္စည်း အသစ် ထည့်ရန်</Text>
              <ArrowRight size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom Padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  statsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  statCardPrimary: {
    backgroundColor: '#FEF2F2',
  },
  statCardSecondary: {
    backgroundColor: '#ECFDF5',
  },
  statCardTertiary: {
    backgroundColor: '#EFF6FF',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  section: {
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  quickActions: {
    paddingHorizontal: 16,
    gap: 12,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  actionCardPrimary: {
    backgroundColor: '#DC2626',
  },
  actionCardSecondary: {
    backgroundColor: '#059669',
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bottomPadding: {
    height: 20,
  },
});
