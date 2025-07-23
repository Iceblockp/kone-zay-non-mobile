import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Plus, TrendingUp, ChartBar as BarChart3, MapPin, Clock, User } from 'lucide-react-native';
import { useVariant, useBaseProduct, usePriceReports } from '@/hooks/useApi';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { PriceCard } from '@/components/ui/PriceCard';

export default function VariantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [refreshing, setRefreshing] = useState(false);

  const { 
    data: variant, 
    isLoading: isLoadingVariant, 
    refetch: refetchVariant 
  } = useVariant(id!);
  
  const { 
    data: baseProduct, 
    isLoading: isLoadingBaseProduct,
    refetch: refetchBaseProduct 
  } = useBaseProduct(variant?.baseProductId || '');

  const { 
    data: priceReportsData, 
    isLoading: isLoadingReports,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch: refetchReports 
  } = usePriceReports({ variantId: id });

  const allReports = priceReportsData?.pages.flatMap(page => page.data) || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchVariant(), refetchBaseProduct(), refetchReports()]);
    setRefreshing(false);
  };

  if (isLoadingVariant || isLoadingBaseProduct) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="lg" />
          <Text style={styles.loadingText}>အမျိုးအစား ရယူနေပါသည်...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!variant || !baseProduct) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <BarChart3 size={48} color="#DC2626" />
          <Text style={styles.errorTitle}>အမျိုးအစား မတွေ့ပါ</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>ပြန်သွားရန်</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Calculate price statistics
  const latestPrice = allReports[0];
  const averagePrice = allReports.length > 0 
    ? Math.round(allReports.reduce((sum, report) => sum + report.price, 0) / allReports.length)
    : 0;
  const minPrice = allReports.length > 0 ? Math.min(...allReports.map(r => r.price)) : 0;
  const maxPrice = allReports.length > 0 ? Math.max(...allReports.map(r => r.price)) : 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle} numberOfLines={2}>
            {variant.variantName}
          </Text>
          <Text style={styles.headerSubtitle}>
            {variant.unit}{variant.sizeValue ? ` (${variant.sizeValue})` : ''}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push(`/add-price-report?variantId=${id}`)}
        >
          <Plus size={20} color="#DC2626" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Variant Image */}
        {variant.imageUrl && (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: variant.imageUrl }}
              style={styles.variantImage}
              resizeMode="contain"
            />
          </View>
        )}

        {/* Price Summary */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryGrid}>
            <View style={[styles.summaryCard, styles.summaryCardPrimary]}>
              <Text style={styles.summaryValue}>
                {latestPrice ? latestPrice.price.toLocaleString() : '—'}
              </Text>
              <Text style={styles.summaryLabel}>နောက်ဆုံး စျေးနှုန်း</Text>
              {latestPrice && (
                <Text style={styles.summaryExtra} numberOfLines={1}>
                  {latestPrice.location}
                </Text>
              )}
            </View>
            
            <View style={[styles.summaryCard, styles.summaryCardSecondary]}>
              <Text style={styles.summaryValue}>
                {averagePrice > 0 ? averagePrice.toLocaleString() : '—'}
              </Text>
              <Text style={styles.summaryLabel}>ပျမ်းမျှ</Text>
              <Text style={styles.summaryExtra}>
                {allReports.length} သတင်း
              </Text>
            </View>
            
            <View style={[styles.summaryCard, styles.summaryCardSuccess]}>
              <Text style={styles.summaryValue}>
                {minPrice > 0 ? minPrice.toLocaleString() : '—'}
              </Text>
              <Text style={styles.summaryLabel}>အနိမ့်ဆုံး</Text>
              <Text style={styles.summaryExtra}>အကောင်းဆုံး</Text>
            </View>
            
            <View style={[styles.summaryCard, styles.summaryCardDanger]}>
              <Text style={styles.summaryValue}>
                {maxPrice > 0 ? maxPrice.toLocaleString() : '—'}
              </Text>
              <Text style={styles.summaryLabel}>အမြင့်ဆုံး</Text>
              <Text style={styles.summaryExtra}>အကြီးဆုံး</Text>
            </View>
          </View>
        </View>

        {/* Variant Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>အမျိုးအစား အချက်အလက်</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ကုန်ပစ္စည်း:</Text>
            <Text style={styles.infoValue}>{baseProduct.name}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>အမျိုးအစား:</Text>
            <CategoryBadge category={baseProduct.category} size="sm" />
          </View>
          
          {variant.barcode && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>ဘားကုဒ်:</Text>
              <Text style={styles.infoValueMono}>{variant.barcode}</Text>
            </View>
          )}
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ဖန်တီးသူ:</Text>
            <Text style={styles.infoValue}>{baseProduct.createdBy}</Text>
          </View>
        </View>

        {/* Price Reports */}
        <View style={styles.reportsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>လတ်တလော စျေးနှုန်း သတင်းများ</Text>
            <TouchableOpacity
              onPress={() => router.push(`/add-price-report?variantId=${id}`)}
            >
              <Text style={styles.addReportText}>သတင်းပို့ရန်</Text>
            </TouchableOpacity>
          </View>
          
          {isLoadingReports ? (
            <View style={styles.reportsLoading}>
              <LoadingSpinner size="md" />
              <Text style={styles.loadingText}>စျေးနှုန်း သတင်းများ ရယူနေသည်...</Text>
            </View>
          ) : allReports.length === 0 ? (
            <View style={styles.emptyReports}>
              <TrendingUp size={48} color="#9CA3AF" />
              <Text style={styles.emptyTitle}>စျေးနှုန်း သတင်း မရှိသေးပါ</Text>
              <Text style={styles.emptySubtitle}>
                ဤအမျိုးအစား၏ ပထမဆုံး စျေးနှုန်းကို သတင်းပို့ပါ
              </Text>
              <TouchableOpacity
                style={styles.addReportButton}
                onPress={() => router.push(`/add-price-report?variantId=${id}`)}
              >
                <Plus size={16} color="#FFFFFF" />
                <Text style={styles.addReportButtonText}>
                  ပထမဆုံး စျေးနှုန်း သတင်းပို့ရန်
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.reportsList}>
              {allReports.slice(0, 10).map((report) => (
                <PriceCard
                  key={report.id}
                  priceReport={report}
                  onPress={() => {
                    // Could navigate to a detailed price report view
                  }}
                />
              ))}
              
              {hasNextPage && (
                <TouchableOpacity
                  style={styles.loadMoreButton}
                  onPress={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <Text style={styles.loadMoreText}>နောက်ထပ် ကြည့်ရှုရန်</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  backButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC2626',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backBtn: {
    padding: 8,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FEF2F2',
  },
  addButton: {
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 8,
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  variantImage: {
    width: '100%',
    height: 200,
  },
  summaryContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  summaryCardPrimary: {
    borderLeftColor: '#DC2626',
  },
  summaryCardSecondary: {
    borderLeftColor: '#059669',
  },
  summaryCardSuccess: {
    borderLeftColor: '#10B981',
  },
  summaryCardDanger: {
    borderLeftColor: '#EF4444',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    marginBottom: 2,
  },
  summaryExtra: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
  },
  infoValueMono: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  reportsSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  addReportText: {
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '600',
  },
  reportsLoading: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  emptyReports: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    gap: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  addReportButton: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  addReportButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  reportsList: {
    gap: 8,
  },
  loadMoreButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  loadMoreText: {
    fontSize: 14,
    color: '#DC2626',
    fontWeight: '600',
  },
  bottomPadding: {
    height: 20,
  },
});