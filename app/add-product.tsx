import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Package, Tag, User, FileText, Plus } from 'lucide-react-native';
import { useCreateBaseProduct } from '@/hooks/useApi';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

export default function AddProductScreen() {
  const { baseProductId } = useLocalSearchParams<{ baseProductId?: string }>();
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    createdBy: '',
  });
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const createBaseProductMutation = useCreateBaseProduct();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const savedUserName = await AsyncStorage.getItem('userName');
      if (savedUserName) {
        setFormData(prev => ({ ...prev, createdBy: savedUserName }));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.name || !formData.category || !formData.createdBy) {
      Alert.alert('အမှား', 'ကျေးဇူးပြု၍ လိုအပ်သော အကွက်များကို ဖြည့်ပါ');
      return;
    }

    try {
      // Save user name to storage
      await AsyncStorage.setItem('userName', formData.createdBy.trim());

      // Create base product
      const newProduct = await createBaseProductMutation.mutateAsync({
        name: formData.name.trim(),
        category: formData.category,
        createdBy: formData.createdBy.trim(),
        createdAt: new Date().toISOString(),
      });

      Alert.alert(
        'အောင်မြင်သည်', 
        'ကုန်ပစ္စည်း ဖန်တီးပြီးပါပြီ',
        [
          {
            text: 'ကောင်းပြီ',
            onPress: () => router.push(`/base-product/${newProduct.id}`),
          },
        ]
      );
    } catch (error) {
      console.error('Error creating base product:', error);
      Alert.alert(
        'အမှား',
        'ကုန်ပစ္စည်း ဖန်တီးရာတွင် အမှားရှိနေပါသည်။ ထပ်မံကြိုးစားကြည့်ပါ။'
      );
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'ဆန်နှင့် ကောက်ပဲသီးနှံများ': '#F59E0B',
      'ဟင်းသီးဟင်းရွက်များ': '#10B981',
      'သစ်သီးများ': '#EF4444',
      'အသားနှင့် ငါးများ': '#3B82F6',
      'ချက်ပြုတ်ဆီ': '#F59E0B',
      'အချိုရည်နှင့် ဖျော်ရည်များ': '#06B6D4',
      'မုန့်နှင့် သရေစာများ': '#EC4899',
      'နို့ထွက်ပစ္စည်းနှင့် ကြက်ဥများ': '#78716C',
      'အေးခဲအစားအစာများ': '#0EA5E9',
      'အသုံးအဆောင်များ': '#059669',
      'ကလေးပစ္စည်းများ': '#8B5CF6',
      'အိမ်သုံးပစ္စည်းများ': '#7C3AED',
      'လောင်စာဆီ': '#6B7280',
      'အခြားများ': '#4F46E5',
    };
    return colors[category as keyof typeof colors] || '#6B7280';
  };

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
          <Text style={styles.headerTitle}>ကုန်ပစ္စည်း အသစ်ထည့်ရန်</Text>
          <Text style={styles.headerSubtitle}>
            လူထုအတွက် ကုန်ပစ္စည်း အသစ်ဖန်တီးပါ
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>ကုန်ပစ္စည်း အချက်အလက်</Text>
          <Text style={styles.formSubtitle}>
            ကုန်ပစ္စည်း အမည်နှင့် အမျိုးအစားကို ရွေးချယ်ပါ
          </Text>

          {/* Product Name Input */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Package size={20} color="#DC2626" />
              <Text style={styles.labelText}>ကုန်ပစ္စည်း အမည် *</Text>
            </View>
            <TextInput
              style={styles.textInput}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="ဥပမာ - ဆန်၊ ကြက်သား၊ ပဲတီ"
              placeholderTextColor="#9CA3AF"
            />
            <Text style={styles.helpText}>
              ကုန်ပစ္စည်း၏ အဓိက အမည်ကို ရိုက်ထည့်ပါ
            </Text>
          </View>

          {/* Category Selection */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Tag size={20} color="#059669" />
              <Text style={styles.labelText}>အမျိုးအစား *</Text>
            </View>
            <TouchableOpacity
              style={[
                styles.categoryButton,
                formData.category && { borderColor: getCategoryColor(formData.category) }
              ]}
              onPress={() => setShowCategoryPicker(!showCategoryPicker)}
            >
              <Text style={[
                styles.categoryButtonText,
                formData.category && { color: getCategoryColor(formData.category) }
              ]}>
                {formData.category || 'အမျိုးအစား ရွေးချယ်ပါ'}
              </Text>
              <Tag size={16} color={formData.category ? getCategoryColor(formData.category) : '#9CA3AF'} />
            </TouchableOpacity>
            
            {showCategoryPicker && (
              <View style={styles.categoryPicker}>
                <ScrollView style={styles.categoryList} nestedScrollEnabled>
                  {categories.map((category) => (
                    <TouchableOpacity
                      key={category}
                      style={[
                        styles.categoryItem,
                        formData.category === category && styles.categoryItemSelected
                      ]}
                      onPress={() => {
                        setFormData({ ...formData, category });
                        setShowCategoryPicker(false);
                      }}
                    >
                      <View style={[
                        styles.categoryDot,
                        { backgroundColor: getCategoryColor(category) }
                      ]} />
                      <Text style={[
                        styles.categoryItemText,
                        formData.category === category && styles.categoryItemTextSelected
                      ]}>
                        {category}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
            <Text style={styles.helpText}>
              ကုန်ပစ္စည်းနှင့် သက်ဆိုင်သော အမျိုးအစားကို ရွေးချယ်ပါ
            </Text>
          </View>

          {/* Creator Name Input */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <User size={20} color="#2563EB" />
              <Text style={styles.labelText}>သင့်အမည် *</Text>
            </View>
            <TextInput
              style={styles.textInput}
              value={formData.createdBy}
              onChangeText={(text) => setFormData({ ...formData, createdBy: text })}
              placeholder="သင့်အမည် ရိုက်ထည့်ပါ"
              placeholderTextColor="#9CA3AF"
            />
            <Text style={styles.helpText}>
              ကုန်ပစ္စည်း ဖန်တီးသူအဖြစ် သင့်အမည်ကို မှတ်တမ်းတင်ပါမည်
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={createBaseProductMutation.isPending}
          >
            {createBaseProductMutation.isPending ? (
              <LoadingSpinner size="sm" color="#FFFFFF" />
            ) : (
              <Plus size={20} color="#FFFFFF" />
            )}
            <Text style={styles.submitButtonText}>
              {createBaseProductMutation.isPending ? 'ဖန်တီးနေသည်...' : 'ကုန်ပစ္စည်း ဖန်တီးရန်'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            ကုန်ပစ္စည်း ဖန်တီးပြီးနောက် အမျိုးအစားများ ထည့်သွင်းနိုင်ပါသည်
          </Text>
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
  scrollView: {
    flex: 1,
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 16,
    padding: 20,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  labelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  textInput: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  categoryButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
  },
  categoryButtonText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  categoryPicker: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    maxHeight: 200,
  },
  categoryList: {
    maxHeight: 200,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 12,
  },
  categoryItemSelected: {
    backgroundColor: '#F3F4F6',
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  categoryItemText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  categoryItemTextSelected: {
    fontWeight: '600',
    color: '#111827',
  },
  helpText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 6,
    lineHeight: 16,
  },
  submitButton: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 16,
  },
  bottomPadding: {
    height: 20,
  },
});