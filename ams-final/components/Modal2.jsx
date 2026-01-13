import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
// import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React ,{ useEffect,useState } from 'react';
import 'react-native-reanimated'
import {View,Text,StyleSheet,Alert,Keyboard,Image,ImageBackground,TouchableOpacity, Button,StatusBar,Modal,Pressable,TextInput} from 'react-native'
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NavigationContainer } from "@react-navigation/native";
import {createNativeStackNavigator} from '@react-navigation/native-stack'
import { useNavigation } from 'expo-router';
import { ThemedText } from '@/components/ThemedText';
import Icon from 'react-native-vector-icons/Ionicons';

export default function StudentModalTwo({setTabBarVisible, studentId}){
      const navigation=useNavigation();
      const [courses, setCourse] = useState([]);
      const [selectedCourse, setSelectedCourse] = useState([]);
      const [startDate, setStartDate] = useState(new Date());
      const [endDate, setEndDate] = useState(new Date());
      const [reason, setReason] = useState('');
      const [showStartDatePicker, setShowStartDatePicker] = useState(false);
     
      useEffect(() => {
        const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
          setTabBarVisible(false); // Hide tab bar
        });
    
        const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
          setTabBarVisible(true); // Show tab bar
        });
    
        return () => {
          showSubscription.remove();
          hideSubscription.remove();
        };
      }, [setTabBarVisible]);
    
      useEffect(() => {
        // Fetch courses for the logged-in student
        fetch(`http://192.168.1.100:3000/courses/${studentId}`)
          .then((response) => response.json())
          .then((data) => {
            console.log('Courses:', data); // Log courses
            setCourse(data.courses);
          })
          .catch((error) => {
            console.error('Error fetching courses:', error);
          });
      }, [studentId]);   
      const handleSubmit = () => {
        if (!selectedCourse || !reason) {
          Alert.alert('Error', 'Please fill all the fields.');
          return;
        }
        const leaveRequest = {
          studentId,
          courseId: selectedCourse,
          startDate,
          reason,
        };
        fetch(`http://192.168.1.100:3000/leave-requests`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(leaveRequest),
        })
          .then((response) => response.json())
          .then((data) => {
            if (data.success) {
              Alert.alert('Success', 'Leave request submitted successfully.');
              navigation.navigate('MyRequests', { studentId });
              setReason('');
            } else {
              Alert.alert('Error', 'Failed to submit leave request.');
            }
          })
          .catch((error) => console.error('Error submitting leave request:', error));
      };
     

        const handleMyRequestPress = () => {
          navigation.navigate('MyRequests', { studentId }); // Navigate to the "My Requests" page
        };

      
      return (
        <>
     <View style={styles.headerone}>
         <StatusBar 
    barStyle='default'
    backgroundColor='#00035B'
    />
    <View style={styles.modala}>
      <View style={styles.margTop}>
      <ThemedText style={styles.header}>Request Leave</ThemedText>
      
      </View>
      <View style={styles.verticalLine} />
      <TouchableOpacity style={styles.button} onPress={handleMyRequestPress}>
      <Icon name="save" size={30} color="white" />
      </TouchableOpacity>
    </View>
    </View>
        
    <View style={styles.container}>
          {/* Course Selection */}
          <ThemedText style={styles.label}>Select Course</ThemedText>
          <Picker
            selectedValue={selectedCourse}
            onValueChange={(itemValue) => setSelectedCourse(itemValue)}
            style={styles.picker}
          >
            <Picker.Item label="-- Select Course --" value="" />
            {courses.map((course) => (
          <Picker.Item key={course.course_id} label={course.course_name} value={course.course_id} />
        ))}
          </Picker>
    

          {/* Start Date Picker */}
          <View style={styles.start}>
          <Text style={styles.label}>Select Date :</Text>
          <TouchableOpacity
          style={styles.buttondate}
            onPress={() => setShowStartDatePicker(true)}
          >
          <ThemedText style={{color:'#00035B'}}>
          {startDate.toDateString()}
          </ThemedText>
          </TouchableOpacity>
          {showStartDatePicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowStartDatePicker(false);
                if (selectedDate) setStartDate(selectedDate);
              }}
            />
          )}
        </View>
      
          {/* Reason for Leave */}
          <Text style={styles.label}>Reason of Leave :</Text>
          <TextInput
            style={styles.textInput}
            multiline
            placeholder="Enter your reason here"
            value={reason}
            onChangeText={setReason}
            
          />
    
         <TouchableOpacity style={styles.lastbtn} onPress={handleSubmit}>
          <ThemedText style={{color:'white',textAlign:'center'}}>Submit Request</ThemedText>
         </TouchableOpacity>
        </View>
        </>
        
  );
};
    
    const styles = StyleSheet.create({

      modala:{
   
        flex:1,
        flexDirection:'row',
        marginLeft:17,
        marginTop:25,
       
       },
       margTop:{
        marginTop:5,
        marginLeft:35,
        color:'white'
        },
        verticalLine: {
          marginTop:4,
          marginLeft:20,
          width: 2, // Width of the line
          height: '50%', // Height of the line (adjust as needed)
          backgroundColor: 'white', // Line color
          borderRadius:50,
        },
        button: {
          marginLeft:35,
          marginTop:1,
          height:45,
          width:80,
          
         
        },

        headerone: {
          backgroundColor: '#00035B', // Blue background
          height: 80, // Height of the header
          borderBottomLeftRadius: 50, // Curve on the bottom-left corner
          borderBottomRightRadius: 50, // Curve on the bottom-right corner
         
        },

         icon: {
          width: 60,
          height: 60,
          borderRadius:50,
        },
        buttondate: {

          backgroundColor: '#ebbe4d', // Button color
          paddingVertical: 10, // Vertical padding for height
          height:43,
          width:160,
          paddingHorizontal: 15, // Horizontal padding for width
          borderRadius: 7, // Rounded corners
          shadowColor: '#000', // Shadow effect
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 5,
          elevation: 5, // Shadow for Android
        },
        lastbtn:{
          borderBottomRightRadius:7,
          borderBottomLeftRadius:7,
          borderColor:'green',
          borderWidth:1,
          height:35,
          justifyContent:'center',
          backgroundColor:'#00035B',
        } ,
      container: {
        flex: 1,
        paddingTop: 5,
        paddingLeft:20,
        paddingRight:20,
        paddingBottom:10,
        backgroundColor: '#f9f9f9',
      },
      header: {
        fontSize: 24,
        fontWeight: 'bold',
        color:'white',
      
       
      },
      start:{
      //  flex:1,
      marginTop:15,
       flexDirection:'row',
       marginRight:2,
       gap:60,
      },
      label: {
        fontSize: 16,
        fontWeight:500,
        marginTop: 10,
        color:'#00035B'
      },
      picker: {
        height: 60,
        borderWidth: 1,
        borderColor: '#ccc',
        // marginTop: 5,
      },
      textInput: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        padding: 10,
        marginTop: 5,
        height: 80,
        textAlignVertical: 'top',
      },
    });

