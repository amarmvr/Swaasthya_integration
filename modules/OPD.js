
import React from 'react';
import { View, Text, Button } from 'react-native';
import { PatientStore } from '../shared/PatientStore';

export default function OPD({ navigation, route }) {
  const id=PatientStore.createPatient({name:"Demo"});
PatientStore.transferPatient(id,"Emergency");
navigation.navigate("Emergency",{patientId:id});
  return (
    <View style={ padding:20 }>
      <Text>OPD Module</Text>
      <Button title="Home" onPress={()=>navigation.navigate("Home")} />
    </View>
  );
}
