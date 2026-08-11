import React from 'react';
import { ScrollView, Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { computeMetrics, fmtMoney, fmtDayLabel, todayISO } from '../logic';
import { colors, radius, spacing, statusColor } from '../theme';
import { Card, Badge } from '../components/ui';

const MONTHLY_TARGET = 50000;

const Stat: React.FC<{
  label: string;
  value: string;
  hint?: string;
  accent?: string;
}> = ({ label, value, hint, accent = colors.primary }) => (
  <View style={styles.stat}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
    {hint ? <Text style={styles.statHint}>{hint}</Text> : null}
  </View>
);

export const DashboardScreen: React.FC<any> = ({ navigation }) => {
  const { jobs, customers, getCustomer } = useStore();
  const m = computeMetrics(jobs, customers.length);

  const pct = Math.min(100, Math.round((m.revenueThisMonth / MONTHLY_TARGET) * 100));

  const today = todayISO();
  const todaysJobs = jobs
    .filter((j) => j.scheduledDate === today && j.status !== 'cancelled')
    .sort((a, b) => (getCustomer(a.customerId)?.suburb ?? '').localeCompare(getCustomer(b.customerId)?.suburb ?? ''));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.h1}>Zac's Window Cleaning</Text>
        <Text style={styles.sub}>Canberra</Text>

        {/* Target progress */}
        <Card style={styles.targetCard}>
          <View style={styles.targetTop}>
            <Text style={styles.targetLabel}>Revenue this month</Text>
            <Text style={styles.targetPct}>{pct}%</Text>
          </View>
          <Text style={styles.targetValue}>{fmtMoney(m.revenueThisMonth)}</Text>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${pct}%` }]} />
          </View>
          <Text style={styles.targetHint}>
            Goal {fmtMoney(MONTHLY_TARGET)} · {fmtMoney(MONTHLY_TARGET - m.revenueThisMonth)} to go
          </Text>
        </Card>

        {/* Key metrics */}
        <View style={styles.statRow}>
          <Stat
            label="Recurring MRR"
            value={fmtMoney(m.recurringMrr)}
            hint="normalised monthly"
            accent={colors.paid}
          />
          <Stat
            label="Booked pipeline"
            value={fmtMoney(m.bookedPipeline)}
            hint="quoted + scheduled"
            accent={colors.scheduled}
          />
        </View>
        <View style={styles.statRow}>
          <Stat
            label="Unpaid invoices"
            value={fmtMoney(m.unpaid)}
            accent={colors.invoiced}
          />
          <Stat
            label="Customers"
            value={String(m.activeCustomers)}
            hint={`${m.jobsThisMonth} jobs this month`}
          />
        </View>

        {/* Today's run */}
        <View style={styles.sectionHead}>
          <Text style={styles.h2}>Today's run</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Schedule')}>
            <Text style={styles.link}>Full schedule</Text>
          </TouchableOpacity>
        </View>

        {todaysJobs.length === 0 ? (
          <Card>
            <Text style={styles.muted}>No jobs booked for today.</Text>
          </Card>
        ) : (
          todaysJobs.map((j) => {
            const c = getCustomer(j.customerId);
            return (
              <TouchableOpacity
                key={j.id}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('JobForm', { jobId: j.id })}
              >
                <Card>
                  <View style={styles.jobTop}>
                    <Text style={styles.jobName}>{c?.name ?? 'Unknown'}</Text>
                    <Text style={styles.jobPrice}>{fmtMoney(j.price)}</Text>
                  </View>
                  <Text style={styles.muted}>
                    {c?.suburb} · {j.service}
                  </Text>
                  <View style={{ marginTop: spacing.sm, flexDirection: 'row' }}>
                    <Badge label={j.status} color={statusColor(j.status)} />
                    {j.recurrence !== 'none' ? (
                      <View style={{ marginLeft: spacing.sm }}>
                        <Badge label={j.recurrence} color={colors.accent} />
                      </View>
                    ) : null}
                  </View>
                </Card>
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
  container: { padding: spacing.lg },
  h1: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { fontSize: 15, color: colors.textMuted, marginBottom: spacing.lg },
  targetCard: { backgroundColor: colors.surface },
  targetTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  targetLabel: { fontSize: 14, color: colors.textMuted, fontWeight: '600' },
  targetPct: { fontSize: 14, color: colors.primary, fontWeight: '800' },
  targetValue: { fontSize: 32, fontWeight: '800', color: colors.text, marginVertical: spacing.sm },
  bar: {
    height: 10,
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  barFill: { height: 10, backgroundColor: colors.primary, borderRadius: radius.pill },
  targetHint: { fontSize: 13, color: colors.textMuted, marginTop: spacing.sm },
  statRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  statLabel: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  statValue: { fontSize: 22, fontWeight: '800', marginTop: 4 },
  statHint: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  h2: { fontSize: 18, fontWeight: '800', color: colors.text },
  link: { color: colors.primary, fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: 14 },
  jobTop: { flexDirection: 'row', justifyContent: 'space-between' },
  jobName: { fontSize: 16, fontWeight: '700', color: colors.text },
  jobPrice: { fontSize: 16, fontWeight: '800', color: colors.text },
});
