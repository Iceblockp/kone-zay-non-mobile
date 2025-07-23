import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Plus, Package } from 'lucide-react-native';
import { useBaseProduct, useVariants } from '@/hooks/useApi';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CategoryBadge } from '@/components/ui/CategoryBadge';

export default function BaseProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [refreshing, setRefreshing] = useState(false);

  const { 
    data: baseProduct, 
    isLoading: isLoadingProduct, 
    refetch: refetchProduct 
  } = useBaseProduct(id!);
  
  const { 
    data: variantsData, 
    isLoading: isLoadingVariants,
    refetch: refetchVariants 
  } = useVariants({ baseProductId: id });

  const variants = variantsData?.pages.flatMap(page => page.data) || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchProduct(), refetchVariants()]);
    setRefreshing(false);
  };

  if (isLoadingProduct || isLoadingVariants) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="lg" />
          <Text style={styles.loadingText}>ကုန်ပစ္စည်း ရယူနေပါသည်...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!baseProduct) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Package size={48} color="#DC2626" />
          <Text style={styles.errorTitle}>ကုန်ပစ္စည်း မတွေ့ပါ</Text>
          <Text style={styles.errorSubtitle}>
            သင်ရှာနေသော ကုန်ပစ္စည်း မရှိပါ
          </Text>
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
            {baseProduct.name}
          </Text>
          <CategoryBadge category={baseProduct.category} size="sm" />
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push(`/add-variant?baseProductId=${id}`)}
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
        {/* Product Image */}
        {baseProduct.imageUrl && (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: baseProduct.imageUrl }}
              style={styles.productImage}
              resizeMode="contain"
            />
          </View>
        )}

        {/* Product Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>ကုန်ပစ္စည်း အချက်အလက်</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ဖန်တီးသူ:</Text>
            <Text style={styles.infoValue}>{baseProduct.createdBy}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ဖန်တီးသည့်ရက်:</Text>
            <Text style={styles.infoValue}>
              {new Date(baseProduct.createdAt).toLocaleDateString()}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>အမျိုးအစားများ:</Text>
            <Text style={styles.infoValue}>{variants.length}</Text>
          </View>
        </View>

        {/* Variants List */}
        <View style={styles.variantsSection}>
          <Text style={styles.sectionTitle}>အမျိုးအစားများ</Text>
          
          {variants.length === 0 ? (
            <View style={styles.emptyVariants}>
              <Package size={48} color="#9CA3AF" />
              <Text style={styles.emptyTitle}>အမျိုးအစား မရှိသေးပါ</Text>
              <Text style={styles.emptySubtitle}>
                ဤကုန်ပစ္စည်းအတွက် ပထမဆုံး အမျိုးအစားကို ထည့်သွင်းပါ
              </Text>
              <TouchableOpacity
                style={styles.addVariantButton}
                onPress={() => router.push(`/add-variant?baseProductId=${id}`)}
              >
                <Plus size={16} color="#FFFFFF" />
                <Text style={styles.addVariantButtonText}>
                  အမျိုးအစား အသစ်ထည့်ရန်
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.variantsList}>
              {variants.map((variant) => (
                <TouchableOpacity
                  key={variant.id}
                  style={styles.variantCard}
                  onPress={() => router.push(`/variant/${variant.id}`)}
                >
                  {variant.imageUrl && (
                    <Image
                      source={{ uri: variant.imageUrl }}
                      style={styles.variantImage}
                      resizeMode="cover"
                    />
                  )}
                  
                  <View style={styles.variantContent}>
                    <Text style={styles.variantName} numberOfLines={2}>
                      {variant.variantName}
                    </Text>
                    
                    <Text style={styles.variantUnit}>
                      {variant.unit}
                      {variant.sizeValue ? ` (${variant.sizeValue})` : ''}
                    </Text>
                    
                    {variant.barcode && (
                      <Text style={styles.variantBarcode}>
                        ဘားကုဒ်: {variant.barcode}
                      </Text>
                    )}

                    {variant.latestPriceReport && (
                      <View style={styles.priceInfo}>
                        <Text style={styles.latestPrice}>
                          {variant.latestPriceReport.price.toLocaleString()} ကျပ်
                        </Text>
                        <Text style={styles.priceLocation}>
                          {variant.latestPriceReport.location}
                        </Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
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
  errorSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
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
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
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
  productImage: {
    width: '100%',
    height: 200,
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
  variantsSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  emptyVariants: {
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
  addVariantButton: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  addVariantButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  variantsList: {
    gap: 12,
  },
  variantCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  variantImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  variantContent: {
    flex: 1,
    gap: 4,
  },
  variantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  variantUnit: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '600',
  },
  variantBarcode: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'monospace',
  },
  priceInfo: {
    marginTop: 8,
    gap: 2,
  },
  latestPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#DC2626',
  },
  priceLocation: {
    fontSize: 12,
    color: '#6B7280',
  },
  bottomPadding: {
    height: 20,
  },
});