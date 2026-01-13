
import { useFonts } from 'expo-font';
import React ,{ useEffect,useState } from 'react';
import 'react-native-reanimated';
import {View,Text,StyleSheet,Image,ImageBackground,Alert,Keyboard,ActivityIndicator,TouchableOpacity,StatusBar,Modal,TextInput} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from 'expo-router';
import { ThemedText } from '@/components/ThemedText';
import Icon from 'react-native-vector-icons/Ionicons';
import { ThemedView } from '@/components/ThemedView';
import { useColorScheme } from '@/hooks/useColorScheme';
export default function Welcome(props) {
  const navigation=useNavigation();
  
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
 const [showGreen,setGreen]=useState(true);
 const [showAdmin,setAdmin]=useState(false);
 const [showAdminForgot,setAdminForgot]=useState(false);
 const [showTeacher,setTeacher]=useState(false);
 const [showTeacherForgot,setTeacherForgot]=useState(false);
 const [showStudentForgot,setStudentForgot]=useState(false);
 const [showModal,setModal]=useState(false);
 
 const [showAdminSign,setAdminSign]=useState(false);
 const [name, setName] = useState('');
 const [password, setPassword] = useState('');
 const [isLoading, setIsLoading] = useState(false);
 const [studentName, setStudentName] = useState('');
 const [studentPassword, setStudentPassword] = useState('');
 // admin data sign up
 const [adminName, setAdminName] = useState('');
 const [adminEmail, setAdminEmail] = useState('');
 const [adminPassword, setAdminPassword] = useState('');
 const [loginEmail, setLoginEmail] = useState('');
 const [loginPassword, setLoginPassword] = useState('');
 // admin forgot
 const [loginEmailForgot, setLoginEmailForgot] = useState('');
 const [loginPasswordForgot, setLoginPasswordForgot] = useState('');
 const [emailVerified, setEmailVerified] = useState(false); // Tracks if email is verified
  const [loading, setLoading] = useState(false); // Tracks loading state
 //
 const [showSignUp, setShowSignUp] = useState(true);
 const [showIcon, setShowIcon] = useState(true);
const handleAdmin=()=>{
  setAdmin(true);
}
const handleAdminPress=()=>{
  setAdmin(false);
}
const handleAdminForgotPress=()=>{
  setAdminForgot(false);
}
const handlePress = () => {
  setModal(false);
 };

const handleStudent=()=>{
  setModal(true);
}

const handleTeacherPress=()=>{
  setTeacher(false);
}
const handleTeacherForgot=()=>{
  setTeacherForgot(false);
}
const handleStudentForgot=()=>{
  setStudentForgot(false);
}
const handleTeacher=()=>{
  
  setTeacher(true);
}
const showTeacherForgotpass=()=>{
  setTeacher(false);
  setTeacherForgot(true);
}
const showAdminForgotpass=()=>{
  setAdmin(false);
  setAdminForgot(true);
}
const showStudentForgotpass=()=>{
  setModal(false);
  setStudentForgot(true);
}
const ShowSignUp=()=>{
  setAdmin(false);
  setAdminSign(true);
}
const showLogin=()=>{
  setAdminSign(false);
  setAdmin(true);
}
const handleAdminSignPress=()=>{
  setAdminSign(false);
  setAdmin(false);
}

useEffect(() => {
  const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
    setGreen(false);// Hide tab bar
    setShowSignUp(false);
    setShowIcon(false)
  });

  const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
    setGreen(true); // Show tab bar
    setShowSignUp(true);
    setShowIcon(true)
  });

  return () => {
    showSubscription.remove();
    hideSubscription.remove();
  };
}, [setGreen,setShowSignUp,setShowIcon]);

const handleSignup = () => {
  fetch('http://192.168.1.100:3000/admin-signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminName, adminEmail, adminPassword }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.message === 'Admin registered successfully.') {
        console.log(data);
        setAdminSign(false);
        setAdmin(true);
        // navigation.navigate('AdminBoard',adminName);
       
      } else {
        Alert.alert('Error', data.message);
      }
    })
    .catch((error) => console.error('Error during signup:', error));
  
};

const handleAdminLogin = async () => {
  try {
    const response = await fetch('http://192.168.1.100:3000/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loginEmail, loginPassword }),
    });

    const data = await response.json();

    if (data.token) {
      const role = 'Admin'; // Define the role as 'Admin' for the admin user
      
      // Save role to AsyncStorage
      await AsyncStorage.setItem('userRole', role);
      
      Alert.alert('Login Success', `Welcome, ${role}!`);
      
      // Navigate to the Admin dashboard and reset the navigation stack
      navigation.reset({
        index: 0,
        routes: [{ name: 'AdminBoard', params: { token: data.token, adminName: data.adminName } }],
      });

      setAdmin(false);
    } else {
      Alert.alert('Login Failed', data.message || 'Invalid credentials');
    }
  } catch (error) {
    console.error('Error during login:', error);
    Alert.alert('Error', 'An error occurred during login. Please try again.');
  }
};
const handleLogin = async () => {
  if (!name || !password) {
    Alert.alert("Error", "Please enter both name and password.");
    return;
  }

  setIsLoading(true);

  try {
    const response = await fetch('http://192.168.1.100:3000/teacher-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacher_name: name, teacher_password: password }),
    });

    const data = await response.json();
    setIsLoading(false);

    if (response.ok && data.teacherId) {
      const role = 'Teacher'; // Define the role as 'Teacher' for the teacher user

      // Save role to AsyncStorage
      await AsyncStorage.setItem('userRole', role);

      Alert.alert('Login Success', `Welcome, ${role}!`);

      // Navigate to the Teacher dashboard and reset the navigation stack
      navigation.reset({
        index: 0,
        routes: [{ name: 'TeacherBoard', params: { teacherId: data.teacherId, teacherName: data.teacherName } }],
      });

      setTeacher(false);
    } else {
      Alert.alert("Error", data.message || "Invalid credentials. Please try again.");
    }
  } catch (error) {
    setIsLoading(false);
    console.error("Error logging in:", error);
    Alert.alert("Error", "Something went wrong. Please try again later.");
  }
};

// admin forgot
// Function to verify email
const handleVerifyEmail = async () => {
  setLoading(true);
  try {
    const response = await fetch('http://192.168.1.100:3000/admin/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmailForgot }),
    });
    const data = await response.json();
    if (data.success) {
      Alert.alert('Success', 'Email verified. Please enter a new password.');
      setEmailVerified(true);
    } else {
      Alert.alert('Error', data.message || 'Email not found.');
    }
  } catch (error) {
    Alert.alert('Error', 'Something went wrong.');
  }
  setLoading(false);
};

// Function to update password
const handleUpdatePassword = async () => {
  setLoading(true);
  try {
    const response = await fetch('http://192.168.1.100:3000/admin/reset-password', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmailForgot, password: loginPasswordForgot }),
    });
    const data = await response.json();
    if (data.success) {
      Alert.alert('Success', 'Password updated successfully.');
      setAdminForgot(false);
    } else {
      Alert.alert('Error', data.message || 'Failed to update password.');
    }
  } catch (error) {
    Alert.alert('Error', 'Something went wrong.');
  }
  setLoading(false);
};
//
const handleStudentLogin = async () => {
  if (!studentName || !studentPassword) {
    Alert.alert("Error", "Please enter both name and password.");
    return;
  }

  setIsLoading(true);
  try {
    const response = await fetch('http://192.168.1.100:3000/student-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_name: studentName, student_password: studentPassword }),
    });

    const data = await response.json();
    setIsLoading(false);

    if (response.ok && data.studentId) {
      const role = 'Student'; // Define the role as 'Student' for the student user

      // Save role to AsyncStorage
      await AsyncStorage.setItem('userRole', role);

      Alert.alert('Login Success', `Welcome, ${role}!`);

      // Navigate to the Student dashboard and reset the navigation stack
      navigation.reset({
        index: 0,
        routes: [{ name: 'StudentBoard', params: { studentId: data.studentId, studentName: data.studentName } }],
      });

      setModal(false);
    } else {
      Alert.alert("Error", data.message || "Invalid credentials. Please try again.");
    }
  } catch (error) {
    setIsLoading(false);
    console.error("Error logging in:", error);
    Alert.alert("Error", "Something went wrong. Please try again later.");
  }
};

  return (
    
    <ImageBackground
  
    source={require('@/assets/images/blueground.jpg')} // Local image
    style={styles.background}
    resizeMode="cover" // Ensures the image covers the screen
  >
      <StatusBar 
    barStyle='default'
    backgroundColor='#00035B'
    />
  
   <ThemedView style={styles.titleContainer}>
        <ThemedText type='title' style={styles.textTitletwot}>Attendance Management System</ThemedText>
        <ThemedText type='title' style={styles.textTitle}>Welcome</ThemedText>
      </ThemedView>
      <View style={styles.container}>
  
    <View style={styles.btnview}>
    <Image 
      source={require('@/assets/images/admin.jpg')} // Local image
      style={styles.icon} 
    />
    <View style={styles.btnnn} >
    <TouchableOpacity style={styles.press} onPress={handleAdmin}><Text style={styles.text}>Admin</Text></TouchableOpacity>
    </View>
    </View>
  </View>
  <View style={styles.container}>
  <View style={styles.btnview}>
  <Image 
    source={require('@/assets/images/teacher.png')} // Local image
    style={styles.icon} 
  />
  <View style={styles.btnnn}>
  <TouchableOpacity style={styles.press} onPress={handleTeacher}><Text style={styles.text}>Teacher</Text></TouchableOpacity>
  </View>
  </View>

</View>
<View style={styles.container}>
  
  <View style={styles.btnview}>
  <Image 
    source={require('@/assets/images/khanstudent.png')} // Local image
    style={styles.icon} 
  />
  <View style={styles.btnnn}>
  <TouchableOpacity style={styles.press} onPress={handleStudent}><Text style={styles.text} >Student</Text></TouchableOpacity>
  </View>
   
  </View>
</View>
 <ThemedText style={styles.textTitlethree}>Select Your Role To Continue</ThemedText>
 <View style={styles.underline} />
{showModal &&
  <Modal 
  transparent={true} 
  animationType="fade"
  visible={true}
  >

<View style={styles.modalb}>

<ImageBackground

    source={require('@/assets/images/unist.jpg')} // Local image
    style={styles.background}
    resizeMode="cover" // Ensures the image covers the screen
  >
   
<View style={styles.modala}>

<Image 
  source={require('@/assets/images/khanstudent.png')} // Local image
  style={styles.icontwo} 
/>
{showGreen && 
  <View style={styles.greeen}>

<Text style={styles.textTitlethreea} >Login Now</Text>
<Text style={{color:'black',marginBottom:10,marginLeft:34,marginTop:-7}}>To Check Attendance</Text>
</View>
}

<View style={styles.formcontainer}>
  
    <TextInput
      style={styles.input}
      placeholder="Student Name"
      // onPress={handleBlack}
      value={studentName}
      onChangeText={(value) => setStudentName(value)}
      
    />

     <TextInput
    style={styles.input}
     placeholder="Password"
    //  onPress={handleBlack}
    value={studentPassword}
     secureTextEntry
     onChangeText={(value) => setStudentPassword(value)}
    /> 
    <TouchableOpacity onPress={showStudentForgotpass}> 
      <Text style={styles.forgot}>Forgot Password ?</Text>
      </TouchableOpacity>
    <TouchableOpacity style={styles.buttonCourses}  
      onPress={handleStudentLogin}    
    >
        <Text style={styles.buttonTextCourses} disabled={isLoading}> {isLoading ? "Logging in..." : "Login"}</Text>
      </TouchableOpacity>
    
  </View>
  {showIcon &&
  <View style={styles.containericon}>
 
    <TouchableOpacity onPress={handlePress} style={styles.iconContainer}>
      <Icon name="arrow-back" size={40} color="white" /> 
    </TouchableOpacity>
    
  </View>}

</View>
</ImageBackground>
</View>

</Modal>
}
{showStudentForgot &&
  <Modal 
  transparent={true} 
  animationType="fade"
  visible={true}
  >

<View style={styles.modalb}>

<ImageBackground

source={require('@/assets/images/unist.jpg')} // Local image
style={styles.background}
resizeMode="cover" // Ensures the image covers the screen
>
   
<View style={styles.modala}>

<Image 
  source={require('@/assets/images/khanstudent.png')} // Local image
  style={styles.icontwo} 
/>

  <View style={styles.greeen}>
<Text style={styles.textTitlethreea} >Forgot password</Text>

</View>

<View style={styles.formcontainerFor}>
  <View style={styles.formcontainerText}>
   <Text style={{fontSize:15 , color:'white'}}>
   No worries! If you’ve forgotten your password, please reach out to your Admin for assistance. 
   Simply send an email with the following details:
   </Text>
   <View>
   <Text style={{fontWeight:'bold' ,  color:'white'}}>
  1. Your Full Name
  </Text>
  </View>
  <View>
  <Text style={{fontWeight:'bold' ,  color:'white'}}>
  2. WhatsApp Number
  </Text>
  </View>
  <View>
  <Text style={{fontWeight:'bold' ,  color:'white'}}>
  3. Email Address
  </Text>
  </View>
  <Text style={{  color:'white'}}>
A Short Note (e.g., "Requesting password reset for the Student Dashboard")
Send your request to  your Admin’s Email Address, and we’ll help you get back on track as quickly as possible.
</Text>
</View>
  </View>
  <View style={styles.containericon}>
    <TouchableOpacity onPress={handleStudentForgot} style={styles.iconContainer}>
      <Icon name="arrow-back" size={40} color="white" /> 
    </TouchableOpacity> 
  </View>
</View>
</ImageBackground>
</View>
</Modal>
}
{showTeacher &&
  <Modal 
  transparent={true} 
  animationType="fade"
  visible={true}
  >
<View style={styles.modalb}>
<ImageBackground
    source={require('@/assets/images/tripletwo.webp')} // Local image
    style={styles.background}
    resizeMode="cover" // Ensures the image covers the screen
  >
   
<View style={styles.modala}>

<Image 
  source={require('@/assets/images/teacher.png')} // Local image
  style={styles.icontwo} 
/>
{showGreen && 
  <View style={styles.greeen}>

<Text style={styles.textTitlethreea} >Login Now</Text>

<Text style={{color:'black',marginBottom:10,marginLeft:34,marginTop:-7}}>To Mark Attendance</Text>
</View>
}

<View style={styles.formcontainer}>
  
    <TextInput
      style={styles.inputtwo}
      placeholder="Teacher Name"
      // onPress={handleWhite}
      value={name}
      onChangeText={setName}
    />

     <TextInput
    style={styles.input}
     placeholder="Password"
     value={password}
     onChangeText={setPassword}
     secureTextEntry
  
    /> 
    
      <TouchableOpacity onPress={showTeacherForgotpass}> 
      <Text style={styles.forgot}>Forgot Password ?</Text>
      </TouchableOpacity>
      
    
    {/* Submit Button */}
    <TouchableOpacity style={styles.buttonCourses}  
      onPress={handleLogin}   
    >
        <Text style={styles.buttonTextCourses} disabled={isLoading}> {isLoading ? "Logging in..." : "Login"}</Text>
      </TouchableOpacity>
   
    
  </View>
  {showIcon &&
  <View style={styles.containericon}>
 
    <TouchableOpacity onPress={handleTeacherPress} style={styles.iconContainer}>
      <Icon name="arrow-back" size={40} color="white" /> 
    </TouchableOpacity>
    
  </View>}

</View>
</ImageBackground>
</View>

</Modal>
}
 {/* teacher forgot */}
 {showTeacherForgot &&
  <Modal 
  transparent={true} 
  animationType="fade"
  visible={true}
  >

<View style={styles.modalb}>

<ImageBackground

    source={require('@/assets/images/tripletwo.webp')} // Local image
    style={styles.background}
    resizeMode="cover" // Ensures the image covers the screen
  >  
<View style={styles.modala}>
<Image 
  source={require('@/assets/images/teacher.png')} // Local image
  style={styles.icontwo} 
/>
  <View style={styles.greeen}>
<Text style={styles.textTitlethreea} >Forgot password</Text>
</View>
<View style={styles.formcontainerFor}>
  <View style={styles.formcontainerText}>
   <Text style={{fontSize:15 , color:'white'}}>
   No worries! If you’ve forgotten your password, please reach out to your Admin for assistance. 
   Simply send an email with the following details:
   </Text>
   <View>
   <Text style={{fontWeight:'bold' ,  color:'white'}}>
  1. Your Full Name
  </Text>
  </View>
  <View>
  <Text style={{fontWeight:'bold' ,  color:'white'}}>
  2. WhatsApp Number
  </Text>
  </View>
  <View>
  <Text style={{fontWeight:'bold' ,  color:'white'}}>
  3. Email Address
  </Text>
  </View>
  <Text style={{  color:'white'}}>
A Short Note (e.g., "Requesting password reset for the Teacher Dashboard")
Send your request to  your Admin’s Email Address, and we’ll help you get back on track as quickly as possible.
</Text>
</View>  
  </View>
  <View style={styles.containericon}>
    <TouchableOpacity onPress={handleTeacherForgot} style={styles.iconContainer}>
      <Icon name="arrow-back" size={40} color="white" /> 
    </TouchableOpacity>
  </View>
</View>
</ImageBackground>
</View>
</Modal>
} 
{showAdmin &&
  <Modal 
  transparent={true} 
  animationType="fade"
  visible={true}
  >
<View style={styles.modalb}>
<ImageBackground
    source={require('@/assets/images/boardtwo.jpg')} // Local image
    style={styles.background}
    resizeMode="cover" // Ensures the image covers the screen
  >  
<View style={styles.modala}>
<Image 
  source={require('@/assets/images/admin.jpg')} // Local image
  style={styles.icontwo} 
/>
{showGreen && 
<View style={styles.greeen}>
<Text style={styles.textTitlethreea} >Login Now</Text>
<Text style={{color:'white',marginBottom:10,marginLeft:34,marginTop:-7}}>To Enroll Students</Text>
</View>
}
<View style={styles.formcontainer}>
    <TextInput
      style={styles.input}
      placeholder="Email"
      value={loginEmail}
      onChangeText={setLoginEmail}

    />
     <TextInput
    style={styles.input}
     placeholder="Password"
     value={loginPassword}
     onChangeText={setLoginPassword}
     secureTextEntry

    /> 
    <TouchableOpacity onPress={showAdminForgotpass}> 
      <Text style={styles.forgot}>Forgot Password ?</Text>
      </TouchableOpacity>
    <TouchableOpacity style={styles.buttonCourses}  
      onPress={handleAdminLogin}
    >
        <Text style={styles.buttonTextCourses}>Login</Text>
      </TouchableOpacity>
      {showSignUp && 
      <View style={styles.signLast}>
    <Text style={styles.signup}>Don't have an account!</Text>
    <TouchableOpacity onPress={ShowSignUp} style={styles.signstyle}>
     <Text style={{color:'white'}}>Sign Up</Text>
    </TouchableOpacity>
    </View>
    }
  </View>
  {showIcon &&
  <View style={styles.containericon}>
 
    <TouchableOpacity onPress={handleAdminPress} style={styles.iconContainer}>
      <Icon name="arrow-back" size={40} color="white" /> 
    </TouchableOpacity>
    
  </View>}
</View>
</ImageBackground>
</View>
</Modal>
}
{showAdminForgot &&
  <Modal 
  transparent={true} 
  animationType="fade"
  visible={true}
  >
<View style={styles.modalb}>
<ImageBackground
    source={require('@/assets/images/boardtwo.jpg')} // Local image
    style={styles.background}
    resizeMode="cover" // Ensures the image covers the screen
  >  
<View style={styles.modala}>
<Image 
  source={require('@/assets/images/admin.jpg')} // Local image
  style={styles.icontwo} 
/>
{showGreen && 
<View style={styles.greeen}>
<Text style={styles.textTitlethreea} >Forgot Password</Text>
<Text style={{color:'white',marginBottom:10,marginLeft:34,marginTop:-7}}>Enter Your E-mail and New Password</Text>
</View>
}
<View style={styles.formcontainer}>
{!emailVerified ? (
  <>
    <TextInput
      style={styles.input}
      placeholder="Email"
      value={loginEmailForgot}
      onChangeText={setLoginEmailForgot}

    />
    <TouchableOpacity 
    style={styles.buttonCourses}  
    onPress={handleVerifyEmail}
  >
    {loading 
      ? <ActivityIndicator color="#fff" /> 
      : <Text style={styles.buttonTextCourses}>Verify Email</Text>
    }
  </TouchableOpacity>
  </>
) : (
  <>
     <TextInput
    style={styles.input}
     placeholder="New Password"
     value={loginPasswordForgot}
     onChangeText={setLoginPasswordForgot}
     secureTextEntry

    /> 

     <TouchableOpacity 
    style={styles.buttonCourses}  
    onPress={handleUpdatePassword}
     >
    {loading 
   ? <ActivityIndicator color="#fff" /> 
    : <Text style={styles.buttonTextCourses}>Update</Text>
    }
  </TouchableOpacity>
     </>
    )}
  </View>
  {showIcon &&
  <View style={styles.containericon}>
 
    <TouchableOpacity onPress={handleAdminForgotPress} style={styles.iconContainer}>
      <Icon name="arrow-back" size={40} color="white" /> 
    </TouchableOpacity>
    
  </View>}
</View>
</ImageBackground>
</View>
</Modal>
}
{showAdminSign &&
  <Modal 
  transparent={true} 
  animationType="fade"
  visible={true}
  >
<View style={styles.modalb}>
<ImageBackground
    source={require('@/assets/images/boardtwo.jpg')} // Local image
    style={styles.background}
    resizeMode="cover" // Ensures the image covers the screen
  >
   
<View style={styles.modala}>

<Image 
  source={require('@/assets/images/admin.jpg')} // Local image
  style={styles.icontwoo} 
/>
{showGreen && 
<View style={styles.greeeno}>

<Text style={styles.textTitlethreeao} >SignUp Now</Text>
<Text style={{color:'white',marginBottom:10,marginLeft:34,marginTop:-7}}>To Enroll Students</Text>
</View>
}
<View style={styles.formcontainero}>
    <TextInput
      style={styles.inputo}
      placeholder="Email"
      value={adminEmail}
      onChangeText={setAdminEmail}
    />
    <TextInput
    style={styles.inputo}
     placeholder="name"
     value={adminName}
     onChangeText={setAdminName}
    /> 
     <TextInput
    style={styles.inputo}
     placeholder="Password"
     secureTextEntry
     value={adminPassword}
     onChangeText={setAdminPassword}
    /> 

     {/* Submit Button */}
     <TouchableOpacity style={styles.buttonCourses}  
      onPress={handleSignup}
    >
        <Text style={styles.buttonTextCourses}>SignUp</Text>
      </TouchableOpacity>
      {showSignUp && 
      <View style={styles.signLast}>
    <Text style={styles.signup}>Already have an account!</Text>
    <TouchableOpacity onPress={showLogin} style={styles.signstyle}>
     <Text style={{color:'white'}}>Login</Text>
    </TouchableOpacity>
    </View>}
  </View>
  {showIcon &&
  <View style={styles.containericon}>
 
    <TouchableOpacity onPress={handleAdminSignPress} style={styles.iconContainer}>
      <Icon name="arrow-back" size={40} color="white" /> 
    </TouchableOpacity>  
  </View>}
</View>
</ImageBackground>
</View>
</Modal>
} 
</ImageBackground>     

  )
}

const styles = StyleSheet.create({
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
    // flex:1,
    //  backgroundColor:"transparent",
    backgroundColor:'rgba(255,255,255,0.5)',
    // flexDirection:'column',
    width:'100%',
    marginTop:10,
  },
  greeeno:{
    // flex:1,
    //  backgroundColor:"transparent",
    backgroundColor:'rgba(255,255,255,0.5)',
    // flexDirection:'column',
    width:'100%',
    marginTop:6,
  },
  modala:{
   flex:1,
   alignItems:'center',
   marginTop:37,

  },
  containericon:{
    marginRight:180,
    marginBottom:5,
    },
 iconContainer:{
   marginRight:20,
 },
  titleContainer: {
    // flex:1,
    // alignItems:'center',
    flexDirection:'column',
    gap:10,
    marginTop:80,
    backgroundColor:"transparent"
    
  },
  textTitletwot:{
    color:'white',
    fontSize:20,
    padding:8,
    marginLeft:20,
    // fontWeight:650,
   },
  textTitle:{

   color:'white',
   fontSize:35,
   padding:8,
   marginLeft:100,
   marginTop:12,

  },
  underline: {
    marginLeft:65,
    height: 2, // Thickness of the underline
    width: 230, // Specify the length of the underline
    backgroundColor: 'white', // Color of the underline
    marginTop: -8, // Space between text and line
  },
  textTitlethree:{
    // flex:1,
    color:'white',
    fontSize:18,
    padding:8,
    textAlign:'left',
    marginLeft:55,
    marginTop:15,
   },
   buttonTextCourses:{
    color: 'white', textAlign: 'center',fontSize:17
  },
  buttonCourses:{
    backgroundColor: '#00035B', padding: 10, borderRadius: 7,borderWidth:1.5,
    borderColor:'white',
    marginBottom:10,
    marginTop:4,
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
   textTitlethreeao:{
    // flex:1,
    color:'black',
    fontSize:23,
    marginTop:7,
    fontWeight:'bold',
    marginLeft:25,
    padding:6,
    textAlign:'left',
    
   },
  textTitletwo:{
    color:'white',
    fontSize:18,
    marginBottom:20,
    marginLeft:25,
   },
  text:{
     color:'#00035B',
    fontSize:24,
    fontWeight:'bold',
  },
  forgot:{
    color:'white',
    textAlign:'right',
    marginTop:-23,
    marginBottom:14,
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
  formcontainerText:{
    flex:1,
    flexDirection:'column',
    gap:10,
  },
  formcontainerFor: {
    flex: 1,
    justifyContent: 'center',
    padding:13,
    marginBottom:20,
    marginTop:20,
    backgroundColor:'white',
    borderWidth:1,
    borderColor:'#00035B',
    borderRadius:7,
    width:'90%',
    backgroundColor:'#00035B'
  },
  formcontainero: {
    flex: 1,
    justifyContent: 'center',
    // marginTop:-1,
    // padding: ,
    // marginBottom:-1,
 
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
  icontwoo: {
   marginTop:-15,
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
    color:'#00035B',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    // marginTop:-20,
    marginBottom: 25,
  },
  inputo: {
    height: 60,
    width:240,
    backgroundColor:'white',
    color:'#00035B',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    // marginTop:-20,
    marginBottom: 18,
  },
  inputtwo: {
    height: 60,
    width:240,
    backgroundColor:'white',
    color:'#00035B',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    marginTop:-20,
    marginBottom: 25,
  },
  signup:{
    color:'white',
    marginTop:14,
    marginLeft:20,
  },
  signstyle:{
    marginTop:10,
    marginLeft:2,
    padding:4,
   backgroundColor:'#0096FF',
   borderRadius:5,
  },
  signLast:{
    // flex:1,
    flexDirection:'row'
  }


});
