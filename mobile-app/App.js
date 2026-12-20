import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { initDatabase, getLocalProjects, getLocalTasks, saveProjects, saveTasks, upsertProject } from './src/db';
import { colors } from './src/theme';

import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import ProjectsScreen from './src/screens/ProjectsScreen';
import CreateProjectScreen from './src/screens/CreateProjectScreen';
import ProjectDetailScreen from './src/screens/ProjectDetailScreen';
import TasksScreen from './src/screens/TasksScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import ModulesScreen from './src/screens/ModulesScreen';
import ModuleDetailScreen from './src/screens/ModuleDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs({ user, projects, tasks, refreshData, onLogout }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#64748b',
        headerRight: () => (
          <TouchableOpacity onPress={onLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        ),
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Dashboard: 'home-outline',
            Projects: 'folder-outline',
            Tasks: 'clipboard-outline',
            Reports: 'bar-chart-outline',
            Modules: 'grid-outline',
          };
          return <Ionicons name={icons[route.name] || 'apps-outline'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" children={(props) => <DashboardScreen {...props} projects={projects} tasks={tasks} onRefresh={refreshData} />} />
      <Tab.Screen name="Projects" children={(props) => <ProjectsScreen {...props} projects={projects} onRefresh={refreshData} />} />
      <Tab.Screen name="Tasks" component={TasksScreen} />
      <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="Modules" component={ModulesScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [booting, setBooting] = useState(true);

  const handleLogin = (loggedUser, authToken) => {
    setUser(loggedUser);
    setToken(authToken);
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('build_vihar_token');
    await AsyncStorage.removeItem('build_vihar_user');
    setToken(null);
    setUser(null);
  };

  const refreshData = async () => {
    try {
      const nextProjects = getLocalProjects();
      const nextTasks = getLocalTasks();

      setProjects(nextProjects);
      setTasks(nextTasks);
      saveProjects(nextProjects);
      saveTasks(nextTasks);
    } catch (error) {
      console.log('Refresh local data failed', error?.message);
    }
  };

  useEffect(() => {
    initDatabase();
    const loadSession = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('build_vihar_token');
        const storedUser = await AsyncStorage.getItem('build_vihar_user');
        if (storedToken) {
          setToken(storedToken);
          setUser(storedUser ? JSON.parse(storedUser) : null);
        }
        const seededProjects = getLocalProjects();
        const seededTasks = getLocalTasks();
        setProjects(seededProjects);
        setTasks(seededTasks);
      } catch (error) {
        console.log('Session restore failed', error?.message);
      } finally {
        setBooting(false);
      }
    };

    loadSession();
  }, []);

  useEffect(() => {
    if (token || user) {
      refreshData();
    }
  }, [token, user]);

  if (booting) {
    return (
      <SafeAreaProvider>
        <View style={styles.loading}><ActivityIndicator size="large" color={colors.primary} /></View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <Stack.Navigator>
          {!token ? (
            <Stack.Screen name="Login" options={{ headerShown: false }}>
              {(props) => <LoginScreen {...props} onLogin={handleLogin} />}
            </Stack.Screen>
          ) : (
            <>
              <Stack.Screen name="MainTabs" options={{ headerShown: false }}>
                {(props) => (
                  <MainTabs
                    {...props}
                    user={user}
                    projects={projects}
                    tasks={tasks}
                    refreshData={refreshData}
                    onLogout={handleLogout}
                  />
                )}
              </Stack.Screen>
              <Stack.Screen name="CreateProject" options={{ title: 'Create Project', headerStyle: { backgroundColor: colors.primary }, headerTintColor: '#fff' }}>
                {(props) => <CreateProjectScreen {...props} user={user} />}
              </Stack.Screen>
              <Stack.Screen name="ProjectDetail" options={{ title: 'Project Detail', headerStyle: { backgroundColor: colors.primary }, headerTintColor: '#fff' }}>
                {(props) => <ProjectDetailScreen {...props} />}
              </Stack.Screen>
              <Stack.Screen
                name="ModuleDetail"
                component={ModuleDetailScreen}
                options={({ route }) => ({
                  title: route.params?.moduleTitle || 'Module',
                  headerStyle: { backgroundColor: colors.primary },
                  headerTintColor: '#fff',
                })}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButton: {
    marginRight: 16,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
  },
});
