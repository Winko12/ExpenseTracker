import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PieChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;
const CHART_COLORS = ['#10B981', '#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899'];

export default function ChartScreen() {
    const [categoryData, setCategoryData] = useState<any[]>([]);
    const [paymentData, setPaymentData] = useState<any[]>([]);

    useFocusEffect(
        useCallback(() => {
            loadAndGroupData();
        }, [])
    );

    const loadAndGroupData = async () => {
        try {
            const savedData = await AsyncStorage.getItem('my-expenses-memory');
            if (savedData !== null) {
                const expenses = JSON.parse(savedData);

                const groupedCategories: { [key: string]: number } = {};
                const groupedPayments: { [key: string]: number } = { 'Cash': 0, 'KBZPay': 0 };

                expenses.forEach((item: any) => {
                    const cost = Number(item.cost.replace('K', '').replace(/,/g, ''));
                    const cat = item.category || 'Others';
                    const payMethod = item.paymentMethod || 'Cash';

                    // Group by Category
                    groupedCategories[cat] = (groupedCategories[cat] || 0) + cost;
                    // Group by Payment Method
                    groupedPayments[payMethod] += cost;
                });

                // Format Category Data
                const finalCatData = Object.keys(groupedCategories).map((catName, index) => ({
                    name: catName,
                    amount: groupedCategories[catName],
                    color: CHART_COLORS[index % CHART_COLORS.length],
                    legendFontColor: '#374151', legendFontSize: 13
                }));

                // Format Payment Data
                const finalPayData = [
                    { name: 'Cash', amount: groupedPayments['Cash'], color: '#10B981', legendFontColor: '#374151', legendFontSize: 13 },
                    { name: 'KBZPay', amount: groupedPayments['KBZPay'], color: '#3B82F6', legendFontColor: '#374151', legendFontSize: 13 },
                ].filter(item => item.amount > 0);

                setCategoryData(finalCatData);
                setPaymentData(finalPayData);
            }
        } catch (error) {
            console.log("Error", error);
        }
    };

    const chartConfig = { color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <Text style={styles.header}>Expense Analytics</Text>

            {categoryData.length > 0 ? (
                <>
                    <View style={styles.chartCard}>
                        <Text style={styles.cardTitle}>Spending by Category</Text>
                        <PieChart
                            data={categoryData} width={screenWidth - 40} height={200}
                            chartConfig={chartConfig} accessor={"amount"} backgroundColor={"transparent"} paddingLeft={"15"} absolute
                        />
                    </View>

                    <View style={[styles.chartCard, { marginBottom: 50 }]}>
                        <Text style={styles.cardTitle}>Cash vs KBZPay</Text>
                        <PieChart
                            data={paymentData} width={screenWidth - 40} height={200}
                            chartConfig={chartConfig} accessor={"amount"} backgroundColor={"transparent"} paddingLeft={"15"} absolute
                        />
                    </View>
                </>
            ) : (
                <Text style={styles.emptyText}>Add some expenses to see your charts!</Text>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 20, paddingTop: 50 },
    header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#1F2937' },
    chartCard: { backgroundColor: '#FFFFFF', paddingVertical: 20, borderRadius: 16, alignItems: 'center', marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
    cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#4B5563', marginBottom: 10, alignSelf: 'flex-start', marginLeft: 20 },
    emptyText: { fontSize: 16, color: '#6B7280', textAlign: 'center', marginTop: 50 }
});