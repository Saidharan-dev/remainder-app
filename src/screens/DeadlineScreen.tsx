import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
  const [deadlineTime, setDeadlineTime] = useState('09:00');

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

    if (!deadlineTime) {
      Alert.alert('Error', 'Please select a time');
      return;
    }

    const newDeadline: Deadline = {
      id: generateId(),
      title: deadlineTitle.trim(),
      description: deadlineDescription.trim(),
      date: deadlineDate,
      time: deadlineTime,
      notified: false,
    };

    await addDeadline(newDeadline);
    await refreshData();
    setDeadlineTitle('');
    setDeadlineDescription('');
    setDeadlineDate(formatDate(new Date()));
    setDeadlineTime('09:00');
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
    setDeadlineTime('09:00');
  };

  const incrementTime = (minutes: number) => {
    const [hours, mins] = deadlineTime.split(':').map(Number);
    let totalMinutes = hours * 60 + mins + minutes;
    
    // Handle wrapping around 24 hours
    totalMinutes = ((totalMinutes % 1440) + 1440) % 1440;
    
    const newHours = Math.floor(totalMinutes / 60);
    const newMins = totalMinutes % 60;
    
    setDeadlineTime(
      `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`
    );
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
            <View style={styles.headerRow}>
              <Text style={styles.sectionTitle}>New Deadline</Text>
              <TouchableOpacity onPress={cancelAdd}>
                <Ionicons name="close-circle" size={28} color="#999" />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Title *</Text>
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
              numberOfLines={3}
            />

            <View style={styles.dateTimeRow}>
              <View style={styles.dateTimeSection}>
                <Text style={styles.label}>Date *</Text>
                <TextInput
                  style={[styles.input, styles.dateInput]}
                  placeholder="YYYY-MM-DD"
                  value={deadlineDate}
                  onChangeText={setDeadlineDate}
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.dateTimeSection}>
                <Text style={styles.label}>Time *</Text>
                <View style={styles.timeInputContainer}>
                  <TouchableOpacity 
                    style={styles.timeButton}
                    onPress={() => incrementTime(-15)}
                  >
                    <Ionicons name="chevron-down" size={20} color="#2196F3" />
                  </TouchableOpacity>
                  <TextInput
                    style={[styles.input, styles.timeInput]}
                    placeholder="HH:MM"
                    value={deadlineTime}
                    onChangeText={setDeadlineTime}
                    placeholderTextColor="#999"
                    maxLength={5}
                  />
                  <TouchableOpacity 
                    style={styles.timeButton}
                    onPress={() => incrementTime(15)}
                  >
                    <Ionicons name="chevron-up" size={20} color="#2196F3" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.buttonGroup}>
              <TouchableOpacity style={[styles.button, styles.cancelBtn]} onPress={cancelAdd}>
                <Ionicons name="close" size={20} color="#999" />
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.confirmBtn]}
                onPress={handleAddDeadline}
              >
                <Ionicons name="checkmark" size={20} color="#fff" />
                <Text style={styles.confirmBtnText}>Add Deadline</Text>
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
    backgroundColor: 'linear-gradient(135deg, #2196F3, #1976D2)',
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
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    marginBottom: 14,
    color: '#333',
    backgroundColor: '#fafafa',
  },
  textArea: {
    textAlignVertical: 'top',
    paddingTop: 10,
    minHeight: 80,
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateTimeSection: {
    flex: 1,
  },
  dateInput: {
    marginBottom: 0,
  },
  timeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  timeButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  timeInput: {
    flex: 1,
    marginBottom: 0,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  cancelBtn: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  cancelBtnText: {
    color: '#999',
    fontWeight: '600',
    fontSize: 14,
  },
  confirmBtn: {
    backgroundColor: '#2196F3',
  },
  confirmBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
