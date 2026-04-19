import { Alert } from 'react-native';
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { Deadline, getDeadlines, saveDeadlines } from './storage';

const DEADLINE_CHECK_TASK = 'deadline-check-task';

// Define the background task
TaskManager.defineTask(DEADLINE_CHECK_TASK, async () => {
  try {
    const deadlines = await getDeadlines();
    await checkAndNotifyDeadlines(deadlines);
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch (err) {
    console.error('Background task error:', err);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export const initializeNotifications = async () => {
  try {
    // Check if task is already registered
    const isRegistered = await TaskManager.isTaskRegisteredAsync(DEADLINE_CHECK_TASK);
    
    if (!isRegistered) {
      // Register background fetch task
      await BackgroundFetch.registerTaskAsync(DEADLINE_CHECK_TASK, {
        minimumInterval: 60, // Check every 1 minute (minimum is 60 seconds)
        stopOnTerminate: false,
        startOnBoot: true,
      });
      console.log('Background task registered');
    }
    return true;
  } catch (err) {
    console.error('Failed to register background task:', err);
    return false;
  }
};

export const checkAndNotifyDeadlines = async (deadlines: Deadline[]) => {
  const now = new Date();
  let deadlineUpdated = false;

  for (const deadline of deadlines) {
    if (deadline.notified) {
      continue;
    }

    const deadlineDate = new Date(deadline.date + 'T' + deadline.time);
    const timeDifference = deadlineDate.getTime() - now.getTime();
    const minutesUntilDeadline = Math.floor(timeDifference / (1000 * 60));

    // Send notification if within 30 minutes
    if (minutesUntilDeadline >= 0 && minutesUntilDeadline <= 30) {
      deadline.notified = true;
      deadlineUpdated = true;
      
      let message = '';
      if (minutesUntilDeadline === 0) {
        message = `${deadline.title} is due NOW!`;
      } else if (minutesUntilDeadline === 1) {
        message = `${deadline.title} is due in 1 minute!`;
      } else {
        message = `${deadline.title} is due in ${minutesUntilDeadline} minutes!`;
      }
      
      // Show alert notification
      Alert.alert(
        '⏰ Deadline Reminder',
        message + (deadline.description ? `\n\n${deadline.description}` : ''),
        [{ text: 'OK', onPress: () => {} }],
        { cancelable: true }
      );
      
      console.log(`Deadline notification: ${deadline.title} in ${minutesUntilDeadline} minutes!`);
    }
  }

  if (deadlineUpdated) {
    await saveDeadlines(deadlines);
  }
};

export const getTimeUntilDeadline = (deadline: Deadline): string => {
  const now = new Date();
  const deadlineDateTime = new Date(deadline.date + 'T' + deadline.time);
  const timeDifference = deadlineDateTime.getTime() - now.getTime();

  if (timeDifference < 0) {
    return 'Overdue';
  }

  const days = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60));

  if (days > 0) {
    return `${days}d ${hours}h`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    return `${minutes}m`;
  } else {
    return 'Now';
  }
};
