import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Deadline } from '../utils/storage';

interface DeadlinePreviewProps {
  deadline: Deadline | null;
  onClose: () => void;
}

export const DeadlinePreview: React.FC<DeadlinePreviewProps> = ({ deadline, onClose }) => {
  if (!deadline) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Ionicons name="alert-circle" size={24} color="#F44336" />
          <Text style={styles.title}>{deadline.title}</Text>
        </View>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={24} color="#999" />
        </TouchableOpacity>
      </View>

      <Text style={styles.description}>{deadline.description}</Text>

      <View style={styles.dateContainer}>
        <Ionicons name="calendar" size={16} color="#2196F3" />
        <Text style={styles.dateText}>{deadline.date}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFEBEE',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#C62828',
    marginLeft: 8,
    flex: 1,
  },
  description: {
    fontSize: 14,
    color: '#555',
    marginBottom: 12,
    lineHeight: 20,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    color: '#2196F3',
    marginLeft: 6,
    fontWeight: '500',
  },
});
