import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface SummaryCardProps {
  label: string;
  value: number;
  tone: 'green' | 'amber' | 'red' | 'sage';
}

export const SummaryCard = memo(function SummaryCard({
  label,
  value,
  tone,
}: SummaryCardProps) {
  return (
    <View style={[styles.card, styles[tone]]}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 148,
    minHeight: 112,
    justifyContent: 'center',
    borderRadius: 20,
    padding: 18,
  },
  green: { backgroundColor: '#DDEBDD' },
  amber: { backgroundColor: '#F7E8C6' },
  red: { backgroundColor: '#F5DADA' },
  sage: { backgroundColor: '#EEF1E8' },
  value: { color: '#20382A', fontSize: 30, fontWeight: '800' },
  label: { color: '#526157', marginTop: 6, fontSize: 14, fontWeight: '600' },
});
