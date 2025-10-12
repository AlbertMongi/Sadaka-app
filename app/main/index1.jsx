

// WalletScreen.js

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, FontAwesome5,MaterialCommunityIcons } from "@expo/vector-icons";

// Skeleton Loader component
const SkeletonPulse = ({ style }) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[{ opacity }, style, { backgroundColor: "#E1E9EE" }]}
    />
  );
};

export default function WalletScreen() {
  const router = useRouter();  // use expo-router

  const [showBalance, setShowBalance] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const balanceAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setTimeout(() => setLoading(false), 2000);
  }, []);

  useEffect(() => {
    if (!loading) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }).start();
    } else {
      fadeAnim.setValue(0);
    }
  }, [loading]);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setLoading(true);
    setTimeout(() => {
      setRefreshing(false);
      setLoading(false);
    }, 2000);
  }, []);

  const toggleBalance = () => {
    Animated.timing(balanceAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setShowBalance((prev) => !prev);
      Animated.timing(balanceAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }).start();
    });
  };

  // This function maps a "destination" label to a route path
  const handleRedirect = (destination) => {
    switch (destination) {
      case "Profile":
        router.push("/profile");
        break;
      case "Sunday Service":
        router.push("/events/sunday-service");
        break;
      case "Youth Fundraiser":
        router.push("/events/youth-fundraiser");
        break;
      case "Offering":
        router.push("/giving/offering");
        break;
      case "Pay Tithe":
        router.push("/giving/tithe");
        break;
      case "Donation":
        router.push("/giving/donation");
        break;
      case "Add Fund":
        router.push("/wallet/add-fund");
        break;
      case "Withdraw":
        router.push("/wallet/withdraw");
        break;
      case "Transfer":
        router.push("/wallet/transfer");
        break;
      case "Women’s Prayer Breakfast":
        router.push("/events/womens-prayer-breakfast");
        break;
      case "Men’s Conference":
        router.push("/events/mens-conference");
        break;
      case "Sunday School":
        router.push("/events/sunday-school");
        break;
      case "Notifications":
        router.push("/notification");
        break;
      default:
        console.warn("No route defined for", destination);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => handleRedirect("Profile")}
          style={styles.profileContainer}
        >
          <Image
            source={{
              uri: "https://m.media-amazon.com/images/I/816Etq5qEwL._AC_SL1500_.jpg",
            }}
            style={styles.avatar}
          />
        </TouchableOpacity>
        <View>
          <Text style={styles.hello}>Hello Coco!</Text>
          <Text style={styles.subText}>What would you like to do today?</Text>
        </View>
        <TouchableOpacity
          onPress={() => handleRedirect("Notifications")}
          style={{ marginLeft: "auto" }}
        >
          <Ionicons name="notifications-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View>
            <SkeletonPulse style={styles.skeletonCard} />
            <SkeletonPulse style={{ height: 20, width: 120, marginBottom: 10 }} />
            <View style={styles.quickActions}>
              {[...Array(3)].map((_, i) => (
                <SkeletonPulse
                  key={i}
                  style={{
                    flex: 1,
                    height: 50,
                    borderRadius: 10,
                    marginHorizontal: 5,
                  }}
                />
              ))}
            </View>
            <SkeletonPulse style={{ height: 20, width: 150, marginVertical: 10 }} />
            {[...Array(2)].map((_, i) => (
              <SkeletonPulse key={i} style={styles.skeletonCard} />
            ))}
          </View>
        ) : (
          <Animated.View style={{ opacity: fadeAnim }}>
            {/* Balance Card */}
            <View style={styles.balanceCard}>
              <View style={styles.balanceHeader}>
                <Text style={styles.currency}>TZS</Text>
                <TouchableOpacity onPress={toggleBalance}>
                  <Ionicons
                    name={showBalance ? "eye-off-outline" : "eye-outline"}
                    size={22}
                    color="#fff"
                  />
                </TouchableOpacity>
              </View>
              <Animated.Text style={[styles.balance, { opacity: balanceAnim }]}>
                {showBalance ? "80,000.00" : "*******"}
              </Animated.Text>
              <Text style={styles.balanceText}>Balance</Text>

              <View style={styles.actionRow}>
                {[
                  { icon: "add", label: "Add Fund" },
                  { icon: "card-outline", label: "Withdraw" },
                  { icon: "send-outline", label: "Transfer" },
                ].map((action, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.actionBtn}
                    onPress={() => handleRedirect(action.label)}
                  >
                    <Ionicons name={action.icon} size={20} color="#fff" />
                    <Text style={styles.actionBtnText}>{action.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Quick Actions */}
            <Text style={styles.sectionTitle}>Quick actions</Text>
            <View style={styles.quickActions}>
              {[
                { icon:  <MaterialCommunityIcons name="hand-heart-outline" size={24} color="#000" />, label: "Offering" },
                { icon: <Ionicons name="card-outline" size={18} color="#000" />, label: "Pay Tithe" },
                { icon: <Ionicons name="gift-outline" size={18} color="#000" />, label: "Donation" },
              ].map((action, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.quickBtn}
                  onPress={() => handleRedirect(action.label)}
                >
                  {action.icon}
                  <Text style={styles.quickText}>{action.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Church Activities */}
            <Text style={styles.sectionTitle}>Church Activity</Text>

            {/* 1st Card: Sunday Service with image */}
            <TouchableOpacity
              style={styles.card}
              onPress={() => handleRedirect("Sunday Service")}
            >
              <Image
                source={{
                  uri: "https://m.media-amazon.com/images/I/816Etq5qEwL._AC_SL1500_.jpg",
                }}
                style={styles.eventImage}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.eventTitle}>Sunday Service</Text>
                <Text style={styles.eventSub}>Sep 29, 9:00 AM</Text>
                <TouchableOpacity
                  style={styles.calendarBtn}
                  onPress={() => handleRedirect("Sunday Service")}
                >
                  <Text style={styles.calendarText}>Add to Calendar</Text>
                </TouchableOpacity>
              </View>
              <Ionicons name="chevron-forward-outline" size={20} color="#333" />
            </TouchableOpacity>

            {/* 2nd Card: Announcement without image */}
            <TouchableOpacity
              style={styles.card}
              onPress={() => handleRedirect("Youth Fundraiser")}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.eventTitle}>Youth Ministry Fundraiser</Text>
                <Text style={styles.eventSub}>
                  Community Campaign: TZS 25,000 of 1 Billion raised
                </Text>
                <TouchableOpacity
                  style={styles.calendarBtn}
                  onPress={() => handleRedirect("main/contribution")}
                >
                  <Text style={styles.calendarText}>Contribute</Text>
                </TouchableOpacity>
              </View>
              <Ionicons name="chevron-forward-outline" size={20} color="#333" />
            </TouchableOpacity>

            {/* 3rd Card: Prayer Fast Announcement */}
            <View style={styles.announcementCard}>
              <Text style={styles.eventTitle}>Announcement</Text>
              <Text style={styles.eventSub}>Day 1 - 5 Prayer Fast</Text>
            </View>

            {/* Upcoming Events */}
            <Text style={styles.sectionTitle}>Upcoming Events</Text>
            {[
              { title: "Women’s Prayer Breakfast", time: "6:30 AM", date: "15 OCT" },
              { title: "Men’s Conference", time: "9:30 AM", date: "20 OCT" },
              { title: "Sunday School", time: "10:30 AM", date: "03 NOV" },
            ].map((event, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.eventRow}
                onPress={() => handleRedirect(event.title)}
              >
                <View>
                  <Image
                    source={{
                      uri: "https://m.media-amazon.com/images/I/816Etq5qEwL._AC_SL1500_.jpg",
                    }}
                    style={styles.eventThumb}
                  />
                  <View style={styles.dateOverlay}>
                    <Text style={styles.dateOverlayText}>{event.date}</Text>
                  </View>
                </View>
                <View style={{ flex: 1, paddingLeft: 10 }}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <Text style={styles.eventDate}>{event.time}</Text>
                  <Text style={styles.eventSub}>Capri Point, Nyamagana</Text>
                </View>
              </TouchableOpacity>
            ))}

            {/* Offerings History */}
            <Text style={styles.sectionTitle}>Offerings History</Text>
            {[
              { type: "Offering", amount: "20,000.00" },
              { type: "Tithe", amount: "100,000.00" },
              { type: "Donation", amount: "20,000.00" },
            ].map((tx, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.historyRow}
                onPress={() => handleRedirect(tx.type)}
              >
                <Ionicons name="repeat-outline" size={20} color="#333" />
                <View style={styles.historyContent}>
                  <Text style={styles.historyAmount}>TZS {tx.amount}</Text>
                  <Text style={styles.historyType}>{tx.type}</Text>
                </View>
                <Ionicons
                  name="chevron-forward-outline"
                  size={20}
                  color="#333"
                  style={{ marginLeft: "auto" }}
                />
              </TouchableOpacity>
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollView: { flex: 1 },
  contentContainer: { paddingHorizontal: 10, paddingBottom: 20 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    marginBottom: 5,
  },
  profileContainer: {
    // maybe some extra styling if needed
  },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  hello: { fontSize: 18, fontWeight: "bold", fontFamily: "GothamBold" },
  subText: { fontSize: 13, color: "#666", fontFamily: "GothamRegular" },

  balanceCard: {
    backgroundColor: "#FFA500",
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    alignItems: "center",
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  currency: { color: "#fff", fontSize: 14, fontWeight: "bold", fontFamily: "GothamBold" },
  balance: { color: "#fff", fontSize: 32, fontWeight: "bold", marginTop: 8, fontFamily: "GothamBold" },
  balanceText: { color: "#fff", fontSize: 14, marginBottom: 15, fontFamily: "GothamRegular" },
  actionRow: { flexDirection: "row", justifyContent: "space-between", width: "100%" },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  actionBtnText: { color: "#fff", fontSize: 12, marginTop: 5, fontFamily: "GothamMedium" },

  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  quickBtn: {
    flex: 1,
    marginHorizontal: 5,
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FF9F0D",
    alignItems: "center",
  },
  quickText: { fontSize: 14, fontWeight: "600", marginTop: 5, fontFamily: "GothamMedium" },

  sectionTitle: { fontSize: 15, fontWeight: "bold", marginVertical: 8, fontFamily: "GothamBold" },
  card: {
    flexDirection: "row",
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    marginBottom: 10,
    padding: 8,
    elevation: 2,
    alignItems: "center",
  },
  eventImage: { width: 130, height: 80, borderRadius: 10, marginRight: 8 },
  eventTitle: { fontWeight: "bold", fontSize: 14, fontFamily: "GothamMedium" },
  eventSub: { fontSize: 12, color: "#555", fontFamily: "GothamRegular" },
  calendarBtn: {
    marginTop: 5,
    backgroundColor: "#FF9F0D",
    borderRadius: 5,
    padding: 5,
    alignSelf: "flex-start",
  },
  calendarText: { color: "#fff", fontSize: 12, fontFamily: "GothamRegular" },

  announcementCard: {
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  },

  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  eventThumb: { width: 120, height: 80, borderRadius: 10 },
  dateOverlay: {
    position: "absolute",
    backgroundColor: "#000",
    bottom: 0,
    left: 0,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderBottomLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  dateOverlayText: { color: "#fff", fontSize: 10, fontFamily: "GothamRegular" },
  eventDate: { fontWeight: "bold", color: "#FF9F0D", fontSize: 12, fontFamily: "GothamMedium" },

  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 15,
    marginBottom: 5,
    elevation: 2,
  },
  historyContent: { marginLeft: 10, flex: 1 },
  historyAmount: { fontSize: 14, fontWeight: "bold", color: "#FF9F0D", fontFamily: "GothamMedium" },
  historyType: { fontSize: 14, fontWeight: "600", color: "#333", fontFamily: "GothamRegular" },

  skeletonCard: {
    height: 150,
    borderRadius: 15,
    marginBottom: 15,
  },
});
