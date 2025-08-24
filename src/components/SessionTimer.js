import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';

const SessionTimer = ({ duration, formatDuration }) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.timerText, { color: theme.colors.textSecondary }]}>
        {formatDuration ? formatDuration(duration) : formatTime(duration)}
      </Text>
    </View>
  );
};

const formatTime = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  timerText: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'monospace',
  },
});

export default SessionTimer;
