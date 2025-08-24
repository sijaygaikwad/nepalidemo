import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'react-native-paper';
import { LinearGradient } from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSession } from '../contexts/SessionContext';
import { useHistory } from '../contexts/HistoryContext';
import { useAudio } from '../contexts/AudioContext';

// Import components
import MicButton from '../components/MicButton';
import SessionCard from '../components/SessionCard';
import AudioVisualizer from '../components/AudioVisualizer';
import StatusIndicator from '../components/StatusIndicator';

const { width, height } = Dimensions.get('window');

const HomeScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { startNewSession, isSessionActive, currentSession } = useSession();
  const { filteredSessions, isLoading } = useHistory();
  const { audioPermission, requestPermissions } = useAudio();

  const [recentSessions, setRecentSessions] = useState([]);

  useEffect(() => {
    // Get recent sessions (last 5)
    setRecentSessions(filteredSessions.slice(0, 5));
  }, [filteredSessions]);

  const handleStartSession = async () => {
    try {
      if (!audioPermission) {
        const granted = await requestPermissions();
        if (!granted) {
          Alert.alert(
            'Permission Required',
            'Microphone permission is required to use speech recognition.',
            [{ text: 'OK' }]
          );
          return;
        }
      }

      const session = await startNewSession();
      if (session) {
        navigation.navigate('Session');
      }
    } catch (error) {
      console.error('Error starting session:', error);
      Alert.alert('Error', 'Failed to start new session. Please try again.');
    }
  };

  const handleViewHistory = () => {
    navigation.navigate('History');
  };

  const handleSessionPress = (session) => {
    // Navigate to session details or smart editor
    navigation.navigate('SmartEditor', { sessionId: session.id });
  };

  const renderWelcomeSection = () => (
    <View style={styles.welcomeSection}>
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.primaryDark]}
        style={styles.welcomeGradient}
      >
        <Text style={styles.welcomeTitle}>नमस्ते!</Text>
        <Text style={styles.welcomeSubtitle}>
          Welcome to Nepali Speech-to-Text
        </Text>
        <Text style={styles.welcomeDescription}>
          Convert your Nepali speech to text with high accuracy and low latency
        </Text>
      </LinearGradient>
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.quickActionsSection}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
        Quick Actions
      </Text>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleStartSession}
          disabled={isSessionActive}
        >
          <View style={styles.actionButtonContent}>
            <Text style={styles.actionButtonIcon}>🎤</Text>
            <Text style={styles.actionButtonText}>Start New Session</Text>
            <Text style={styles.actionButtonSubtext}>
              Begin real-time transcription
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.secondary }]}
          onPress={handleViewHistory}
        >
          <View style={styles.actionButtonContent}>
            <Text style={styles.actionButtonIcon}>📚</Text>
            <Text style={styles.actionButtonText}>View History</Text>
            <Text style={styles.actionButtonSubtext}>
              Browse past sessions
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderRecentSessions = () => (
    <View style={styles.recentSessionsSection}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Recent Sessions
        </Text>
        {recentSessions.length > 0 && (
          <TouchableOpacity onPress={handleViewHistory}>
            <Text style={[styles.viewAllText, { color: theme.colors.primary }]}>
              View All
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading sessions...
          </Text>
        </View>
      ) : recentSessions.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.recentSessionsList}
        >
          {recentSessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onPress={() => handleSessionPress(session)}
              style={styles.recentSessionCard}
            />
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyStateIcon, { color: theme.colors.textLight }]}>
            📝
          </Text>
          <Text style={[styles.emptyStateText, { color: theme.colors.textSecondary }]}>
            No sessions yet
          </Text>
          <Text style={[styles.emptyStateSubtext, { color: theme.colors.textLight }]}>
            Start your first transcription session
          </Text>
        </View>
      )}
    </View>
  );

  const renderStatusSection = () => (
    <View style={styles.statusSection}>
      <StatusIndicator
        isRecording={isSessionActive}
        networkStatus="connected"
        pendingSync={false}
      />
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderWelcomeSection()}
        {renderQuickActions()}
        {renderRecentSessions()}
        {renderStatusSection()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  welcomeSection: {
    marginBottom: 24,
  },
  welcomeGradient: {
    padding: 24,
    borderRadius: 16,
    marginHorizontal: 16,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 18,
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
    opacity: 0.9,
  },
  welcomeDescription: {
    fontSize: 14,
    color: 'white',
    textAlign: 'center',
    opacity: 0.8,
    lineHeight: 20,
  },
  quickActionsSection: {
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  actionButtons: {
    gap: 12,
  },
  actionButton: {
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionButtonContent: {
    alignItems: 'center',
  },
  actionButtonIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
  },
  actionButtonSubtext: {
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
    textAlign: 'center',
  },
  recentSessionsSection: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '500',
  },
  recentSessionsList: {
    paddingRight: 16,
  },
  recentSessionCard: {
    width: width * 0.7,
    marginRight: 12,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  emptyStateSubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
  statusSection: {
    paddingHorizontal: 16,
  },
});

export default HomeScreen;
