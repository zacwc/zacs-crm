import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store';
import {
  addDays,
  fmtDayLabel,
  fmtMoney,
  todayISO,
  nextOccurrence,
} from '../logic';
import { colors, radius, spacing, statusColor } from '../theme';
import { Button, ChipSelect, Field } from '../components/ui';
import {
  JOB_STATUSES,
  RECURRENCES,
  SERVICE_TYPES,
  ServiceType,
  Recurrence,
  JobStatus,
} from '../types';

export const JobFormScreen: React.FC<any> = ({ navigation, route }) => {
  const jobId: string | undefined = route.params?.jobId;
  const presetCustomerId: string | undefined = route.params?.customerId;
  const { jobs, customers, addJob, updateJob, deleteJob, completeJob, getCustomer } =
    useStore();

  const existing = jobId ? jobs.find((j) => j.id === jobId) : undefined;

  const [customerId, setCustomerId] = useState(
    existing?.customerId ?? presetCustomerId ?? customers[0]?.id ?? ''
  );
  const [service, setService] = useState<ServiceType>(
    existing?.service ?? 'Window Cleaning'
  );
  const [date, setDate] = useState(existing?.scheduledDate ?? todayISO());
  const [price, setPrice] = useState(String(existing?.price ?? ''));
  const [recurrence, setRecurrence] = useState<Recurrence>(
    existing?.recurrence ?? 'none'
  );
  const [status, setStatus] = useState<JobStatus>(existing?.status ?? 'scheduled');
  const [notes, setNotes] = useState(existing?.notes ?? '');

  const rebookPreview = useMemo(
    () => (recurrence !== 'none' ? nextOccurrence(date, recurrence) : null),
    [recurrence, date]
  );

  const save = () => {
    if (!customerId) {
      Alert.alert('Pick a customer', 'Add a customer first, then book their job.');
      return;
    }
    const p = parseFloat(price) || 0;
    if (existing) {
      updateJob({
        ...existing,
        customerId,
        service,
        scheduledDate: date,
        price: p,
        recurrence,
        status,
        notes,
      });
    } else {
      addJob({
        customerId,
        service,
        scheduledDate: date,
        price: p,
        recurrence,
        status,
        notes,
      });
    }
    navigation.goBack();
  };

  const onComplete = () => {
    if (!existing) return;
    const created = completeJob(existing.id);
    if (created) {
      Alert.alert(
        'Job completed',
        `Next ${recurrence} visit auto-booked for ${fmtDayLabel(
          created.scheduledDate
        )}. Don't forget to ask for a review!`
      );
    }
    navigation.goBack();
  };

  const onDelete = () => {
    if (!existing) return;
    Alert.alert('Delete job?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteJob(existing.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.h1}>{existing ? 'Edit job' : 'New job'}</Text>
        <TouchableOpacity onPress={save}>
          <Text style={styles.saveTop}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* Customer picker */}
        <Text style={styles.label}>Customer</Text>
        {customers.length === 0 ? (
          <Text style={styles.muted}>No customers yet — add one first.</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.lg }}>
            {customers.map((c) => {
              const active = c.id === customerId;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setCustomerId(c.id)}
                  style={[styles.custChip, active && styles.custChipActive]}
                >
                  <Text style={[styles.custName, active && { color: '#fff' }]}>
                    {c.name}
                  </Text>
                  <Text style={[styles.custSub, active && { color: '#e0e7ff' }]}>
                    {c.suburb}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <ChipSelect
          label="Service"
          options={SERVICE_TYPES}
          value={service}
          onChange={(v) => setService(v as ServiceType)}
        />

        {/* Date */}
        <Text style={styles.label}>Date · {fmtDayLabel(date)}</Text>
        <View style={styles.dateRow}>
          <TouchableOpacity style={styles.stepBtn} onPress={() => setDate(addDays(date, -1))}>
            <Text style={styles.stepText}>−1d</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dateMid} onPress={() => setDate(todayISO())}>
            <Text style={styles.dateMidText}>{date}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.stepBtn} onPress={() => setDate(addDays(date, 1))}>
            <Text style={styles.stepText}>+1d</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.stepBtn} onPress={() => setDate(addDays(date, 7))}>
            <Text style={styles.stepText}>+1w</Text>
          </TouchableOpacity>
        </View>

        <Field
          label="Price (AUD)"
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
          placeholder="e.g. 280"
        />

        <ChipSelect
          label="Recurrence"
          options={RECURRENCES}
          value={recurrence}
          onChange={(v) => setRecurrence(v as Recurrence)}
          colorFor={() => colors.accent}
        />
        {rebookPreview ? (
          <Text style={styles.hint}>
            Next visit will auto-book for {fmtDayLabel(rebookPreview)} when this one is completed.
          </Text>
        ) : null}

        <ChipSelect
          label="Status"
          options={JOB_STATUSES}
          value={status}
          onChange={(v) => setStatus(v as JobStatus)}
          colorFor={(v) => statusColor(v)}
        />

        <Field
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Access, gate code, pets, quote details…"
          multiline
          style={{ height: 90, textAlignVertical: 'top' }}
        />

        <Button title="Save job" onPress={save} style={{ marginTop: spacing.sm }} />

        {existing && existing.status !== 'completed' && existing.status !== 'paid' ? (
          <Button
            title="Mark complete"
            variant="outline"
            onPress={onComplete}
            style={{ marginTop: spacing.md }}
          />
        ) : null}

        {existing ? (
          <Button
            title="Delete job"
            variant="danger"
            onPress={onDelete}
            style={{ marginTop: spacing.md }}
          />
        ) : null}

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
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  h1: { fontSize: 17, fontWeight: '800', color: colors.text },
  cancel: { color: colors.textMuted, fontWeight: '600', fontSize: 15 },
  saveTop: { color: colors.primary, fontWeight: '800', fontSize: 15 },
  container: { padding: spacing.lg },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  muted: { color: colors.textMuted, marginBottom: spacing.lg },
  hint: {
    color: colors.accent,
    fontSize: 13,
    marginTop: -spacing.sm,
    marginBottom: spacing.lg,
    fontWeight: '600',
  },
  custChip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginRight: spacing.sm,
    minWidth: 130,
  },
  custChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  custName: { fontWeight: '700', color: colors.text, fontSize: 15 },
  custSub: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  dateRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  stepBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  stepText: { fontWeight: '700', color: colors.text },
  dateMid: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  dateMidText: { fontWeight: '700', color: colors.text, fontSize: 15 },
});
