import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CategoryBadgeProps {
  category: string;
  size?: 'sm' | 'md' | 'lg';
}

export function CategoryBadge({ category, size = 'md' }: CategoryBadgeProps) {
  const getCategoryColors = (category: string) => {
    const colors = {
      'ဆန်နှင့် ကောက်ပဲသီးနှံများ': { bg: '#FEF3C7', text: '#92400E' },
      'ဟင်းသီးဟင်းရွက်များ': { bg: '#D1FAE5', text: '#065F46' },
      'သစ်သီးများ': { bg: '#FEE2E2', text: '#991B1B' },
      'အသားနှင့် ငါးများ': { bg: '#DBEAFE', text: '#1E40AF' },
      'ချက်ပြုတ်ဆီ': { bg: '#FEF3C7', text: '#92400E' },
      'အချိုရည်နှင့် ဖျော်ရည်များ': { bg: '#E0F2FE', text: '#0369A1' },
      'မုန့်နှင့် သရေစာများ': { bg: '#FCE7F3', text: '#BE185D' },
      'နို့ထွက်ပစ္စည်းနှင့် ကြက်ဥများ': { bg: '#F5F5F4', text: '#78716C' },
      'အေးခဲအစားအစာများ': { bg: '#E0F2FE', text: '#0369A1' },
      'အသုံးအဆောင်များ': { bg: '#D1FAE5', text: '#065F46' },
      'ကလေးပစ္စည်းများ': { bg: '#F3E8FF', text: '#7C3AED' },
      'အိမ်သုံးပစ္စည်းများ': { bg: '#EDE9FE', text: '#6D28D9' },
      'လောင်စာဆီ': { bg: '#F3F4F6', text: '#4B5563' },
      'အခြားများ': { bg: '#E0E7FF', text: '#3730A3' },
    };
    return colors[category as keyof typeof colors] || { bg: '#F3F4F6', text: '#4B5563' };
  };

  const colors = getCategoryColors(category);
  const sizeStyles = {
    sm: { paddingHorizontal: 8, paddingVertical: 4, fontSize: 11 },
    md: { paddingHorizontal: 12, paddingVertical: 6, fontSize: 12 },
    lg: { paddingHorizontal: 16, paddingVertical: 8, fontSize: 14 },
  };

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.bg,
          paddingHorizontal: sizeStyles[size].paddingHorizontal,
          paddingVertical: sizeStyles[size].paddingVertical,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: colors.text,
            fontSize: sizeStyles[size].fontSize,
          },
        ]}
      >
        {category}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
});