import React , {useEffect,useState} from 'react';
import {View,Text,StyleSheet,ActivityIndicator,TouchableOpacity,Alert, ScrollView,Button,StatusBar,Modal,Pressable,TextInput} from 'react-native'
import { ThemedText } from '@/components/ThemedText';
const DisplayEnrollments = () => {
  // const {courses,teachers,students}=props.route.params;
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false); // Loader state
  const fetchEnrollments = async () => {
    setLoading(true); // Show loader before fetching data
    try {
      const response = await fetch('http://192.168.1.100:3000/all-enrollments');
      const data = await response.json();

      // Format the data for courses, teachers, and students
      const formattedCourses = [];
      const formattedTeachers = [];
      const formattedStudents = [];

      data.forEach((entry) => {
        // Handle courses
        if (!formattedCourses.some((c) => c.courseId === entry.course_id)) {
          formattedCourses.push({
            courseId: entry.course_id,
            courseName: entry.course_name,
          });
        }

        // Handle teachers
        if (entry.teacher_name && !formattedTeachers.some((t) => t.teacherName === entry.teacher_name)) {
          formattedTeachers.push({
            teacherId: entry.teacher_id,
            teacherName: entry.teacher_name,
            courses: [entry.course_id],
          });
        } else if (entry.teacher_name) {
          const teacher = formattedTeachers.find((t) => t.teacherName === entry.teacher_name);
          teacher.courses.push(entry.course_id);
        }

        // Handle students
        if (entry.student_name && !formattedStudents.some((s) => s.studentName === entry.student_name)) {
          formattedStudents.push({
            studentId: entry.student_id,
            studentName: entry.student_name,
            enrolledCourses: [{ courseId: entry.course_id }],
          });
        } else if (entry.student_name) {
          const student = formattedStudents.find((s) => s.studentName === entry.student_name);
          student.enrolledCourses.push({ courseId: entry.course_id });
        }
      });

      setCourses(formattedCourses);
      setTeachers(formattedTeachers);
      setStudents(formattedStudents);
    } catch (error) {
      console.error('Error fetching enrollments:', error);
    }
    finally {
      setLoading(false); // Hide loader after fetching data
    }
  };


  useEffect(() => {
    fetchEnrollments();
  }, []);

  // Delete course function
  const deleteCourse = async (courseId) => {
    try {
      const response = await fetch(`http://192.168.1.100:3000/admin/delete-course/${courseId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        Alert.alert('Success', 'Course deleted successfully');
        fetchEnrollments(); // Refresh enrollments
      } else {
        Alert.alert('Error', 'Failed to delete course');
      }
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  // Delete teacher function
  const deleteTeacher = async (teacherId, courseId) => {
    try {
      const response = await fetch(`http://192.168.1.100:3000/admin/delete-teacher/${teacherId}/${courseId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        Alert.alert('Success', 'Teacher removed from course successfully');
        fetchEnrollments(); // Refresh enrollments
      } else {
        Alert.alert('Error', 'Failed to remove teacher');
      }
    } catch (error) {
      console.error('Error deleting teacher:', error);
    }
  };

  // Delete student function
  const deleteStudent = async (studentId, courseId) => {
    try {
      const response = await fetch(`http://192.168.1.100:3000/admin/delete-student/${studentId}/${courseId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        Alert.alert('Success', 'Student removed from course successfully');
        fetchEnrollments(); // Refresh enrollments
      } else {
        Alert.alert('Error', 'Failed to remove student');
      }
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  };

  return (
      <>
        
    <View style={styles.headerone}>
      <StatusBar 
    barStyle='default'
    backgroundColor='#00035B'
    />
    <View style={styles.modala}>
  <ThemedText style={styles.header}>Courses & Enrollments</ThemedText>
  </View>
  </View>
  {loading ? ( // Show loader while data is being fetched
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#00035B" />
          <Text style={styles.noDataTextT}>Loading Enrollments...</Text>
        </View>
      ) : (
     <ScrollView style={styles.container}>
     <View>
     {courses.length === 0 && <Text style={styles.noDataText}>You don't have any Courses & Enrollments</Text>}
          {Array.isArray(courses) &&
            courses.map((course) => (
              // <View style={styles.showStudent}>
              <View key={course.courseId} style={styles.listItem}>
                <View style={styles.subItemT} key={course.courseId}>
                <View style={styles.snameTop}>
                <Text style={styles.listText}>
                  {course.courseName} ({course.courseId})
                </Text>
                </View>
                {/* <Button
                  title="Delete Course"
                  color="red"
                  onPress={() => deleteCourse(course.courseId)}
                /> */}
                     <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => deleteCourse(course.courseId)}
      >
        <Text style={styles.toggleButtonText}>
           Delete Course
        </Text>
      </TouchableOpacity>
                </View>
                <View style={styles.horizontalLineOne} />
                {/* </View> */}
                
                <Text style={styles.listText}>Teacher Name:</Text>
                {teachers
                  .filter((teacher) => teacher.courses.includes(course.courseId))
                  .map((teacher) => (
                    <View style={styles.showStudent} key={teacher.teacherId}>
                    <View key={teacher.teacherId} style={styles.subItem}>
                      <View style={styles.sname}>
                      <Text>{teacher.teacherName}</Text>
                      </View>
                      {/* <Button
                        title="Remove Teacher"
                        color="black"
                        onPress={() => deleteTeacher(teacher.teacherId, course.courseId)}
                      /> */}
           <TouchableOpacity
        style={styles.toggleButtonTwo}
        onPress={() => deleteTeacher(teacher.teacherId, course.courseId)}
      >
        <Text style={styles.toggleButtonText}>
        Remove Teacher
        </Text>
      </TouchableOpacity>
                    </View>
                    <View style={styles.horizontalLine} />
                    </View>
                  ))}
                <Text style={styles.listText}>Enrolled Students:</Text>
                {students
                  .filter((student) =>
                    student.enrolledCourses.some(
                      (enrollment) => enrollment.courseId === course.courseId
                    )
                  )
                  .map((student) => (
                    <View style={styles.showStudent} key={student.studentId}>
                    <View key={student.studentId} style={styles.subItem}>
                      <View style={styles.sname}>
                      <Text >{student.studentName}</Text>
                      </View>
                
               <TouchableOpacity
        style={styles.toggleButtonThree}
        onPress={() => deleteStudent(student.studentId, course.courseId)}
      >
        <Text style={styles.toggleButtonText}>
        Remove Student
        </Text>
      </TouchableOpacity>
                    </View>
                    <View style={styles.horizontalLineS} />
                    </View>
                ))}
              </View>
        ))}
        </View>
      </ScrollView>
      )}
     </>
  );
};


const styles = StyleSheet.create({
  headerone: {
    backgroundColor: '#00035B', // Blue background
    height: 80, // Height of the header
    borderBottomLeftRadius: 50, // Curve on the bottom-left corner
    borderBottomRightRadius: 50, // Curve on the bottom-right corner
   
  },
  modala:{
   
    flex:1,
    justifyContent:'center',
    marginLeft:65,
   },
   header: {
    fontSize: 23,
    fontWeight: 'bold',
    color:'white',
  
   
  },
  toggleButton: {
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    // marginBottom: 15,
  },
  toggleButtonTwo: {
    backgroundColor: 'black',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    // marginBottom: 15,
  },
  toggleButtonThree: {
    backgroundColor: '#00035B',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    // marginBottom: 5,
  },
  toggleButtonText:{
    color:'white',
    fontSize:15,
  },
 showStudent: {
      flex:1,
      flexDirection:'column',
      gap:5,
      padding:3,
  },
  noDataText :{
    flex:1,
    color : '#00035B',
    fontSize: 17,
    fontWeight: 'bold',
    marginLeft:40,
    marginTop:200,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataTextT :{
    // flex:1,
    color : '#00035B',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft:20,
    marginTop:30,
  },
  horizontalLine: {
    // marginTop:10,
    // marginLeft:16,
    width: '100%', // Width of the line
    height: 2, // Height of the line (adjust as needed)
    backgroundColor: '#00035B', // Line color
    borderRadius:50,
  },
  horizontalLineS: {
    // marginTop:10,
    // marginLeft:16,
    width: '100%', // Width of the line
    height: 1, // Height of the line (adjust as needed)
    backgroundColor: '#00035B', // Line color
    borderRadius:50,
  },
  horizontalLineOne: {
    marginTop:7,
    marginLeft:-10,
    marginRight:-20,
    width: '107%', // Width of the line
    height: 2, // Height of the line (adjust as needed)
    backgroundColor: '#00035B', // Line color
    borderRadius:50,
  },
  
  subItem: {
    flex:1,
    flexDirection:'row',
    marginLeft: 10,
    marginTop: 5,
  },
  subItemT: {
    flex:1,
    flexDirection:'row',
    marginLeft: 10,
    marginTop: 5,
   
  },
 sname: {
     flex:1,
     paddingTop:'1.75%',
     paddingBottom:'1,75%'
  },
  snameTop: {
    flex:1,
   
 },
  container: { flex: 1, padding: 20, backgroundColor: '#f9f9f9' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginVertical: 10 },
  input: { borderWidth: 1, padding: 10, marginBottom: 10, borderRadius: 5 },
  button: { backgroundColor: '#007bff', padding: 10, borderRadius: 5 },
  buttonText: { color: '#fff', textAlign: 'center' },
  listItem: { marginVertical: 10, padding: 10, backgroundColor: '#e9ecef', borderRadius: 5 , borderWidth:1.5,},
  listText: { fontWeight: 'bold', marginTop:5, marginLeft:6, },
});

export default DisplayEnrollments;
