import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import React ,{ useEffect,useState } from 'react';
import 'react-native-reanimated'
import AttendanceMark from './Modal3.jsx'
import TeachersRequests from './Modal4.jsx'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import Ionicons from 'react-native-vector-icons/Ionicons';

const Tab = createBottomTabNavigator();

export default function TeacherBoard(props) {
  const { teacherId , teacherName } = props.route.params; // Passed from the login screen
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
          if (route.name === 'Attendance') {
            iconName = focused ? 'eye' : 'eye-outline';
          } else if (route.name === 'Requests') {
            iconName = focused ? 'save' : 'save-outline';
          }

          return  <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'white',
        tabBarInactiveTintColor: 'white',
      })}
    >

        <Tab.Screen name="Attendance" component={AttendanceMark} initialParams={{ teacherId, teacherName }}/>
        {/* <Tab.Screen name="Requests" component={TeachersRequests} initialParams={{ teacherId, teacherName }} /> */}
        <Tab.Screen name="Requests"   >
        {(props) => <TeachersRequests {...props} setTabBarVisible={setTabBarVisible} teacherId={teacherId}  />} 
        </Tab.Screen>
      </Tab.Navigator>
      </>
  )
}