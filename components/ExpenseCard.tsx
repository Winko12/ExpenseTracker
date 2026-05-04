import { StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';

export default function ExpenseCard({ item, onEdit, onDelete }: any) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const method = item.paymentMethod || 'Cash';
    const isKBZ = method === 'KBZPay';

    const theme = {
        card: isDark ? '#1E1E1E' : '#FFFFFF',
        reason: isDark ? '#FFFFFF' : '#1F2937',
        date: isDark ? '#9CA3AF' : '#6B7280',
        catBg: isDark ? '#333' : '#E5E7EB',
        catText: isDark ? '#CCC' : '#4B5563',
    };

    return (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: theme.card }]}
            activeOpacity={0.7}
            onPress={() => onEdit(item)}
            onLongPress={() => onDelete(item.id)}
        >
            <View style={styles.cardLeft}>
                {/* Badges Row */}
                <View style={styles.badgesContainer}>
                    <View style={[styles.catBadge, { backgroundColor: theme.catBg }]}>
                        <Text style={[styles.catBadgeText, { color: theme.catText }]}>
                            {item.category || 'Others'}
                        </Text>
                    </View>

                    <View style={[styles.payBadge, isKBZ ? styles.payBadgeKBZ : styles.payBadgeCash]}>
                        <Text style={[styles.payBadgeText, isKBZ ? styles.payBadgeTextKBZ : styles.payBadgeTextCash]}>
                            {isKBZ ? '📱 KBZPay' : '💵 Cash'}
                        </Text>
                    </View>
                </View>

                <Text style={[styles.reasonText, { color: theme.reason }]}>{item.reason}</Text>
                {item.note ? <Text style={styles.noteText}>{item.note}</Text> : null}
                <Text style={[styles.dateText, { color: theme.date }]}>{item.date} at {item.time}</Text>
            </View>

            <View style={styles.cardRight}>
                <Text style={styles.costText}>{item.cost}</Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2
    },
    cardLeft: { flex: 1, paddingRight: 10 },
    cardRight: { alignItems: 'flex-end' },
    badgesContainer: { flexDirection: 'row', gap: 6, marginBottom: 8 },

    catBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    catBadgeText: { fontSize: 10, fontWeight: 'bold' },

    payBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, borderWidth: 1 },
    payBadgeCash: { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: '#10B981' },
    payBadgeKBZ: { backgroundColor: 'rgba(59, 130, 246, 0.1)', borderColor: '#3B82F6' },
    payBadgeText: { fontSize: 10, fontWeight: 'bold' },
    payBadgeTextCash: { color: '#10B981' },
    payBadgeTextKBZ: { color: '#3B82F6' },

    reasonText: { fontSize: 16, fontWeight: '700' },
    noteText: { fontSize: 13, color: '#10B981', marginTop: 2, fontStyle: 'italic' },
    dateText: { fontSize: 11, marginTop: 4 },
    costText: { fontSize: 17, fontWeight: '800', color: '#EF4444' },
});