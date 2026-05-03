import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ExpenseCard({ item, onEdit, onDelete }: any) {
    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => onEdit(item)}
            onLongPress={() => onDelete(item.id)}
        >
            <View style={styles.cardLeft}>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.category || 'Others'}</Text>
                </View>
                <Text style={styles.reasonText}>{item.reason}</Text>
                {item.note ? <Text style={styles.noteText}>{item.note}</Text> : null}
                <Text style={styles.dateText}>{item.date} at {item.time}</Text>
            </View>
            <Text style={styles.costText}>{item.cost}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: { backgroundColor: '#FFFFFF', padding: 15, borderRadius: 12, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardLeft: { flex: 1, paddingRight: 10 },
    badge: { backgroundColor: '#E5E7EB', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginBottom: 6 },
    badgeText: { fontSize: 11, fontWeight: 'bold', color: '#4B5563' },
    reasonText: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
    noteText: { fontSize: 13, color: '#10B981', marginTop: 2, fontStyle: 'italic' },
    dateText: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
    costText: { fontSize: 16, fontWeight: 'bold', color: '#EF4444' },
});