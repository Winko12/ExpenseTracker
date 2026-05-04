import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DateTimePickerModal from "react-native-modal-datetime-picker";

export default function AddExpenseModal({ visible, onClose, onSave, categories, editingData, openManageCategories }: any) {
    const [reason, setReason] = useState('');
    const [cost, setCost] = useState('');
    const [note, setNote] = useState('');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState(new Date());
    const [isPickerVisible, setPickerVisibility] = useState(false);

    // NEW: Payment Method State
    const [paymentMethod, setPaymentMethod] = useState('Cash');

    useEffect(() => {
        if (editingData) {
            setReason(editingData.reason);
            setCost(editingData.cost.replace('K', '').replace(/,/g, ''));
            setNote(editingData.note || '');
            setCategory(editingData.category);
            setDate(editingData.fullDate ? new Date(editingData.fullDate) : new Date());
            setPaymentMethod(editingData.paymentMethod || 'Cash'); // Load saved method
        } else {
            setReason('');
            setCost('');
            setNote('');
            setCategory(categories.length > 0 ? categories[0] : 'Others');
            setDate(new Date());
            setPaymentMethod('Cash'); // Default to Cash
        }
    }, [editingData, visible]);

    const handleConfirm = (selectedDate: Date) => {
        setDate(selectedDate);
        setPickerVisibility(false);
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
                <View style={styles.modalView}>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <Text style={styles.modalTitle}>{editingData ? 'Edit Expense' : 'Add New Expense'}</Text>

                        <Text style={styles.inputLabel}>Date & Time:</Text>
                        <TouchableOpacity style={styles.dateBtn} onPress={() => setPickerVisibility(true)}>
                            <Text style={styles.dateBtnText}>{date.toLocaleString()}</Text>
                        </TouchableOpacity>

                        <DateTimePickerModal
                            isVisible={isPickerVisible}
                            mode="datetime"
                            onConfirm={handleConfirm}
                            onCancel={() => setPickerVisibility(false)}
                        />

                        {/* NEW: Payment Method Toggle */}
                        <Text style={styles.inputLabel}>Paid With:</Text>
                        <View style={styles.paymentRow}>
                            <TouchableOpacity
                                style={[styles.payBtn, paymentMethod === 'Cash' && styles.payBtnActiveCash]}
                                onPress={() => setPaymentMethod('Cash')}
                            >
                                <Text style={[styles.payBtnText, paymentMethod === 'Cash' && styles.payBtnTextActive]}>💵 Cash</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.payBtn, paymentMethod === 'KBZPay' && styles.payBtnActiveKBZ]}
                                onPress={() => setPaymentMethod('KBZPay')}
                            >
                                <Text style={[styles.payBtnText, paymentMethod === 'KBZPay' && styles.payBtnTextActive]}>📱 KBZPay</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.rowBetween}>
                            <Text style={styles.inputLabel}>Category:</Text>
                            <TouchableOpacity onPress={openManageCategories}>
                                <Text style={styles.manageLink}>Manage ⚙️</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.categoryRow}>
                            {categories.map((cat: string) => (
                                <TouchableOpacity key={cat} style={[styles.catButton, category === cat && styles.catButtonActive]} onPress={() => setCategory(cat)}>
                                    <Text style={[styles.catButtonText, category === cat && styles.catButtonTextActive]}>{cat}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.inputLabel}>Details:</Text>
                        <TextInput style={styles.input} placeholder="Reason (e.g. မနက်စာ)" value={reason} onChangeText={setReason} />
                        <TextInput style={styles.input} placeholder="Cost (e.g. 1500)" keyboardType="numeric" value={cost} onChangeText={setCost} />
                        <TextInput style={styles.input} placeholder="Note (Optional)" value={note} onChangeText={setNote} />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={() => onSave({ reason, cost, note, category, date, paymentMethod })}>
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
    modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 },
    modalView: { backgroundColor: 'white', borderRadius: 20, padding: 25, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, elevation: 5, maxHeight: '90%' },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, marginTop: 5 },
    inputLabel: { fontSize: 14, fontWeight: 'bold', color: '#374151', marginBottom: 8 },
    manageLink: { color: '#3B82F6', fontWeight: 'bold', fontSize: 14 },
    dateBtn: { backgroundColor: '#F3F4F6', padding: 15, borderRadius: 10, marginBottom: 15 },
    dateBtnText: { fontSize: 16, color: '#1F2937' },
    input: { backgroundColor: '#F3F4F6', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16 },

    // Payment Button Styles
    paymentRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
    payBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: '#F3F4F6', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
    payBtnActiveCash: { backgroundColor: '#10B981', borderColor: '#10B981' }, // Green for Cash
    payBtnActiveKBZ: { backgroundColor: '#2563EB', borderColor: '#2563EB' }, // Blue for KBZPay
    payBtnText: { fontWeight: 'bold', color: '#4B5563', fontSize: 15 },
    payBtnTextActive: { color: '#FFFFFF' },

    categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
    catButton: { backgroundColor: '#F3F4F6', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 20 },
    catButtonActive: { backgroundColor: '#3B82F6' },
    catButtonText: { color: '#4B5563', fontWeight: '600' },
    catButtonTextActive: { color: '#FFFFFF' },
    modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
    cancelBtn: { flex: 1, padding: 15, backgroundColor: '#F3F4F6', borderRadius: 10, marginRight: 10, alignItems: 'center' },
    cancelBtnText: { color: '#374151', fontWeight: 'bold', fontSize: 16 },
    saveBtn: { flex: 1, padding: 15, backgroundColor: '#3B82F6', borderRadius: 10, marginLeft: 10, alignItems: 'center' },
    saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});