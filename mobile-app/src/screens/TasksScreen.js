import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { getLocalTasks } from '../db';
import { colors } from '../theme';

export default function TasksScreen() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const localTasks = getLocalTasks();
        setTasks(localTasks || []);
      } catch (error) {
        console.log('Tasks fetch failed', error?.message);
      }
    };

    load();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Tasks</Text>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item._id || item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.title || item.name}</Text>
            <Text style={styles.meta}>Status: {item.status || 'TODO'}</Text>
            <Text style={styles.meta}>Project: {item.projectId || 'General'}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No tasks found</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 18,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  meta: {
    color: colors.muted,
    marginTop: 4,
    fontSize: 12,
  },
  empty: {
    textAlign: 'center',
    marginTop: 30,
    color: colors.muted,
  },
});
