import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Deadline } from '../utils/storage';

interface DeadlineListProps {
  deadlines: Deadline[];
  onAddDeadline: () => void;
  onDeleteDeadline: (id: string) => void;
}

export const DeadlineList: React.FC<DeadlineListProps> = ({
  deadlines,
  onAddDeadline,
  onDeleteDeadline,
}) => {
  // Sort deadlines by date
  const sortedDeadlines = [...deadlines].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Group deadlines by date
  const groupedDeadlines = sortedDeadlines.reduce((groups, deadline) => {
    const date = deadline.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(deadline);
    return groups;
  }, {} as Record<string, Deadline[]>);

  const renderDeadline = ({ item }: { item: Deadline }) => (
    <View style={styles.deadlineItem}>
      <View style={styles.deadlineContent}>
        <View style={styles.titleContainer}>
          <Ionicons name="alert-circle" size={20} color="#F44336" />
          <Text style={styles.deadlineTitle}>{item.title}</Text>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => onDeleteDeadline(item.id)}
      >
        <Ionicons name="trash" size={18} color="#F44336" />
      </TouchableOpacity>
    </View>
  );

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
        <Text style={styles.title}>Deadlines</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={onAddDeadline}
        >
          <Ionicons name="add-circle" size={28} color="#2196F3" />
        </TouchableOpacity>
      </View>

      {dates.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-clear-outline" size={48} color="#CCC" />
          <Text style={styles.emptyText}>No deadlines yet</Text>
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
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  addButton: {
    padding: 4,
  },
  dateGroup: {
    marginBottom: 16,
  },
  dateHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
    marginBottom: 8,
  },
  deadlineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  deadlineContent: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  deadlineTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  description: {
    fontSize: 13,
    color: '#666',
    marginLeft: 28,
    lineHeight: 18,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
  },
  separator: {
    height: 1,
    backgroundColor: '#EEE',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: '#999',
  },
});
