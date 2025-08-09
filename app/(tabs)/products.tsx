import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Package, Plus, Scan, ArrowRight } from 'lucide-react-native';
import { useBaseProducts } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/useDebounce';
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { SearchBar } from '@/components/ui/SearchBar';
import type { BaseProduct } from '@/types/api';
import { BarcodeScanner } from '@/components/ui/BarcodeScanner';

export default function ProductsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    string | undefined
  >();

  // Debounce search query for better performance
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Barcode scanner hook
  const { isScanning, startScanning, stopScanning } = useBarcodeScanner();

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useBaseProducts({
    search: debouncedSearchQuery,
    category: selectedCategory,
  });

  const allProducts = data?.pages.flatMap((page) => page.data) || [];

  const categories = [
    'ဆန်နှင့် ကောက်ပဲသီးနှံများ',
    'ဟင်းသီးဟင်းရွက်များ',
    'သစ်သီးများ',
    'အသားနှင့် ငါးများ',
    'ချက်ပြုတ်ဆီ',
    'အချိုရည်နှင့် ဖျော်ရည်များ',
    'မုန့်နှင့် သရေစာများ',
    'နို့ထွက်ပစ္စည်းနှင့် ကြက်ဥများ',
    'အေးခဲအစားအစာများ',
    'အသုံးအဆောင်များ',
    'ကလေးပစ္စည်းများ',
    'အိမ်သုံးပစ္စည်းများ',
    'လောင်စာဆီ',
    'အခြားများ',
  ];

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleBarcodeScanned = useCallback((barcode: string) => {
    setSearchQuery(barcode);
  }, []);

  const handleScanBarcode = useCallback(async () => {
    const success = await startScanning();
    if (!success) {
      // Permission denied or error occurred
      return;
    }
  }, [startScanning]);

  const renderProduct = ({ item }: { item: BaseProduct }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => router.push(`/base-product/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.productContent}>
        {item.imageUrl ? (
          <View style={styles.productImageContainer}>
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.productImage}
              resizeMode="cover"
            />
            <View style={styles.imageOverlay} />
          </View>
        ) : (
          <View style={styles.productImagePlaceholder}>
            <Package size={32} color="#9CA3AF" />
          </View>
        )}

        <View style={styles.productInfo}>
          <View style={styles.productHeader}>
            <Text style={styles.productName} numberOfLines={2}>
              {item.name}
            </Text>
            <CategoryBadge category={item.category} />
          </View>

          <View style={styles.productStats}>
            <View style={styles.statItem}>
              <View style={styles.statIcon}>
                <Package size={14} color="#059669" />
              </View>
              <Text style={styles.statText}>
                {item.variants?.length || 0} အမျိုးအစား
              </Text>
            </View>
          </View>

          <View style={styles.productMeta}>
            <Text style={styles.productCreator}>{item.createdBy}</Text>
            <Text style={styles.productDate}>
              {new Date(item.createdAt).toLocaleDateString('my-MM')}
            </Text>
          </View>
        </View>

        <View style={styles.productArrow}>
          <ArrowRight size={16} color="#9CA3AF" />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderCategoryFilter = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={[
        styles.categoryFilter,
        selectedCategory === item && styles.categoryFilterActive,
      ]}
      onPress={() =>
        setSelectedCategory(selectedCategory === item ? undefined : item)
      }
      activeOpacity={0.7}
    >
      {selectedCategory === item && (
        <View style={styles.categoryFilterIndicator} />
      )}
      <Text
        style={[
          styles.categoryFilterText,
          selectedCategory === item && styles.categoryFilterTextActive,
        ]}
      >
        {item}
      </Text>
      {selectedCategory === item && (
        <View style={styles.categoryFilterCheck}>
          <Package size={12} color="#FFFFFF" />
        </View>
      )}
    </TouchableOpacity>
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

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="lg" />
          <Text style={styles.loadingText}>ကုန်ပစ္စည်းများ ရယူနေပါသည်...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ကုန်ပစ္စည်းများ</Text>
        <Text style={styles.headerSubtitle}>
          {allProducts.length} ကုန်ပစ္စည်း ရရှိနိုင်သည်
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBarWrapper}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="ကုန်ပစ္စည်း အမည် သို့မဟုတ် ဘားကုဒ်ဖြင့် ရှာဖွေရန်..."
            onClear={() => setSearchQuery('')}
          />
          {debouncedSearchQuery !== searchQuery && searchQuery.length > 0 && (
            <View style={styles.searchingIndicator}>
              <LoadingSpinner size="sm" />
              <Text style={styles.searchingText}>ရှာဖွေနေသည်...</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          style={[styles.scanButton, isScanning && styles.scanButtonActive]}
          onPress={handleScanBarcode}
          disabled={isScanning}
        >
          <Scan size={20} color="#FFFFFF" />
          {!isScanning && <View style={styles.scanButtonPulse} />}
        </TouchableOpacity>
      </View>

      {/* Category Filters */}
      <View style={styles.categoryContainer}>
        <FlatList
          data={categories}
          renderItem={renderCategoryFilter}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        />
      </View>

      {/* Products List */}
      <FlatList
        data={allProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.productsList}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Package size={48} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>ကုန်ပစ္စည်း မရှိပါ</Text>
            <Text style={styles.emptySubtitle}>
              ရှာဖွေမှု စံနှုန်းများကို ပြောင်းလဲကြည့်ပါ
            </Text>
          </View>
        }
      />

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-product')}
      >
        <Plus size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Barcode Scanner Modal */}
      <BarcodeScanner
        visible={isScanning}
        onClose={stopScanning}
        onBarcodeScanned={handleBarcodeScanned}
        title="ကုန်ပစ္စည်း ရှာဖွေရန် ဘားကုဒ် စကင်န်"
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
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 12,
  },
  searchBarWrapper: {
    flex: 1,
    position: 'relative',
  },
  searchingIndicator: {
    position: 'absolute',
    right: 12,
    top: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  searchingText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  scanButton: {
    width: 48,
    height: 48,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
    overflow: 'hidden',
  },
  scanButtonActive: {
    backgroundColor: '#B91C1C',
  },
  scanButtonPulse: {
    position: 'absolute',
    width: 48,
    height: 48,
    backgroundColor: 'rgba(220, 38, 38, 0.3)',
    borderRadius: 12,
    opacity: 0.7,
  },
  categoryContainer: {
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  categoryList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryFilter: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  categoryFilterActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  categoryFilterIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  categoryFilterText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    flex: 1,
  },
  categoryFilterTextActive: {
    color: '#FFFFFF',
  },
  categoryFilterCheck: {
    width: 16,
    height: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productsList: {
    padding: 16,
    gap: 12,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  productContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  productImageContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    overflow: 'hidden',
    flexShrink: 0,
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  productImagePlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  productInfo: {
    flex: 1,
    minWidth: 0,
  },
  productHeader: {
    marginBottom: 8,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 6,
    lineHeight: 22,
  },
  productStats: {
    marginBottom: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statIcon: {
    width: 20,
    height: 20,
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statText: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '600',
  },
  productMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productCreator: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  productDate: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  productArrow: {
    width: 32,
    height: 32,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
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
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
