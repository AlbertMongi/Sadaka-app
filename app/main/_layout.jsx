
// import { Tabs } from 'expo-router';
// import CustomTabBar from '../../components/CustomTabBar';

// export default function Layout() {
//   return (
//     <Tabs
//       tabBar={(props) => <CustomTabBar {...props} />}
//       screenOptions={{
//         headerShown: false,
//       }}
//     >
//       {['getstarted', 'login', 'register'].map((screen) => (
//         <Tabs.Screen
//           key={screen}
//           name={screen}
//           options={{ tabBarStyle: { display: 'none' } }}
//         />
//       ))}

//       <Tabs.Screen name="index1" options={{ title: 'Home' }} />
//       <Tabs.Screen name="bible" options={{ title: 'Events' }} />
//       <Tabs.Screen name="contribution" options={{ title: 'Give' }} />
//       <Tabs.Screen name="community" options={{ title: 'Communities' }} />
//        <Tabs.Screen name="profile" options={{ title: 'profile' }} />
//     </Tabs>
//   );
// }


import { Tabs } from 'expo-router';
import CustomTabBar from '../../components/CustomTabBar';

export default function Layout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      {['getstarted', 'login', 'register'].map((screen) => (
        <Tabs.Screen
          key={screen}
          name={screen}
          options={{ tabBarStyle: { display: 'none' } }}
        />
      ))}

      <Tabs.Screen name="index1" options={{ title: 'Home' }} />
      <Tabs.Screen name="bible" options={{ title: 'Daily Verse' }} />
      <Tabs.Screen name="contribution" options={{ title: 'Give' }} />
      <Tabs.Screen name="community" options={{ title: 'Live' }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
    </Tabs>
  );
}


