import React, { useState, useEffect, useCallback } from 'react';
import { View, SafeAreaView, StyleSheet, ScrollView, Alert, Modal, TouchableOpacity, Text } from 'react-native';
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
                  <Ionicons name="alert-circle" size={32} color="#F44336" />
                  <Text style={styles.deadlineTitle}>{deadlinesForDate[0].title}</Text>
                </View>

                <Text style={styles.deadlineDescription}>
                  {deadlinesForDate[0].description}
                </Text>

                <View style={styles.deadlineDate}>
                  <Ionicons name="calendar" size={20} color="#2196F3" />
                  <Text style={styles.deadlineDateText}>{deadlinesForDate[0].date}</Text>
                </View>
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
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 350,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  closeButton: {
    alignSelf: 'flex-end',
    marginBottom: 16,
    padding: 4,
  },
  deadlineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  deadlineTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#C62828',
    marginLeft: 12,
    flex: 1,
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
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  deadlineDateText: {
    fontSize: 14,
    color: '#2196F3',
    marginLeft: 10,
    fontWeight: '600',
  },
});
