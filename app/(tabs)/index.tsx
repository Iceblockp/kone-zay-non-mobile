import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  TrendingUp,
  Package,
  Users,
  ChartBar as BarChart3,
  ArrowRight,
  Plus,
  MapPin,
} from 'lucide-react-native';
import {
  useStatistics,
  useBaseProducts,
  usePriceReports,
} from '@/hooks/useApi';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { SearchBar } from '@/components/ui/SearchBar';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: statistics,
    isLoading: isStatsLoading,
    refetch: refetchStats,
  } = useStatistics();
  const {
    data: baseProductsData,
    isLoading: isProductsLoading,
    fetchNextPage: fetchNextProducts,
    hasNextPage: hasNextProducts,
    refetch: refetchProducts,
  } = useBaseProducts({ search: searchQuery });

  const {
    data: recentReportsData,
    isLoading: isReportsLoading,
    refetch: refetchReports,
  } = usePriceReports({});

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchStats(), refetchProducts(), refetchReports()]);
    setRefreshing(false);
  };

  const recentProducts = baseProductsData?.pages?.[0]?.data?.slice(0, 5) || [];
  const recentReports = recentReportsData?.pages?.[0]?.data?.slice(0, 10) || [];

  if (isStatsLoading && isProductsLoading && isReportsLoading) {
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

        {/* Search Bar */}
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="ကုန်ပစ္စည်း ရှာဖွေရန်..."
          onClear={() => setSearchQuery('')}
        />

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
              onPress={() => router.push('/reports')}
            >
              <TrendingUp size={20} color="#FFFFFF" />
              <Text style={styles.actionText}>စျေးနှုန်းများ ကြည့်ရှုရန်</Text>
              <ArrowRight size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Products */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>လတ်တလော ကုန်ပစ္စည်းများ</Text>
            <TouchableOpacity onPress={() => router.push('/products')}>
              <Text style={styles.seeAllText}>အားလုံး ကြည့်ရှုရန်</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {recentProducts.map((product, index) => (
              <TouchableOpacity
                key={product.id}
                style={styles.productCard}
                onPress={() => router.push(`/base-product/${product.id}`)}
              >
                <View style={styles.productContent}>
                  {product.imageUrl && (
                    <View style={styles.productImageContainer}>
                      <Image
                        source={{ uri: product.imageUrl }}
                        style={styles.productImage}
                        resizeMode="cover"
                      />
                    </View>
                  )}

                  <View
                    style={[
                      styles.productInfo,
                      !product.imageUrl && styles.productInfoFull,
                    ]}
                  >
                    <View style={styles.productHeader}>
                      <Text style={styles.productName} numberOfLines={2}>
                        {product.name}
                      </Text>
                      <CategoryBadge category={product.category} size="sm" />
                    </View>
                    <Text style={styles.productVariants}>
                      {product.variants?.length || 0} အမျိုးအစား
                    </Text>
                    <Text style={styles.productCreator}>
                      ဖန်တီးသူ: {product.createdBy}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Recent Price Reports */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              လတ်တလော စျေးနှုန်း သတင်းများ
            </Text>
            <TouchableOpacity onPress={() => router.push('/reports')}>
              <Text style={styles.seeAllText}>အားလုံး ကြည့်ရှုရန်</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.reportsContainer}>
            {recentReports.slice(0, 5).map((report) => (
              <TouchableOpacity
                key={report.id}
                style={styles.reportCard}
                onPress={() => router.push(`/variant/${report.variantId}`)}
              >
                <View style={styles.reportHeader}>
                  <Text style={styles.reportPrice}>
                    {report.price.toLocaleString()} ကျပ်
                  </Text>
                  <Text style={styles.reportDate}>
                    {new Date(report.reportedAt).toLocaleDateString()}
                  </Text>
                </View>

                <View style={styles.reportDetails}>
                  <View style={styles.reportDetailRow}>
                    <MapPin size={12} color="#6B7280" />
                    <Text style={styles.reportDetailText} numberOfLines={1}>
                      {report.location}
                    </Text>
                  </View>

                  <View style={styles.reportDetailRow}>
                    <Users size={12} color="#6B7280" />
                    <Text style={styles.reportDetailText} numberOfLines={1}>
                      {report.reportedBy}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  seeAllText: {
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '600',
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
  productCard: {
    width: width * 0.7,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginLeft: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productContent: {
    flexDirection: 'row',
    gap: 12,
  },
  productImageContainer: {
    width: 60,
    height: 60,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    overflow: 'hidden',
    flexShrink: 0,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  productInfo: {
    flex: 1,
    minWidth: 0,
  },
  productInfoFull: {
    flex: 1,
  },
  productHeader: {
    marginBottom: 12,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  productVariants: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  productCreator: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  reportsContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  reportCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reportPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#DC2626',
  },
  reportDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  reportDetails: {
    gap: 4,
  },
  reportDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reportDetailText: {
    fontSize: 13,
    color: '#6B7280',
    flex: 1,
  },
  bottomPadding: {
    height: 20,
  },
});
