import React ,{ useEffect,useState } from 'react';
import 'react-native-reanimated'
import {View,Text,StyleSheet,ActivityIndicator,Image,Alert,FlatList,TouchableOpacity, Button,StatusBar} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from 'expo-router';
import { ThemedText } from '@/components/ThemedText';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
export default function AttendanceMark(props) {
  const navigation = useNavigation(); 
  const { teacherId , teacherName } = props.route.params; // Passed from the login screen
  const [loading, setLoading] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [attendance, setAttendance] = useState({});
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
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
   
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };
   // Fetch courses for the logged-in teacher
   useEffect(() => {
    fetch(`http://192.168.1.100:3000/teacher/courses/${teacherId}`)
      .then((response) => response.json())
      .then((data) => setCourses(data))
      .catch((error) => console.error('Error fetching courses:', error));
  }, [teacherId]);
   // Fetch students for the selected course
  const fetchStudents = async () => {
    if (!selectedCourse) {
        Alert.alert('Please select a course first');
        return;
    }
    try {
        const response = await fetch(`http://192.168.1.100:3000/course/students/${selectedCourse}?teacher_id=${teacherId}`);
        const data = await response.json();

        if (response.status === 200) {
            setStudents(data);
            setAttendance({}); // Reset attendance
        } else {
            Alert.alert(data.message || 'Failed to load students');
        }
    } catch (error) {
        console.error('Error fetching students:', error);
        Alert.alert('An error occurred while fetching students');
    }
}; 
   // Toggle Attendance
   const toggleAttendance = (studentId) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: !prev[studentId],
    }));
  };

  // Save Attendance
  const saveAttendance = () => {
    if (!selectedCourse) {
      Alert.alert('Please select a course');
      return;
    }

    const attendanceData = students.map((student) => ({
      studentId: student.student_id,
      isPresent: attendance[student.student_id] || false,
    }));

    fetch('http://192.168.1.100:3000/attendance/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: selectedCourse,
        date: selectedDate.toISOString().split('T')[0],
        attendance: attendanceData,
      }),
    })
      .then((response) => response.json())
      .then((data) => Alert.alert(data.message))
      .catch((error) => console.error('Error saving attendance:', error));
  };

  return (
    <>
     <View style={styles.header}>
         <StatusBar 
    barStyle='default'
    backgroundColor='#00035B'
    />
    <View style={styles.modala}>
      <Image 
    source={require('@/assets/images/teacher.png')} // Local image
    style={styles.icon} 
  />
      
      <View style={styles.margTop}>
      <ThemedText style={{fontSize:25,fontWeight:'bold',color:'white'}}>welcome</ThemedText>
      <View style={styles.teacherInfo}>
      <ThemedText style={{color:'white'}}>{teacherName}</ThemedText>
      </View>
      </View>
      <View style={styles.verticalLine} />
      {loading ? (
        <ActivityIndicator size="large" color="white" style={styles.buttonLoader} />
      ) : (
        <TouchableOpacity style={styles.button} onPress={backWelcome}>
        <ThemedText style={styles.buttonText}>Log Out</ThemedText>
      </TouchableOpacity>
      )}
    </View>
    </View> 
    
    <View style={styles.containerAtt}>
      {/* Course Selector */}
      <ThemedText style={styles.labeltwo}>Select Course:</ThemedText>
      <Picker
        selectedValue={selectedCourse}
        
        onValueChange={(itemValue) => setSelectedCourse(itemValue)}
        style={styles.picker}
      >
        {/* <Welcome selectedCourse={selectedCourse} /> */}
        <Picker.Item label="Select a Course" value="" />

           {courses.map((course) => (
          <Picker.Item
            key={course.course_id}
            label={course.course_name}
            value={course.course_id}
          />
        ))}
      </Picker>

      <View style={styles.start}>
      <ThemedText style={styles.labeltwo}>Select Date:</ThemedText>
      <TouchableOpacity
        onPress={() => setShowDatePicker(true)}
        style={styles.buttondate}
      >
        <Text>{selectedDate.toDateString()}</Text>
      </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowDatePicker(false);
            if (date) setSelectedDate(date);
          }}
        />
      )}
       </View>
      {/* Load Students Button */}
      
      <TouchableOpacity style={styles.lastbtn} onPress={fetchStudents}>
          <ThemedText style={{color:'white',textAlign:'center'}}>Load Students</ThemedText>
         </TouchableOpacity>
      {/* Students List */}
      {students.length > 0 && (
        <>
          <Text style={styles.label}>Mark Attendance:</Text>
          <FlatList
            data={students}
            keyExtractor={(item) => item.student_id.toString()}
            renderItem={({ item }) => (
              <View style={styles.studentRow}>
                <View style={styles.studentInfo}>
                <Text style={styles.studentName}>{item.student_id}</Text>
                <Text style={styles.studentNametwo}>{item.student_name}</Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.attendanceButton,
                    attendance[item.student_id] ? styles.present : styles.absent,
                  ]}
                  onPress={() => toggleAttendance(item.student_id)}
                >
                  <Text style={styles.attendanceText}>
                    {attendance[item.student_id] ? 'Present' : 'Absent'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          />

          {/* Save Button */}
          <TouchableOpacity style={styles.lastbtnlast} onPress={saveAttendance}>
          <ThemedText style={{color:'white',textAlign:'center'}}>Save Attendance</ThemedText>
         </TouchableOpacity>
        </>
      )}
    </View>
    </>
  );
};


const styles = StyleSheet.create({
  studentInfo: {
    flex: 1, // Allow the student info section to expand
    flexDirection: 'row',
   
  },
  teacherInfo:{
    flex:1,
    maxWidth:160,

   },
  containerAtt: {
    flex: 1,
    // paddingTop: 5,
    paddingLeft:20,
    paddingRight:20,
    paddingBottom:10,
    backgroundColor: '#f9f9f9',
  },
  label: {
    fontSize: 16,
    marginVertical: 10,
    color:'#00035B'
  },
  labeltwo: {
    fontSize: 16,
    fontWeight:500,
    marginTop: 10,
    color:'#00035B'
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
    color:'#00035B'
  },
  studentNametwo: {
    flex: 1, // Occupy remaining space in the row
    fontSize: 16,
    color:'#00035B',
    marginHorizontal: 13,
  },
  attendanceButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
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
      marginTop:10,
      marginLeft:10,
      width: '93%', // Width of the line
      height: 2, // Height of the line (adjust as needed)
      backgroundColor: '#00035B', // Line color
      borderRadius:50,
    },
    horizontalLinetwo: {
      width: '90%', // Width of the line
      height: 1, // Height of the line (adjust as needed)
      backgroundColor: '#00035B', // Line color
      borderRadius:50,
    },
    horizontalLinecenter: {
      marginTop:5,
      marginLeft:10,
      // marginRight:10,
      width: '93%', // Width of the line
      height: 1, // Height of the line (adjust as needed)
      backgroundColor: '#00035B', // Line color
      borderRadius:50,
    },
    button: {
      marginLeft:28,
      marginTop:10,
      backgroundColor: '#ADD8E6', // Button color
      paddingVertical: 10, // Vertical padding for height
      height:45,
      width:80,
      paddingHorizontal: 12, // Horizontal padding for width
      borderRadius: 10, // Rounded corners
      shadowColor: '#000', // Shadow effect
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 5,
      elevation: 5, // Shadow for Android
    },
    buttonLoader: {
      marginLeft:30,
      marginBottom:30,
      paddingVertical: 10, // Vertical padding for height
      paddingHorizontal: 12, // Horizontal padding for width

    },
    buttonText: {
      color: '#00035B', // Text color
      fontSize: 15,
      fontWeight: 'bold',
    },
    register:{
     fontSize:22,
     color:'#00035B',
    //  fontWeight:'bold',
    },
    topOrder:{
      marginTop:15,
      flexDirection:'row',
      gap:50,
      justifyContent:'center'
     
   
    },
    showattendance:{
    flex:1,
    flexDirection:'row',
    justifyContent:'center',
    },
    showhori:{
      height:35,
      flexDirection:'column',
      marginTop:7,
      // borderColor:'green',
      // borderWidth:1,
      },
      mainfront:{
        marginTop:10,
        marginLeft:15,

        flexDirection:'column',
      },
    ID:{
      flex:2,
   

    },
    no:{
      flex:1,
  

      },
    title:{
      flex:2.3,
  
      
      },
    attendance:{
      flex:2,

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

  container: {
    // flex: 1,
    height:115,
    flexDirection:"row",
    justifyContent: 'center',
    alignItems: 'center',
  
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
  input: {
    height: 60,
    width:240,
    backgroundColor:'white',
    color:'blue',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    // marginTop:-20,
    marginBottom: 25,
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
