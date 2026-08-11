import React, { useState } from 'react';
import { ScrollView, Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { fmtMoney, fmtDayLabel } from '../logic';
import { colors, radius, spacing, statusColor } from '../theme';
import { Badge, Empty } from '../components/ui';
import { JobStatus } from '../types';

const FILTERS: (JobStatus | 'all')[] = [
  'all',
  'quoted',
  'scheduled',
  'completed',
  'invoiced',
  'paid',
];

export const JobsScreen: React.FC<any> = ({ navigation }) => {
  const { jobs, getCustomer } = useStore();
  const [filter, setFilter] = useState<JobStatus | 'all'>('all');

  const list = jobs
    .filter((j) => (filter === 'all' ? true : j.status === filter))
    .sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.h1}>Jobs</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('JobForm', {})}
        >
          <Text style={styles.addBtnText}>+ Job</Text>
        </TouchableOpacity>
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                style={[styles.filter, active && styles.filterActive]}
              >
                <Text style={[styles.filterText, active && { color: '#fff' }]}>
                  {f}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {list.length === 0 ? (
          <Empty title="No jobs here" subtitle="Tap + Job to add one." />
        ) : (
          list.map((j) => {
            const c = getCustomer(j.customerId);
            return (
              <TouchableOpacity
                key={j.id}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('JobForm', { jobId: j.id })}
                style={styles.card}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{c?.name ?? 'Unknown'}</Text>
                  <Text style={styles.muted}>
                    {j.service} · {fmtDayLabel(j.scheduledDate)}
                  </Text>
                  <View style={{ flexDirection: 'row', marginTop: spacing.sm }}>
                    <Badge label={j.status} color={statusColor(j.status)} />
                    {j.recurrence !== 'none' ? (
                      <View style={{ marginLeft: spacing.sm }}>
                        <Badge label={j.recurrence} color={colors.accent} />
                      </View>
                    ) : null}
                  </View>
                </View>
                <Text style={styles.price}>{fmtMoney(j.price)}</Text>
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  h1: { fontSize: 24, fontWeight: '800', color: colors.text },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
  },
  addBtnText: { color: '#fff', fontWeight: '700' },
  filterRow: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.sm },
  filter: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: 6,
    marginRight: spacing.sm,
  },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.text, fontWeight: '600', textTransform: 'capitalize' },
  container: { paddingHorizontal: spacing.lg },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  price: { fontSize: 16, fontWeight: '800', color: colors.text, marginLeft: spacing.md },
  muted: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
});
