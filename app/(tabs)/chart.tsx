import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;
const CHART_COLORS = ['#10B981', '#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899'];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function ChartScreen() {
    const [categoryData, setCategoryData] = useState<any[]>([]);
    const [paymentData, setPaymentData] = useState<any[]>([]);

    // NEW: State for our 6-Month Bar Chart
    const [barLabels, setBarLabels] = useState<string[]>([]);
    const [barDataValues, setBarDataValues] = useState<number[]>([]);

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
                const now = new Date();

                // 1. Setup for Pie Charts
                const groupedCategories: { [key: string]: number } = {};
                const groupedPayments: { [key: string]: number } = { 'Cash': 0, 'KBZPay': 0 };

                // 2. Setup for 6-Month Bar Chart
                const last6Labels: string[] = [];
                const last6Data: number[] = [0, 0, 0, 0, 0, 0];

                // Generate the names of the last 6 months (e.g., ["Dec", "Jan", "Feb", "Mar", "Apr", "May"])
                for (let i = 5; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    last6Labels.push(MONTHS[d.getMonth()]);
                }

                // 3. Process every expense
                expenses.forEach((item: any) => {
                    const cost = Number(item.cost.replace('K', '').replace(/,/g, ''));
                    const cat = item.category || 'Others';
                    const payMethod = item.paymentMethod || 'Cash';
                    const itemDate = item.fullDate ? new Date(item.fullDate) : new Date();

                    // Group by Category & Payment
                    groupedCategories[cat] = (groupedCategories[cat] || 0) + cost;
                    groupedPayments[payMethod] += cost;

                    // Group by Month for Bar Chart
                    // Calculate how many months ago this expense was
                    const monthDiff = (now.getFullYear() - itemDate.getFullYear()) * 12 + now.getMonth() - itemDate.getMonth();

                    // If it happened in the last 6 months (0 is this month, 5 is 5 months ago)
                    if (monthDiff >= 0 && monthDiff <= 5) {
                        const arrayIndex = 5 - monthDiff; // Map it to our array (0 to 5)
                        last6Data[arrayIndex] += cost;
                    }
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
                setBarLabels(last6Labels);
                setBarDataValues(last6Data);
            }
        } catch (error) {
            console.log("Error", error);
        }
    };

    const pieChartConfig = { color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` };

    // Custom config to make the Bar Chart look pretty
    const barChartConfig = {
        backgroundGradientFrom: "#FFFFFF",
        backgroundGradientTo: "#FFFFFF",
        color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`, // Blue bars
        labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`, // Gray labels
        barPercentage: 0.6,
        decimalPlaces: 0,
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <Text style={styles.header}>Expense Analytics</Text>

            {categoryData.length > 0 ? (
                <>
                    {/* NEW: 6-Month Trend Bar Chart */}
                    <View style={styles.chartCard}>
                        <Text style={styles.cardTitle}>6-Month Trend</Text>
                        <BarChart
                            data={{
                                labels: barLabels,
                                datasets: [{ data: barDataValues }]
                            }}
                            width={screenWidth - 40}
                            height={220}
                            yAxisLabel="K "
                            yAxisSuffix=""
                            chartConfig={barChartConfig}
                            style={{ borderRadius: 16, marginTop: 10 }}
                            showValuesOnTopOfBars={true} // Shows exact amount on top of the bar
                            fromZero={true}
                        />
                    </View>

                    <View style={styles.chartCard}>
                        <Text style={styles.cardTitle}>Spending by Category</Text>
                        <PieChart
                            data={categoryData} width={screenWidth - 40} height={200}
                            chartConfig={pieChartConfig} accessor={"amount"} backgroundColor={"transparent"} paddingLeft={"15"} absolute
                        />
                    </View>

                    <View style={[styles.chartCard, { marginBottom: 50 }]}>
                        <Text style={styles.cardTitle}>Cash vs KBZPay</Text>
                        <PieChart
                            data={paymentData} width={screenWidth - 40} height={200}
                            chartConfig={pieChartConfig} accessor={"amount"} backgroundColor={"transparent"} paddingLeft={"15"} absolute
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
    cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#4B5563', alignSelf: 'flex-start', marginLeft: 20 },
    emptyText: { fontSize: 16, color: '#6B7280', textAlign: 'center', marginTop: 50 }
});