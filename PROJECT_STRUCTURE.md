# Reminder App - React Native with Expo

A feature-rich reminder application built with React Native and Expo, featuring a custom calendar component, todo management, and deadline tracking with AsyncStorage persistence.

## 📁 Project Structure

```
remainder-app/
├── app/                              # Expo Router navigation
│   ├── _layout.tsx                   # Root layout with tab navigation
│   ├── home/
│   │   └── index.tsx                 # Home tab screen
│   ├── todo/
│   │   └── index.tsx                 # Todo tab screen
│   └── deadline/
│       └── index.tsx                 # Deadline tab screen
├── src/
│   ├── components/                   # Reusable UI components
│   │   ├── Calendar.tsx              # Custom calendar grid component
│   │   ├── TodoList.tsx              # Todo list display component
│   │   ├── DeadlinePreview.tsx       # Deadline preview card
│   │   └── DeadlineList.tsx          # Deadline list component
│   ├── context/                      # Global state management
│   │   └── AppContext.tsx            # App state, selected date, todos, deadlines
│   ├── screens/                      # Screen components
│   │   ├── HomeScreen.tsx            # Calendar + Todo list for selected date
│   │   ├── TodoScreen.tsx            # Add/manage todos with date picker
│   │   └── DeadlineScreen.tsx        # Add/manage deadlines
│   └── utils/                        # Utility functions
│       └── storage.ts                # AsyncStorage operations & data models
├── assets/                           # App assets (images, fonts)
├── app.json                          # Expo configuration
├── package.json                      # Dependencies
└── tsconfig.json                     # TypeScript configuration
```

## 🎯 Features

### 1. Bottom Tab Navigation
- **Home**: Calendar view with todo list for selected date
- **Todo**: Manage todos with date picker
- **Deadline**: Add and manage deadlines

### 2. Home Screen
- **Custom Calendar Component**
  - Displays current month and year
  - Grid-based layout (7 columns for weekdays)
  - Highlights today's date (blue)
  - Highlights dates with deadlines (red dot)
  - Click to select date and show deadline preview

- **Todo List**
  - Shows todos for selected date only
  - Add/delete/mark complete functionality
  - Visual indication of completed todos
  - Quick add via Alert prompt

- **Deadline Preview**
  - Shows deadline title and description
  - Displays deadline date
  - Toggleable with deadline indicator click

### 3. Todo Screen
- Date picker with navigation arrows
- Add todos for specific dates
- Display todos grouped by date
- Mark todos as complete
- Delete todos
- Date format: YYYY-MM-DD

### 4. Deadline Screen
- Add deadlines with:
  - Title (required)
  - Description (optional)
  - Date (YYYY-MM-DD format)
- Display deadlines grouped by date
- Delete deadlines
- Calendar highlights dates with deadlines

## 💾 Data Models

### Todo
```typescript
{
  id: string;           // Unique identifier (timestamp + random)
  title: string;        // Todo text
  date: string;         // YYYY-MM-DD
  completed: boolean;   // Completion status
}
```

### Deadline
```typescript
{
  id: string;           // Unique identifier
  title: string;        // Deadline title
  description: string;  // Deadline details
  date: string;         // YYYY-MM-DD
}
```

## 🔄 State Management

**Context API** (`AppContext.tsx`):
- `selectedDate`: Currently selected date (YYYY-MM-DD)
- `todos`: All todos from AsyncStorage
- `deadlines`: All deadlines from AsyncStorage
- `showDeadlinePreview`: Toggle deadline preview visibility
- `refreshData()`: Reload todos and deadlines from storage

## 💾 Storage

**AsyncStorage Keys**:
- `@reminder_app/todos`: Persists all todos
- `@reminder_app/deadlines`: Persists all deadlines

Utility functions in `storage.ts`:
- `getTodos()` / `saveTodos()`
- `getTodosForDate()` - Filter todos by date
- `addTodo()` / `updateTodo()` / `deleteTodo()`
- `getDeadlines()` / `saveDeadlines()`
- `getDeadlinesForDate()` - Filter deadlines by date
- `getDatesWithDeadlines()` - Get all dates that have deadlines
- `generateId()` - Create unique IDs
- `formatDate()` - Convert Date to YYYY-MM-DD
- `parseDate()` - Convert YYYY-MM-DD to Date

## 🎨 UI/UX Design

- **Color Scheme**:
  - Primary: #2196F3 (Blue) for today and interactive elements
  - Danger: #F44336 (Red) for deadlines
  - Background: #F5F5F5 (Light gray)
  - Surface: #fff (White) for cards

- **Components Used**:
  - SafeAreaView: Safe screen boundaries
  - ScrollView: Scrollable content
  - FlatList: Efficient list rendering
  - TouchableOpacity: Interactive elements
  - TextInput: Text entry fields
  - Modal: Date picker modal
  - StyleSheet: Consistent styling

## 🚀 Getting Started

### Installation
```bash
cd remainder-app
npm install
```

### Running the App
```bash
npm start

# For specific platforms:
npm run android
npm run ios
npm run web
```

### Development
```bash
npm start
# Press 's' for web, 'a' for Android, 'i' for iOS, or scan QR code with Expo Go app
```

## 📦 Dependencies

Key dependencies:
- `expo`: ^54.0.33 - Framework
- `expo-router`: ~6.0.23 - File-based routing
- `@react-navigation/bottom-tabs`: ^7.4.0 - Tab navigation
- `@react-native-async-storage/async-storage`: Storage
- `react-native`: 0.81.5
- `@expo/vector-icons`: Icons
- React 19.1.0

## ✨ Key Features Implementation

### Calendar Component
- Custom-built (no external heavy libraries)
- Flexbox-based 7-column grid
- Dynamic month/year rendering
- Date highlighting with visual indicators
- Touch feedback with activeOpacity

### Data Persistence
- All data saved to AsyncStorage
- Automatic loading on app launch
- Refresh mechanism after add/edit/delete

### Date Management
- Consistent YYYY-MM-DD format throughout
- Easy date navigation (previous/next day)
- Date picker modal for manual selection

### State Synchronization
- Context API for global state
- Automatic re-render when data changes
- Refresh callbacks after operations

## 🔧 Development Tips

1. **Add New Features**: Add components to `src/components/`
2. **Add Utility Functions**: Extend `src/utils/storage.ts`
3. **Modify State**: Update `src/context/AppContext.tsx`
4. **Add Screens**: Create new files in `src/screens/`
5. **Adjust Styling**: Modify StyleSheet objects or create theme file

## 📝 TypeScript Types

All components are fully typed:
- `Todo` and `Deadline` interfaces in `storage.ts`
- `AppContextType` in `AppContext.tsx`
- React component types are explicit

## 🐛 Troubleshooting

- **Storage not persisting**: Ensure AsyncStorage is installed (`npm install @react-native-async-storage/async-storage`)
- **Data not updating**: Check if `refreshData()` is called after modifications
- **Calendar not showing**: Verify `datesWithDeadlines` props are passed correctly
- **Navigation issues**: Ensure `AppProvider` wraps all screens in `_layout.tsx`

## 📄 License

MIT
