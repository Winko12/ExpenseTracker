import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Bring in our beautiful new components!
import AddExpenseModal from '../../components/AddExpenseModal';
import ExpenseCard from '../../components/ExpenseCard';
import ManageCategoryModal from '../../components/ManageCategoryModal';

const initialExpenseData = [
  { id: '1', date: '12/1/2026', time: '7:30 am', reason: 'မနက်စာ', cost: 'K4,800', category: 'Food', note: '' },
];
const defaultCategories = ['Food', 'Smokes', 'Transport', 'Others'];

export default function HomeScreen() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [filter, setFilter] = useState('All');

  // Modals Visibility & Editing State
  const [expenseModalVisible, setExpenseModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [editingExpenseData, setEditingExpenseData] = useState<any>(null);

  // The magic logic: This automatically recalculates when 'expenses' or 'filter' changes
  const filteredExpenses = useMemo(() => {
    const now = new Date();
    return expenses.filter(item => {
      if (filter === 'All') return true;

      // Convert saved string date back to Date object
      const itemDate = new Date(item.fullDate);

      if (filter === 'Today') {
        return itemDate.toDateString() === now.toDateString();
      }

      if (filter === 'Month') {
        return itemDate.getMonth() === now.getMonth() &&
          itemDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [expenses, filter]);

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

  const calculateTotal = () => {
    let total = 0;
    filteredExpenses.forEach((item) => {
      const cleanString = item.cost.replace('K', '').replace(',', '');
      total += Number(cleanString);
    });
    return total.toLocaleString();
  };

  // --- EXPENSE Logic ---
  const handleSaveExpense = async (data: any) => {
    const { reason, cost, note, category, date } = data;
    if (reason === '' || cost === '') return Alert.alert('Error', 'Fill all fields!');

    const costFormatted = 'K' + Number(cost).toLocaleString();
    const dateStr = date.toLocaleDateString();
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let updatedExpenses;

    if (editingExpenseData) {
      updatedExpenses = expenses.map(e => e.id === editingExpenseData.id
        ? { ...e, reason, cost: costFormatted, note, category, date: dateStr, time: timeStr, fullDate: date.toISOString() }
        : e);
    } else {
      updatedExpenses = [{
        id: Math.random().toString(),
        date: dateStr,
        time: timeStr,
        fullDate: date.toISOString(), // Store exact date for editing later
        reason, cost: costFormatted, note, category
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
      if (categories.includes(catInput)) return Alert.alert("Exists", "Category already exists!");
      updatedCats = [...categories, catInput];
    }

    setCategories(updatedCats);
    setExpenses(updatedExpenses);
    await AsyncStorage.setItem('my-categories-memory', JSON.stringify(updatedCats));
    await AsyncStorage.setItem('my-expenses-memory', JSON.stringify(updatedExpenses));
  };

  const handleDeleteCategory = (catName: string) => {
    Alert.alert("Delete Category", `Remove "${catName}"? Expenses in this category will move to "${categories[0]}".`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete", style: "destructive", onPress: async () => {
          const updatedCats = categories.filter(c => c !== catName);
          const fallback = updatedCats.length > 0 ? updatedCats[0] : 'Unknown';
          const updatedExpenses = expenses.map(e => e.category === catName ? { ...e, category: fallback } : e);

          setCategories(updatedCats);
          setExpenses(updatedExpenses);
          await AsyncStorage.setItem('my-categories-memory', JSON.stringify(updatedCats));
          await AsyncStorage.setItem('my-expenses-memory', JSON.stringify(updatedExpenses));
        }
      }
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.dashboardCard}>
        <Text style={styles.dashboardTitle}>Total {filter}</Text>
        <Text style={styles.dashboardTotal}>K {calculateTotal()}</Text>
      </View>
      <View style={styles.filterRow}>
        {['All', 'Today', 'Month'].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.header}>Recent Expenses (Tap to edit)</Text>

      {/* 1. Using our ExpenseCard Component */}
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

      {/* 2. Using our AddExpenseModal Component */}
      <AddExpenseModal
        visible={expenseModalVisible}
        onClose={() => setExpenseModalVisible(false)}
        onSave={handleSaveExpense}
        categories={categories}
        editingData={editingExpenseData}
        openManageCategories={() => setCategoryModalVisible(true)}
      />

      {/* 3. Using our ManageCategoryModal Component */}
      <ManageCategoryModal
        visible={categoryModalVisible}
        onClose={() => setCategoryModalVisible(false)}
        categories={categories}
        onSave={handleSaveCategory}
        onDelete={handleDeleteCategory}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 20, paddingTop: 20 },
  dashboardCard: { backgroundColor: '#3B82F6', padding: 25, borderRadius: 16, alignItems: 'center', marginBottom: 20, shadowColor: '#3B82F6', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  dashboardTitle: { color: '#E0E7FF', fontSize: 16, fontWeight: '600', marginBottom: 5 },
  dashboardTotal: { color: '#FFFFFF', fontSize: 36, fontWeight: 'bold' },
  header: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#1F2937' },
  fab: { position: 'absolute', bottom: 30, right: 30, backgroundColor: '#10B981', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  fabIcon: { fontSize: 30, color: 'white', fontWeight: 'bold' },
  filterRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 15, gap: 10 },
  filterBtn: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, backgroundColor: '#E5E7EB' },
  filterBtnActive: { backgroundColor: '#3B82F6' },
  filterText: { color: '#4B5563', fontWeight: '600' },
  filterTextActive: { color: '#FFFFFF' },
});