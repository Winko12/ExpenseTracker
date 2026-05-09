import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system'; // EXPORT TOOL
import * as Sharing from 'expo-sharing'; // SHARE TOOL
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View, useColorScheme } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

import AddExpenseModal from '../../components/AddExpenseModal';
import ExpenseCard from '../../components/ExpenseCard';
import ManageCategoryModal from '../../components/ManageCategoryModal';

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function HomeScreen() {
  // --- PAGINATION CONSTANTS & STATE ---
  const PAGE_SIZE = 20;
  const [displayExpenses, setDisplayExpenses] = useState<any[]>([]); // Items currently visible
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [expenses, setExpenses] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  const [expenseModalVisible, setExpenseModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [editingExpenseData, setEditingExpenseData] = useState<any>(null);

  // --- NEW STATES ---
  const [searchQuery, setSearchQuery] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState(500000); // Default 5 Lakhs

  const [filterMode, setFilterMode] = useState('Month'); // Default to Month to see budget!
  const [filterDate, setFilterDate] = useState(new Date());
  const [isFilterPickerVisible, setFilterPickerVisible] = useState(false);
  const [pendingFilterMode, setPendingFilterMode] = useState('Month');

  useEffect(() => { loadData(); }, []);



  const theme = {
    bg: isDark ? '#121212' : '#F3F4F6',
    card: isDark ? '#1E1E1E' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#1F2937',
    subText: isDark ? '#9CA3AF' : '#6B7280',
    input: isDark ? '#2D2D2D' : '#FFFFFF',
  };

  const loadData = async () => {
    const savedExp = await AsyncStorage.getItem('my-expenses-memory');
    const savedCat = await AsyncStorage.getItem('my-categories-memory');
    const savedBudget = await AsyncStorage.getItem('my-budget'); // Load budget

    setExpenses(savedExp ? JSON.parse(savedExp) : []);
    setCategories(savedCat ? JSON.parse(savedCat) : ['Food', 'Smokes', 'Transport', 'Others']);
    if (savedBudget) setMonthlyBudget(Number(savedBudget));
  };

  // --- FEATURE: SEARCH & FILTER LOGIC ---
  const filteredExpenses = useMemo(() => {
    return expenses.filter(item => {
      // 1. Check Search Query
      const matchesSearch = item.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.note && item.note.toLowerCase().includes(searchQuery.toLowerCase()));
      if (!matchesSearch) return false;

      // 2. Check Date Filter
      if (filterMode === 'All') return true;
      const itemDate = item.fullDate ? new Date(item.fullDate) : new Date();
      if (filterMode === 'Day') return itemDate.toDateString() === filterDate.toDateString();
      if (filterMode === 'Month') return itemDate.getMonth() === filterDate.getMonth() && itemDate.getFullYear() === filterDate.getFullYear();

      return true;
    });
  }, [expenses, filterMode, filterDate, searchQuery]);

  // Logic to load more items when scrolling
  const loadMoreItems = () => {
    if (isLoadingMore || displayExpenses.length >= filteredExpenses.length) return;

    setIsLoadingMore(true);
    // Brief timeout to prevent UI stutter
    setTimeout(() => {
      const nextLimit = (currentPage + 1) * PAGE_SIZE;
      const nextBatch = filteredExpenses.slice(0, nextLimit);
      setDisplayExpenses(nextBatch);
      setCurrentPage(prev => prev + 1);
      setIsLoadingMore(false);
    }, 400);
  };

  // Reset display list whenever the master 'filteredExpenses' changes (search/filter/delete)
  useEffect(() => {
    setCurrentPage(1);
    setDisplayExpenses(filteredExpenses.slice(0, PAGE_SIZE));
  }, [filteredExpenses]);

  const calculateTotal = () => {
    let total = 0;
    filteredExpenses.forEach(item => total += Number(item.cost.replace('K', '').replace(/,/g, '')));
    return total;
  };

  // --- FEATURE: EXPORT TO EXCEL/CSV ---
  // --- FEATURE: EXPORT TO EXCEL/CSV ---
  const exportToCSV = async () => {
    try {
      let csvContent = "Date,Time,Reason,Category,Payment Method,Cost,Note\n";

      expenses.forEach(item => {
        const costNum = item.cost.replace('K', '').replace(/,/g, '');
        csvContent += `"${item.date}","${item.time}","${item.reason}","${item.category}","${item.paymentMethod || 'Cash'}",${costNum},"${item.note || ''}"\n`;
      });

      // NEW EXPO SDK 52 WAY TO SAVE FILES:
      const file = new File(Paths.document, "My_Expenses.csv");
      file.write(csvContent); // This safely writes your data to the file!

      await Sharing.shareAsync(file.uri, { dialogTitle: "Export Expenses" });
    } catch (error) {
      Alert.alert("Export Failed", "Could not export data.");
    }
  };

  // UI Helpers
  const totalSpent = calculateTotal();
  const budgetPercentage = Math.min((totalSpent / monthlyBudget) * 100, 100);
  const progressBarColor = budgetPercentage >= 100 ? '#EF4444' : budgetPercentage >= 80 ? '#F59E0B' : '#10B981';

  const getDashboardTitle = () => {
    if (filterMode === 'All') return 'Total (All Time)';
    if (filterMode === 'Day') return `Total (${filterDate.toLocaleDateString()})`;
    if (filterMode === 'Month') return `Total (${MONTHS[filterDate.getMonth()]} ${filterDate.getFullYear()})`;
  };

  // Standard CRUD Logic (Same as before)
  const handleSaveExpense = async (data: any) => {
    const { reason, cost, note, category, date, paymentMethod } = data;
    if (reason === '' || cost === '') return;
    const costFormatted = 'K' + Number(cost).toLocaleString();
    let updatedExpenses = editingExpenseData
      ? expenses.map(e => e.id === editingExpenseData.id ? { ...e, reason, cost: costFormatted, note, category, date: date.toLocaleDateString(), time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), fullDate: date.toISOString(), paymentMethod } : e)
      : [{ id: Math.random().toString(), date: date.toLocaleDateString(), time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), fullDate: date.toISOString(), reason, cost: costFormatted, note, category, paymentMethod }, ...expenses];
    setExpenses(updatedExpenses); await AsyncStorage.setItem('my-expenses-memory', JSON.stringify(updatedExpenses)); setExpenseModalVisible(false);
  };

  const handleDeleteExpense = (id: string) => {
    Alert.alert("Delete Expense", "Are you sure?", [{ text: "Cancel" }, {
      text: "Delete", style: "destructive", onPress: async () => {
        const filtered = expenses.filter(e => e.id !== id); setExpenses(filtered); await AsyncStorage.setItem('my-expenses-memory', JSON.stringify(filtered));
      }
    }]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>

      {/* HEADER WITH EXPORT BUTTON */}
      <View style={styles.topHeader}>
        <Text style={[styles.appName, { color: theme.text }]}>My Wallet</Text>
        <TouchableOpacity style={styles.exportBtn} onPress={exportToCSV}>
          <Ionicons name="download-outline" size={20} color="white" />
          <Text style={styles.exportBtnText}>CSV</Text>
        </TouchableOpacity>
      </View>

      {/* DASHBOARD WITH BUDGET BAR */}
      <TouchableOpacity style={styles.dashboardCard} activeOpacity={0.8}>
        <Text style={styles.dashboardTitle}>{getDashboardTitle()}</Text>
        <Text style={styles.dashboardTotal}>K {totalSpent.toLocaleString()}</Text>

        {/* Only show progress bar if filtered by Month */}
      </TouchableOpacity>

      {/* FILTER BAR */}
      <View style={styles.filterRow}>
        <TouchableOpacity style={[styles.filterBtn, , { backgroundColor: isDark ? '#2D2D2D' : '#E5E7EB' }, filterMode === 'All' && styles.filterBtnActive]} onPress={() => { setFilterMode('All') }}>
          <Text style={[styles.filterText, { color: theme.subText }, filterMode === 'All' && styles.filterTextActive]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, , { backgroundColor: isDark ? '#2D2D2D' : '#E5E7EB' }, filterMode === 'Day' && styles.filterBtnActive]} onPress={() => { setPendingFilterMode('Day'); setFilterPickerVisible(true); }}>
          <Text style={[styles.filterText, { color: theme.subText }, filterMode === 'Day' && styles.filterTextActive]}>{filterMode === 'Day' ? filterDate.toLocaleDateString() : 'Pick Day'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, , { backgroundColor: isDark ? '#2D2D2D' : '#E5E7EB' }, filterMode === 'Month' && styles.filterBtnActive]} onPress={() => { setPendingFilterMode('Month'); setFilterPickerVisible(true); }}>
          <Text style={[styles.filterText, { color: theme.subText }, filterMode === 'Month' && styles.filterTextActive]}>{filterMode === 'Month' ? `${MONTHS[filterDate.getMonth()]} '${filterDate.getFullYear().toString().slice(2)}` : 'Pick Month'}</Text>
        </TouchableOpacity>
      </View>

      {/* SEARCH BAR */}
      <View style={[styles.searchContainer, { backgroundColor: theme.card, borderColor: isDark ? '#333' : '#E5E7EB' }]}>
        <Ionicons name="search" size={20} color={theme.subText} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]} placeholderTextColor={theme.subText}
          placeholder="Search reason or notes..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <FlatList
        data={displayExpenses}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }} // Space for FAB
        onEndReached={loadMoreItems}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isLoadingMore ? (
            <View style={{ paddingVertical: 20 }}>
              <ActivityIndicator size="small" color="#10B981" />
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <ExpenseCard
            item={item}
            onEdit={(data: any) => {
              setEditingExpenseData(data);
              setExpenseModalVisible(true);
            }}
            onDelete={handleDeleteExpense}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={60} color={theme.subText} />
            <Text style={[styles.emptyText, { color: theme.subText }]}>
              {searchQuery ? "No matching expenses found" : "No expenses for this period"}
            </Text>
          </View>
        }
      />

      {/* FAB - Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: isDark ? '#10B981' : '#059669' }]}
        onPress={() => {
          setEditingExpenseData(null);
          setExpenseModalVisible(true);
        }}
        activeOpacity={0.7}
      >
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>

      {/* --- MODALS --- */}

      {/* Add/Edit Expense */}
      <AddExpenseModal
        visible={expenseModalVisible}
        onClose={() => setExpenseModalVisible(false)}
        onSave={handleSaveExpense}
        categories={categories}
        editingData={editingExpenseData}
        openManageCategories={() => setCategoryModalVisible(true)}
      />

      {/* Category Management */}
      <ManageCategoryModal
        visible={categoryModalVisible}
        onClose={() => setCategoryModalVisible(false)}
        categories={categories}
        onSave={() => { /* Logic to save category list */ }}
        onDelete={() => { /* Logic to remove category */ }}
      />

      {/* Date Picker for Filtering */}
      <DateTimePickerModal
        isVisible={isFilterPickerVisible}
        mode={pendingFilterMode === 'Month' ? 'date' : 'date'} // Note: standard picker handles both; logic is in the 'onConfirm'
        onConfirm={(d) => {
          setFilterDate(d);
          setFilterMode(pendingFilterMode);
          setFilterPickerVisible(false);
        }}
        onCancel={() => setFilterPickerVisible(false)}
        isDarkModeEnabled={isDark}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 20, paddingTop: 40 },
  // Add these to your styles object
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    opacity: 0.6,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, marginTop: 10 },
  appName: { fontSize: 22, fontWeight: 'bold', color: '#1F2937' },
  exportBtn: { flexDirection: 'row', backgroundColor: '#374151', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, alignItems: 'center', gap: 5 },
  exportBtnText: { color: 'white', fontWeight: 'bold', fontSize: 12 },

  dashboardCard: { backgroundColor: '#3B82F6', padding: 20, borderRadius: 16, alignItems: 'center', marginBottom: 15, shadowColor: '#3B82F6', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  dashboardTitle: { color: '#E0E7FF', fontSize: 16, fontWeight: '600', marginBottom: 5 },
  dashboardTotal: { color: '#FFFFFF', fontSize: 32, fontWeight: 'bold' },

  budgetContainer: { width: '100%', marginTop: 15 },
  budgetLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  budgetText: { color: '#E0E7FF', fontSize: 12, fontWeight: '600' },
  progressBarBg: { width: '100%', height: 8, backgroundColor: '#1E3A8A', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  budgetHint: { color: '#93C5FD', fontSize: 10, textAlign: 'center', marginTop: 5, fontStyle: 'italic' },

  filterRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, gap: 8 },
  filterBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#E5E7EB', alignItems: 'center' },
  filterBtnActive: { backgroundColor: '#10B981' },
  filterText: { color: '#4B5563', fontWeight: 'bold', fontSize: 13 },
  filterTextActive: { color: '#FFFFFF' },

  searchContainer: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 10, paddingHorizontal: 15, alignItems: 'center', marginBottom: 15, height: 45, borderWidth: 1, borderColor: '#E5E7EB' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15, color: '#374151' },

  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5
  }, fabIcon: { fontSize: 30, color: 'white', fontWeight: 'bold' },
});