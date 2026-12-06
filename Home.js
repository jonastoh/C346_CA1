import React, {useState} from 'react';
import {
  Alert, FlatList, StyleSheet, Text, TouchableOpacity, View
} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect} from '@react-navigation/native';
import {datasource} from './Data.js';

const Home = ({navigation}) => {
  const [mydata, setMydata] = useState(datasource);
  const [filter, setFilter] = useState('All');

  // Reload saved transactions whenever we return to the Home screen.
  useFocusEffect(
    React.useCallback(() => {
      const getData = async () => {
        try {
          const datastr = await AsyncStorage.getItem('moneydata');
          if (datastr !== null) {
            setMydata(JSON.parse(datastr));
          } else {
            setMydata(datasource);
          }
        } catch (error) {
          Alert.alert('Error', 'Could not load saved transactions.');
        }
      };
      getData();
    }, [])
  );

  // to avoid rounding errors
  let incomeCents = 0;
  let expenseCents = 0;
  mydata.forEach((item) => {
    if (item.type === 'Income') {
      incomeCents += Math.round(Number(item.amount) * 100);
    } else {
      expenseCents += Math.round(Number(item.amount) * 100);
    }
  });
  const balanceCents = incomeCents - expenseCents;
  const money = (cents) => '$' + (cents / 100).toFixed(2);

  const showSummary = () => {
    let result = 'Your income and expenses are balanced.';
    if (balanceCents > 0) {
      result = 'You have a Surplus of ' + money(balanceCents);
    } else if (balanceCents < 0) {
      result = 'You have a Deficit of ' + money(Math.abs(balanceCents));
    }
    Alert.alert(
      'Income / Expense Summary',
      'Total Income: ' + money(incomeCents) + '\n' +
      'Total Expenses: ' + money(expenseCents) + '\n\n' + result
    );
  };

  // my additional feature 2 , show only selected transaction types.
  const filteredData = mydata.filter(
    (item) => filter === 'All' || item.type === filter
  );

  const renderItem = ({item}) => {
    return (
      <TouchableOpacity
        style={styles.transaction}
        onPress={() => {
          const actualIndex = mydata.findIndex((entry) => entry.key === item.key);
          navigation.navigate('Edit', {
            index: actualIndex,
            datastring: JSON.stringify(mydata)
          });
        }}
      >
        <View style={styles.itemInfo}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <View style={styles.typeRow}>
            <FontAwesome6
              name={item.type === 'Income' ? 'wallet' : 'money-bill'}
              size={13}
              color={item.type === 'Income' ? 'forestgreen' : 'firebrick'}
            />
            <Text style={styles.itemType}>{item.type} • Tap to edit</Text>
          </View>
        </View>
        <Text style={[styles.itemAmount, {
          color: item.type === 'Income' ? 'forestgreen' : 'firebrick'
        }]}>
          {item.type === 'Income' ? '+' : '-'}${Number(item.amount).toFixed(2)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden={true} />

      <View style={styles.header}>
        <Text style={styles.heading}>Income & Expense Manager</Text>
        <Text style={styles.subtitle}>Track your money easily</Text>
      </View>

      <View style={styles.totalsRow}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Income</Text>
          <Text style={styles.incomeText}>{money(incomeCents)}</Text>
        </View>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Expenses</Text>
          <Text style={styles.expenseText}>{money(expenseCents)}</Text>
        </View>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Balance</Text>
          <Text style={styles.balanceText}>
            {balanceCents < 0 ? '-' : ''}{money(Math.abs(balanceCents))}
          </Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {['All', 'Income', 'Expense'].map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.filterButton, filter === option && styles.selectedFilter]}
            onPress={() => setFilter(option)}
          >
            <Text style={[styles.filterText, filter === option && styles.selectedFilterText]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        style={styles.list}
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No transactions to display.</Text>
        }
      />

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('Add', {
            datastring: JSON.stringify(mydata)
          })}
        >
          <FontAwesome6 name="plus" size={17} color="white" />
          <Text style={styles.buttonText}>ADD TRANSACTION</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.summaryButton} onPress={showSummary}>
          <FontAwesome6 name="calculator" size={17} color="white" />
          <Text style={styles.buttonText}>CALCULATE SUMMARY</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: 'aliceblue'},
  header: {
    backgroundColor: 'midnightblue', padding: 22,
    alignItems: 'center', justifyContent: 'center'
  },
  heading: {fontSize: 22, fontWeight: 'bold', color: 'white', textAlign: 'center'},
  subtitle: {fontSize: 13, color: 'lightgray', marginTop: 5},
  totalsRow: {flexDirection: 'row', margin: 10},
  totalCard: {
    flex: 1, backgroundColor: 'white', padding: 10, margin: 3,
    borderRadius: 8, alignItems: 'center'
  },
  totalLabel: {fontSize: 11, color: 'dimgray'},
  incomeText: {fontSize: 14, fontWeight: 'bold', color: 'forestgreen', marginTop: 6},
  expenseText: {fontSize: 14, fontWeight: 'bold', color: 'firebrick', marginTop: 6},
  balanceText: {fontSize: 14, fontWeight: 'bold', color: 'midnightblue', marginTop: 6},
  filterRow: {flexDirection: 'row', marginHorizontal: 10, marginBottom: 8},
  filterButton: {
    flex: 1, padding: 10, backgroundColor: 'white',
    margin: 3, borderRadius: 7, alignItems: 'center'
  },
  selectedFilter: {backgroundColor: 'steelblue'},
  filterText: {color: 'midnightblue', fontWeight: 'bold'},
  selectedFilterText: {color: 'white'},
  list: {flex: 1, marginHorizontal: 12},
  transaction: {
    backgroundColor: 'white', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', borderWidth: 1, borderColor: 'lightgray',
    borderRadius: 8, padding: 15, marginBottom: 8
  },
  itemInfo: {flex: 1, marginRight: 10},
  itemTitle: {fontSize: 17, fontWeight: 'bold', color: 'black'},
  typeRow: {flexDirection: 'row', alignItems: 'center', marginTop: 5},
  itemType: {fontSize: 12, color: 'gray', marginLeft: 6},
  itemAmount: {fontSize: 16, fontWeight: 'bold'},
  emptyText: {color: 'dimgray', textAlign: 'center', marginTop: 25},
  footer: {padding: 12, backgroundColor: 'white'},
  addButton: {
    backgroundColor: 'dodgerblue', padding: 14, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderRadius: 7
  },
  summaryButton: {
    backgroundColor: 'midnightblue', padding: 14, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', borderRadius: 7
  },
  buttonText: {color: 'white', fontWeight: 'bold', fontSize: 15, marginLeft: 10}
});

export default Home;
