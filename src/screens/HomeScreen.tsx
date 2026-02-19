import React, { useState, useEffect, useCallback } from 'react';
import { View, SafeAreaView, StyleSheet, ScrollView, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAppContext } from '../context/AppContext';
import { Calendar } from '../components/Calendar';
import { TodoList } from '../components/TodoList';
import { DeadlinePreview } from '../components/DeadlinePreview';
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
  const [showDeadlinePreview, setShowDeadlinePreview] = useState(false);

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
    setShowDeadlinePreview(false);
  };

  const handleDeadlineClick = () => {
    if (deadlinesForDate.length > 0) {
      setShowDeadlinePreview(!showDeadlinePreview);
    }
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
          datesWithDeadlines={datesWithDeadlines}
        />

        {deadlinesForDate.length > 0 && showDeadlinePreview && (
          <DeadlinePreview
            deadline={deadlinesForDate[0]}
            onClose={() => setShowDeadlinePreview(false)}
          />
        )}

        <TodoList
          todos={todosForDate}
          onAddTodo={handleAddTodo}
          onToggleTodo={handleToggleTodo}
          onDeleteTodo={handleDeleteTodo}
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
});
