import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { getLocalProjects } from '../db';
import { colors } from '../theme';

export default function ReportsScreen() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const localProjects = getLocalProjects();
        setProjects(localProjects || []);
      } catch (error) {
        console.log('Reports fetch failed', error?.message);
      }
    };

    load();
  }, []);

  const totalValue = (projects || []).reduce((sum, project) => sum + Number(project.contractValue || 0), 0);
  const activeProjects = (projects || []).filter((project) => project.status === 'IN_PROGRESS').length;
  const completedProjects = (projects || []).filter((project) => project.status === 'COMPLETED').length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
      <Text style={styles.heading}>Reports</Text>

      <View style={styles.cardRow}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Total Projects</Text>
          <Text style={styles.cardValue}>{projects.length}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Active</Text>
          <Text style={styles.cardValue}>{activeProjects}</Text>
        </View>
      </View>

      <View style={styles.cardRow}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Completed</Text>
          <Text style={styles.cardValue}>{completedProjects}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Portfolio</Text>
          <Text style={styles.cardValue}>₹{totalValue.toLocaleString('en-IN')}</Text>
        </View>
      </View>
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
    marginBottom: 12,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardLabel: {
    color: colors.muted,
    fontSize: 12,
  },
  cardValue: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primary,
    marginTop: 8,
  },
});
