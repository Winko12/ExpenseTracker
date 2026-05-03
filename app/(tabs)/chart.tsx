import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { PieChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

// A professional color palette that the chart will pick from!
const CHART_COLORS = ['#10B981', '#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16'];

export default function ChartScreen() {
    const [chartData, setChartData] = useState<any[]>([]);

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

                // 1. We create an empty dictionary to hold the totals
                const groupedAmounts: { [key: string]: number } = {};

                // 2. We loop through every expense and add it to its dynamic bucket!
                expenses.forEach((item: any) => {
                    const cost = Number(item.cost.replace('K', '').replace(/,/g, ''));
                    const cat = item.category || 'Others';

                    if (groupedAmounts[cat]) {
                        groupedAmounts[cat] += cost;
                    } else {
                        groupedAmounts[cat] = cost;
                    }
                });

                // 3. We turn our dictionary into the exact format the PieChart needs
                const finalData = Object.keys(groupedAmounts).map((catName, index) => ({
                    name: catName,
                    amount: groupedAmounts[catName],
                    // Pick a dynamic color based on the index loop
                    color: CHART_COLORS[index % CHART_COLORS.length],
                    legendFontColor: '#374151',
                    legendFontSize: 14
                }));

                setChartData(finalData);
            }
        } catch (error) {
            console.log("Error loading data", error);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Expense Analytics</Text>

            {chartData.length > 0 ? (
                <View style={styles.chartCard}>
                    <PieChart
                        data={chartData}
                        width={screenWidth - 40}
                        height={220}
                        chartConfig={{ color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` }}
                        accessor={"amount"}
                        backgroundColor={"transparent"}
                        paddingLeft={"15"}
                        absolute
                    />
                </View>
            ) : (
                <Text style={styles.emptyText}>Add some expenses to see your chart!</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F4F6', paddingHorizontal: 20, paddingTop: 50 },
    header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#1F2937' },
    chartCard: { backgroundColor: '#FFFFFF', paddingVertical: 20, borderRadius: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
    emptyText: { fontSize: 16, color: '#6B7280', textAlign: 'center', marginTop: 50 }
});