import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function ManageCategoryModal({ visible, onClose, categories, onSave, onDelete }: any) {
    const [catInput, setCatInput] = useState('');
    const [editingCatName, setEditingCatName] = useState<string | null>(null);

    const handleSave = () => {
        onSave(catInput, editingCatName);
        setCatInput('');
        setEditingCatName(null);
    };

    const handleClose = () => {
        setCatInput('');
        setEditingCatName(null);
        onClose();
    };

    return (
        <Modal visible={visible} animationType="fade" transparent={true}>
            <View style={styles.modalOverlay}>
                <View style={styles.modalView}>
                    <Text style={styles.modalTitle}>Manage Categories</Text>

                    <View style={styles.addCategoryRow}>
                        <TextInput
                            style={styles.input}
                            placeholder="Category Name"
                            value={catInput}
                            onChangeText={setCatInput}
                        />
                        <TouchableOpacity style={styles.catSaveBtn} onPress={handleSave}>
                            <Text style={styles.saveBtnText}>{editingCatName ? 'Update' : 'Add'}</Text>
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={categories}
                        keyExtractor={(item) => item}
                        style={{ maxHeight: 200, marginVertical: 15 }}
                        renderItem={({ item }) => (
                            <View style={styles.catListItem}>
                                <Text style={styles.catListText}>{item}</Text>
                                <View style={{ flexDirection: 'row', gap: 15 }}>
                                    <TouchableOpacity onPress={() => { setEditingCatName(item); setCatInput(item); }}>
                                        <Ionicons name="pencil" size={20} color="#3B82F6" />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => onDelete(item)}>
                                        <Ionicons name="trash" size={20} color="#EF4444" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    />

                    <TouchableOpacity style={styles.cancelBtn} onPress={handleClose}>
                        <Text style={styles.cancelBtnText}>Done</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 },
    modalView: { backgroundColor: 'white', borderRadius: 20, padding: 25, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, elevation: 5 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    addCategoryRow: { flexDirection: 'row', gap: 10 },
    input: { flex: 1, backgroundColor: '#F3F4F6', padding: 15, borderRadius: 10, fontSize: 16 },
    catSaveBtn: { backgroundColor: '#10B981', paddingHorizontal: 20, justifyContent: 'center', borderRadius: 10 },
    saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
    catListItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
    catListText: { fontSize: 16, color: '#374151', fontWeight: '500' },
    cancelBtn: { padding: 15, backgroundColor: '#F3F4F6', borderRadius: 10, alignItems: 'center' },
    cancelBtnText: { color: '#374151', fontWeight: 'bold', fontSize: 16 },
});