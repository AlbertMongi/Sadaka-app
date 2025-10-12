import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
  FadeInUp,
  FadeInDown,
} from 'react-native-reanimated';

const MorePage = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const scale = useSharedValue(1);

  const menuGroups = [
    [
      { title: 'Contribution History', icon: 'document-text', screen: '../history' },
      { title: 'Nearby Communities', icon: 'location', screen: '/nearby-communities' },
      { title: 'My Communities', icon: 'people', screen: '../live' },
    ],
    [
      { title: 'Saved', icon: 'bookmark', screen: '/saved' },
      { title: 'Campaigns', icon: 'megaphone', screen: '/campaigns' },
      { title: 'Events', icon: 'calendar', screen: '../eventsScreen' },
    ],
    [
      { title: 'Payment Method', icon: 'card', screen: '/payment-method' },
      { title: 'Security', icon: 'lock-closed', screen: '/security' },
      { title: 'Help Centre', icon: 'help-circle', screen: '/help-centre' },
    ],
  ];

  useEffect(() => {
    setTimeout(() => setIsLoading(false), 1500); // simulate loading
  }, []);

  const handlePressIn = () => {
    scale.value = withSpring(1.1, { damping: 10 });
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 200, easing: Easing.ease });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  if (isLoading) {
    return (
      <ScrollView style={styles.container}>
        {/* Skeleton Header */}
        <View style={styles.header}>
          <View style={styles.placeholderIcon} />
          <View style={styles.placeholderTextBig} />
          <View style={styles.placeholderIcon} />
        </View>

        {/* Skeleton Groups */}
        {menuGroups.map((group, groupIndex) => (
          <View key={groupIndex} style={styles.groupContainer}>
            {group.map((_, index) => (
              <View key={index} style={styles.menuItem}>
                <View style={styles.placeholderIcon} />
                <View style={styles.placeholderText} />
                <View style={styles.placeholderIcon} />
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerText}>More</Text>
        <Icon name="notifications" size={24} color="#FFA500" />
      </Animated.View>

      {/* Menu Groups */}
      {menuGroups.map((group, groupIndex) => (
        <Animated.View
          key={groupIndex}
          entering={FadeInUp.delay(groupIndex * 150)}
          style={styles.groupContainer}
        >
          {group.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={() => router.push(item.screen)}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
            >
              <Animated.View style={[styles.iconContainer, animatedStyle]}>
                <Icon name={item.icon} size={20} color="#666" />
              </Animated.View>
              <Text style={styles.menuText}>{item.title}</Text>
              <Animated.View style={[styles.iconContainer, animatedStyle]}>
                <Icon name="chevron-forward" size={20} color="#666" />
              </Animated.View>
            </TouchableOpacity>
          ))}
        </Animated.View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 15,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 10,
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#222',
  },
  groupContainer: {
    backgroundColor: '#f5f5f5',
    marginVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  iconContainer: {
    width: 30,
    alignItems: 'center',
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  placeholderIcon: {
    width: 20,
    height: 20,
    backgroundColor: '#ddd',
    borderRadius: 10,
    marginRight: 10,
  },
  placeholderText: {
    flex: 1,
    height: 16,
    backgroundColor: '#ddd',
    borderRadius: 8,
  },
  placeholderTextBig: {
    flex: 1,
    height: 20,
    backgroundColor: '#ddd',
    borderRadius: 8,
    marginHorizontal: 10,
  },
});

export default MorePage;
