import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View, useColorScheme } from 'react-native';

export default function ManageCategoryModal({ visible, onClose, categories, onSave, onDelete }: any) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const [catInput, setCatInput] = useState('');
    const [editingCatName, setEditingCatName] = useState<string | null>(null);

    const theme = {
        bg: isDark ? '#1E1E1E' : '#FFFFFF',
        input: isDark ? '#2D2D2D' : '#F3F4F6',
        text: isDark ? '#FFFFFF' : '#1F2937',
        border: isDark ? '#333' : '#E5E7EB',
    };

    const handleSave = () => {
        if (catInput.trim() === '') return;
        onSave(catInput.trim(), editingCatName);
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
                <View style={[styles.modalView, { backgroundColor: theme.bg }]}>
                    <Text style={[styles.modalTitle, { color: theme.text }]}>Manage Categories</Text>

                    <View style={styles.addCategoryRow}>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.input, color: theme.text }]}
                            placeholder="Category Name"
                            placeholderTextColor={isDark ? '#71717A' : '#9CA3AF'}
                            value={catInput}
                            onChangeText={setCatInput}
                        />
                        <TouchableOpacity
                            style={[styles.catSaveBtn, { backgroundColor: editingCatName ? '#3B82F6' : '#10B981' }]}
                            onPress={handleSave}
                        >
                            <Text style={styles.saveBtnText}>{editingCatName ? 'Update' : 'Add'}</Text>
                        </TouchableOpacity>
                    </View>

                    {editingCatName && (
                        <TouchableOpacity onPress={() => { setEditingCatName(null); setCatInput(''); }}>
                            <Text style={styles.editingHint}>Editing: {editingCatName} (Tap to cancel)</Text>
                        </TouchableOpacity>
                    )}

                    <FlatList
                        data={categories}
                        keyExtractor={(item) => item}
                        style={{ maxHeight: 250, marginVertical: 15 }}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <View style={[styles.catListItem, { borderBottomColor: theme.border }]}>
                                <Text style={[styles.catListText, { color: theme.text }]}>{item}</Text>
                                <View style={styles.actionGroup}>
                                    <TouchableOpacity
                                        style={styles.actionBtn}
                                        onPress={() => { setEditingCatName(item); setCatInput(item); }}
                                    >
                                        <Ionicons name="pencil" size={18} color="#3B82F6" />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.actionBtn}
                                        onPress={() => onDelete(item)}
                                    >
                                        <Ionicons name="trash" size={18} color="#EF4444" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                    />

                    <TouchableOpacity style={[styles.doneBtn, { backgroundColor: theme.input }]} onPress={handleClose}>
                        <Text style={[styles.doneBtnText, { color: theme.text }]}>Done</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: 20
    },
    modalView: {
        borderRadius: 24,
        padding: 25,
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center'
    },
    addCategoryRow: {
        flexDirection: 'row',
        gap: 10
    },
    input: {
        flex: 1,
        padding: 15,
        borderRadius: 12,
        fontSize: 16
    },
    catSaveBtn: {
        paddingHorizontal: 20,
        justifyContent: 'center',
        borderRadius: 12
    },
    saveBtnText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14
    },
    editingHint: {
        color: '#3B82F6',
        fontSize: 12,
        marginTop: 8,
        fontWeight: '600',
        textAlign: 'center'
    },
    catListItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1
    },
    catListText: {
        fontSize: 16,
        fontWeight: '500'
    },
    actionGroup: {
        flexDirection: 'row',
        gap: 5
    },
    actionBtn: {
        padding: 8,
        borderRadius: 8,
    },
    doneBtn: {
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10
    },
    doneBtnText: {
        fontWeight: 'bold',
        fontSize: 16
    },
});