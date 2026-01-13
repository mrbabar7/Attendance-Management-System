import React ,{ useEffect,useState } from 'react';
import 'react-native-reanimated'
import {View,Text,StyleSheet,ScrollView,Image,Alert,TouchableOpacity,ActivityIndicator,StatusBar,Modal} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from 'expo-router';
import { ThemedText } from '@/components/ThemedText';
import Icon from 'react-native-vector-icons/Ionicons';
export default function StudentModal(props) {
const { studentId , studentName  } = props.route.params; // Passed from the login screen  
const navigation = useNavigation();
const [attendanceRecords, setAttendanceRecords] = useState([]);
const [loading, setLoading] = useState(true);
const [progress, setProgress] = useState(0);
const [courses,setCourses] = useState([]); 
const [selectedCourse, setSelectedCourse] = useState(null);  
const [showModal,setModal]=useState(false);
const [loadingLoader, setLoadingLoader] = useState(false);
   
    const handlePress = () => {
        setModal(false);
        // setLoading(false);
       };
    const backWelcome = async () => {
        try {
          await AsyncStorage.removeItem('userRole'); // Clear session
          // Alert.alert('Logged Out', 'You have been logged out.');
          setLoadingLoader(true); // Show the activity indicator
          setTimeout(() => {
          setLoadingLoader(false); // Hide the activity indicator after 1 second
          navigation.reset({
            index: 0,
            routes: [{ name: 'Welcome' }], // Navigate to role selection
          });
        }, 1500);
         
        } catch (error) {
          console.error('Error during logout:', error);
        }
      };
      
       useEffect(() => {
        // Fetch courses for the logged-in student
        fetch(`http://192.168.1.100:3000/courses/${studentId}`)
          .then((response) => response.json())
          .then((data) => {
            console.log('Courses:', data.courses); // Log courses
            setCourses(data.courses);
          })
          .catch((error) => {
            console.error('Error fetching courses:', error);
          });
      }, [studentId]);   
      
      const showAttendance = (courseId) => {
        setModal(true);
        setSelectedCourse(courseId); // Set the selected course
        setLoading(true); // Set loading state
      }
    
      useEffect(() => {
        // Fetch attendance progress from backend
        console.log('studentId:', studentId);
        console.log('selectedCourse:', selectedCourse);
        fetch(`http://192.168.1.100:3000/attendance/progress/${studentId}/${selectedCourse}`)
          .then((response) => response.json())
          .then((data) => {
            setLoading(false);
            console.log('Fetched attendance data:', data);
            console.log('attendance:', data.records); // Log courses
            setAttendanceRecords(data.records || []);
            
          })
          .catch((error) => {
            console.error('Error fetching attendance progress:', error);
            setLoading(false);
          });
      }, [studentId, selectedCourse]);  
    
    
  return(
    <>

    <View style={styles.header}>
         <StatusBar 
    barStyle='default'
    backgroundColor='#00035B'
    />
    <View style={styles.modala}>
      <Image 
    source={require('@/assets/images/khanstudent.png')} // Local image
    style={styles.icon} 
  />
      
      <View style={styles.margTop}>
      <ThemedText style={{fontSize:25,fontWeight:'bold',color:'white'}}>welcome</ThemedText>
      <View style={styles.studentInfo}>
      <ThemedText style={{color:'white'}}>{studentName}</ThemedText>
      </View>
      </View>
      <View style={styles.verticalLine} />
      {loadingLoader ? (
        <ActivityIndicator size="large" color="white" style={styles.buttonLoader} />
      ) : (
        <TouchableOpacity style={styles.button} onPress={backWelcome}>
        <ThemedText style={styles.buttonText}>Log Out</ThemedText>
      </TouchableOpacity>
      )}
    </View>
    </View>
    <View style={{marginTop:30,marginLeft:25}}>
    <ThemedText style={styles.register}>Registered Courses</ThemedText>
    </View>
    <View style={styles.horizontalLine} />
    <View style={styles.topOrder}>
    <ThemedText style={{color:'#00035B',fontWeight:'bold',marginLeft:-13}}>No</ThemedText>
    <ThemedText style={{color:'#00035B',fontWeight:'bold',marginLeft:-13}}>ID</ThemedText>
 
    <ThemedText style={{color:'#00035B',fontWeight:'bold'}}>Title</ThemedText>
    <ThemedText style={{color:'#00035B',fontWeight:'bold'}}>Attendance</ThemedText>
    </View>
    <View style={styles.mainfront}>
    
  {courses.map((course, index) => (
    <View key={course.course_id} style={styles.showhori}>
      <View style={styles.showattendance}>
        {/* Row Number */}
        <View style={styles.no}>
          <Text style={{color:'#00035B',marginLeft:17}}>{index + 1}</Text>
        </View>
        
        {/* Course ID */}
        <View style={styles.ID}>
          <Text style={{color:'#00035B',marginLeft:17}}>{course.course_id}</Text>
        </View>
        
        {/* Course Name */}
        <View style={styles.title}>
          <Text style={{color:'#00035B',marginLeft:-5}}>{course.course_name}</Text>
        </View>
        
        {/* Attendance Button */}
        <View style={styles.attendance}>
          <TouchableOpacity onPress={() => showAttendance(course.course_id)}> 
            <Image
              source={require('@/assets/images/user.png')}
              style={styles.iconattendance}
            />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.horizontalLinetwo} />
    </View>
  ))}
   </View>
    
    {showModal &&
  <Modal 
  transparent={true} 
  animationType="fade"
  visible={true}
  >
<View style={styles.modalb}>
<View style={styles.modalaM}>
 <View>
 <ThemedText style={{color:'white',marginTop:12}}>Course Attendance Progress</ThemedText> 
 </View>
 {loading && <Text>Loading attendance data...</Text>}
 <View style={styles.container}>
      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={styles.headerText}>No</Text>
        <Text style={styles.headerText}>Date</Text>
        <Text style={styles.headerText}>Status</Text>
      </View>

      {attendanceRecords.length === 0 && <Text style={styles.noDataText}>No attendance data found.</Text>}
      <ScrollView>
        {attendanceRecords.map((record, index) => (
          <View key={index} style={styles.tableRow}>
            <Text style={styles.rowText}>{index + 1}</Text>
            <Text style={styles.rowText}>{record.attendance_date}</Text>
            <Text
              style={[
                styles.rowText,
                record.is_present ? styles.presentText : styles.absentText,
              ]}
            >
              {record.is_present ? 'Present' : 'Absent'}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
</View>
<View style={styles.iconContainer}>
    <TouchableOpacity onPress={handlePress} >
      <Icon name="arrow-back" size={40} color="#00035B" /> 
    </TouchableOpacity>
 </View>
</View>

</Modal>
}
 
</>
)
};
const styles = StyleSheet.create({
  studentInfo:{
   flex:1,
   maxWidth:160,
  //  borderColor:'white',
  //  borderWidth:1,
  },
  header: {
    backgroundColor: '#00035B', // Blue background
    height: 130, // Height of the header
    borderBottomLeftRadius: 50, // Curve on the bottom-left corner
    borderBottomRightRadius: 50, // Curve on the bottom-right corner
   
  },
  modalb:{
    flex:1,
    alignItems:"center",
    justifyContent:"center",
    // backgroundColor:'#ebbe4d',
    backgroundColor:'#00035B',
    borderRadius:8,
    marginTop:135,
    marginBottom:75,
    marginLeft:26,
    marginRight:32,
    minHeight:200,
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
  studentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start', // Align items at the top for multiline names
    justifyContent: 'space-between',
    marginLeft:17,
    marginTop:25,
  },
  modalaM:{
   
    flex:1,
    alignItems:'center',
    width:'100%',
    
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
      marginLeft:16,
      width: '87%', // Width of the line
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
      marginLeft:30,
      marginTop:10,
      backgroundColor: '#ebbe4d', // Button color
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
   alignItems:'center',
   marginBottom:5,
   width:'100%',
   backgroundColor:'#ebbe4d',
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
    backgroundColor:"transparent",
    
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
    height:100,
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
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#00035B',
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderBottomColor: '#ddd',
    paddingVertical: 10,
    marginBottom: 10,
    width:'100%',
    backgroundColor: 'white',
  },
  headerText: {
    flex: 1,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#00035B',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingVertical: 10,
  },
  rowText: {
    flex: 1,
    textAlign: 'center',
    color: 'white',
  },
  presentText: {
    color: 'green',
    fontWeight: 'bold',
  },
  absentText: {
    color: 'red',
    fontWeight: 'bold',
  },
  noDataText :{
    color : 'white',
    marginLeft:50,
    marginTop:50,
  },

});


