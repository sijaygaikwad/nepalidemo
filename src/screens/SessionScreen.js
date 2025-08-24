import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useSession } from '../contexts/SessionContext';
import { useAudio } from '../contexts/AudioContext';

// Import components
import MicButton from '../components/MicButton';
import AudioVisualizer from '../components/AudioVisualizer';
import TranscriptView from '../components/TranscriptView';
import SessionTimer from '../components/SessionTimer';
import TTSControls from '../components/TTSControls';
import StatusIndicator from '../components/StatusIndicator';

const { width, height } = Dimensions.get('window');

const SessionScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const {
    currentSession,
    isSessionActive,
    sessionDuration,
    transcripts,
    currentTranscript,
    isTranscribing,
    transcriptionConfidence,
    networkStatus,
    pendingSync,
    startTranscription,
    stopTranscription,
    endSession,
    speakLastTranscript,
    formatSessionDuration,
  } = useSession();
  const { audioLevel, isPlaying, speakText, stopSpeaking } = useAudio();

  const [showSmartEditor, setShowSmartEditor] = useState(false);
  const scrollViewRef = useRef(null);

  useEffect(() => {
    if (!isSessionActive) {
      navigation.goBack();
    }
  }, [isSessionActive, navigation]);

  const handleMicPress = async () => {
    try {
      if (isTranscribing) {
        await stopTranscription();
      } else {
        await startTranscription();
      }
    } catch (error) {
      console.error('Error toggling transcription:', error);
      Alert.alert('Error', 'Failed to toggle transcription.');
    }
  };

  const handleEndSession = async () => {
    try {
      Alert.alert(
        'End Session',
        'Are you sure you want to end this session?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'End Session',
            style: 'destructive',
            onPress: async () => {
              if (isTranscribing) {
                await stopTranscription();
              }
              await endSession();
              navigation.goBack();
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error ending session:', error);
      Alert.alert('Error', 'Failed to end session.');
    }
  };

  const handleSaveSession = async () => {
    try {
      if (isTranscribing) {
        await stopTranscription();
      }
      
      // Session is automatically saved, just show confirmation
      Alert.alert('Success', 'Session saved successfully!');
    } catch (error) {
      console.error('Error saving session:', error);
      Alert.alert('Error', 'Failed to save session.');
    }
  };

  const handleOpenSmartEditor = () => {
    if (transcripts.length === 0) {
      Alert.alert('No Content', 'No transcripts available to edit.');
      return;
    }
    setShowSmartEditor(true);
    navigation.navigate('SmartEditor', { 
      sessionId: currentSession?.id,
      transcripts: transcripts 
    });
  };

  const handleSpeakLast = async () => {
    if (transcripts.length > 0) {
      await speakLastTranscript();
    } else if (currentTranscript.trim()) {
      await speakText(currentTranscript);
    } else {
      Alert.alert('No Content', 'No text available to speak.');
    }
  };

  const renderHeader = () => (
    <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.headerTop}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.backButtonText, { color: theme.colors.primary }]}>
            ← Back
          </Text>
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <Text style={[styles.sessionTitle, { color: theme.colors.text }]}>
            Live Session
          </Text>
          <SessionTimer duration={sessionDuration} formatDuration={formatSessionDuration} />
        </View>
        
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: theme.colors.secondary }]}
            onPress={handleSaveSession}
          >
            <Text style={styles.headerButtonText}>Save</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: theme.colors.error }]}
            onPress={handleEndSession}
          >
            <Text style={styles.headerButtonText}>End</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <StatusIndicator
        isRecording={isTranscribing}
        networkStatus={networkStatus}
        pendingSync={pendingSync}
      />
    </View>
  );

  const renderTranscriptSection = () => (
    <View style={styles.transcriptSection}>
      <View style={styles.transcriptHeader}>
        <Text style={[styles.transcriptTitle, { color: theme.colors.text }]}>
          Live Transcript
        </Text>
        {transcripts.length > 0 && (
          <TouchableOpacity
            style={[styles.smartEditorButton, { backgroundColor: theme.colors.accent }]}
            onPress={handleOpenSmartEditor}
          >
            <Text style={styles.smartEditorButtonText}>Smart Editor</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <TranscriptView
        transcripts={transcripts}
        currentTranscript={currentTranscript}
        confidence={transcriptionConfidence}
        isTranscribing={isTranscribing}
        scrollViewRef={scrollViewRef}
      />
    </View>
  );

  const renderAudioVisualizer = () => (
    <View style={styles.visualizerSection}>
      <AudioVisualizer
        audioLevel={audioLevel}
        isActive={isTranscribing}
        style={styles.visualizer}
      />
    </View>
  );

  const renderControls = () => (
    <View style={[styles.controlsSection, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.controlsTop}>
        <TTSControls
          isPlaying={isPlaying}
          onSpeak={handleSpeakLast}
          onStop={stopSpeaking}
          disabled={transcripts.length === 0 && !currentTranscript.trim()}
        />
      </View>
      
      <View style={styles.micSection}>
        <MicButton
          isRecording={isTranscribing}
          onPress={handleMicPress}
          size="large"
          style={styles.micButton}
        />
        <Text style={[styles.micLabel, { color: theme.colors.textSecondary }]}>
          {isTranscribing ? 'Tap to Stop' : 'Tap to Start'}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {renderHeader()}
        
        <View style={styles.content}>
          {renderTranscriptSection()}
          {renderAudioVisualizer()}
        </View>
        
        {renderControls()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
  },
  sessionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  headerButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  transcriptSection: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  transcriptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  transcriptTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  smartEditorButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  smartEditorButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  visualizerSection: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  visualizer: {
    height: 60,
  },
  controlsSection: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  controlsTop: {
    alignItems: 'center',
    marginBottom: 20,
  },
  micSection: {
    alignItems: 'center',
  },
  micButton: {
    marginBottom: 8,
  },
  micLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default SessionScreen;
