import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DateTimePickerModal from "react-native-modal-datetime-picker";

export default function AddExpenseModal({ visible, onClose, onSave, categories, editingData, openManageCategories }: any) {
    const [reason, setReason] = useState('');
    const [cost, setCost] = useState('');
    const [note, setNote] = useState('');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);
    const [isPickerVisible, setPickerVisibility] = useState(false);

    useEffect(() => {
        if (editingData) {
            setReason(editingData.reason);
            setCost(editingData.cost.replace('K', '').replace(/,/g, ''));
            setNote(editingData.note || '');
            setCategory(editingData.category);
            // If editing, use the saved date, otherwise use now
            setDate(editingData.fullDate ? new Date(editingData.fullDate) : new Date());
        } else {
            setReason('');
            setCost('');
            setNote('');
            setCategory(categories.length > 0 ? categories[0] : 'Others');
            setDate(new Date());
        }
    }, [editingData, visible]);

    const handleConfirm = (selectedDate: Date) => {
        setDate(selectedDate);
        setPickerVisibility(false);
    };

    // Inside components/AddExpenseModal.tsx

    // const onChange = (event: any, selectedDate?: Date) => {
    //     // 1. If the user cancels/taps outside, we hide it immediately
    //     if (event.type === 'dismissed') {
    //         setShowPicker(false);
    //         return;
    //     }

    //     // 2. If a date is selected, we update AND hide it
    //     setShowPicker(false);
    //     if (selectedDate) {
    //         setDate(selectedDate);
    //     }
    // };

    return (
        <Modal visible={visible} animationType="slide" transparent={true}>
            <View style={styles.modalOverlay}>
                <View style={styles.modalView}>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <Text style={styles.modalTitle}>{editingData ? 'Edit Expense' : 'Add New Expense'}</Text>

                        <Text style={styles.inputLabel}>Date & Time:</Text>
                        <TouchableOpacity style={styles.dateBtn} onPress={() => setPickerVisibility(true)}>
                            <Text>{date.toLocaleString()}</Text>
                        </TouchableOpacity>

                        <DateTimePickerModal
                            isVisible={isPickerVisible}
                            mode="datetime"
                            onConfirm={handleConfirm}
                            onCancel={() => setPickerVisibility(false)}
                        />

                        <View style={styles.rowBetween}>
                            <Text style={styles.inputLabel}>Category:</Text>
                            <TouchableOpacity onPress={openManageCategories}><Text style={styles.manageLink}>Manage ⚙️</Text></TouchableOpacity>
                        </View>

                        <View style={styles.categoryRow}>
                            {categories.map((cat: string) => (
                                <TouchableOpacity key={cat} style={[styles.catButton, category === cat && styles.catButtonActive]} onPress={() => setCategory(cat)}>
                                    <Text style={[styles.catButton, category === cat && styles.catButtonTextActive]}>{cat}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TextInput style={styles.input} placeholder="Reason" value={reason} onChangeText={setReason} />
                        <TextInput style={styles.input} placeholder="Cost" keyboardType="numeric" value={cost} onChangeText={setCost} />
                        <TextInput style={styles.input} placeholder="Note" value={note} onChangeText={setNote} />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}><Text>Cancel</Text></TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={() => onSave({ reason, cost, note, category, date })}>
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
    modalView: { backgroundColor: 'white', borderRadius: 20, padding: 25, maxHeight: '90%' },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    inputLabel: { fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
    dateBtn: { backgroundColor: '#F3F4F6', padding: 15, borderRadius: 10, marginBottom: 15 },
    input: { backgroundColor: '#F3F4F6', padding: 15, borderRadius: 10, marginBottom: 15 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    manageLink: { color: '#3B82F6', fontWeight: 'bold' },
    categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
    catButton: { backgroundColor: '#F3F4F6', padding: 10, borderRadius: 20 },
    catButtonActive: { backgroundColor: '#3B82F6' },
    catButtonTextActive: { color: '#fff' },
    modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
    cancelBtn: { flex: 1, padding: 15, backgroundColor: '#F3F4F6', borderRadius: 10, marginRight: 10, alignItems: 'center' },
    saveBtn: { flex: 1, padding: 15, backgroundColor: '#3B82F6', borderRadius: 10, marginLeft: 10, alignItems: 'center' },
    saveBtnText: { color: 'white', fontWeight: 'bold' },
});