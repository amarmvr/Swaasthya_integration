import { PatientStore } from '../shared/PatientStore';

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Login from './modules/Login';
import Home from './modules/Home';
import OPD from './modules/OPD';
import Emergency from './modules/Emergency';
import IPD from './modules/IPD';
import OT from './modules/OT';
import Triage from './modules/Triage';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="OPD" component={OPD} />
        <Stack.Screen name="Emergency" component={Emergency} />
        <Stack.Screen name="IPD" component={IPD} />
        <Stack.Screen name="OT" component={OT} />
        <Stack.Screen name="Triage" component={Triage} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
