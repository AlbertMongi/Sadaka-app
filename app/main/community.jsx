
import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons, Entypo } from '@expo/vector-icons';

const ORANGE = '#FF6B00';

const data = [
  {
    id: '1',
    title: '2 Most powerful prayers in the bible with teachings',
    subtitle: 'Psalms and blessing – 0 watching',
    image: require('../../assets/images/onboarding3.jpg'), // Replace with actual image path
  },
  {
    id: '2',
    title: 'Faith that moves mountains – live teachings',
    subtitle: 'Daily devotion – 5 watching',
    image: require('../../assets/images/onboarding3.jpg'),
  },
  {
    id: '3',
    title: 'Evening intercession and fire prayers',
    subtitle: 'Evening session – 2 watching',
    image: require('../../assets/images/onboarding3.jpg'),
  },
    {
    id: '4',
    title: '2 Most powerful prayers in the bible with teachings',
    subtitle: 'Psalms and blessing – 0 watching',
    image: require('../../assets/images/onboarding3.jpg'), // Replace with actual image path
  },
  {
    id: '5',
    title: 'Faith that moves mountains – live teachings',
    subtitle: 'Daily devotion – 5 watching',
    image: require('../../assets/images/onboarding3.jpg'),
  },
  {
    id: '6',
    title: 'Evening intercession and fire prayers',
    subtitle: 'Evening session – 2 watching',
    image: require('../../assets/images/onboarding3.jpg'),
  },
];

export default function LiveTeachingsScreen({ navigation }) {
  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card}>
      <View style={styles.thumbnailContainer}>
        <Image source={item.image} style={styles.thumbnail} resizeMode="cover" />
        <View style={styles.liveBadge}>
          {/* <Text style={styles.liveText}>Live</Text> */}
        </View>
      </View>

      <View style={styles.infoContainer}>
        <View style={styles.iconWrapper}>
          <View style={styles.liveCircle}>
            <Ionicons name="radio" size={16} color="#fff" />
          </View>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
        <TouchableOpacity>
          <Entypo name="dots-three-vertical" size={16} color="#444" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <FlatList
          data={data}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    padding: 16,
  },
  card: {
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
    elevation: 2,
  },
  thumbnailContainer: {
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: 180,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  liveBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: ORANGE,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 10,
    gap: 10,
  },
  iconWrapper: {
    paddingTop: 4,
  },
  liveCircle: {
    backgroundColor: ORANGE,
    borderRadius: 20,
    padding: 6,
  },
  textContainer: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
  },
});
