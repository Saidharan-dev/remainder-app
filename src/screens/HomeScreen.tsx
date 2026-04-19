import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert, Modal, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAppContext } from '../context/AppContext';
import { Calendar } from '../components/Calendar';
import { TodoList } from '../components/TodoList';
import {
  getTodosForDate,
  getDeadlinesForDate,
  getDatesWithDeadlines,
  updateTodo,
  deleteTodo,
  generateId,
  addTodo,
  Deadline,
} from '../utils/storage';

export const HomeScreen: React.FC = () => {
  const { selectedDate, setSelectedDate, refreshData } = useAppContext();
  const [todosForDate, setTodosForDate] = useState<any[]>([]);
  const [deadlinesForDate, setDeadlinesForDate] = useState<Deadline[]>([]);
  const [datesWithDeadlines, setDatesWithDeadlines] = useState<Set<string>>(new Set());
  const [showDeadlineModal, setShowDeadlineModal] = useState(false);

  // Refresh data when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [selectedDate])
  );

  const loadData = async () => {
    try {
      const todos = await getTodosForDate(selectedDate);
      const deadlines = await getDeadlinesForDate(selectedDate);
      const datesWithDL = await getDatesWithDeadlines();

      setTodosForDate(todos);
      setDeadlinesForDate(deadlines);
      setDatesWithDeadlines(datesWithDL);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleAddTodo = () => {
    Alert.prompt(
      'Add Todo',
      `Add a todo for ${selectedDate}`,
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Add',
          onPress: async (text: string | undefined) => {
            if (text && text.trim()) {
              const newTodo = {
                id: generateId(),
                title: text.trim(),
                date: selectedDate,
                completed: false,
              };
              await addTodo(newTodo);
              await loadData();
            }
          },
        },
      ]
    );
  };

  const handleToggleTodo = async (id: string) => {
    const todo = todosForDate.find((t) => t.id === id);
    if (todo) {
      await updateTodo(id, { completed: !todo.completed });
      await loadData();
    }
  };

  const handleDeleteTodo = async (id: string) => {
    Alert.alert('Delete Todo', 'Are you sure?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: async () => {
          await deleteTodo(id);
          await loadData();
        },
        style: 'destructive',
      },
    ]);
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setShowDeadlineModal(false);
  };

  const handleDeadlineClick = (date: string) => {
    setSelectedDate(date);
    setShowDeadlineModal(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Calendar
          onDateSelect={handleDateSelect}
          onDeadlineClick={handleDeadlineClick}
          datesWithDeadlines={datesWithDeadlines}
        />

        <TodoList
          todos={todosForDate}
          onAddTodo={handleAddTodo}
          onToggleTodo={handleToggleTodo}
          onDeleteTodo={handleDeleteTodo}
        />
      </ScrollView>

      {/* Deadline Modal Popup */}
      <Modal
        visible={showDeadlineModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeadlineModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Close Button */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowDeadlineModal(false)}
            >
              <Ionicons name="close" size={28} color="#333" />
            </TouchableOpacity>

            {/* Deadline Details */}
            {deadlinesForDate.length > 0 && (
              <View>
                <View style={styles.deadlineHeader}>
                  <View style={styles.deadlineIconContainer}>
                    <Ionicons name="alert-circle" size={32} color="#FF6B6B" />
                  </View>
                  <View style={styles.deadlineHeaderText}>
                    <Text style={styles.deadlineTitle}>{deadlinesForDate[0].title}</Text>
                    <Text style={styles.deadlineTime}>
                      <Ionicons name="time" size={12} color="#2196F3" /> {deadlinesForDate[0].time}
                    </Text>
                  </View>
                </View>

                {deadlinesForDate[0].description && (
                  <Text style={styles.deadlineDescription}>
                    {deadlinesForDate[0].description}
                  </Text>
                )}

                <View style={styles.deadlineDate}>
                  <Ionicons name="calendar" size={20} color="#2196F3" />
                  <Text style={styles.deadlineDateText}>{deadlinesForDate[0].date}</Text>
                </View>
              </View>
            )}
            {deadlinesForDate.length === 0 && (
              <View style={styles.noDeadlineContainer}>
                <Ionicons name="checkmark-circle-outline" size={48} color="#4CAF50" />
                <Text style={styles.noDeadlineText}>No deadlines for this date!</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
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
    paddingBottom: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 28,
    width: '100%',
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 12,
  },
  closeButton: {
    alignSelf: 'flex-end',
    marginBottom: 16,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  deadlineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  deadlineIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#FFE5E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deadlineHeaderText: {
    flex: 1,
  },
  deadlineTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  deadlineTime: {
    fontSize: 13,
    color: '#2196F3',
    marginTop: 4,
    fontWeight: '600',
  },
  deadlineDescription: {
    fontSize: 15,
    color: '#555',
    marginBottom: 20,
    lineHeight: 22,
  },
  deadlineDate: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginTop: 16,
  },
  deadlineDateText: {
    fontSize: 14,
    color: '#2196F3',
    marginLeft: 10,
    fontWeight: '600',
  },
  noDeadlineContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noDeadlineText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    marginTop: 12,
  },
});
