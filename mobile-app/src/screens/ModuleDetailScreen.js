import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { loadModuleData, MODULES, saveModuleData } from '../data/moduleCatalog';
import { colors } from '../theme';

export default function ModuleDetailScreen({ navigation, route }) {
  const module = MODULES.find((item) => item.id === route.params?.moduleId) || MODULES[0];
  const [allRecords, setAllRecords] = useState({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => {
    navigation.setOptions({ title: module.title });
  }, [module.title, navigation]);

  useEffect(() => {
    let active = true;
    loadModuleData()
      .then((data) => { if (active) setAllRecords(data); })
      .catch(() => Alert.alert('Load failed', 'Could not load local example records.'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const records = allRecords[module.id] || [];
  const normalizedSearch = search.trim().toLowerCase();
  const visibleRecords = useMemo(() => records.filter((record) =>
    Object.values(record).some((value) => String(value ?? '').toLowerCase().includes(normalizedSearch))), [records, normalizedSearch]);

  const persist = async (nextData) => {
    setAllRecords(nextData);
    try {
      await saveModuleData(nextData);
    } catch (error) {
      Alert.alert('Save failed', 'This update could not be stored on the device.');
    }
  };

  const openNewRecord = () => {
    const initial = {};
    module.fields.forEach((field) => {
      initial[field.key] = field.type === 'status' ? field.options[0] : '';
    });
    setEditingId(null);
    setForm(initial);
    setModalVisible(true);
  };

  const openEditRecord = (record) => {
    const values = {};
    module.fields.forEach((field) => { values[field.key] = String(record[field.key] ?? ''); });
    setEditingId(record.id);
    setForm(values);
    setModalVisible(true);
  };

  const saveRecord = async () => {
    const requiredField = module.fields.find((field) => field.required && !String(form[field.key] || '').trim());
    if (requiredField) {
      Alert.alert('Required', `${requiredField.label} is required.`);
      return;
    }

    const currentRecords = allRecords[module.id] || [];
    const nextRecord = { ...form, id: editingId || `${module.id}-${Date.now()}` };
    const nextRecords = editingId
      ? currentRecords.map((record) => record.id === editingId ? nextRecord : record)
      : [nextRecord, ...currentRecords];
    setModalVisible(false);
    await persist({ ...allRecords, [module.id]: nextRecords });
  };

  const advanceStatus = async (record) => {
    const statusField = module.fields.find((field) => field.key === 'status' && field.type === 'status');
    if (!statusField) return;
    const currentIndex = statusField.options.indexOf(record.status);
    const nextStatus = statusField.options[(currentIndex + 1 + statusField.options.length) % statusField.options.length];
    const nextRecords = records.map((item) => item.id === record.id ? { ...item, status: nextStatus } : item);
    await persist({ ...allRecords, [module.id]: nextRecords });
  };

  const deleteRecord = (record) => {
    Alert.alert('Delete record?', `Remove ${record[module.titleField] || 'this record'} from this device?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => persist({ ...allRecords, [module.id]: records.filter((item) => item.id !== record.id) }),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={visibleRecords}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={(
          <>
            <View style={styles.introRow}>
              <View style={styles.moduleIcon}><Ionicons name={module.icon} size={22} color={colors.primary} /></View>
              <View style={styles.introCopy}>
                <Text style={styles.moduleTitle}>{module.title}</Text>
                <Text style={styles.moduleDescription}>{module.description}</Text>
              </View>
            </View>
            <View style={styles.toolbar}>
              <View style={styles.searchWrap}>
                <Ionicons name="search-outline" size={18} color={colors.muted} />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder={`Search ${module.title.toLowerCase()}`}
                  placeholderTextColor={colors.muted}
                  style={styles.searchInput}
                  returnKeyType="search"
                />
              </View>
              <TouchableOpacity onPress={openNewRecord} style={styles.addButton} accessibilityLabel={`Add ${module.title} record`}>
                <Ionicons name="add" size={20} color="#fff" />
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.resultCount}>{records.length} records on this device</Text>
          </>
        )}
        renderItem={({ item }) => (
          <RecordCard
            module={module}
            record={item}
            onEdit={() => openEditRecord(item)}
            onDelete={() => deleteRecord(item)}
            onAdvanceStatus={() => advanceStatus(item)}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>{loading ? 'Loading example records...' : 'No records yet. Add one to get started.'}</Text>}
      />
      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView style={styles.modalRoot} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalIconButton} accessibilityLabel="Close form">
              <Ionicons name="close" size={22} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{editingId ? 'Edit record' : `New ${module.title}`}</Text>
            <TouchableOpacity onPress={saveRecord} style={styles.saveButton}>
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.formContent}>
            {module.fields.map((field) => (
              <View key={field.key} style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{field.label}{field.required ? ' *' : ''}</Text>
                {field.type === 'status' ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statusOptions}>
                    {field.options.map((option) => (
                      <TouchableOpacity
                        key={option}
                        onPress={() => setForm((current) => ({ ...current, [field.key]: option }))}
                        style={[styles.statusOption, form[field.key] === option && styles.statusOptionActive]}
                      >
                        <Text style={[styles.statusOptionText, form[field.key] === option && styles.statusOptionTextActive]}>{option.replaceAll('_', ' ')}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                ) : (
                  <TextInput
                    value={form[field.key] || ''}
                    onChangeText={(value) => setForm((current) => ({ ...current, [field.key]: value }))}
                    placeholder={field.label}
                    placeholderTextColor={colors.muted}
                    keyboardType={field.type === 'number' ? 'decimal-pad' : 'default'}
                    autoCapitalize={field.key === 'email' ? 'none' : 'sentences'}
                    style={styles.input}
                  />
                )}
              </View>
            ))}
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function RecordCard({ module, record, onEdit, onDelete, onAdvanceStatus }) {
  const details = module.summaryFields.map((key) => record[key]).filter(Boolean);
  const statusField = module.fields.find((field) => field.key === 'status' && field.type === 'status');
  return (
    <View style={styles.recordCard}>
      <View style={styles.recordTop}>
        <View style={styles.recordTitleWrap}>
          <Text style={styles.recordTitle} numberOfLines={2}>{record[module.titleField] || 'Untitled record'}</Text>
          {details.length ? <Text style={styles.recordMeta} numberOfLines={1}>{details.join(' · ')}</Text> : null}
        </View>
        {statusField ? (
          <TouchableOpacity onPress={onAdvanceStatus} style={[styles.statusBadge, statusColor(record.status)]} accessibilityLabel={`Change status from ${record.status}`}>
            <Text style={styles.statusText}>{String(record.status || '').replaceAll('_', ' ')}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {module.id === 'projects' && record.progress ? (
        <View style={styles.progressRow}>
          <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.min(Number(record.progress), 100)}%` }]} /></View>
          <Text style={styles.progressLabel}>{record.progress}%</Text>
        </View>
      ) : null}
      <View style={styles.recordActions}>
        {module.fields.filter((field) => field.key !== module.titleField && field.key !== 'status' && record[field.key]).slice(0, 2).map((field) => (
          <Text key={field.key} style={styles.detailValue} numberOfLines={1}>
            {field.label}: {field.type === 'number' && /value|amount|rate/i.test(field.label) ? formatCurrency(record[field.key]) : record[field.key]}
          </Text>
        ))}
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={onEdit} style={styles.iconButton} accessibilityLabel="Edit record">
            <Ionicons name="create-outline" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onDelete} style={styles.iconButton} accessibilityLabel="Delete record">
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function statusColor(status = '') {
  const value = status.toUpperCase();
  if (/APPROVED|SIGNED|COMPLETED|ACTIVE|READY|AVAILABLE|RECONCILED|IN_STOCK|CLOSED/.test(value)) return styles.statusGood;
  if (/PENDING|REVIEW|DRAFT|LOW_STOCK|ON_HOLD|ON_LEAVE|TODO/.test(value)) return styles.statusWarn;
  if (/REJECTED|BLOCKED|EXPIRED|INACTIVE|DISABLED/.test(value)) return styles.statusBad;
  return styles.statusNeutral;
}

function formatCurrency(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? `₹${amount.toLocaleString('en-IN')}` : value;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  listContent: { padding: 16, paddingBottom: 28 },
  introRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 15 },
  moduleIcon: { width: 46, height: 46, borderRadius: 8, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  introCopy: { flex: 1, minWidth: 0 },
  moduleTitle: { color: colors.text, fontSize: 19, fontWeight: '800' },
  moduleDescription: { color: colors.muted, fontSize: 12, marginTop: 3 },
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchWrap: { minHeight: 44, flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11, backgroundColor: '#fff', borderColor: colors.border, borderWidth: 1, borderRadius: 8 },
  searchInput: { flex: 1, minHeight: 42, color: colors.text, fontSize: 13 },
  addButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 12, borderRadius: 8, backgroundColor: colors.primary },
  addButtonText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  resultCount: { color: colors.muted, fontSize: 11, marginTop: 9, marginBottom: 10 },
  recordCard: { backgroundColor: '#fff', borderColor: colors.border, borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 8 },
  recordTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  recordTitleWrap: { flex: 1, minWidth: 0 },
  recordTitle: { color: colors.text, fontSize: 14, lineHeight: 19, fontWeight: '800' },
  recordMeta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  statusBadge: { maxWidth: 112, paddingHorizontal: 7, paddingVertical: 5, borderRadius: 6 },
  statusGood: { backgroundColor: '#e4f4eb' },
  statusWarn: { backgroundColor: '#fff0d9' },
  statusBad: { backgroundColor: '#fde7e5' },
  statusNeutral: { backgroundColor: '#eaf1f8' },
  statusText: { color: colors.text, fontSize: 9, fontWeight: '800' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  progressTrack: { height: 6, flex: 1, overflow: 'hidden', borderRadius: 3, backgroundColor: '#e9edf2' },
  progressFill: { height: '100%', backgroundColor: colors.success },
  progressLabel: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  recordActions: { minHeight: 35, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  detailValue: { flex: 1, minWidth: 0, color: colors.muted, fontSize: 10 },
  actionButtons: { flexDirection: 'row', gap: 4 },
  iconButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: '#f4f6f9' },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 28, fontSize: 13 },
  modalRoot: { flex: 1, backgroundColor: colors.background },
  modalHeader: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: colors.border },
  modalIconButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '800', textAlign: 'center' },
  saveButton: { minWidth: 52, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 7, backgroundColor: colors.primary },
  saveButtonText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  formContent: { padding: 16, paddingBottom: 36 },
  fieldGroup: { marginBottom: 15 },
  fieldLabel: { color: colors.text, fontSize: 12, fontWeight: '800', marginBottom: 6 },
  input: { minHeight: 44, paddingHorizontal: 11, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: '#fff', color: colors.text, fontSize: 14 },
  statusOptions: { gap: 7 },
  statusOption: { borderWidth: 1, borderColor: colors.border, borderRadius: 7, paddingHorizontal: 10, paddingVertical: 9, backgroundColor: '#fff' },
  statusOptionActive: { borderColor: colors.primary, backgroundColor: colors.primary },
  statusOptionText: { color: colors.text, fontSize: 10, fontWeight: '700' },
  statusOptionTextActive: { color: '#fff' },
});