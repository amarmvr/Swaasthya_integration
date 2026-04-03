
import React from 'react';
import { View, Text, Button } from 'react-native';
import { PatientStore } from '../shared/PatientStore';

export default function Emergency({ navigation, route }) {
  const id=route.params?.patientId;
if(id) PatientStore.transferPatient(id,"IPD");
  return (
    <View style={ padding:20 }>
      <Text>Emergency Module</Text>
      <Button title="Home" onPress={()=>navigation.navigate("Home")} />
    </View>
  );
}
