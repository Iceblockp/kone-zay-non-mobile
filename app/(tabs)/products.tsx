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
import { Package, Plus } from 'lucide-react-native';
import { useBaseProducts } from '@/hooks/useApi';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { SearchBar } from '@/components/ui/SearchBar';
import type { BaseProduct } from '@/types/api';

export default function ProductsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    string | undefined
  >();

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useBaseProducts({ search: searchQuery, category: selectedCategory });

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

  const renderProduct = ({ item }: { item: BaseProduct }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => router.push(`/base-product/${item.id}`)}
    >
      <View style={styles.productContent}>
        {item.imageUrl && (
          <View style={styles.productImageContainer}>
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.productImage}
              resizeMode="cover"
            />
          </View>
        )}

        <View
          style={[styles.productInfo, !item.imageUrl && styles.productInfoFull]}
        >
          <View style={styles.productHeader}>
            <Text style={styles.productName} numberOfLines={2}>
              {item.name}
            </Text>
            <CategoryBadge category={item.category} />
          </View>

          <View style={styles.productDetails}>
            <Text style={styles.productVariants}>
              {item.variants?.length || 0} အမျိုးအစား
            </Text>
            <Text style={styles.productCreator}>
              ဖန်တီးသူ: {item.createdBy}
            </Text>
            <Text style={styles.productDate}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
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
    >
      <Text
        style={[
          styles.categoryFilterText,
          selectedCategory === item && styles.categoryFilterTextActive,
        ]}
      >
        {item}
      </Text>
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

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="ကုန်ပစ္စည်း အမည်ဖြင့် ရှာဖွေရန်..."
        onClear={() => setSearchQuery('')}
      />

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
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryFilterActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  categoryFilterText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  categoryFilterTextActive: {
    color: '#FFFFFF',
  },
  productsList: {
    padding: 16,
    gap: 12,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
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
    width: 80,
    height: 80,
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  productDetails: {
    gap: 4,
  },
  productVariants: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '600',
  },
  productCreator: {
    fontSize: 13,
    color: '#6B7280',
  },
  productDate: {
    fontSize: 12,
    color: '#9CA3AF',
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
