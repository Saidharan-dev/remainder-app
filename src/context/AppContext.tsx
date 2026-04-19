import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Todo, Deadline } from '../utils/storage';
import { getTodos, getDeadlines, formatDate, saveDeadlines } from '../utils/storage';
import { initializeNotifications, checkAndNotifyDeadlines } from '../utils/notifications';

export interface AppContextType {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  todos: Todo[];
  setTodos: (todos: Todo[]) => void;
  deadlines: Deadline[];
  setDeadlines: (deadlines: Deadline[]) => void;
  showDeadlinePreview: boolean;
  setShowDeadlinePreview: (show: boolean) => void;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const todayString = formatDate(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(todayString);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [showDeadlinePreview, setShowDeadlinePreview] = useState<boolean>(false);

  const refreshData = useCallback(async () => {
    try {
      const todosData = await getTodos();
      const deadlinesData = await getDeadlines();
      setTodos(todosData);
      setDeadlines(deadlinesData);
      
      // Check and notify for upcoming deadlines
      await checkAndNotifyDeadlines(deadlinesData);
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  }, []);

  // Initialize and set up periodic deadline checking
  useEffect(() => {
    const initApp = async () => {
      await initializeNotifications();
      await refreshData();
      
      // Check for upcoming deadlines every minute
      const interval = setInterval(async () => {
        const deadlinesData = await getDeadlines();
        await checkAndNotifyDeadlines(deadlinesData);
      }, 60000); // Check every minute
      
      return () => clearInterval(interval);
    };

    initApp();
  }, [refreshData]);

  // Load data on app start
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const value: AppContextType = {
    selectedDate,
    setSelectedDate,
    todos,
    setTodos,
    deadlines,
    setDeadlines,
    showDeadlinePreview,
    setShowDeadlinePreview,
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
