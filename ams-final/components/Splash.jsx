import { useNavigation } from 'expo-router';
import React,{useEffect,useRef,useState} from 'react';
import {Text,View,StyleSheet,Animated,Image} from 'react-native';
import Welcome from './Welcome.jsx';
const Splash=()=>{
   const [positionY] = useState(new Animated.Value(0));
   const shadowPosition = useRef(new Animated.Value(0)).current;
   const shadowOpacity = useRef(new Animated.Value(1)).current; // Start with visible shadow
   const shadowRadius = useRef(new Animated.Value(5)).current; // Start with a blur radius
   const boxPosition = useRef(new Animated.Value(0)).current; // Controls horizontal movement
   const boxColor = useRef(new Animated.Value(0)).current; // Controls color transition
   const [letters, setLetters] = useState([]); // Holds the array of letters to be displayed
   const animatedValues = useRef([]).current; // Array to hold Animated.Value for each letter
   const [showLogo, setShowLogo] = useState(false);
   const navigation=useNavigation();
   useEffect(() => {
      // Start the animation sequence
      Animated.sequence([
        // Step 1: Keep shadow at "S"
        Animated.parallel([
          Animated.timing(shadowPosition, {
            toValue: 0, // Initial position at "S"
            duration: 1000,
            useNativeDriver: false,
          }),
          Animated.timing(boxPosition, {
              toValue: 1, // Moves to final position near "A"
              duration: 2000, // Animation duration
              useNativeDriver: false,
            }),
          Animated.timing(shadowRadius, {
            toValue: 5, // Initial blur radius
            duration: 1000,
            useNativeDriver: false,
          }),
        ]),
        // Step 2: Move shadow from "S" to "A"
        Animated.parallel([
          Animated.timing(shadowPosition, {
            toValue: -100, // Moves shadow to "A"
            duration: 1500, // Slow transition
            useNativeDriver: false,
          }),
          Animated.timing(boxColor, {
              toValue: 1, // Final color
              duration: 2000,
              useNativeDriver: false,
            }),
      
          Animated.timing(shadowOpacity, {
            toValue: 0, // Fade out shadow by the end of the movement
            duration: 1500,
            useNativeDriver: false,
          }),
          Animated.timing(shadowRadius, {
            toValue: 0, // Reduce blur as it moves
            duration: 1500,
            useNativeDriver: false,
          }),
        ]),
      ]).start();
    }, []);
    const translateX = boxPosition.interpolate({
      inputRange: [0, 1],
      outputRange: [150, 43], // Moves box from "S" to "A"
    });
  
    // Interpolate the color of the background box from white to transparent
    const backgroundColor = boxColor.interpolate({
      inputRange: [0, 1],
      outputRange: ["white", "black"], // White to transparent
    });
  
   useEffect(() => {
      const timeout = setTimeout(() => {
      // Set a 4-second delay before starting the animation
        Animated.timing(positionY, {
          toValue: -150, // Adjust this value based on your layout
          duration: 1500, // Duration in milliseconds
          useNativeDriver: true,
        }).start();

      }, 2500); // 4000 ms = 4 seconds
      return () => clearTimeout(timeout); // Cleanup timeout if component unmounts
   }, [positionY]);

  
     
   useEffect(() => {
    const phrase = "PRESENTED BY"; // Text to be displayed
    const delayStart = 6000; // 6 seconds delay before animation starts

    // Initialize Animated.Value for each letter
    for (let i = 0; i < phrase.length; i++) {
      animatedValues[i] = new Animated.Value(0); // Initial opacity is 0
    }

    // Start showing letters one by one after 6 seconds
    setTimeout(() => {
      setLetters(phrase.split("")); // Set the letters to display
      phrase.split("").forEach((_, index) => {
        Animated.timing(animatedValues[index], {
          toValue: 1, // Fade in the letter
          duration: 300, // Each letter takes 500ms to fade in
          delay: index * 200, // Delay for each letter
          useNativeDriver: true,
        }).start();
      });
    }, delayStart);

    setTimeout(() => {
      setShowLogo(true);
    }, 8500);
    
  }, []);
  useEffect(()=>{
    setTimeout(()=>{
      navigation.navigate('Welcome');
    },10000)
  },[])
 return(
    <View style={styles.tamasha}>
      <Animated.View style={[styles.textContainer, { transform: [{ translateY: positionY }] }]}> 
      <Animated.View
          style={[
            styles.shadowBox,
            {
              opacity: shadowOpacity,
              shadowRadius: shadowRadius,
              transform: [{ translateX: shadowPosition }],
            },
            styles.movingBox,
            {
              transform: [{ translateX }], // Horizontal movement
              backgroundColor: backgroundColor, // Background color transition
            },
          
          ]}
        />
     <Text style={[styles.fonts]}>A</Text>
     <Text style={styles.fonts}>M</Text>
     <Text style={styles.fonts}>S</Text>
     </Animated.View>
     <View style={styles.container}>
     <View style={styles.textContainerB}>
        {letters.map((letter, index) => (
          <Animated.Text
            key={index}
            style={[
              styles.text,
              {
                opacity: animatedValues[index], // Animated opacity for each letter
              },
            ]}
          >
            {letter}
          </Animated.Text>
        ))}
       
      </View>
      <View style={styles.img}>
      {showLogo &&       
        <Image
        source={require('@/assets/images/B.png')} // Path to your logo image
        style={styles.logo}
      />}
      </View>
      </View>
      </View>
    
 )
}
const styles=StyleSheet.create({
     tamasha:{

        width: '100%',
        height: '100%',
        backgroundColor:'black',
        
     },
     fonts:{
      color:'white',
      // fontFamily:'serif', 
      fontSize: 55,
      fontWeight: "bold",
      marginHorizontal: 2.3,  

     },
    textContainer:{
      position:'relative',
         flex:1,
        flexDirection:'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap:1.3,
        marginTop:100,
        // zIndex:3,
    
    
    },
    shadowBox: {
      position: "absolute",
      width: 68, // Matches letter width
      height: 87,
      left: 70, // Initial position under "S"
      shadowColor: "#ffffff",
      shadowOffset: { width: 1, height: 1 },
      borderWidth: 4,
      borderColor: "white",
    },
    movingBox: {
      position: "absolute",
      width: 58,
      height: 76,
      left: 60, // Start under the letter "S"
      // zIndex: -1, // Place it behind the text
    },
    container: {
      width:'100%',
      height:'100%',
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "black",
    },
    textContainerB: {
      flexDirection: "row",
      // zIndex:2,
      // position:'fixed',
      // marginTop:50,
    },
    text: {
      fontSize: 32,
      fontWeight: "bold",
      color: "#ffffff",
      marginHorizontal: 2, // Slight spacing between letters
    },
    img:{
      
      // zIndex:1,
    },
    logo: {
      // marginTop: 20, // Space between the text and the logo
      width: 200, // Set logo width
      height: 200, // Set logo height
    },

   
  })
export default Splash;