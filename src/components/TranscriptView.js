import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const TranscriptView = ({
  transcripts = [],
  currentTranscript = '',
  confidence = 0,
  isTranscribing = false,
  scrollViewRef,
}) => {
  const theme = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (isTranscribing && currentTranscript) {
      // Animate in new transcript
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Reset animations
      fadeAnim.setValue(0);
      slideAnim.setValue(20);
    }
  }, [currentTranscript, isTranscribing, fadeAnim, slideAnim]);

  const formatTimestamp = (date) => {
    return new Date(date).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getConfidenceColor = (conf) => {
    if (conf >= 0.9) return theme.colors.success;
    if (conf >= 0.7) return theme.colors.warning;
    return theme.colors.error;
  };

  const renderTranscriptItem = (transcript, index) => (
    <View key={transcript.id || index} style={styles.transcriptItem}>
      <View style={styles.timestampContainer}>
        <Text style={[styles.timestamp, { color: theme.colors.textSecondary }]}>
          {formatTimestamp(transcript.started_at)}
        </Text>
        {transcript.confidence && (
          <View style={[
            styles.confidenceBadge,
            { backgroundColor: getConfidenceColor(transcript.confidence) }
          ]}>
            <Text style={styles.confidenceText}>
              {(transcript.confidence * 100).toFixed(0)}%
            </Text>
          </View>
        )}
      </View>
      
      <Text style={[
        styles.transcriptText,
        { 
          color: theme.colors.text,
          opacity: transcript.is_final ? 1 : 0.8,
          fontStyle: transcript.is_final ? 'normal' : 'italic',
        }
      ]}>
        {transcript.text}
      </Text>
    </View>
  );

  const renderCurrentTranscript = () => {
    if (!currentTranscript || !isTranscribing) return null;

    return (
      <Animated.View
        style={[
          styles.currentTranscriptContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.timestampContainer}>
          <Text style={[styles.timestamp, { color: theme.colors.textSecondary }]}>
            {formatTimestamp(new Date())}
          </Text>
          <View style={[
            styles.confidenceBadge,
            { backgroundColor: getConfidenceColor(confidence) }
          ]}>
            <Text style={styles.confidenceText}>
              {(confidence * 100).toFixed(0)}%
            </Text>
          </View>
          <View style={styles.liveIndicator}>
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
        
        <Text style={[
          styles.transcriptText,
          { 
            color: theme.colors.primary,
            fontStyle: 'italic',
            opacity: 0.8,
          }
        ]}>
          {currentTranscript}
        </Text>
      </Animated.View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={[styles.emptyStateIcon, { color: theme.colors.textLight }]}>
        🎤
      </Text>
      <Text style={[styles.emptyStateText, { color: theme.colors.textSecondary }]}>
        {isTranscribing ? 'Listening...' : 'Start recording to see transcripts'}
      </Text>
      <Text style={[styles.emptyStateSubtext, { color: theme.colors.textLight }]}>
        {isTranscribing ? 'Speak clearly for better accuracy' : 'Tap the microphone button to begin'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        automaticallyAdjustContentInsets={false}
      >
        {transcripts.length === 0 && !currentTranscript ? (
          renderEmptyState()
        ) : (
          <>
            {transcripts.map(renderTranscriptItem)}
            {renderCurrentTranscript()}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 20,
  },
  transcriptItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  currentTranscriptContainer: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  timestampContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  timestamp: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'monospace',
  },
  confidenceBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  confidenceText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  liveIndicator: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  liveText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  transcriptText: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'left',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default TranscriptView;
