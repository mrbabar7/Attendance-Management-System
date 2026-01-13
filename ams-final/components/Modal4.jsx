import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';

import React ,{ useEffect,useState } from 'react';
import 'react-native-reanimated'
import {View,Text,StyleSheet,ScrollView,Alert,FlatList,Keyboard,TouchableOpacity,StatusBar,Modal,TextInput,ActivityIndicator} from 'react-native'

import DateTimePicker from '@react-native-community/datetimepicker';
import { ThemedText } from '@/components/ThemedText';
import Icon from 'react-native-vector-icons/Ionicons';
export default function TeachersRequests({setTabBarVisible,teacherId}){
  // const {teacherId}= props.route.params;
  const [showModal,setModal]=useState(false);
  const [showStatusModal,setStatusModal]=useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [reason, setReason] = useState('');
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveRequestsTea, setLeaveRequestsTea] = useState([]);
  const [iconShow, setIconShow] = useState(true);
  const [loading, setLoading] = useState(false); // Loader state
  const handlePress = () => {
    setModal(false);
    // setLoading(false);
   };
   const handleStatusPress=()=>{
    setStatusModal(false);
   }

   const setTrueM =()=>{
    setModal(true);
   }
   useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setTabBarVisible(false); // Hide tab bar
      setIconShow(false);
    });

    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setTabBarVisible(true); // Show tab bar
      setIconShow(true);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [setTabBarVisible,setIconShow]);
  //  Fetch Leave Requests from Backend
   useEffect(() => {
    setLoading(true); // Show loader before fetching data
    fetch(`http://192.168.1.100:3000/teacher/leave-requests/${teacherId}`)
      .then((response) => response.json())
      
      .then((data) => {
        setLeaveRequests(data)
        console.log(data);
        setLoading(false); // Hide loader after fetching data
      })
  
      .catch((error) => console.error('Error fetching leave requests:', error));
  }, [teacherId]);

  const handleApprove = (id) => {
    fetch(`http://192.168.1.100:3000/leave-requests/${id}/approve`, {
      method: 'PUT',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          setLeaveRequests((prevRequests) =>
            prevRequests.map((request) =>
              request.id === id ? { ...request, status: 'approved' } : request
            )
          );
          Alert.alert('Request Approved');
        } else {
          Alert.alert('Error', 'Failed to approve request.');
        }
      })
      .catch((error) => console.error('Error approving request:', error));
  };

  const handleReject = (id) => {
    fetch(`http://192.168.1.100:3000/leave-requests/${id}/reject`, {
      method: 'PUT',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          setLeaveRequests((prevRequests) =>
            prevRequests.map((request) =>
              request.id === id ? { ...request, status: 'rejected' } : request
            )
          );
          Alert.alert('Request Rejected');
        } else {
          Alert.alert('Error', 'Failed to reject request.');
        }
      })
      .catch((error) => console.error('Error rejecting request:', error));
  };
  // submit teacher request
  const submitRequest = () => {
    if (!startDate || !reason) {
      Alert.alert('Error', 'Please fill all the fields.');
      return;
    }
    const requestBody = {
      teacherId, // pass teacherId dynamically
      startDate: startDate.toISOString().split('T')[0],
      // startDate,
      reason,
    };
  
    fetch('http://192.168.1.100:3000/teacher/leave-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.message) {
          alert(data.message);
          setReason('');
          // setModal(false); // Close the modal after success
        } else {
          alert('Error submitting leave request.');
        }
      })
      .catch((error) => {
        console.error('Error submitting leave request:', error);
        alert('Error submitting leave request.');
      });
  };

  // fetch teacher request status 

  const setTrueS = () => {
    setStatusModal(true);
    fetchLeaveRequests();
  }

  
        const fetchLeaveRequests = async () => {
          try {
            const response = await fetch(`http://192.168.1.100:3000/teacher/teacher-leave/${teacherId}`);
            if (!response.ok) {
              throw new Error('Failed to fetch leave requests');
            }
            const data = await response.json();
            setLeaveRequestsTea(data);
            console.log(data);
          } catch (error) {
            console.error('Error fetching leave requests:', error);
          }
        };
        // fetchLeaveRequests();
  
  // Render Each Leave Request
const renderRequest = ({ item }) => {
  const normalizedStatus = item.status.toLowerCase(); // Normalize status to lowercase
  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.studentName}>{item.studentName}</Text>
        <Text style={styles.courseName}>Course: {item.courseName}</Text>
        <Text style={styles.date}>Request Date: {item.requestDate}</Text>
        <Text style={styles.reason}>Reason: {item.reason}</Text>
        <Text
          style={[
            styles.status,
            normalizedStatus === 'approved'
              ? styles.approved
              : normalizedStatus === 'rejected'
              ? styles.rejected
              : styles.pending,
          ]}
        >
           Status: {normalizedStatus.toUpperCase()}
         </Text>
       </View>
       {normalizedStatus === 'pending' && ( // Show buttons only if status is 'pending'
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.approveButton]}
            onPress={() => handleApprove(item.id)}
          >
            <Text style={styles.buttonTextTwo}>Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.rejectButton]}
            onPress={() => handleReject(item.id)}
          >
            <Text style={styles.buttonTextTwo}>Reject</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const teacherRequests= ({ item }) => {

  const normalizedStatus = item.teacherStatus.toLowerCase(); // Normalize status to lowercase
  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.date}>Request Date: {item.requestTeacherDate || 'N/A'}</Text>
        <Text style={styles.reason}>Reason: {item.TeacherReason || 'No reason provided'}</Text>
        <Text
          style={[
            styles.teacherStatus,
            normalizedStatus === 'approved'
              ? styles.approved
              : normalizedStatus === 'rejected'
              ? styles.rejected
              : styles.pending,
          ]}
        >
          Status: {normalizedStatus.toUpperCase()}
        </Text>
      </View>
    </View>
  );
};

  return (
    <>
    
    <View style={styles.headerone}>
      <StatusBar 
    barStyle='default'
    backgroundColor='#00035B'
    />
    <View style={styles.modala}>
  <ThemedText style={styles.header}>Leave Requests</ThemedText>
  </View>
  <View style={styles.btnstyle}>
    <View>
    <TouchableOpacity style={styles.buttontwo} 
      onPress={setTrueM}
      >
        <Text style={styles.buttonText}>Add Request</Text>
      </TouchableOpacity>
    </View>
    <View>
    <TouchableOpacity style={styles.button} 
      onPress={setTrueS}
      >
        <Text style={styles.buttonText}>My Requests</Text>
      </TouchableOpacity>
    </View>
    </View>
  </View>
  {loading ? ( // Show loader while data is being fetched
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#00035B" />
          <Text style={styles.noDataTextT}>Loading Requests...</Text>
        </View>
      ) : (
    <View style={styles.container}>
      {leaveRequests === 0 &&
       <Text style={styles.noDataTextOne}>You don't have any requests!</Text>
       }
      <FlatList
        data={leaveRequests}
        keyExtractor={(item) => item.id}
        renderItem={renderRequest}
        contentContainerStyle={styles.list}
      />

    </View>
      )}
     
    {showModal &&
  <Modal 
  transparent={true} 
  animationType="fade"
  visible={true}
>
<View style={styles.modalb}>
<View style={styles.modalaM}>
<View style={styles.margTop}>
      <ThemedText style={styles.headerM}>Request Leave</ThemedText>
      
      </View>
  <ScrollView>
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
            <Text style={styles.labeltwo}>Reason of Leave :</Text>
          <TextInput
            style={styles.textInput}
            multiline
            placeholder="Enter your reason here"
            value={reason}
            onChangeText={setReason}
            
          />
    
         <TouchableOpacity style={styles.lastbtn} onPress={submitRequest}>
          <ThemedText style={{color:'#00035B',textAlign:'center'}}>Submit Request</ThemedText>
         </TouchableOpacity>
  </ScrollView>
</View>
{iconShow && 
<View style={styles.iconContainer}>
    <TouchableOpacity onPress={handlePress} >
      <Icon name="arrow-back" size={40} color="#00035B" /> 
    </TouchableOpacity>
 </View>
}
 </View>
</Modal>

}
   
{showStatusModal &&
  <Modal 
  transparent={true} 
  animationType="fade"
  visible={true}
>
<View style={styles.modalb}>
<View style={styles.modalaM}>
<View style={styles.margTop}>
      <ThemedText style={styles.headerM}>Leave Requests</ThemedText>
      
      </View>


  <View style={styles.containerStatusTea}>
    {leaveRequestsTea.length === 0 && 
      <Text style={styles.noDataText}>You don't have any requests!</Text>
    }

      <FlatList
  data={leaveRequestsTea} // Exclude invalid items
  keyExtractor={(item) => item.id}
  renderItem={teacherRequests}
  contentContainerStyle={styles.listSt}
/>
  </View>


</View>
<View style={styles.iconContainer}>
    <TouchableOpacity onPress={handleStatusPress} >
      <Icon name="arrow-back" size={40} color="#00035B" /> 
    </TouchableOpacity>
 </View>

 </View>
</Modal>

}
    </>
  );
};


          
    
    const styles = StyleSheet.create({

        container: {
          flex: 1,
          backgroundColor: '#f9f9f9',
          paddingHorizontal: 20,
          paddingTop: 20,
        },
        containerStatus: {
          flex: 1,
          backgroundColor: '#f9f9f9',
          paddingHorizontal: 20,
          paddingTop: 20,
        },
        containerStatusTea: {
          flex: 1,
          backgroundColor: 'transparent',
          paddingHorizontal: 5,
          paddingTop: 10,
        },
        noDataText :{
          flex:1,
          color : 'white',
          fontSize: 16,
          fontWeight: 'bold',
          marginLeft:40,
          marginTop:130,
        },
        // noDataTextOne :{
        //   flex:1,
        //   color : '#00035B',
        //   backgroundColor:'blue',
        //   fontSize: 16,
        //   fontWeight: 'bold',
        //   marginLeft:40,
        //   // marginTop:130,
        // },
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
        noDataTextOne :{
          flex:1,
          color : '#00035B',
          fontSize: 20,
          fontWeight: 'bold',
          marginLeft:45,
          marginTop:200,
        },
        title: {
          fontSize: 20,
          fontWeight: 'bold',
          marginBottom: 20,
        },
        list: {
          paddingBottom: 20,
        },
        listSt: {
          width:260,
          paddingBottom: 10,
        },
        card: {
          backgroundColor: '#fff',
          borderRadius: 10,
          padding: 15,
          marginBottom: 15,
          elevation: 3,
        },
        studentName: {
          fontSize: 16,
          fontWeight: 'bold',
        },
        courseName: {
          fontSize: 14,
          color: '#555',
        },
        date: {
          fontSize: 14,
          color: '#888',
          marginVertical: 5,
        },
        reason: {
          fontSize: 14,
          color: '#444',
          marginBottom: 10,
        },
        status: {
          fontSize: 14,
          fontWeight: 'bold',
          marginBottom: 10,
        },
        teacherStatus: {
          fontSize: 14,
          fontWeight: 'bold',
          marginBottom: 10,
        },
        approved: {
          color: 'green',
        },
        rejected: {
          color: 'red',
        },
        pending: {
          color: '#555',
        },
        actions: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: 10,
        },
        button: {
          paddingVertical: 9,
          paddingHorizontal: 15,

          backgroundColor:'#ADD8E6',
          // borderBottomLeftRadius: 30, // Curve on the bottom-left corner
          borderBottomRightRadius: 30, 
        },
        iconContainer:{
          alignItems:'center',
          marginBottom:5,
          width:'100%',
          backgroundColor:'#ADD8E6',
        },
        buttontwo: {
          paddingVertical: 9,
          paddingHorizontal: 15,

          backgroundColor:'#ADD8E6',
          borderBottomLeftRadius: 30, // Curve on the bottom-left corner

        },
        modalaM:{
   
          flex:1,
          alignItems:'center',
          width:'100%',
          
         },
         start:{
          //  flex:1,
          marginTop:20,
           flexDirection:'row',
           marginRight:2,
           gap:25,
          },
          label: {
            fontSize: 16,
            fontWeight:500,
            marginTop: 10,
            // color:'#00035B'
            color:'white'
          },
          labeltwo: {
            fontSize: 16,
            fontWeight:500,
            marginTop: 20,
            // color:'#00035B'
            color:'white'
          },
         modalb:{
          flex:1,
          alignItems:"center",
          justifyContent:"center",
          // backgroundColor:'#ebbe4d',
          backgroundColor:'#00035B',
          borderRadius:8,
          marginTop:125,
          marginBottom:75,
          marginLeft:24,
          marginRight:30,
          minHeight:340,
          // backgroundColor:"black",
       
          
        },
        textInput: {
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 5,
          padding: 10,
          marginTop: 5,
          minHeight: 100,
          maxWidth:260,
          // color: 'white',
          backgroundColor:'white',
          textAlignVertical: 'top',
        },
        buttonTexttwo: {
          color: 'white',
          fontWeight: 'bold',
        },
        btnstyle:{

         flex:1,
         flexDirection:'row',
         marginTop:5,
         marginBottom:5,
         borderColor:'white',
         justifyContent: 'space-between', // Distribute space between items
         paddingHorizontal: 35, // Optional: Add padding to the left and right

  
        },
        approveButton: {
          backgroundColor: 'green',
        },
        rejectButton: {
          backgroundColor: 'red',
        },
        buttonText: {
          color: '#00035B',
          fontWeight: 'bold',
        },
        buttonTextTwo: {
          color: 'white',
          fontWeight: 'bold',
        },
        headerone: {
          backgroundColor: '#00035B', // Blue background
          height: 115, // Height of the header
          borderBottomLeftRadius: 50, // Curve on the bottom-left corner
          borderBottomRightRadius: 50, // Curve on the bottom-right corner
         
        },
        modala:{
   
          flex:1,
          marginTop:13,
          justifyContent:'center',
          marginLeft:100,
         },
         icon: {
          width: 60,
          height: 60,
          borderRadius:50,
        },
        buttondate: {

          backgroundColor: '#ADD8E6', // Button color
          paddingVertical: 8, // Vertical padding for height
          height:42,
          width:137,
          paddingHorizontal: 5, // Horizontal padding for width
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
          // borderColor:'green',
          borderWidth:1,
          height:35,
          justifyContent:'center',
          backgroundColor:'#ADD8E6',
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
      headerM: {
        fontSize: 20,
        fontWeight: 'bold',
        color:'white',
      
       
      },
      margTop:{
        marginTop:15,
        // marginLeft:35,
        color:'white'
        },

 
    });
    
    
  
