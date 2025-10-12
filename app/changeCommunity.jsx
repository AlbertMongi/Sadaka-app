import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BASE_URL } from './apiConfig';

const ChangeCommunityScreen = () => {
  const router = useRouter();
  const [joinedCommunities, setJoinedCommunities] = useState([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchWithToken = async (url, options = {}, retries = 2) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        throw new Error('No authentication token found. Please log in again.');
      }

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!res.ok) {
        if (res.status === 401 && retries > 0) {
          await AsyncStorage.removeItem('userToken');
          throw new Error('Authentication token expired. Please log in again.');
        }
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await res.json();
        if (!data.success) {
          throw new Error(data.message || 'API request unsuccessful');
        }
        return data;
      } else {
        throw new Error('Invalid response format: Expected JSON');
      }
    } catch (error) {
      if (retries > 0) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return fetchWithToken(url, options, retries - 1);
      }
      throw error;
    }
  };

  const fetchJoinedCommunities = async () => {
    setLoading(true);
    try {
      const res = await fetchWithToken(`${BASE_URL}/communities/joined`);
      if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
        const formattedCommunities = res.data.map((c) => ({
          id: c.id.toString(),
          name: c.name || 'Unnamed Community',
          image: c.logo || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb_oySS2-AZYC97VkAwMB1NKY1Wm1qHy_CeQ&s',
        }));
        setJoinedCommunities(formattedCommunities);
        const storedCommunityId = await AsyncStorage.getItem('selectedCommunityId');
        setSelectedCommunityId(storedCommunityId || formattedCommunities[0].id);
      } else {
        setJoinedCommunities([]);
        setSelectedCommunityId(null);
      }
    } catch (error) {
      console.log('Error fetching communities:', error.message);
      setJoinedCommunities([]);
      setSelectedCommunityId(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCommunity = async (communityId) => {
    if (communityId !== selectedCommunityId) {
      setSelectedCommunityId(communityId);
      await AsyncStorage.setItem('selectedCommunityId', communityId.toString());
      router.back();
    }
  };

  useEffect(() => {
    fetchJoinedCommunities();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Change Community</Text>
      </View>
      {loading ? (
        <Text style={styles.loadingText}>Loading...</Text>
      ) : joinedCommunities.length > 0 ? (
        <FlatList
          data={joinedCommunities}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.communityItem, selectedCommunityId === item.id && styles.selectedCommunity]}
              onPress={() => handleSelectCommunity(item.id)}
            >
              <Image source={{ uri: item.image }} style={styles.communityImage} />
              <Text style={styles.communityName}>{item.name}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <Text style={styles.noCommunityText}>No communities available.</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  listContent: {
    padding: 10,
  },
  communityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  selectedCommunity: {
    backgroundColor: '#f9f9f9',
  },
  communityImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  communityName: {
    fontSize: 16,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
  },
  noCommunityText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666',
  },
});

export default ChangeCommunityScreen;