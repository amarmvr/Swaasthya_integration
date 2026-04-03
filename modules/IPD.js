
import React from 'react';
import { View, Text, Button } from 'react-native';
import { PatientStore } from '../shared/PatientStore';

export default function IPD({ navigation, route }) {
  const id=route.params?.patientId;
  return (
    <View style={ padding:20 }>
      <Text>IPD Module</Text>
      <Button title="Home" onPress={()=>navigation.navigate("Home")} />
    </View>
  );
}
