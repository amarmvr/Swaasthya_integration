
import React from 'react';
import { View, Text, Button } from 'react-native';
import { PatientStore } from '../shared/PatientStore';

export default function Triage({ navigation, route }) {
  const id=PatientStore.createPatient({}); PatientStore.transferPatient(id,"Emergency");
  return (
    <View style={ padding:20 }>
      <Text>Triage Module</Text>
      <Button title="Home" onPress={()=>navigation.navigate("Home")} />
    </View>
  );
}
