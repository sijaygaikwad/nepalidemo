import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const SessionCard = ({ session, onPress, onLongPress, style }) => {
  const theme = useTheme();

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0s';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    }
    return `${secs}s`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return theme.colors.primary;
      case 'completed':
        return theme.colors.success;
      case 'paused':
        return theme.colors.warning;
      default:
        return theme.colors.textLight;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return '🔴';
      case 'completed':
        return '✅';
      case 'paused':
        return '⏸️';
      default:
        return '📝';
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { 
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        style,
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.statusContainer}>
          <Text style={styles.statusIcon}>
            {getStatusIcon(session.status)}
          </Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(session.status) }
          ]}>
            <Text style={styles.statusText}>
              {session.status}
            </Text>
          </View>
        </View>
        
        <Text style={[styles.sessionId, { color: theme.colors.textSecondary }]}>
          {session.id.substring(0, 8)}...
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.infoRow}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            Started:
          </Text>
          <Text style={[styles.value, { color: theme.colors.text }]}>
            {formatDate(session.started_at)} at {formatTime(session.started_at)}
          </Text>
        </View>

        {session.ended_at && (
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              Ended:
            </Text>
            <Text style={[styles.value, { color: theme.colors.text }]}>
              {formatDate(session.ended_at)} at {formatTime(session.ended_at)}
            </Text>
          </View>
        )}

        <View style={styles.infoRow}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            Duration:
          </Text>
          <Text style={[styles.value, { color: theme.colors.text }]}>
            {formatDuration(session.duration)}
          </Text>
        </View>

        {session.transcript_count !== undefined && (
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              Transcripts:
            </Text>
            <Text style={[styles.value, { color: theme.colors.text }]}>
              {session.transcript_count}
            </Text>
          </View>
        )}

        {session.device && (
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              Device:
            </Text>
            <Text style={[styles.value, { color: theme.colors.text }]}>
              {session.device}
            </Text>
          </View>
        )}

        {session.notes && (
          <View style={styles.notesContainer}>
            <Text style={[styles.notesLabel, { color: theme.colors.textSecondary }]}>
              Notes:
            </Text>
            <Text style={[styles.notesText, { color: theme.colors.text }]}>
              {session.notes}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={[styles.tapHint, { color: theme.colors.textLight }]}>
          Tap to open • Long press for options
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusIcon: {
    fontSize: 16,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  sessionId: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
  content: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    fontWeight: '400',
  },
  notesContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  footer: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  tapHint: {
    fontSize: 12,
    textAlign: 'center',
  },
});

export default SessionCard;
