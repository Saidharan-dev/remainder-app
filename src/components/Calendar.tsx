import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { getDatesWithDeadlines, formatDate, parseDate } from '../utils/storage';
import { useAppContext } from '../context/AppContext';

interface CalendarProps {
  onDateSelect?: (date: string) => void;
  onDeadlineClick?: (date: string) => void;
  datesWithDeadlines: Set<string>;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const Calendar: React.FC<CalendarProps> = ({ onDateSelect, onDeadlineClick, datesWithDeadlines }) => {
  const { selectedDate, setSelectedDate } = useAppContext();
  const today = formatDate(new Date());

  // Parse the selected date
  const selectedDateObj = parseDate(selectedDate);
  const currentMonth = selectedDateObj.getMonth();
  const currentYear = selectedDateObj.getFullYear();

  // Get the first day of the month and number of days
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Create calendar grid
  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];
    
    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    
    // Days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  }, [currentMonth, currentYear, firstDay, daysInMonth]);

  const handleDatePress = (day: number) => {
    const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateString);
    
    // If the date has a deadline, call the deadline click handler
    const hasDeadline = datesWithDeadlines.has(dateString);
    if (hasDeadline && onDeadlineClick) {
      onDeadlineClick(dateString);
    } else {
      onDateSelect?.(dateString);
    }
  };

  const renderCalendarDay = ({ item, index }: { item: number | null; index: number }) => {
    if (item === null) {
      return <View style={styles.emptyDay} />;
    }

    const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(item).padStart(2, '0')}`;
    const isToday = dateString === today;
    const isSelected = dateString === selectedDate;
    const hasDeadline = datesWithDeadlines.has(dateString);

    return (
      <TouchableOpacity
        style={[
          styles.dayButton,
          isToday && styles.todayButton,
          isSelected && styles.selectedButton,
          hasDeadline && styles.deadlineButton,
        ]}
        onPress={() => handleDatePress(item)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.dayText,
            isToday && styles.todayText,
            isSelected && styles.selectedText,
          ]}
        >
          {item}
        </Text>
        {hasDeadline && <View style={styles.deadlineDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Month and Year */}
      <View style={styles.header}>
        <Text style={styles.monthYear}>
          {MONTHS[currentMonth]} {currentYear}
        </Text>
      </View>

      {/* Weekday labels */}
      <View style={styles.weekdaysRow}>
        {WEEKDAYS.map((day) => (
          <View key={day} style={styles.weekdayCell}>
            <Text style={styles.weekdayText}>{day}</Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <FlatList
        scrollEnabled={false}
        numColumns={7}
        data={calendarDays}
        keyExtractor={(item, index) => `${index}`}
        renderItem={renderCalendarDay}
        columnWrapperStyle={styles.row}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    alignItems: 'center',
    marginBottom: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  monthYear: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2196F3',
  },
  row: {
    justifyContent: 'space-around',
    marginBottom: 6,
  },
  dayButton: {
    width: '14%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    position: 'relative',
  },
  emptyDay: {
    width: '14%',
    aspectRatio: 1,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  todayButton: {
    backgroundColor: '#2196F3',
    borderWidth: 0,
  },
  todayText: {
    color: '#fff',
    fontWeight: '700',
  },
  selectedButton: {
    backgroundColor: '#E3F2FD',
  },
  selectedText: {
    color: '#2196F3',
    fontWeight: '700',
  },
  deadlineButton: {
    backgroundColor: '#FFEBEE',
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  deadlineDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#FF6B6B',
    position: 'absolute',
    bottom: 3,
  },
});
