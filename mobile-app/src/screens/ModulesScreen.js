import React, { useEffect, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { loadModuleData, MODULE_CATEGORIES, MODULES } from '../data/moduleCatalog';
import { colors } from '../theme';

export default function ModulesScreen({ navigation }) {
  const isFocused = useIsFocused();
  const [records, setRecords] = useState({});
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    if (!isFocused) return;
    let active = true;
    loadModuleData()
      .then((data) => { if (active) setRecords(data); })
      .catch(() => { if (active) setRecords({}); });
    return () => { active = false; };
  }, [isFocused]);

  const normalizedSearch = search.trim().toLowerCase();
  const visibleModules = MODULES.filter((module) => {
    const matchesCategory = category === 'All' || module.category === category;
    const matchesSearch = !normalizedSearch || `${module.title} ${module.description} ${module.category}`.toLowerCase().includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });
  const recordCount = Object.values(records).reduce((total, items) => total + (items?.length || 0), 0);

  return (
    <View style={styles.container}>
      <FlatList
        data={visibleModules}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={(
          <>
            <View style={styles.headingRow}>
              <View>
                <Text style={styles.eyebrow}>BUILD VIHAR</Text>
                <Text style={styles.heading}>Modules</Text>
              </View>
              <View style={styles.countBox}>
                <Text style={styles.countValue}>{MODULES.length}</Text>
                <Text style={styles.countLabel}>modules</Text>
              </View>
            </View>
            <Text style={styles.summary}>{recordCount} example records stored on this device</Text>
            <View style={styles.searchWrap}>
              <Ionicons name="search-outline" size={19} color={colors.muted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search modules"
                placeholderTextColor={colors.muted}
                style={styles.searchInput}
                returnKeyType="search"
                accessibilityLabel="Search construction modules"
              />
              {search ? (
                <TouchableOpacity onPress={() => setSearch('')} accessibilityLabel="Clear search">
                  <Ionicons name="close-circle" size={19} color={colors.muted} />
                </TouchableOpacity>
              ) : null}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
              {MODULE_CATEGORIES.map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[styles.categoryButton, category === item && styles.categoryButtonActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: category === item }}
                >
                  <Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.sectionTitle}>{category === 'All' ? 'All modules' : category}</Text>
          </>
        )}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('ModuleDetail', { moduleId: item.id, moduleTitle: item.title })}
            style={styles.moduleRow}
            accessibilityRole="button"
            accessibilityLabel={`Open ${item.title}`}
          >
            <View style={[styles.iconBox, { backgroundColor: categoryColor(item.category).background }]}>
              <Ionicons name={item.icon} size={21} color={categoryColor(item.category).foreground} />
            </View>
            <View style={styles.moduleCopy}>
              <View style={styles.moduleTitleRow}>
                <Text style={styles.moduleTitle}>{item.title}</Text>
                <Text style={styles.moduleCount}>{records[item.id]?.length || 0}</Text>
              </View>
              <Text style={styles.moduleDescription} numberOfLines={1}>{item.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No modules match this search.</Text>}
      />
    </View>
  );
}

function categoryColor(category) {
  if (category === 'Contracts') return { background: '#fff2dd', foreground: '#a65b00' };
  if (category === 'People & Supply') return { background: '#e5f4ed', foreground: '#16704a' };
  if (category === 'Admin') return { background: '#f0eefa', foreground: '#53458e' };
  return { background: '#e8f0fa', foreground: colors.primary };
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  listContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 28 },
  headingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heading: { color: colors.primary, fontSize: 27, fontWeight: '800', marginTop: 2 },
  countBox: { minWidth: 58, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: colors.border },
  countValue: { color: colors.primary, fontSize: 16, fontWeight: '800' },
  countLabel: { color: colors.muted, fontSize: 10 },
  summary: { color: colors.muted, fontSize: 12, marginTop: 8, marginBottom: 15 },
  searchWrap: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12 },
  searchInput: { flex: 1, minHeight: 44, color: colors.text, fontSize: 14 },
  categoryRow: { gap: 8, paddingVertical: 14 },
  categoryButton: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#fff' },
  categoryButtonActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  categoryText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  categoryTextActive: { color: '#fff' },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 8 },
  moduleRow: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: colors.border, paddingVertical: 10, paddingHorizontal: 11, marginBottom: 8 },
  iconBox: { width: 42, height: 42, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  moduleCopy: { flex: 1, minWidth: 0 },
  moduleTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  moduleTitle: { color: colors.text, fontSize: 14, fontWeight: '800', flex: 1 },
  moduleCount: { minWidth: 22, textAlign: 'center', color: colors.primary, backgroundColor: colors.surface, borderRadius: 6, overflow: 'hidden', paddingHorizontal: 5, paddingVertical: 2, fontSize: 11, fontWeight: '800' },
  moduleDescription: { color: colors.muted, fontSize: 11, marginTop: 4 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 28, fontSize: 13 },
});