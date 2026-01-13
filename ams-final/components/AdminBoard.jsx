import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import React ,{ useEffect,useState } from 'react';
import 'react-native-reanimated'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AdminPoint from './Modal5.jsx';
import AdminTeacherRe from './AdminTeacherRe.jsx';

const Tab = createBottomTabNavigator();

export default function AdminBoard(props) {
  const { adminName } = props.route.params; // Passed from the login screen
  const [isTabBarVisible, setTabBarVisible] = useState(true);

  return(
    <>
    <Tab.Navigator
      
      screenOptions={({ route }) => ({
        headerShown:false,
        tabBarStyle: { backgroundColor: '#00035B' , height: 65, borderTopLeftRadius: 40, borderTopRightRadius:40,
          display: isTabBarVisible ? 'flex' : 'none'
         },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Requests') {
            iconName = focused ? 'save' : 'save-outline';
          }

          return  <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'white',
        tabBarInactiveTintColor: 'white',
      })}
    >

        
        <Tab.Screen name="Home"   >
        {(props) => <AdminPoint {...props} setTabBarVisible={setTabBarVisible}  adminName={adminName} />} 
        </Tab.Screen>
        <Tab.Screen name="Requests" component={AdminTeacherRe}  />
      </Tab.Navigator>
      </>
  )
}