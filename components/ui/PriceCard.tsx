import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MapPin, Clock, User } from 'lucide-react-native';
import type { PriceReport } from '@/types/api';

interface PriceCardProps {
  priceReport: PriceReport;
  onPress?: () => void;
}

export function PriceCard({ priceReport, onPress }: PriceCardProps) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.price}>{priceReport.price.toLocaleString()} ကျပ်</Text>
        <Text style={styles.date}>
          {new Date(priceReport.reportedAt).toLocaleDateString()}
        </Text>
      </View>
      
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <MapPin size={14} color="#10B981" />
          <Text style={styles.detailText}>{priceReport.location}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <User size={14} color="#3B82F6" />
          <Text style={styles.detailText}>{priceReport.reportedBy}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Clock size={14} color="#6B7280" />
          <Text style={styles.detailText}>
            {new Date(priceReport.reportedAt).toLocaleTimeString()}
          </Text>
        </View>
      </View>

      {priceReport.note && (
        <View style={styles.noteContainer}>
          <Text style={styles.noteText}>"{priceReport.note}"</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#DC2626',
  },
  date: {
    fontSize: 12,
    color: '#6B7280',
  },
  details: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#4B5563',
    flex: 1,
  },
  noteContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  noteText: {
    fontSize: 13,
    color: '#6B7280',
    fontStyle: 'italic',
  },
});