import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ExpenseCard({ item, onEdit, onDelete }: any) {
    // If old data doesn't have a payment method, we assume it was Cash
    const method = item.paymentMethod || 'Cash';
    const isKBZ = method === 'KBZPay';

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => onEdit(item)}
            onLongPress={() => onDelete(item.id)}
        >
            <View style={styles.cardLeft}>

                {/* Badges Row */}
                <View style={styles.badgesContainer}>
                    {/* Category Badge */}
                    <View style={styles.catBadge}>
                        <Text style={styles.catBadgeText}>{item.category || 'Others'}</Text>
                    </View>

                    {/* NEW: Payment Method Badge */}
                    <View style={[styles.payBadge, isKBZ ? styles.payBadgeKBZ : styles.payBadgeCash]}>
                        <Text style={[styles.payBadgeText, isKBZ ? styles.payBadgeTextKBZ : styles.payBadgeTextCash]}>
                            {isKBZ ? '📱 KBZPay' : '💵 Cash'}
                        </Text>
                    </View>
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

    badgesContainer: { flexDirection: 'row', gap: 8, marginBottom: 6 },

    // Category Badge
    catBadge: { backgroundColor: '#E5E7EB', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: 'flex-start' },
    catBadgeText: { fontSize: 11, fontWeight: 'bold', color: '#4B5563' },

    // Payment Badge
    payBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: 'flex-start', borderWidth: 1 },
    payBadgeCash: { backgroundColor: '#ECFDF5', borderColor: '#10B981' }, // Light Green
    payBadgeKBZ: { backgroundColor: '#EFF6FF', borderColor: '#3B82F6' }, // Light Blue
    payBadgeText: { fontSize: 11, fontWeight: 'bold' },
    payBadgeTextCash: { color: '#059669' },
    payBadgeTextKBZ: { color: '#1D4ED8' },

    reasonText: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
    noteText: { fontSize: 13, color: '#10B981', marginTop: 2, fontStyle: 'italic' },
    dateText: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
    costText: { fontSize: 16, fontWeight: 'bold', color: '#EF4444' },
});