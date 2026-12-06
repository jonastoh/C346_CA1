import React, {useState} from 'react';
import {
  Alert, ScrollView, StyleSheet, Text, TextInput,
  TouchableOpacity, View
} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import {Picker} from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Edit = ({navigation, route}) => {
  const initialData = JSON.parse(route.params.datastring);
  const selected = initialData[route.params.index];

  const [title, setTitle] = useState(selected.title);
  const [amount, setAmount] = useState(String(selected.amount));
  const [type, setType] = useState(selected.type);

  const storeData = async (mydata) => {
    try {
      await AsyncStorage.setItem('moneydata', JSON.stringify(mydata));
      navigation.navigate('Home');
    } catch (error) {
      Alert.alert('Error', 'Could not save your changes.');
    }
  };

  const editTransaction = () => {
    const value = Number(amount);
    if (title.trim() === '' || amount.trim() === '' ||
        !Number.isFinite(value) || value <= 0) {
      Alert.alert('Invalid Input', 'Enter a description and an amount greater than $0.');
      return;
    }

    const mydata = JSON.parse(route.params.datastring);
    mydata[route.params.index] = {
      key: selected.key,
      title: title.trim(),
      type: type,
      amount: Math.round(value * 100) / 100
    };
    storeData(mydata);
  };

  const deleteTransaction = () => {
    Alert.alert('Are you sure?', 'Delete ' + selected.title + '?', [
      {
        text: 'Yes',
        onPress: () => {
          const mydata = JSON.parse(route.params.datastring);
          mydata.splice(route.params.index, 1);
          storeData(mydata);
        }
      },
      {text: 'No'}
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden={true} />
      <View style={styles.header}>
        <Text style={styles.heading}>EDIT TRANSACTION</Text>
      </View>
      <ScrollView contentContainerStyle={styles.form}>
        <Text style={styles.label}>Description:</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} />
        <Text style={styles.label}>Amount ($):</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />
        <Text style={styles.label}>Type:</Text>
        <View style={styles.pickerBox}>
          <Picker selectedValue={type} onValueChange={(value) => setType(value)}>
            <Picker.Item label="Income" value="Income" />
            <Picker.Item label="Expense" value="Expense" />
          </Picker>
        </View>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.saveButton} onPress={editTransaction}>
            <FontAwesome6 name="check" size={17} color="white" />
            <Text style={styles.buttonText}>SAVE</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={deleteTransaction}>
            <FontAwesome6 name="trash" size={17} color="white" />
            <Text style={styles.buttonText}>DELETE</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <FontAwesome6 name="arrow-left" size={17} color="white" />
          <Text style={styles.buttonText}>BACK</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: 'aliceblue'},
  header: {
    backgroundColor: 'midnightblue', padding: 24,
    alignItems: 'center', justifyContent: 'center'
  },
  heading: {fontSize: 22, fontWeight: 'bold', color: 'white'},
  form: {padding: 18},
  label: {fontSize: 16, fontWeight: 'bold', color: 'midnightblue', marginTop: 18, marginBottom: 7},
  input: {
    backgroundColor: 'white', borderWidth: 1, borderColor: 'lightgray',
    padding: 13, fontSize: 16, borderRadius: 7
  },
  pickerBox: {backgroundColor: 'white', borderWidth: 1, borderColor: 'lightgray', borderRadius: 7},
  buttonRow: {flexDirection: 'row', marginTop: 26},
  saveButton: {
    flex: 1, backgroundColor: 'dodgerblue', padding: 15, marginRight: 5,
    borderRadius: 7, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'
  },
  deleteButton: {
    flex: 1, backgroundColor: 'firebrick', padding: 15, marginLeft: 5,
    borderRadius: 7, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'
  },
  backButton: {backgroundColor: 'dimgray', padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 7, marginTop: 12},
  buttonText: {color: 'white', fontWeight: 'bold', fontSize: 15, marginLeft: 8}
});

export default Edit;
