import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Deadline } from '../utils/storage';
import { getTimeUntilDeadline } from '../utils/notifications';

interface DeadlineListProps {
  deadlines: Deadline[];
  onAddDeadline: () => void;
  onDeleteDeadline: (id: string) => void;
}

const getUrgencyColor = (deadline: Deadline): string => {
  const now = new Date();
  const deadlineDateTime = new Date(deadline.date + 'T' + deadline.time);
  const timeDifference = deadlineDateTime.getTime() - now.getTime();
  const minutesUntilDeadline = Math.floor(timeDifference / (1000 * 60));

  if (minutesUntilDeadline < 0) return '#FF6B6B'; // Overdue - Red
  if (minutesUntilDeadline <= 30) return '#FF9800'; // Critical - Orange
  if (minutesUntilDeadline <= 120) return '#FFC107'; // Urgent - Yellow
  return '#4CAF50'; // Normal - Green
};

const getUrgencyIcon = (deadline: Deadline): string => {
  const now = new Date();
  const deadlineDateTime = new Date(deadline.date + 'T' + deadline.time);
  const timeDifference = deadlineDateTime.getTime() - now.getTime();
  const minutesUntilDeadline = Math.floor(timeDifference / (1000 * 60));

  if (minutesUntilDeadline < 0) return 'alert-circle'; // Overdue
  if (minutesUntilDeadline <= 30) return 'alert'; // Critical
  if (minutesUntilDeadline <= 120) return 'time'; // Urgent
  return 'calendar'; // Normal
};

export const DeadlineList: React.FC<DeadlineListProps> = ({
  deadlines,
  onAddDeadline,
  onDeleteDeadline,
}) => {
  // Sort deadlines by date, then by time
  const sortedDeadlines = [...deadlines].sort((a, b) => {
    const dateA = new Date(a.date + 'T' + a.time).getTime();
    const dateB = new Date(b.date + 'T' + b.time).getTime();
    return dateA - dateB;
  });

  // Group deadlines by date
  const groupedDeadlines = sortedDeadlines.reduce((groups, deadline) => {
    const date = deadline.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(deadline);
    return groups;
  }, {} as Record<string, Deadline[]>);

  const renderDeadline = ({ item }: { item: Deadline }) => {
    const urgencyColor = getUrgencyColor(item);
    const urgencyIcon = getUrgencyIcon(item);
    const timeRemaining = getTimeUntilDeadline(item);

    return (
      <View style={[styles.deadlineItem, { borderLeftColor: urgencyColor }]}>
        <View style={[styles.iconContainer, { backgroundColor: urgencyColor + '20' }]}>
          <Ionicons name={urgencyIcon as any} size={18} color={urgencyColor} />
        </View>
        <View style={styles.deadlineContent}>
          <View style={styles.titleTimeRow}>
            <Text style={styles.deadlineTitle} numberOfLines={1}>{item.title}</Text>
            <View style={styles.timeBadge}>
              <Ionicons name="time" size={12} color="#2196F3" />
              <Text style={styles.timeText}>{item.time}</Text>
            </View>
          </View>
          {item.description ? (
            <Text style={styles.description} numberOfLines={1}>
              {item.description}
            </Text>
          ) : null}
          <Text style={[styles.timeRemaining, { color: urgencyColor }]}>
            {timeRemaining}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDeleteDeadline(item.id)}
        >
          <Ionicons name="trash-outline" size={18} color="#999" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderDateGroup = ({ item: date }: { item: string }) => (
    <View key={date} style={styles.dateGroup}>
      <Text style={styles.dateHeader}>{date}</Text>
      <FlatList
        scrollEnabled={false}
        data={groupedDeadlines[date]}
        renderItem={renderDeadline}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );

  const dates = Object.keys(groupedDeadlines);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Deadlines</Text>
          <Text style={styles.subtitle}>{dates.length} deadline{dates.length !== 1 ? 's' : ''}</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={onAddDeadline}
        >
          <Ionicons name="add-circle" size={28} color="#2196F3" />
        </TouchableOpacity>
      </View>

      {dates.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-clear-outline" size={56} color="#DDD" />
          <Text style={styles.emptyText}>No deadlines yet</Text>
          <Text style={styles.emptySubtext}>Add one to get started</Text>
        </View>
      ) : (
        <FlatList
          scrollEnabled={false}
          data={dates}
          renderItem={renderDateGroup}
          keyExtractor={(date) => date}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  subtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  addButton: {
    padding: 6,
  },
  dateGroup: {
    marginBottom: 16,
  },
  dateHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2196F3',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  deadlineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
    borderRadius: 8,
    backgroundColor: '#FAFAFA',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deadlineContent: {
    flex: 1,
  },
  titleTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: 8,
  },
  deadlineTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
    whiteSpace: 'nowrap',
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2196F3',
  },
  description: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
    lineHeight: 18,
  },
  timeRemaining: {
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 8,
    marginLeft: 4,
  },
  separator: {
    height: 1,
    backgroundColor: '#EEE',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
  },
  emptySubtext: {
    marginTop: 4,
    fontSize: 13,
    color: '#BBB',
  },
});
