import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;
const CHART_COLORS = ['#10B981', '#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899'];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function ChartScreen() {
    // Hooks must be inside the component
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const theme = {
        bg: isDark ? '#121212' : '#F3F4F6',
        card: isDark ? '#1E1E1E' : '#FFFFFF',
        text: isDark ? '#FFFFFF' : '#1F2937',
        subText: isDark ? '#A1A1AA' : '#4B5563',
    };

    const [categoryData, setCategoryData] = useState<any[]>([]);
    const [paymentData, setPaymentData] = useState<any[]>([]);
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

                const groupedCategories: { [key: string]: number } = {};
                const groupedPayments: { [key: string]: number } = { 'Cash': 0, 'KBZPay': 0 };

                const last6Labels: string[] = [];
                const last6Data: number[] = [0, 0, 0, 0, 0, 0];

                for (let i = 5; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    last6Labels.push(MONTHS[d.getMonth()]);
                }

                expenses.forEach((item: any) => {
                    // Clean currency strings and convert to number
                    const cost = Number(item.cost.toString().replace(/[^\d.]/g, ''));
                    const cat = item.category || 'Others';
                    const payMethod = item.paymentMethod || 'Cash';
                    const itemDate = item.fullDate ? new Date(item.fullDate) : new Date();

                    groupedCategories[cat] = (groupedCategories[cat] || 0) + cost;
                    if (groupedPayments.hasOwnProperty(payMethod)) {
                        groupedPayments[payMethod] += cost;
                    }

                    const monthDiff = (now.getFullYear() - itemDate.getFullYear()) * 12 + now.getMonth() - itemDate.getMonth();

                    if (monthDiff >= 0 && monthDiff <= 5) {
                        const arrayIndex = 5 - monthDiff;
                        last6Data[arrayIndex] += cost;
                    }
                });

                const finalCatData = Object.keys(groupedCategories).map((catName, index) => ({
                    name: catName,
                    amount: groupedCategories[catName],
                    color: CHART_COLORS[index % CHART_COLORS.length],
                    legendFontColor: theme.text,
                    legendFontSize: 12
                }));

                const finalPayData = [
                    { name: 'Cash', amount: groupedPayments['Cash'], color: '#10B981', legendFontColor: theme.text, legendFontSize: 13 },
                    { name: 'KBZPay', amount: groupedPayments['KBZPay'], color: '#3B82F6', legendFontColor: theme.text, legendFontSize: 13 },
                ].filter(item => item.amount > 0);

                setCategoryData(finalCatData);
                setPaymentData(finalPayData);
                setBarLabels(last6Labels);
                setBarDataValues(last6Data);
            }
        } catch (error) {
            console.error("Error loading chart data:", error);
        }
    };

    const commonChartConfig = {
        backgroundGradientFrom: theme.card,
        backgroundGradientTo: theme.card,
        color: (opacity = 1) => isDark ? `rgba(96, 165, 250, ${opacity})` : `rgba(59, 130, 246, ${opacity})`,
        labelColor: (opacity = 1) => theme.text,
        decimalPlaces: 0,
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} showsVerticalScrollIndicator={false}>
            <Text style={[styles.header, { color: theme.text }]}>Expense Analytics</Text>

            {categoryData.length > 0 ? (
                <View style={{ paddingBottom: 40 }}>
                    {/* 6-Month Trend */}
                    <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
                        <Text style={[styles.cardTitle, { color: theme.subText }]}>6-Month Trend</Text>
                        <BarChart
                            data={{
                                labels: barLabels,
                                datasets: [{ data: barDataValues }]
                            }}
                            width={screenWidth - 40}
                            height={220}
                            yAxisLabel="K "
                            yAxisSuffix=""
                            chartConfig={commonChartConfig}
                            style={styles.chartStyle}
                            showValuesOnTopOfBars={true}
                            fromZero={true}
                        />
                    </View>

                    {/* Category Distribution */}
                    <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
                        <Text style={[styles.cardTitle, { color: theme.subText }]}>Spending by Category</Text>
                        <PieChart
                            data={categoryData}
                            width={screenWidth - 40}
                            height={200}
                            chartConfig={commonChartConfig}
                            accessor={"amount"}
                            backgroundColor={"transparent"}
                            paddingLeft={"15"}
                            absolute
                        />
                    </View>

                    {/* Payment Method Distribution */}
                    <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
                        <Text style={[styles.cardTitle, { color: theme.subText }]}>Cash vs KBZPay</Text>
                        <PieChart
                            data={paymentData}
                            width={screenWidth - 40}
                            height={200}
                            chartConfig={commonChartConfig}
                            accessor={"amount"}
                            backgroundColor={"transparent"}
                            paddingLeft={"15"}
                            absolute
                        />
                    </View>
                </View>
            ) : (
                <Text style={[styles.emptyText, { color: theme.subText }]}>Add some expenses to see your charts!</Text>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 20, paddingTop: 50 },
    header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
    chartCard: {
        paddingVertical: 20,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 3
    },
    cardTitle: { fontSize: 16, fontWeight: 'bold', alignSelf: 'flex-start', marginLeft: 20, marginBottom: 10 },
    chartStyle: { borderRadius: 16, marginTop: 10 },
    emptyText: { fontSize: 16, textAlign: 'center', marginTop: 50 }
});