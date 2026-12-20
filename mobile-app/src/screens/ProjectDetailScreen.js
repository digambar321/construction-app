import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { getLocalProjects, getLocalTasks } from '../db';
import { colors } from '../theme';

export default function ProjectDetailScreen({ route }) {
  const { projectId } = route.params;
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const localProjects = getLocalProjects();
        const localTasks = getLocalTasks(projectId);

        const selected = (localProjects || []).find((item) => (item.id || item._id) === projectId);
        setProject(selected || null);
        setTasks(localTasks || []);
      } catch (error) {
        console.log('Project detail load error', error?.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [projectId]);

  if (loading) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!project) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={styles.emptyText}>Project not found</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{project.name}</Text>
      <Text style={styles.meta}>{project.location || 'Location not available'}</Text>
      <Text style={styles.meta}>Manager: {project.createdBy || 'Admin User'}</Text>
      <Text style={styles.meta}>Status: {project.status}</Text>
      <Text style={styles.meta}>Progress: {project.progress || 0}%</Text>

      <View style={styles.summaryBox}>
        <Text style={styles.summaryLabel}>Contract Value</Text>
        <Text style={styles.summaryValue}>₹{Number(project.contractValue || 0).toLocaleString('en-IN')}</Text>
      </View>

      <Text style={styles.sectionTitle}>Project Tasks</Text>
      {tasks.length > 0 ? tasks.map((task) => (
        <View key={task._id || task.id} style={styles.taskCard}>
          <Text style={styles.taskTitle}>{task.title || task.name}</Text>
          <Text style={styles.taskMeta}>{task.status || 'TODO'}</Text>
          {task.description ? <Text style={styles.taskDesc}>{task.description}</Text> : null}
        </View>
      )) : <Text style={styles.emptyText}>No tasks found for this project</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    backgroundColor: colors.background,
    paddingBottom: 40,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 6,
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    marginBottom: 4,
  },
  summaryBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginVertical: 18,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 10,
  },
  taskCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  taskMeta: {
    color: colors.muted,
    marginTop: 4,
    fontSize: 12,
  },
  taskDesc: {
    color: colors.text,
    marginTop: 8,
    fontSize: 12,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
  },
});
