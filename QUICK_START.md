# Quick Start Guide - Reminder App

## What's Implemented

✅ **Complete Reminder App** with 3 tabs:

### 🏠 Home Tab
- **Custom Calendar**: Month view with date selection
  - Today's date highlighted in blue
  - Dates with deadlines marked with red dot
  - Click any date to select it
- **Deadline Preview**: Shows deadline details when clicked
- **Todo List**: Shows todos for the selected date
  - Add new todos with quick add button
  - Check/uncheck todos
  - Delete todos

### 📝 Todo Tab
- Date picker with navigation arrows (prev/next day)
- Add todos for any specific date
- Edit todo completion status
- Delete todos
- Todos grouped by date

### ⏰ Deadline Tab
- Add deadlines with title, description, and date
- View all deadlines grouped by date
- Delete deadlines
- Calendar automatically highlights dates with deadlines

## How to Run

### Step 1: Install Dependencies
If not already done:
```bash
cd remainder-app
npm install
```

### Step 2: Start the Development Server
```bash
npm start
```

### Step 3: Run on Device/Emulator
Choose one option:

**Web (Browser)**
- Press 'w' in terminal

**Android Emulator**
- Press 'a' in terminal
- Make sure Android emulator is running

**iOS Simulator**
- Press 'i' in terminal
- Requires macOS

**Physical Device**
- Scan QR code with Expo Go app
- Download Expo Go from Play Store / App Store

## Features Overview

### Data Persistence
- All todos and deadlines are saved to device storage
- Data persists between app sessions
- No internet required

### User Experience
- Clean, minimal UI design
- Smooth navigation between tabs
- Responsive touch feedback
- Today's date is automatically highlighted
- Easy date navigation

### Architecture
- **Modular Components**: Reusable UI components
- **Context API**: Global state management
- **AsyncStorage**: Data persistence
- **Type-Safe**: Full TypeScript support
- **Clean Code**: Well-organized folder structure

## File Locations

- **Screens**: `src/screens/` (HomeScreen, TodoScreen, DeadlineScreen)
- **Components**: `src/components/` (Calendar, TodoList, DeadlinePreview, etc.)
- **State**: `src/context/AppContext.tsx`
- **Storage**: `src/utils/storage.ts`
- **Navigation**: `app/_layout.tsx`

## Common Tasks

### Add a Todo
1. Go to Home or Todo tab
2. Tap the "+" button or "Add Todo"
3. Enter todo text
4. Todo is automatically saved

### Add a Deadline
1. Go to Deadline tab
2. Tap "Add Deadline"
3. Fill in:
   - Title (required)
   - Description (optional)
   - Date (YYYY-MM-DD format)
4. Tap "Add"
5. Calendar will automatically highlight this date

### View Deadline Details
1. Go to Home tab
2. Click on a date with a deadline (red dot)
3. Deadline preview appears below calendar
4. Click again to hide preview

### Change Selected Date
- **Home**: Click any date on calendar
- **Todo**: Use arrow buttons or tap date field
- Date format is YYYY-MM-DD

## Debugging

If the app doesn't work:

1. **Clear Metro Cache**:
   ```bash
   npm start -- --reset-cache
   ```

2. **Check Dependencies**:
   ```bash
   npm list @react-native-async-storage/async-storage
   ```

3. **TypeScript Check**:
   ```bash
   npx tsc --noEmit
   ```

4. **Lint Check**:
   ```bash
   npm run lint
   ```

## Next Steps for Enhancement

Possible features to add later:
- Recurring reminders
- Notifications
- Sync with cloud storage
- Categories/tags
- Search functionality
- Dark mode theme
- Backup/restore
- Export to calendar
- Multiple reminder lists

## Support

For issues with specific platforms or setups, check:
- [Expo Documentation](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [Expo Router Guide](https://expo.github.io/router)
