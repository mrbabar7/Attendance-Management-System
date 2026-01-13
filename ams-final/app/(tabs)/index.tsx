import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import React ,{ useEffect,useState } from 'react';
import {View,Text,StyleSheet,Animated,Alert, Button} from 'react-native'
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer,createNavigationContainerRef } from "@react-navigation/native";
// import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import Splash from '@/components/Splash.jsx'
import Welcome from '@/components/Welcome.jsx';
import StudentModal from '@/components/Modal1.jsx';
import AdminBoard from '@/components/AdminBoard.jsx';
import StudentBoard from '@/components/StudentBoard.jsx';
import TeacherBoard from '@/components/TeacherBoard.jsx';
import AttendanceMark from '@/components/Modal3.jsx';
import MyRequests from '@/components/Myrequests.jsx';
import DisplayEnrollments from '@/components/Enrollment.jsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';
import RootLayout from '@/components/StudentBoard.jsx';
export const navigationRef = createNavigationContainerRef();
const Stack=createStackNavigator();
export default function HomeScreen() {
  useEffect(() => {
    const checkRole = async () => {
      try {
        const role = await AsyncStorage.getItem('userRole');
        if (role) {
          // Navigate directly to the relevant dashboard
          navigationRef.current?.reset({
            index: 0,
            routes: [{ name: `${role}Board`, params: { role } }],
          });
        } else {
          // Navigate to the Welcome screen if no role is found
          navigationRef.current?.reset({
            index: 0,
            routes: [{ name: 'Welcome' }],
          });
        }
      } catch (error) {
        console.error('Error checking role:', error);
        Alert.alert('Error', 'Something went wrong during role validation.');
      }
    };
    checkRole();
  }, []);

  
  return (

    <>
    <StatusBar style="auto" backgroundColor='black' />

    <Stack.Navigator initialRouteName="Splash" >
    <Stack.Screen name="Splash" component={Splash} options={{headerShown:false , gestureEnabled: false}}  />
      <Stack.Screen name="Welcome" component={Welcome} options={{ headerShown: false }} />
      <Stack.Screen name="AdminBoard" component={AdminBoard} options={{ headerShown: false }} />
      <Stack.Screen name="DisplayEnrollments" component={DisplayEnrollments} options={{ headerShown: false }} />
      <Stack.Screen name="TeacherBoard" component={TeacherBoard} options={{ headerShown: false }} />
      <Stack.Screen name="Attendance" component={AttendanceMark} options={{ headerShown: false }} />
      <Stack.Screen name="StudentBoard" component={StudentBoard} options={{ headerShown: false }} />
      <Stack.Screen name="StudentModal" component={StudentModal} options={{ headerShown: false }} />
      <Stack.Screen name="MyRequests" component={MyRequests} options={{ headerShown: false }} />
    </Stack.Navigator>
  </>


  );
}

