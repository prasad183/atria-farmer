import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import HomeScreen from '../screens/HomeScreen';
import KhetMitraScreen from '../screens/KhetMitraScreen';
import ResponseScreen from '../screens/ResponseScreen';
import IncidentScreen from '../screens/IncidentScreen';
import ProfileScreen from '../screens/ProfileScreen';
import TaskScreen from '../screens/TaskScreen';
import TaskDetailScreen from '../screens/TaskDetailScreen';
import { useLanguage } from '../context/LanguageContext';

const Tab = createBottomTabNavigator();
const KStack = createNativeStackNavigator();
const HomeStack = createNativeStackNavigator();
const TaskStack = createNativeStackNavigator();

function CustomTabBar({ state, descriptors, navigation }: any) {
  return (
    <View style={styles.tabBarContainer}>
      <View style={styles.tabBarBackground} />
      <View style={styles.tabBarContent}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const iconSize = isFocused ? 44 : 30;
          const iconColor = isFocused ? '#2e7d32' : '#616161';
          const iconRenderer = options.tabBarIcon as any;

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              activeOpacity={0.85}
              style={[styles.tabItem, isFocused && styles.tabItemFocused]}
            >
              <View
                style={[
                  styles.iconWrapper,
                  isFocused && styles.iconWrapperFocused,
                ]}
              >
                {iconRenderer
                  ? iconRenderer({ focused: isFocused, color: iconColor, size: iconSize })
                  : null}
              </View>
              <Text style={[styles.tabLabel, isFocused && styles.tabLabelFocused]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function KhetMitraStack() {
  return (
    <KStack.Navigator screenOptions={{ headerShown: false }}>
      <KStack.Screen name="KhetMitraHome" component={KhetMitraScreen} />
      <KStack.Screen name="Response" component={ResponseScreen} />
    </KStack.Navigator>
  );
}

function HomeNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen name="Profile" component={ProfileScreen} />
    </HomeStack.Navigator>
  );
}

function TaskNavigator() {
  return (
    <TaskStack.Navigator screenOptions={{ headerShown: false }}>
      <TaskStack.Screen name="TaskList" component={TaskScreen} />
      <TaskStack.Screen name="TaskDetail" component={TaskDetailScreen} />
    </TaskStack.Navigator>
  );
}

export default function AppNavigator() {
  const { t } = useLanguage();
  return (
    <NavigationContainer>
      <Tab.Navigator
        tabBar={(props) => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeNavigator}
          options={{
            tabBarIcon: ({ color, size }) => (
              <MaterialIcons name="home" size={size} color={color} />
            ),
            tabBarLabel: t('home.tab'),
          }}
        />
        <Tab.Screen
          name="Task"
          component={TaskNavigator}
          options={{
            tabBarIcon: ({ color, size }) => (
              <MaterialIcons name="check-circle-outline" size={size} color={color} />
            ),
            tabBarLabel: t('task.tab'),
          }}
        />
        <Tab.Screen
          name="KhetMitra"
          component={KhetMitraStack}
          options={{
            tabBarIcon: ({ focused }) => (
              <MaterialIcons
                name="keyboard-voice"
                size={focused ? 44 : 30}
                color={focused ? '#2e7d32' : '#616161'}
                style={focused ? styles.focusedMic : undefined}
              />
            ),
            tabBarLabel: t('khet.tab'),
          }}
        />
        <Tab.Screen
          name="Incidents"
          component={IncidentScreen}
          options={{
            tabBarIcon: ({ color, size, focused }) => (
              <MaterialIcons
                name="warning"
                size={focused ? 44 : size}
                color={focused ? '#2e7d32' : color}
              />
            ),
            tabBarLabel: t('incident.tab'),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingBottom: Platform.select({ ios: 14, android: 10 }),
    backgroundColor: 'transparent',
  },
  tabBarBackground: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: Platform.select({ ios: 86, android: 82 }),
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 12,
  },
  tabBarContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingVertical: 6,
  },
  tabItemFocused: {
    transform: [{ translateY: -6 }],
  },
  iconWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperFocused: {
    transform: [{ translateY: -4 }],
  },
  focusedMic: {
    backgroundColor: '#e6f4ea',
    padding: 6,
    borderRadius: 14,
  },
  tabLabel: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: '#616161',
  },
  tabLabelFocused: {
    color: '#2e7d32',
  },
});
