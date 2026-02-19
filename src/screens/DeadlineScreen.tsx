import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAppContext } from '../context/AppContext';
import { DeadlineList } from '../components/DeadlineList';
import {
  getDeadlines,
  addDeadline,
  deleteDeadline,
  generateId,
  formatDate,
  Deadline,
} from '../utils/storage';

export const DeadlineScreen: React.FC = () => {
  const { refreshData } = useAppContext();
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [showAddDeadline, setShowAddDeadline] = useState(false);
  const [deadlineTitle, setDeadlineTitle] = useState('');
  const [deadlineDescription, setDeadlineDescription] = useState('');
  const [deadlineDate, setDeadlineDate] = useState(formatDate(new Date()));

  useFocusEffect(
    useCallback(() => {
      loadDeadlines();
    }, [])
  );

  const loadDeadlines = async () => {
    try {
      const data = await getDeadlines();
      setDeadlines(data);
    } catch (error) {
      console.error('Error loading deadlines:', error);
    }
  };

  const handleAddDeadline = async () => {
    if (!deadlineTitle.trim()) {
      Alert.alert('Error', 'Please enter a deadline title');
      return;
    }

    if (!deadlineDate) {
      Alert.alert('Error', 'Please select a date');
      return;
    }

    const newDeadline: Deadline = {
      id: generateId(),
      title: deadlineTitle.trim(),
      description: deadlineDescription.trim(),
      date: deadlineDate,
    };

    await addDeadline(newDeadline);
    await refreshData();
    setDeadlineTitle('');
    setDeadlineDescription('');
    setDeadlineDate(formatDate(new Date()));
    setShowAddDeadline(false);
    await loadDeadlines();
  };

  const handleDeleteDeadline = async (id: string) => {
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          await deleteDeadline(id);
          await loadDeadlines();
          await refreshData();
        },
        style: 'destructive',
      },
    ]);
  };

  const cancelAdd = () => {
    setShowAddDeadline(false);
    setDeadlineTitle('');
    setDeadlineDescription('');
    setDeadlineDate(formatDate(new Date()));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {!showAddDeadline && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddDeadline(true)}
          >
            <Ionicons name="add-circle" size={24} color="#2196F3" />
            <Text style={styles.addButtonText}>Add Deadline</Text>
          </TouchableOpacity>
        )}

        {showAddDeadline && (
          <View style={styles.addDeadlineContainer}>
            <Text style={styles.sectionTitle}>New Deadline</Text>

            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="Deadline title..."
              value={deadlineTitle}
              onChangeText={setDeadlineTitle}
              placeholderTextColor="#999"
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Add description..."
              value={deadlineDescription}
              onChangeText={setDeadlineDescription}
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
            />

            <Text style={styles.label}>Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={deadlineDate}
              onChangeText={setDeadlineDate}
              placeholderTextColor="#999"
            />

            <View style={styles.buttonGroup}>
              <TouchableOpacity style={[styles.button, styles.cancelBtn]} onPress={cancelAdd}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.confirmBtn]}
                onPress={handleAddDeadline}
              >
                <Text style={styles.confirmBtnText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <DeadlineList
          deadlines={deadlines}
          onAddDeadline={() => setShowAddDeadline(true)}
          onDeleteDeadline={handleDeleteDeadline}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2196F3',
    marginLeft: 8,
  },
  addDeadlineContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 14,
    color: '#333',
  },
  textArea: {
    textAlignVertical: 'top',
    paddingTop: 10,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelBtnText: {
    color: '#999',
    fontWeight: '600',
  },
  confirmBtn: {
    backgroundColor: '#2196F3',
  },
  confirmBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
});
