import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ChartBar as BarChart3, Filter, TrendingUp } from 'lucide-react-native';
import { usePriceReports } from '@/hooks/useApi';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PriceCard } from '@/components/ui/PriceCard';
import { SearchBar } from '@/components/ui/SearchBar';
import type { PriceReport } from '@/types/api';

export default function ReportsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<string | undefined>();

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = usePriceReports({ 
    location: searchQuery || locationFilter,
  });

  const allReports = data?.pages.flatMap(page => page.data) || [];

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderReport = ({ item }: { item: PriceReport }) => (
    <PriceCard
      priceReport={item}
      onPress={() => router.push(`/variant/${item.variantId}`)}
    />
  );

  const renderFooter = () => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.footerLoader}>
        <LoadingSpinner size="md" />
        <Text style={styles.footerText}>နောက်ထပ် ရယူနေသည်...</Text>
      </View>
    );
  };

  const getLocationSuggestions = () => {
    const locations = [...new Set(allReports.map(report => report.location))];
    return locations.slice(0, 5);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="lg" />
          <Text style={styles.loadingText}>စျေးနှုန်း သတင်းများ ရယူနေပါသည်...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>စျေးနှုန်း သတင်းများ</Text>
        <Text style={styles.headerSubtitle}>
          {allReports.length} သတင်း ရရှိနိုင်သည်
        </Text>
      </View>

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="နေရာ အမည်ဖြင့် ရှာဖွေရန်..."
        onClear={() => setSearchQuery('')}
      />

      {/* Quick Location Filters */}
      <View style={styles.filtersContainer}>
        <Text style={styles.filtersTitle}>လူကြိုက်များသော နေရာများ</Text>
        <View style={styles.filtersList}>
          {getLocationSuggestions().map((location) => (
            <TouchableOpacity
              key={location}
              style={[
                styles.filterChip,
                locationFilter === location && styles.filterChipActive,
              ]}
              onPress={() => setLocationFilter(locationFilter === location ? undefined : location)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  locationFilter === location && styles.filterChipTextActive,
                ]}
              >
                {location}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Statistics Summary */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <TrendingUp size={20} color="#DC2626" />
          <Text style={styles.summaryLabel}>ယနေ့ သတင်းများ</Text>
          <Text style={styles.summaryValue}>
            {allReports.filter(report => 
              new Date(report.reportedAt).toDateString() === new Date().toDateString()
            ).length}
          </Text>
        </View>
        
        <View style={styles.summaryCard}>
          <BarChart3 size={20} color="#059669" />
          <Text style={styles.summaryLabel}>စုစုပေါင်း နေရာများ</Text>
          <Text style={styles.summaryValue}>
            {new Set(allReports.map(report => report.location)).size}
          </Text>
        </View>
      </View>

      {/* Reports List */}
      <FlatList
        data={allReports}
        renderItem={renderReport}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.reportsList}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <BarChart3 size={48} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>စျေးနှုန်း သတင်း မရှိပါ</Text>
            <Text style={styles.emptySubtitle}>
              ရှာဖွေမှု စံနှုန်းများကို ပြောင်းလဲကြည့်ပါ
            </Text>
          </View>
        }
      />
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
  filtersContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filtersTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  filtersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  filterChipText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  reportsList: {
    paddingVertical: 8,
  },
  footerLoader: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  footerText: {
    fontSize: 14,
    color: '#6B7280',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 16,
    gap: 12,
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
});