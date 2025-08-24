import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const StatusIndicator = ({ 
  isRecording, 
  networkStatus = 'connected', 
  pendingSync = false 
}) => {
  const theme = useTheme();

  const getStatusColor = () => {
    if (networkStatus === 'disconnected') return theme.colors.error;
    if (pendingSync) return theme.colors.warning;
    if (isRecording) return theme.colors.primary;
    return theme.colors.success;
  };

  const getStatusText = () => {
    if (networkStatus === 'disconnected') return 'Offline';
    if (pendingSync) return 'Pending Sync';
    if (isRecording) return 'Recording';
    return 'Ready';
  };

  const getStatusIcon = () => {
    if (networkStatus === 'disconnected') return '📡';
    if (pendingSync) return '⏳';
    if (isRecording) return '🔴';
    return '✅';
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
        <Text style={[styles.statusText, { color: getStatusColor() }]}>
          {getStatusIcon()} {getStatusText()}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
});

export default StatusIndicator;
