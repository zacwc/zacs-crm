import React, { useState } from 'react';
import { ScrollView, Text, View, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { colors, radius, spacing } from '../theme';
import { Badge, Empty } from '../components/ui';

export const CustomersScreen: React.FC<any> = ({ navigation }) => {
  const { customers, jobs } = useStore();
  const [q, setQ] = useState('');

  const filtered = customers
    .filter((c) => {
      const s = q.trim().toLowerCase();
      if (!s) return true;
      return (
        c.name.toLowerCase().includes(s) ||
        c.suburb.toLowerCase().includes(s) ||
        c.phone.includes(s)
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const jobCount = (id: string) => jobs.filter((j) => j.customerId === id).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.h1}>Customers</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('CustomerForm', {})}
        >
          <Text style={styles.addBtnText}>+ Customer</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchWrap}>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search name, suburb, phone"
          placeholderTextColor={colors.textMuted}
          style={styles.search}
        />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {filtered.length === 0 ? (
          <Empty title="No customers" subtitle="Add your first customer to start booking work." />
        ) : (
          filtered.map((c) => (
            <TouchableOpacity
              key={c.id}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('CustomerForm', { customerId: c.id })}
              style={styles.card}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{c.name}</Text>
                <Text style={styles.muted}>
                  {c.suburb}
                  {c.phone ? ` · ${c.phone}` : ''}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: spacing.sm }}>
                <Badge
                  label={c.type}
                  color={c.type === 'Commercial' ? colors.invoiced : colors.primary}
                />
                <Text style={styles.jobs}>
                  {jobCount(c.id)} {jobCount(c.id) === 1 ? 'job' : 'jobs'}
                </Text>
              </View>
            </TouchableOpacity>
          ))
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
  searchWrap: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  search: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
  },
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
  muted: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  jobs: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
});
