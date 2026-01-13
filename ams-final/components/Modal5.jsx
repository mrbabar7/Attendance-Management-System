import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import React ,{ useEffect,useState } from 'react';
import 'react-native-reanimated'
import {View,Text,StyleSheet,ScrollView,Image,Alert,Keyboard,ActivityIndicator,TouchableOpacity,StatusBar,Pressable,TextInput} from 'react-native'
import { NavigationContainer } from "@react-navigation/native";
import {createNativeStackNavigator} from '@react-navigation/native-stack'
import { useNavigation } from 'expo-router';
import { ThemedText } from '@/components/ThemedText';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';

export default function AdminPoint({setTabBarVisible,adminName}) {

  const navigation=useNavigation();
  const [loading, setLoading] = useState(false);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
 
  // States for adding courses
  const [courseName, setCourseName] = useState('');
  const [courseId, setCourseId] = useState('');

  // States for adding teachers
  const [teacherName, setTeacherName] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [selectedCourses, setSelectedCourses] = useState([]);

  // States for adding students
  const [studentName, setStudentName] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [selectedStudentCourses, setSelectedStudentCourses] = useState([]);
  const [showCourses, setShowCourses] = useState(false);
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
  const backWelcome = async () => {
    try {
      await AsyncStorage.removeItem('userRole'); // Clear session
      // Alert.alert('Logged Out', 'You have been logged out.');
      setLoading(true); // Show the activity indicator
      setTimeout(() => {
      setLoading(false); // Hide the activity indicator after 1 second
      navigation.reset({
        index: 0,
        routes: [{ name: 'Welcome' }], // Navigate to role selection
      });
    }, 1500);
      // navigation.reset({
      //   index: 0,
      //   routes: [{ name: 'Welcome' }], // Navigate to role selection
      // });
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };
       // Fetch available courses on component mount
  useEffect(() => {
    fetchAvailableCourses();
  }, []);

  const fetchAvailableCourses = async () => {
    try {
      const response = await fetch('http://192.168.1.100:3000/available-courses');
      const data = await response.json();
      setAvailableCourses(data);
    } catch (error) {
      console.error('Error fetching available courses:', error);
    }
  };


  useEffect(() => {
    fetch('http://192.168.1.100:3000/courses')
      .then((response) => response.json())
      .then((data) => {
        console.log('Fetched courses:', data); // Debugging output
        const formattedCourses = data.map((item) => ({
          courseId: item.course_id,
          courseName: item.course_name,
        }));
        setCourses(formattedCourses);
        // setCourses(data); // Ensure `setCourses` is correctly setting state
      })
      .catch((error) => console.error('Error fetching courses:', error));
  }, []);
  


  const handleAddCourse = async () => {
    console.log('Submitting:', { courseName, courseId });
    if (!courseName || !courseId) {
           Alert.alert('Error', 'Please fill all fields');
           return;
      }
    try{
      const response = await fetch('http://192.168.1.100:3000/add-course', {
        method: 'POST',
        headers: { 
                    'Content-Type': 'application/json',
                  },
       body: JSON.stringify({
          courseName,
          courseId,
        }),
      });             
      const message = await response.text();
      if (response.ok) {
        Alert.alert('Success', 'Course added successfully!');
        fetchAvailableCourses(); // Dynamically update available courses
        setCourses((prev) => [...prev, { courseName, courseId }]);
        setCourseName('');
        setCourseId('');
      } else {
        Alert.alert('Error',message);
      }}
     catch (error) {
      Alert.alert('Error', 'Failed to add course. Please try again later.');
     }
  };

  const handleAddTeacher = async () => {
    try {
      const response = await fetch('http://192.168.1.100:3000/assign-teacher-courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          teacherName,
          teacherPassword,
          selectedCourses,
        }),
      });

      const message = await response.text();
      if (response.ok) {
        Alert.alert('Success', 'Teacher assigned to courses successfully');
        setTeacherName('');
        setTeacherPassword('');
        setSelectedCourses([]);
        setAvailableCourses((prev) =>
          prev.filter((course) => !selectedCourses.includes(course.courseId))
        );
      } else {
        Alert.alert('Error', message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add teacher. Please try again.');
    }
  };


  
  const handleAddStudent = async () => {
    console.log('Submitting:', { studentName, studentPassword , selectedStudentCourses });
    try {
      const response = await fetch('http://192.168.1.100:3000/assign-student-courses', {
        method: 'POST',
        headers: {
                   'Content-Type': 'application/json',
                  },
       body: JSON.stringify({
        studentName,
        studentPassword,
        selectedStudentCourses,
        }),
      });       
      const message = await response.text();
      if (response.ok) {
        Alert.alert('Success', 'Student added and enrolled successfully!');
          setStudentName('');
          setStudentPassword('');
          setSelectedStudentCourses([]);
        setStudents((prev) => [
          ...prev,
          {
            studentName,
            studentPassword,
            selectedStudentCourses,
          },
        ]);
      } else {
        Alert.alert('Error',message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add student. Please try again.');
    }
  };
  const toggleCourseSelection = (courseId) => {
    setSelectedStudentCourses((prevSelectedCourses) => {
      if (prevSelectedCourses.includes(courseId)) {
        return prevSelectedCourses.filter((id) => id !== courseId);
      } else {
        return [...prevSelectedCourses, courseId];
      }
    });
  };
  

  const chalBhi=()=>{
 
    navigation.navigate('DisplayEnrollments',{
       courses,teachers,students
  })
    
  }
  
  return (
    <>
     <View style={styles.header}>
         <StatusBar 
    barStyle='default'
    backgroundColor='#00035B'
    />
    <View style={styles.modala}>
      <Image 
    source={require('@/assets/images/admin.jpg')} // Local image
    style={styles.icon} 
  />
      
      <View style={styles.margTop}>
      <ThemedText style={{fontSize:25,fontWeight:'bold',color:'white'}}>welcome</ThemedText>
      <View style={styles.studentInfo}>
      <ThemedText style={{color:'white'}}>{adminName}</ThemedText>
      </View>
      </View>
      <View style={styles.verticalLine} />
      
      {loading ? (
        <ActivityIndicator size="large" color="white" style={styles.buttonadminLoader} />
      ) : (
        <TouchableOpacity style={styles.buttonadmin} onPress={backWelcome}>
        <ThemedText style={styles.buttonTextadmin}>Log Out</ThemedText>
      </TouchableOpacity>
      )}
   
    </View>
    </View> 
    
    <ScrollView style={styles.container} >

      {/* Add Course Section */}
      <Text style={styles.labeltwo}>Add Course</Text>
      <TextInput
        style={styles.input}
        placeholder="Course Name"
        value={courseName}
        onChangeText={(text)=>setCourseName(text)}
       
      />
      <TextInput
        style={styles.input}
        placeholder="Course ID"
        value={courseId}
        onChangeText={setCourseId}
      />
      <TouchableOpacity style={styles.button} onPress={handleAddCourse} >
        <Text style={styles.buttonText}>Add Course</Text>
      </TouchableOpacity>
      <View style={styles.horizontalLine}></View>
      {/* Add Teacher Section */}
      <Text style={styles.labeltwo}>Add Teacher</Text>
      <TextInput
        style={styles.input}
        placeholder="Teacher Name"
        value={teacherName}
        onChangeText={(text)=>setTeacherName(text)}
       
      />
      <TextInput
        style={styles.input}
        placeholder="Teacher Password"
        value={teacherPassword}
        onChangeText={(text)=>setTeacherPassword(text)}
        secureTextEntry
      />
      <Text style={styles.labeltwo}>Assign Courses</Text>
            <Picker
        selectedValue={null}
        onValueChange={(itemValue) => {
          if (!selectedCourses.includes(itemValue)) {
            setSelectedCourses([...selectedCourses, itemValue]);
          }
        }}
        mode="dropdown"
      >
        {availableCourses.map((course) => (
          <Picker.Item key={course.courseId}
           label={course.courseName} 
           value={course.courseId} />
        ))}
      </Picker>
      <TouchableOpacity style={styles.button} onPress={handleAddTeacher} >
        <Text style={styles.buttonText}>Add Teacher</Text>
      </TouchableOpacity>
      <View style={styles.horizontalLine}></View>
      {/* Add Student Section */}
      <Text style={styles.labeltwo}>Add Student</Text>
      <TextInput
        style={styles.input}
        placeholder="Student Name"
        value={studentName}
        onChangeText={(text)=>setStudentName(text)}
        
      />
      <TextInput
        style={styles.input}
        placeholder="Student Password"
        value={studentPassword}
        onChangeText={(text)=>setStudentPassword(text)}
        secureTextEntry
      />
      <View style={styles.flexmake}>
      <Text style={styles.labeltwo}>Enroll in Courses</Text>
       <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => setShowCourses(!showCourses)}
      >
        <Text style={styles.toggleButtonText}>
          {showCourses ? 'Hide Courses' : 'Show Courses'}
        </Text>
      </TouchableOpacity>
      </View>
      {showCourses && (
        <View style={styles.courseGrid}>
          {courses.map((course) => (
            <TouchableOpacity
              key={course.courseId}
              style={[
                styles.courseItem,
                selectedStudentCourses.includes(course.courseId) &&
                  styles.courseItemSelected,
              ]}
              onPress={() => toggleCourseSelection(course.courseId)}
            >
              <Text
                style={[
                  styles.courseText,
                  selectedStudentCourses.includes(course.courseId) &&
                    styles.courseTextSelected,
                ]}
              >
                {course.courseName}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <TouchableOpacity style={styles.button} onPress={handleAddStudent}
      
      >
        <Text style={styles.buttonText}>Add Student</Text>
      </TouchableOpacity>
      <View style={styles.horizontalLine}></View> 
      <TouchableOpacity style={styles.buttonCourses}  
      onPress={chalBhi}
    >
        <Text style={styles.buttonTextCourses}>Courses & Enrollments</Text>
      </TouchableOpacity>
    </ScrollView>
   

   
    </>
  );
};
 




const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginVertical: 10 },
  input: { borderWidth: 1, padding: 10, marginBottom: 10, borderRadius: 5 },
  button: { backgroundColor: '#00035B', padding: 12, borderRadius: 5 },
  buttonText: { color: 'white', textAlign: 'center',fontSize:15 },
  listItem: { marginVertical: 10, padding: 10, backgroundColor: '#e9ecef', borderRadius: 5 },
  listText: { fontWeight: 'bold' },
  container: {
    flex: 1,
    paddingTop: 5,
    paddingLeft:20,
    paddingRight:20,
    paddingBottom:20,
    backgroundColor: '#f9f9f9',
  },
  Lcontainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentInfo:{
    flex:1,
    maxWidth:160,
   //  borderColor:'white',
   //  borderWidth:1,
   },
  //
  toggleButton: {
    backgroundColor: '#00035B',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginBottom: 15,
  },
  toggleButtonText: {
    color: 'white',
    fontSize: 15,
    // fontWeight: 'bold',
  },
  courseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  courseItem: {
    backgroundColor: '#f0f4f7',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
    width: '30%',
    alignItems: 'center',
  },
  courseItemSelected: {
    backgroundColor: 'green',
    borderColor: '#00035B',
  },
  courseText: {
    fontSize: 14,
    color: '#00035B',
  },
  courseTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  flexmake:{
    marginTop: 8,
    marginBottom: 8,
    flex:1,
    flexDirection:'row',
    justifyContent: 'space-between', 
    width: '100%', 
  },
  //
  labeltwo: {
    fontSize: 20,
    fontWeight:500,
    marginTop: 10,
    marginBottom:10,
    color:'#00035B',
    // borderColor:'red',
    // borderWidth:1,
  },
  buttonTextCourses:{
    color: '#00035B', textAlign: 'center',fontSize:20
  },
  buttonCourses:{
    backgroundColor: 'white', padding: 15, borderRadius: 7,borderWidth:2,
    borderColor:'#00035B',
    marginBottom:20,
    marginTop:8,
  },
  picker: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fff',
  },
  datePicker: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
    marginVertical: 10,
  },
  studentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  studentName: {
    fontSize: 16,
  },
  attendanceButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  present: {
    backgroundColor: 'green',
  },
  absent: {
    backgroundColor: '#F44336',
  },
  attendanceText: {
    color: '#fff',
    fontSize: 16,
  },
  start:{
    //  flex:1,
    marginTop:15,
     flexDirection:'row',
     marginRight:2,
     gap:85,
     marginBottom:10,
    },
    buttondate: {

      backgroundColor: 'transparent', // Button color
      paddingVertical: 12, // Vertical padding for height
      height:43,
      width:147,
      paddingHorizontal: 17, // Horizontal padding for width
      borderRadius: 7,
      borderWidth:1,
      borderColor:'#00035B' // Rounded corners

    },
    lastbtn:{
      borderBottomRightRadius:7,
      borderBottomLeftRadius:7,
      borderColor:'green',
      borderWidth:1,
      height:37,
      justifyContent:'center',
      backgroundColor:'#00035B',
    } ,
    lastbtnlast:{
      borderTopRightRadius:7,
      borderTopLeftRadius:7,
      borderColor:'green',
      borderWidth:1,
      height:37,
      justifyContent:'center',
      backgroundColor:'green',
    } ,
  header: {
    backgroundColor: '#00035B', // Blue background
    height: 120, // Height of the header
    borderBottomLeftRadius: 50, // Curve on the bottom-left corner
    borderBottomRightRadius: 50, // Curve on the bottom-right corner
   
  },
  modalb:{
    flex:1,
    alignItems:"center",
    justifyContent:"center",
    borderRadius:8,
    marginTop:60,
    marginBottom:80,
    marginLeft:26,
    marginRight:32,
    minHeight:400,
    // backgroundColor:"black",
 
    
  },
  greeen:{

    backgroundColor:'rgba(255,255,255,0.5)',

    width:'100%',
    marginTop:10,
  },
  modala:{
   
   flex:1,
   flexDirection:'row',
   marginLeft:17,
   marginTop:25,
  },
  margTop:{
    marginTop:7,
    marginLeft:3,
    color:'white'
    },
    verticalLine: {
      marginTop:6,
      marginLeft:20,
      width: 2, // Width of the line
      height: '50%', // Height of the line (adjust as needed)
      backgroundColor: 'white', // Line color
      borderRadius:50,
    },
    horizontalLine: {
      marginTop:15,
      // marginLeft:5,
      marginBottom:10,
      width: '100%', // Width of the line
      height: 2, // Height of the line (adjust as needed)
      backgroundColor: '#00035B', // Line color
      borderRadius:50,
    },

    buttonadmin: {
      marginLeft:28,
      
      marginTop:10,
      backgroundColor: 'white', // Button color
      paddingVertical: 10, // Vertical padding for height
      height:45,
      width:80,
      paddingHorizontal: 13, // Horizontal padding for width
      borderRadius: 10, // Rounded corners
      shadowColor: '#000', // Shadow effect
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 5,
      elevation: 5, // Shadow for Android
    },
    buttonadminLoader: {
      marginLeft:28,  
      marginTop:-10,
      marginBottom:20,
      paddingVertical: 10, 
      paddingHorizontal: 13,
      shadowRadius: 5,
    },
    buttonTextadmin:{
      color: '#00035B', // Text color
      fontSize: 15,
      fontWeight: 'bold',
    },


  

    containerFooter: {
      flex: 1,
      justifyContent: 'flex-end', // Align footer to the bottom
      backgroundColor: '#f5f5f5', // Optional background color for the screen
    },
    footer: {
      backgroundColor: '#00035B', // Blue background
      height: 70, // Height of the footer
      borderTopLeftRadius: 50, // Curve on the top-left corner
      borderTopRightRadius: 50, // Curve on the top-right corner
    },
 iconContainer:{
   marginRight:20,
 },
 iconattendance:{
   width:30,
   height:30,
   marginTop:-2,
  //  marginLeft:-8
 },
  titleContainer: {
    // flex:1,
    // alignItems:'center',
    flexDirection:'column',
    gap:10,
    marginTop:60,
    backgroundColor:"transparent"
    
  },
  textTitletwot:{
    color:'white',
    fontSize:20,
    padding:8,
    marginLeft:20,
  
   },
  textTitle:{
   color:'white',
   fontSize:35,
   padding:8,
   marginLeft:20,
 
  },
  underline: {
    marginLeft:27,
    height: 3, // Thickness of the underline
    width: 155, // Specify the length of the underline
    backgroundColor: 'white', // Color of the underline
    marginTop: -15, // Space between text and line
  },
  textTitlethree:{
    // flex:1,
    color:'white',
    fontSize:25,
    padding:8,
    textAlign:'left',
    marginLeft:20,
   },
   textTitlethreea:{
    // flex:1,
    color:'black',
    fontSize:27,
    marginTop:10,
    fontWeight:'bold',
    marginLeft:25,
    padding:8,
    textAlign:'left',
    
   },
  textTitletwo:{
    color:'white',
    fontSize:18,
    marginBottom:20,
    marginLeft:25,
   },
  text:{
     color:'blue',
    fontSize:24,
    fontWeight:'bold',
  },
  forgot:{
    color:'white',
    textAlign:'right',
    marginTop:-20,
    marginBottom:20,
  },
  logo: {
    marginTop: 20, // Space between the text and the logo
    width: 200, // Set logo width
    height: 200, // Set logo height
  },
  background: {
    flex: 1, // Ensures the background covers the entire screen
    width: '100%',
    height: '100%',
    // minHeight:600,
   
  },

  formcontainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 5,
    marginBottom:-10,
 
  },
  icon: {
    width: 60,
    height: 60,
    borderRadius:50,
  },
  icontwo: {
   
    width: 75,
    height: 75,
    borderRadius:50,
  },
  btnview:{
    flex:1,
    justifyContent: 'center',
    alignItems: 'center',
    gap:8,
    margin:50,
    flexDirection:'row',
    // width:150,
    height:65,
    
  },
  btnnn:{
    flex:1,
    borderColor:'white',
    borderWidth:1,
    alignItems:'center',
    height:58,
    backgroundColor:'white',
    // marginRight:6,
    borderRadius:50,
    padding:10,
  },
  press:{
    flex:1,
    alignItems:'center',
    justifyContent:'center',
    backgroundColor:'white',
    width:'100%',
  },
  inputtwo: {
    height: 60,
    width:240,
    backgroundColor:'white',
    color:'blue',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    marginTop:-20,
    marginBottom: 25,
  },



});
