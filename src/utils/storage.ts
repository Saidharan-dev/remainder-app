import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Todo {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD format
  completed: boolean;
}

export interface Deadline {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD format
  time: string; // HH:MM format
  notified: boolean; // Track if 30-min notification was sent
}

const TODOS_KEY = '@reminder_app/todos';
const DEADLINES_KEY = '@reminder_app/deadlines';

// Todo Storage Functions
export const getTodos = async (): Promise<Todo[]> => {
  try {
    const data = await AsyncStorage.getItem(TODOS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading todos:', error);
    return [];
  }
};

export const saveTodos = async (todos: Todo[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(TODOS_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('Error saving todos:', error);
  }
};

export const addTodo = async (todo: Todo): Promise<void> => {
  const todos = await getTodos();
  todos.push(todo);
  await saveTodos(todos);
};

export const updateTodo = async (id: string, updates: Partial<Todo>): Promise<void> => {
  const todos = await getTodos();
  const index = todos.findIndex(t => t.id === id);
  if (index !== -1) {
    todos[index] = { ...todos[index], ...updates };
    await saveTodos(todos);
  }
};

export const deleteTodo = async (id: string): Promise<void> => {
  const todos = await getTodos();
  const filtered = todos.filter(t => t.id !== id);
  await saveTodos(filtered);
};

// Deadline Storage Functions
export const getDeadlines = async (): Promise<Deadline[]> => {
  try {
    const data = await AsyncStorage.getItem(DEADLINES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading deadlines:', error);
    return [];
  }
};

export const saveDeadlines = async (deadlines: Deadline[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(DEADLINES_KEY, JSON.stringify(deadlines));
  } catch (error) {
    console.error('Error saving deadlines:', error);
  }
};

export const addDeadline = async (deadline: Deadline): Promise<void> => {
  const deadlines = await getDeadlines();
  deadlines.push(deadline);
  await saveDeadlines(deadlines);
};

export const updateDeadline = async (id: string, updates: Partial<Deadline>): Promise<void> => {
  const deadlines = await getDeadlines();
  const index = deadlines.findIndex(d => d.id === id);
  if (index !== -1) {
    deadlines[index] = { ...deadlines[index], ...updates };
    await saveDeadlines(deadlines);
  }
};

export const deleteDeadline = async (id: string): Promise<void> => {
  const deadlines = await getDeadlines();
  const filtered = deadlines.filter(d => d.id !== id);
  await saveDeadlines(filtered);
};

// Utility Functions
export const generateId = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseDate = (dateString: string): Date => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const getTodosForDate = async (dateString: string): Promise<Todo[]> => {
  const todos = await getTodos();
  return todos.filter(todo => todo.date === dateString);
};

export const getDeadlinesForDate = async (dateString: string): Promise<Deadline[]> => {
  const deadlines = await getDeadlines();
  return deadlines.filter(deadline => deadline.date === dateString);
};

export const getDatesWithDeadlines = async (): Promise<Set<string>> => {
  const deadlines = await getDeadlines();
  return new Set(deadlines.map(d => d.date));
};
