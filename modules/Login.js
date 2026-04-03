
import React from 'react';
import { View, Text, Button } from 'react-native';
import { PatientStore } from '../shared/PatientStore';

export default function Login({ navigation, route }) {
  return (<View><Text>Login</Text><Button title="Login" onPress={()=>navigation.replace("Home")} /></View>);
  return (
    <View style={ padding:20 }>
      <Text>Login Module</Text>
      <Button title="Home" onPress={()=>navigation.navigate("Home")} />
    </View>
  );
}
