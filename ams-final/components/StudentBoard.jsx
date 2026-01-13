import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import React ,{ useEffect,useState } from 'react';
import 'react-native-reanimated'
import StudentModal from '@/components/Modal1.jsx'
import StudentModalTwo from '@/components/Modal2.jsx'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicons from 'react-native-vector-icons/Ionicons';

const Tab = createBottomTabNavigator();

export default function StudentBoard(props) {
    const { studentId , studentName  } = props.route.params; // Passed from the login screen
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
          } else if (route.name === 'Request') {
            iconName = focused ? 'cloud-download' : 'cloud-download-outline';
          }

          return  <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'white',
        tabBarInactiveTintColor: 'white',
      })}
    >

        <Tab.Screen name="Home" component={StudentModal} initialParams={{ studentId, studentName }}/>
        <Tab.Screen name="Request"  >
        {(props) => <StudentModalTwo {...props} setTabBarVisible={setTabBarVisible} studentId={studentId} />} 
        </Tab.Screen>
      </Tab.Navigator>
      </>
  )
}