const patients = {};
export const PatientStore = {
 createPatient(data){const id="PT-"+Date.now();patients[id]={id,...data,history:[],currentModule:"OPD"};return id;},
 getPatient(id){return patients[id];},
 updatePatient(id,u){if(patients[id]) patients[id]={...patients[id],...u};},
 addHistory(id,e){if(patients[id]) patients[id].history.push(e);},
 transferPatient(id,m){if(patients[id]) patients[id].currentModule=m;},
 getAllPatients(){return Object.values(patients);}
};