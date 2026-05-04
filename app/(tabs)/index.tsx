import AsyncStorage from '@react-native-async-storage/async-storage';
import { SetStateAction, useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

// Bring in our beautiful new components!
import AddExpenseModal from '../../components/AddExpenseModal';
import ExpenseCard from '../../components/ExpenseCard';
import ManageCategoryModal from '../../components/ManageCategoryModal';

const initialExpenseData: SetStateAction<any[]> = [];
const defaultCategories = ['Food', 'Smokes', 'Transport', 'Others'];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function HomeScreen() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [filterMode, setFilterMode] = useState('All'); // 'All', 'Day', 'Month'
  const [filterDate, setFilterDate] = useState(new Date());
  const [isFilterPickerVisible, setFilterPickerVisible] = useState(false);
  const [pendingFilterMode, setPendingFilterMode] = useState('Day');

  // Modals Visibility & Editing State
  const [expenseModalVisible, setExpenseModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [editingExpenseData, setEditingExpenseData] = useState<any>(null);
  useEffect(() => {
    loadData();
  }, []);
  const loadData = async () => {
    try {
      const savedExp = await AsyncStorage.getItem('my-expenses-memory');
      const savedCat = await AsyncStorage.getItem('my-categories-memory');
      setExpenses(savedExp ? JSON.parse(savedExp) : initialExpenseData);
      setCategories(savedCat ? JSON.parse(savedCat) : defaultCategories);
    } catch (error) {
      Alert.alert('Error', 'Failed to load data');
    }
  };

  const handleOpenFilter = (mode: string) => {
    if (mode === 'All') {
      setFilterMode('All');
    } else {
      setPendingFilterMode(mode);
      setFilterPickerVisible(true); // Open the calendar!
    }
  };

  const handleConfirmFilter = (date: Date) => {
    setFilterDate(date);
    setFilterMode(pendingFilterMode);
    setFilterPickerVisible(false);
  };

  // The magic logic: This automatically recalculates when 'expenses' or 'filter' changes
  const filteredExpenses = useMemo(() => {
    return expenses.filter(item => {
      if (filterMode === 'All') return true;

      // Safety check for older data without fullDate
      const itemDate = item.fullDate ? new Date(item.fullDate) : new Date();

      if (filterMode === 'Day') {
        return itemDate.toDateString() === filterDate.toDateString();
      }

      if (filterMode === 'Month') {
        return itemDate.getMonth() === filterDate.getMonth() &&
          itemDate.getFullYear() === filterDate.getFullYear();
      }
      return true;
    });
  }, [expenses, filterMode, filterDate]);



  const calculateTotal = () => {
    let total = 0;
    filteredExpenses.forEach((item) => {
      const cleanString = item.cost.replace('K', '').replace(/,/g, '');
      total += Number(cleanString);
    });
    return total.toLocaleString();
  };

  const getDashboardTitle = () => {
    if (filterMode === 'All') return 'Total (All Time)';
    if (filterMode === 'Day') return `Total (${filterDate.toLocaleDateString()})`;
    if (filterMode === 'Month') return `Total (${MONTHS[filterDate.getMonth()]} ${filterDate.getFullYear()})`;
  };

  // --- EXPENSE Logic in index.tsx ---
  const handleSaveExpense = async (data: any) => {
    // NEW: We extract paymentMethod here!
    const { reason, cost, note, category, date, paymentMethod } = data;
    if (reason === '' || cost === '') return Alert.alert('Error', 'Please enter reason and cost!');

    const costFormatted = 'K' + Number(cost).toLocaleString();
    const dateStr = date.toLocaleDateString();
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let updatedExpenses;
    if (editingExpenseData) {
      updatedExpenses = expenses.map(e => e.id === editingExpenseData.id
        // NEW: Save paymentMethod
        ? { ...e, reason, cost: costFormatted, note, category, date: dateStr, time: timeStr, fullDate: date.toISOString(), paymentMethod }
        : e);
    } else {
      updatedExpenses = [{
        id: Math.random().toString(),
        date: dateStr, time: timeStr, fullDate: date.toISOString(),
        // NEW: Save paymentMethod
        reason, cost: costFormatted, note, category, paymentMethod
      }, ...expenses];
    }

    setExpenses(updatedExpenses);
    await AsyncStorage.setItem('my-expenses-memory', JSON.stringify(updatedExpenses));
    setExpenseModalVisible(false);
  };

  const handleDeleteExpense = (id: string) => {
    Alert.alert("Delete Expense", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete", style: "destructive", onPress: async () => {
          const filtered = expenses.filter(e => e.id !== id);
          setExpenses(filtered);
          await AsyncStorage.setItem('my-expenses-memory', JSON.stringify(filtered));
        }
      }
    ]);
  };

  // --- CATEGORY Logic ---
  const handleSaveCategory = async (catInput: string, editingCatName: string | null) => {
    if (catInput.trim() === '') return;
    let updatedCats;
    let updatedExpenses = expenses;

    if (editingCatName) {
      updatedCats = categories.map(c => c === editingCatName ? catInput : c);
      updatedExpenses = expenses.map(e => e.category === editingCatName ? { ...e, category: catInput } : e);
    } else {
      if (categories.includes(catInput)) return Alert.alert("Exists", "Category exists!");
      updatedCats = [...categories, catInput];
    }

    setCategories(updatedCats);
    setExpenses(updatedExpenses);
    await AsyncStorage.setItem('my-categories-memory', JSON.stringify(updatedCats));
    await AsyncStorage.setItem('my-expenses-memory', JSON.stringify(updatedExpenses));
  };


  return (
    <View style={styles.container}>
      <View style={styles.dashboardCard}>
        <Text style={styles.dashboardTitle}>{getDashboardTitle()}</Text>
        <Text style={styles.dashboardTotal}>K {calculateTotal()}</Text>
      </View>

      {/* --- NEW: Advanced Filter Bar --- */}
      <View style={styles.filterRow}>
        <TouchableOpacity style={[styles.filterBtn, filterMode === 'All' && styles.filterBtnActive]} onPress={() => handleOpenFilter('All')}>
          <Text style={[styles.filterText, filterMode === 'All' && styles.filterTextActive]}>All</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.filterBtn, filterMode === 'Day' && styles.filterBtnActive]} onPress={() => handleOpenFilter('Day')}>
          <Text style={[styles.filterText, filterMode === 'Day' && styles.filterTextActive]}>
            {filterMode === 'Day' ? filterDate.toLocaleDateString() : 'Pick Day'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.filterBtn, filterMode === 'Month' && styles.filterBtnActive]} onPress={() => handleOpenFilter('Month')}>
          <Text style={[styles.filterText, filterMode === 'Month' && styles.filterTextActive]}>
            {filterMode === 'Month' ? `${MONTHS[filterDate.getMonth()]} '${filterDate.getFullYear().toString().slice(2)}` : 'Pick Month'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.header}>Recent Expenses</Text>

      <FlatList
        data={filteredExpenses}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ExpenseCard
            item={item}
            onEdit={(data: any) => { setEditingExpenseData(data); setExpenseModalVisible(true); }}
            onDelete={handleDeleteExpense}
          />
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={() => { setEditingExpenseData(null); setExpenseModalVisible(true); }}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <AddExpenseModal
        visible={expenseModalVisible}
        onClose={() => setExpenseModalVisible(false)}
        onSave={handleSaveExpense}
        categories={categories}
        editingData={editingExpenseData}
        openManageCategories={() => setCategoryModalVisible(true)}
      />

      <ManageCategoryModal
        visible={categoryModalVisible}
        onClose={() => setCategoryModalVisible(false)}
        categories={categories}
        onSave={handleSaveCategory}
        onDelete={handleSaveCategory}
      />

      {/* --- NEW: The Hidden DatePicker used for Filtering --- */}
      <DateTimePickerModal
        isVisible={isFilterPickerVisible}
        mode="date"
        onConfirm={handleConfirmFilter}
        onCancel={() => setFilterPickerVisible(false)}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 20, paddingTop: 20 },
  dashboardCard: { backgroundColor: '#3B82F6', padding: 20, borderRadius: 16, alignItems: 'center', marginBottom: 15, shadowColor: '#3B82F6', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  dashboardTitle: { color: '#E0E7FF', fontSize: 16, fontWeight: '600', marginBottom: 5 },
  dashboardTotal: { color: '#FFFFFF', fontSize: 32, fontWeight: 'bold' },

  // New Styles for the Filter Bar
  filterRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, gap: 8 },
  filterBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#E5E7EB', alignItems: 'center' },
  filterBtnActive: { backgroundColor: '#10B981' }, // Green for active filter!
  filterText: { color: '#4B5563', fontWeight: 'bold', fontSize: 13 },
  filterTextActive: { color: '#FFFFFF' },

  header: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#1F2937' },
  fab: { position: 'absolute', bottom: 30, right: 30, backgroundColor: '#10B981', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  fabIcon: { fontSize: 30, color: 'white', fontWeight: 'bold' },
});