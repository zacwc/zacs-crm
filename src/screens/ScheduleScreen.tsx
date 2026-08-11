import React from 'react';
import { ScrollView, Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { fmtMoney, fmtDayLabel, todayISO } from '../logic';
import { colors, radius, spacing, statusColor } from '../theme';
import { Badge, Empty } from '../components/ui';
import { Job } from '../types';

export const ScheduleScreen: React.FC<any> = ({ navigation }) => {
  const { jobs, getCustomer } = useStore();
  const today = todayISO();

  // Upcoming + today, active only, grouped by date.
  const upcoming = jobs
    .filter((j) => j.scheduledDate >= today && j.status !== 'cancelled' && j.status !== 'paid')
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));

  const byDay = new Map<string, Job[]>();
  for (const j of upcoming) {
    const arr = byDay.get(j.scheduledDate) ?? [];
    arr.push(j);
    byDay.set(j.scheduledDate, arr);
  }

  const days = [...byDay.keys()].sort();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.h1}>Schedule</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('JobForm', {})}
        >
          <Text style={styles.addBtnText}>+ Job</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {days.length === 0 ? (
          <Empty title="Nothing booked" subtitle="Add a job to start building the run sheet." />
        ) : (
          days.map((day) => {
            const list = byDay.get(day)!;
            // Cluster by suburb within the day to minimise drive time.
            const sorted = [...list].sort((a, b) => {
              const sa = getCustomer(a.customerId)?.suburb ?? '';
              const sb = getCustomer(b.customerId)?.suburb ?? '';
              return sa.localeCompare(sb);
            });
            const dayValue = list.reduce((s, j) => s + j.price, 0);

            // Detect suburb changes so we can visually group the run.
            let lastSuburb = '';

            return (
              <View key={day} style={{ marginBottom: spacing.xl }}>
                <View style={styles.dayHead}>
                  <Text style={styles.dayLabel}>{fmtDayLabel(day)}</Text>
                  <Text style={styles.dayMeta}>
                    {list.length} {list.length === 1 ? 'job' : 'jobs'} · {fmtMoney(dayValue)}
                  </Text>
                </View>

                {sorted.map((j) => {
                  const c = getCustomer(j.customerId);
                  const suburb = c?.suburb ?? 'No suburb';
                  const showSuburb = suburb !== lastSuburb;
                  lastSuburb = suburb;
                  return (
                    <View key={j.id}>
                      {showSuburb ? (
                        <Text style={styles.suburbHead}>{suburb}</Text>
                      ) : null}
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => navigation.navigate('JobForm', { jobId: j.id })}
                        style={styles.jobCard}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={styles.jobName}>{c?.name ?? 'Unknown'}</Text>
                          <Text style={styles.muted}>
                            {j.service}
                            {c?.addressLine ? ` · ${c.addressLine}` : ''}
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
                        <Text style={styles.jobPrice}>{fmtMoney(j.price)}</Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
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
  container: { paddingHorizontal: spacing.lg },
  dayHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.sm,
  },
  dayLabel: { fontSize: 17, fontWeight: '800', color: colors.text },
  dayMeta: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  suburbHead: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  jobCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  jobName: { fontSize: 16, fontWeight: '700', color: colors.text },
  jobPrice: { fontSize: 16, fontWeight: '800', color: colors.text, marginLeft: spacing.md },
  muted: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
});
