import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../api';
import { colors } from '../theme';

export default function DashboardScreen({ navigation, projects = [], tasks = [], onRefresh }) {
  const [summary, setSummary] = useState({ projects: 0, activeTasks: 0, totalValue: 0 });

  useEffect(() => {
    const totalValue = (projects || []).reduce((sum, project) => sum + Number(project.contractValue || 0), 0);
    setSummary({
      projects: (projects || []).length,
      activeTasks: (tasks || []).filter((task) => task.status !== 'COMPLETED').length,
      totalValue,
    });
  }, [projects, tasks]);

  const quickStats = [
    { label: 'Projects', value: String(summary.projects), icon: 'business-outline', color: '#1d4ed8' },
    { label: 'Tasks', value: String(summary.activeTasks), icon: 'clipboard-outline', color: '#f59e0b' },
    { label: 'Value', value: `₹${summary.totalValue.toLocaleString('en-IN')}`, icon: 'cash-outline', color: '#16a34a' },
  ];

  const recentProjects = (projects || []).slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Dashboard</Text>
        <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
          <Ionicons name="refresh" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.grid}>
        {quickStats.map((item) => (
          <View key={item.label} style={[styles.statCard, { borderTopColor: item.color }]}>
            <Ionicons name={item.icon} size={22} color={item.color} />
            <Text style={styles.statValue}>{item.value}</Text>
            <Text style={styles.statLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Recent Projects</Text>
      {(recentProjects || []).map((project) => (
        <TouchableOpacity
          key={project._id}
          style={styles.projectCard}
          onPress={() => navigation.navigate('ProjectDetail', { projectId: project._id })}
        >
          <View style={styles.projectTop}>
            <Text style={styles.projectName}>{project.name}</Text>
            <Text style={styles.statusChip}>{project.status}</Text>
          </View>
          <Text style={styles.projectMeta}>{project.location}</Text>
          <Text style={styles.projectMeta}>Manager: {project.createdBy || 'Admin User'}</Text>
          <View style={styles.progressBarWrap}>
            <View style={[styles.progressBar, { width: `${Math.min(project.progress || 0, 100)}%` }]} />
          </View>
          <Text style={styles.progressText}>{project.progress || 0}% complete</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
  },
  refreshButton: {
    backgroundColor: '#eaf1ff',
    padding: 10,
    borderRadius: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  statCard: {
    width: '31%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    borderTopWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: {
    marginTop: 10,
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
  },
  statLabel: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 11,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 10,
  },
  projectCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  projectTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
    paddingRight: 8,
  },
  statusChip: {
    backgroundColor: '#e6f7ee',
    color: '#0f766e',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 10,
    fontWeight: '700',
  },
  projectMeta: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 4,
  },
  progressBarWrap: {
    height: 8,
    backgroundColor: '#edf2f7',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 10,
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 999,
  },
  progressText: {
    marginTop: 8,
    fontSize: 11,
    color: colors.muted,
  },
});
