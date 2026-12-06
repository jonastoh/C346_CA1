import React, {useState} from 'react';
import {
  Alert, ScrollView, StyleSheet, Text, TextInput,
  TouchableOpacity, View
} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import {Picker} from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Add = ({navigation, route}) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('Expense');

  const saveTransaction = async () => {
    const value = Number(amount);
    // Extra feature: stop empty or invalid transactions.
    if (title.trim() === '' || amount.trim() === '' ||
        !Number.isFinite(value) || value <= 0) {
      Alert.alert('Invalid Input', 'Enter a description and an amount greater than $0.');
      return;
    }

    const mydata = JSON.parse(route.params.datastring);
    const item = {
      key: Date.now().toString(),
      title: title.trim(),
      type: type,
      amount: Math.round(value * 100) / 100
    };
    mydata.push(item);

    try {
      await AsyncStorage.setItem('moneydata', JSON.stringify(mydata));
      navigation.navigate('Home');
    } catch (error) {
      Alert.alert('Error', 'Could not save the new transaction.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden={true} />
      <View style={styles.header}>
        <Text style={styles.heading}>ADD TRANSACTION</Text>
      </View>
      <ScrollView contentContainerStyle={styles.form}>
        <Text style={styles.label}>Description:</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Part-time pay or Dinner"
          value={title}
          onChangeText={setTitle}
        />
        <Text style={styles.label}>Amount ($):</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 12.50"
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
        <TouchableOpacity style={styles.saveButton} onPress={saveTransaction}>
          <FontAwesome6 name="plus" size={17} color="white" />
          <Text style={styles.buttonText}>ADD TRANSACTION</Text>
        </TouchableOpacity>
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
  saveButton: {backgroundColor: 'dodgerblue', padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 7, marginTop: 26},
  backButton: {backgroundColor: 'dimgray', padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 7, marginTop: 12},
  buttonText: {color: 'white', fontWeight: 'bold', fontSize: 15, marginLeft: 10}
});

export default Add;
