import React, { useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { fmtMoney, fmtDayLabel } from '../logic';
import { colors, radius, spacing, statusColor } from '../theme';
import { Button, ChipSelect, Field, Badge } from '../components/ui';
import { CustomerType } from '../types';

export const CustomerFormScreen: React.FC<any> = ({ navigation, route }) => {
  const customerId: string | undefined = route.params?.customerId;
  const { customers, jobs, addCustomer, updateCustomer, deleteCustomer } = useStore();
  const existing = customerId ? customers.find((c) => c.id === customerId) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [type, setType] = useState<CustomerType>(existing?.type ?? 'Residential');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [email, setEmail] = useState(existing?.email ?? '');
  const [addressLine, setAddressLine] = useState(existing?.addressLine ?? '');
  const [suburb, setSuburb] = useState(existing?.suburb ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');

  const custJobs = existing
    ? jobs
        .filter((j) => j.customerId === existing.id)
        .sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate))
    : [];

  const save = () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Give the customer a name.');
      return;
    }
    if (existing) {
      updateCustomer({ ...existing, name, type, phone, email, addressLine, suburb, notes });
      navigation.goBack();
    } else {
      const c = addCustomer({ name, type, phone, email, addressLine, suburb, notes });
      // Straight into booking their first job — the natural next step.
      navigation.replace('JobForm', { customerId: c.id });
    }
  };

  const onDelete = () => {
    if (!existing) return;
    Alert.alert(
      'Delete customer?',
      'This also removes their jobs. Cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteCustomer(existing.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.h1}>{existing ? 'Edit customer' : 'New customer'}</Text>
        <TouchableOpacity onPress={save}>
          <Text style={styles.saveTop}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <Field label="Name" value={name} onChangeText={setName} placeholder="Customer or business name" />
        <ChipSelect
          label="Type"
          options={['Residential', 'Commercial']}
          value={type}
          onChange={(v) => setType(v as CustomerType)}
        />
        <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="0400 000 000" />
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="name@example.com" />
        <Field label="Address" value={addressLine} onChangeText={setAddressLine} placeholder="Street address" />
        <Field label="Suburb" value={suburb} onChangeText={setSuburb} placeholder="e.g. Red Hill" />
        <Field
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Access, pets, preferences…"
          multiline
          style={{ height: 80, textAlignVertical: 'top' }}
        />

        {existing ? (
          <View style={styles.quickRow}>
            {phone ? (
              <Button
                title="Call"
                variant="outline"
                style={{ flex: 1 }}
                onPress={() => Linking.openURL(`tel:${phone.replace(/\s/g, '')}`)}
              />
            ) : null}
            <Button
              title="+ Book job"
              style={{ flex: 1 }}
              onPress={() => navigation.navigate('JobForm', { customerId: existing.id })}
            />
          </View>
        ) : null}

        {existing && custJobs.length > 0 ? (
          <View style={{ marginTop: spacing.lg }}>
            <Text style={styles.jobsHead}>Job history</Text>
            {custJobs.map((j) => (
              <TouchableOpacity
                key={j.id}
                style={styles.jobRow}
                onPress={() => navigation.navigate('JobForm', { jobId: j.id })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.jobService}>{j.service}</Text>
                  <Text style={styles.muted}>{fmtDayLabel(j.scheduledDate)}</Text>
                </View>
                <Badge label={j.status} color={statusColor(j.status)} />
                <Text style={styles.jobPrice}>{fmtMoney(j.price)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        <Button title="Save customer" onPress={save} style={{ marginTop: spacing.lg }} />

        {existing ? (
          <Button title="Delete customer" variant="danger" onPress={onDelete} style={{ marginTop: spacing.md }} />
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
  quickRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  jobsHead: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  jobRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  jobService: { fontWeight: '700', color: colors.text },
  jobPrice: { fontWeight: '800', color: colors.text },
  muted: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
});
