
import React from 'react';
import { View, Text, Button } from 'react-native';
import { PatientStore } from '../shared/PatientStore';

export default function Home({ navigation, route }) {
  return (<View>
<Text>Home</Text>
<Button title="OPD" onPress={()=>navigation.navigate("OPD")} />
<Button title="Triage" onPress={()=>navigation.navigate("Triage")} />
<Button title="Emergency" onPress={()=>(()=>{const id=PatientStore.createPatient({});PatientStore.transferPatient(id,"Emergency");navigation.navigate("Emergency",{patientId:id});})()} />
<Button title="IPD" onPress={()=>(()=>{const id=PatientStore.createPatient({});PatientStore.transferPatient(id,"IPD");navigation.navigate("IPD",{patientId:id});})()} />
<Button title="OT" onPress={()=>navigation.navigate("OT")} />
</View>);
  return (
    <View style={ padding:20 }>
      <Text>Home Module</Text>
      <Button title="Home" onPress={()=>navigation.navigate("Home")} />
    </View>
  );
}
