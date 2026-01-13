import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import React ,{ useEffect,useState } from 'react';
import 'react-native-reanimated'
import {View,Text,StyleSheet,Alert,FlatList,ActivityIndicator,TouchableOpacity,StatusBar} from 'react-native'
import { ThemedText } from '@/components/ThemedText';

export default function AdminTeacherRe(props){
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(false); // Loader state
   // Fetch Leave Requests from Backend
   useEffect(() => {
    setLoading(true); // Show loader before fetching data
    fetch('http://192.168.1.100:3000/admin/teacher-leave-requests')
      .then((response) => response.json())
      .then((data) => {
        setLeaveRequests(data);
        console.log(data);
        setLoading(false); // Hide loader after fetching data
      })
      .catch((error) => console.error('Error fetching leave requests:', error));
  }, []);
 // Approve Leave Request
 const handleApprove = (id) => {
  fetch(`http://192.168.1.100:3000/admin/leave-requests/${id}/approve`, {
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
        Alert.alert('Success', 'Request Approved');
      } else {
        Alert.alert('Error', 'Failed to approve request.');
      }
    })
    .catch((error) => console.error('Error approving request:', error));
};
  // Reject Leave Request
  const handleReject = (id) => {
    fetch(`http://192.168.1.100:3000/admin/leave-requests/${id}/reject`, {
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
          Alert.alert('Success', 'Request Rejected');
        } else {
          Alert.alert('Error', 'Failed to reject request.');
        }
      })
      .catch((error) => console.error('Error rejecting request:', error));
  };

 // Render Each Leave Request
 const renderRequest = ({ item }) => {
  const normalizedStatus = item.status.toLowerCase(); // Normalize status to lowercase
  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.teacherName}>Teacher: {item.teacherName}</Text>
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
            <Text style={styles.buttonText}>Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.rejectButton]}
            onPress={() => handleReject(item.id)}
          >
            <Text style={styles.buttonText}>Reject</Text>
          </TouchableOpacity>
        </View>
      )}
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
  </View>
  {loading ? ( // Show loader while data is being fetched
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#00035B" />
          <Text style={styles.noDataTextT}>Loading Requests...</Text>
        </View>
      ) : (
    <View style={styles.container}>
      {leaveRequests.length === 0 && <Text style={styles.noDataText}>You don't have any request</Text>}
      {/* <Text>Dafa hho ja</Text> */}
      <FlatList
        data={leaveRequests}
        keyExtractor={(item) => item.id}
        renderItem={renderRequest}
        contentContainerStyle={styles.list}
      />
    </View>
      )}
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
        title: {
          fontSize: 20,
          fontWeight: 'bold',
          marginBottom: 20,
        },
        list: {
          paddingBottom: 20,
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
        noDataText :{
          flex:1,
          color : '#00035B',
          fontSize: 20,
          fontWeight: 'bold',
          marginLeft:45,
          marginTop:200,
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
          paddingVertical: 8,
          paddingHorizontal: 15,
          borderRadius: 5,
        },
        approveButton: {
          backgroundColor: 'green',
        },
        rejectButton: {
          backgroundColor: 'red',
        },
        buttonText: {
          color: '#fff',
          fontWeight: 'bold',
        },
        headerone: {
          backgroundColor: '#00035B', // Blue background
          height: 80, // Height of the header
          borderBottomLeftRadius: 50, // Curve on the bottom-left corner
          borderBottomRightRadius: 50, // Curve on the bottom-right corner
         
        },
        modala:{
   
          flex:1,
          justifyContent:'center',
          marginLeft:100,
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
  

 
    });
    
    
  
