import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, useColorScheme } from 'react-native';
import DateTimePickerModal from "react-native-modal-datetime-picker";

export default function AddExpenseModal({ visible, onClose, onSave, categories, editingData, openManageCategories }: any) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const [reason, setReason] = useState('');
    const [cost, setCost] = useState('');
    const [note, setNote] = useState('');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState(new Date());
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [isPickerVisible, setPickerVisibility] = useState(false);

    const theme = {
        bg: isDark ? '#1E1E1E' : '#FFFFFF',
        input: isDark ? '#2D2D2D' : '#F3F4F6',
        text: isDark ? '#FFFFFF' : '#1F2937',
        subText: isDark ? '#A1A1AA' : '#374151',
    };

    useEffect(() => {
        if (editingData) {
            setReason(editingData.reason);
            setCost(editingData.cost.replace('K', '').replace(/,/g, ''));
            setNote(editingData.note || '');
            setCategory(editingData.category);
            setDate(editingData.fullDate ? new Date(editingData.fullDate) : new Date());
            setPaymentMethod(editingData.paymentMethod || 'Cash');
        } else {
            setReason('');
            setCost('');
            setNote('');
            setCategory(categories.length > 0 ? categories[0] : 'Others');
            setDate(new Date());
            setPaymentMethod('Cash');
        }
    }, [editingData, visible]);

    const handleConfirm = (selectedDate: Date) => {
        setDate(selectedDate);
        setPickerVisibility(false);
    };

    const handleSave = () => {
        if (!reason || !cost) return; // Basic validation
        onSave({ reason, cost, note, category, date, paymentMethod });
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
                <View style={[styles.modalView, { backgroundColor: theme.bg }]}>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <Text style={[styles.modalTitle, { color: theme.text }]}>
                            {editingData ? 'Edit Expense' : 'Add New Expense'}
                        </Text>

                        <Text style={[styles.inputLabel, { color: theme.subText }]}>Date & Time:</Text>
                        <TouchableOpacity
                            style={[styles.dateBtn, { backgroundColor: theme.input }]}
                            onPress={() => setPickerVisibility(true)}
                        >
                            <Text style={[styles.dateBtnText, { color: theme.text }]}>
                                {date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                            </Text>
                        </TouchableOpacity>

                        <DateTimePickerModal
                            isVisible={isPickerVisible}
                            mode="datetime"
                            onConfirm={handleConfirm}
                            onCancel={() => setPickerVisibility(false)}
                            isDarkModeEnabled={isDark}
                        />

                        <Text style={[styles.inputLabel, { color: theme.subText }]}>Paid With:</Text>
                        <View style={styles.paymentRow}>
                            <TouchableOpacity
                                style={[styles.payBtn, { backgroundColor: theme.input }, paymentMethod === 'Cash' && styles.payBtnActiveCash]}
                                onPress={() => setPaymentMethod('Cash')}
                            >
                                <Text style={[styles.payBtnText, paymentMethod === 'Cash' && styles.payBtnTextActive]}>💵 Cash</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.payBtn, { backgroundColor: theme.input }, paymentMethod === 'KBZPay' && styles.payBtnActiveKBZ]}
                                onPress={() => setPaymentMethod('KBZPay')}
                            >
                                <Text style={[styles.payBtnText, paymentMethod === 'KBZPay' && styles.payBtnTextActive]}>📱 KBZPay</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.rowBetween}>
                            <Text style={[styles.inputLabel, { color: theme.subText }]}>Category:</Text>
                            <TouchableOpacity onPress={openManageCategories}>
                                <Text style={styles.manageLink}>Manage ⚙️</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.categoryRow}>
                            {categories.map((cat: string) => (
                                <TouchableOpacity
                                    key={cat}
                                    style={[styles.catButton, { backgroundColor: theme.input }, category === cat && styles.catButtonActive]}
                                    onPress={() => setCategory(cat)}
                                >
                                    <Text style={[styles.catButtonText, { color: theme.subText }, category === cat && styles.catButtonTextActive]}>
                                        {cat}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={[styles.inputLabel, { color: theme.subText }]}>Details:</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.input, color: theme.text }]}
                            placeholder="Reason (e.g. မနက်စာ)"
                            placeholderTextColor={isDark ? '#666' : '#999'}
                            value={reason}
                            onChangeText={setReason}
                        />
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.input, color: theme.text }]}
                            placeholder="Cost (e.g. 1500)"
                            placeholderTextColor={isDark ? '#666' : '#999'}
                            keyboardType="numeric"
                            value={cost}
                            onChangeText={setCost}
                        />
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.input, color: theme.text }]}
                            placeholder="Note (Optional)"
                            placeholderTextColor={isDark ? '#666' : '#999'}
                            value={note}
                            onChangeText={setNote}
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: theme.input }]} onPress={onClose}>
                                <Text style={[styles.cancelBtnText, { color: theme.text }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                                <Text style={styles.saveBtnText}>{editingData ? 'Update' : 'Save'}</Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
    modalView: { borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 10, elevation: 5, maxHeight: '90%' },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, marginTop: 5 },
    inputLabel: { fontSize: 13, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
    manageLink: { color: '#3B82F6', fontWeight: 'bold', fontSize: 14 },
    dateBtn: { padding: 15, borderRadius: 12, marginBottom: 15 },
    dateBtnText: { fontSize: 16, fontWeight: '500' },
    input: { padding: 15, borderRadius: 12, marginBottom: 12, fontSize: 16 },

    paymentRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
    payBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
    payBtnActiveCash: { backgroundColor: '#10B981', borderColor: '#10B981' },
    payBtnActiveKBZ: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
    payBtnText: { fontWeight: 'bold', color: '#4B5563', fontSize: 15 },
    payBtnTextActive: { color: '#FFFFFF' },

    categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
    catButton: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20 },
    catButtonActive: { backgroundColor: '#3B82F6' },
    catButtonText: { fontWeight: '600', fontSize: 13 },
    catButtonTextActive: { color: '#FFFFFF' },

    modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, paddingBottom: 20 },
    cancelBtn: { flex: 1, padding: 16, borderRadius: 12, marginRight: 10, alignItems: 'center' },
    cancelBtnText: { fontWeight: 'bold', fontSize: 16 },
    saveBtn: { flex: 1, padding: 16, backgroundColor: '#3B82F6', borderRadius: 12, marginLeft: 10, alignItems: 'center' },
    saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});