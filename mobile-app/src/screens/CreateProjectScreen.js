import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { upsertProject, getLocalProjects, saveProjects } from '../db';
import { colors } from '../theme';

const STATUS_OPTIONS = ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];

export default function CreateProjectScreen({ navigation, route, user }) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [site, setSite] = useState('');
  const [manager, setManager] = useState(user?.name || 'Admin User');
  const [status, setStatus] = useState('IN_PROGRESS');
  const [progress, setProgress] = useState('25');
  const [contractValue, setContractValue] = useState('0');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Required', 'Project name is required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: trimmedName,
        location,
        site,
        createdBy: manager.trim() || user?.name || 'Admin User',
        status,
        progress: Number(progress || 0),
        contractValue: Number(contractValue || 0),
        expenses: 0,
        received: 0,
        description,
        companyId: user?.companyId || 'company-build-vihar',
      };

      const projectId = upsertProject(payload);
      const nextProjects = getLocalProjects();
      saveProjects(nextProjects);
      if (route.params?.onProjectSaved) {
        route.params.onProjectSaved();
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Save failed', 'Unable to save project locally');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
      <Text style={styles.heading}>Create Project</Text>

      <Text style={styles.label}>Project Name</Text>
      <TextInput value={name} onChangeText={setName} style={styles.input} placeholder="Project name" />

      <Text style={styles.label}>Location</Text>
      <TextInput value={location} onChangeText={setLocation} style={styles.input} placeholder="Project location" />

      <Text style={styles.label}>Site</Text>
      <TextInput value={site} onChangeText={setSite} style={styles.input} placeholder="Site name" />

      <Text style={styles.label}>Manager</Text>
      <TextInput value={manager} onChangeText={setManager} style={styles.input} placeholder="Manager name" />

      <Text style={styles.label}>Status</Text>
      <View style={styles.statusRow}>
        {STATUS_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option}
            onPress={() => setStatus(option)}
            style={[styles.statusChip, status === option && styles.statusChipActive]}
          >
            <Text style={[styles.statusChipText, status === option && styles.statusChipTextActive]}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Progress (%)</Text>
      <TextInput value={progress} onChangeText={setProgress} keyboardType="numeric" style={styles.input} placeholder="25" />

      <Text style={styles.label}>Contract Value</Text>
      <TextInput value={contractValue} onChangeText={setContractValue} keyboardType="numeric" style={styles.input} placeholder="25000000" />

      <Text style={styles.label}>Description</Text>
      <TextInput value={description} onChangeText={setDescription} style={[styles.input, styles.textArea]} multiline numberOfLines={4} placeholder="Project description" />

      <TouchableOpacity onPress={handleSave} style={styles.saveButton} disabled={saving}>
        <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save Project'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
    marginTop: 6,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  statusChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#fff',
    marginRight: 8,
    marginBottom: 8,
  },
  statusChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  statusChipText: {
    fontSize: 11,
    color: colors.text,
    fontWeight: '700',
  },
  statusChipTextActive: {
    color: '#fff',
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
