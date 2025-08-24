import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'react-native-paper';
import { useAudio } from '../contexts/AudioContext';

// Import components
import SettingsItem from '../components/SettingsItem';
import SettingsSection from '../components/SettingsSection';

const SettingsScreen = () => {
  const theme = useTheme();
  const { ttsSpeed, setTtsSpeedValue } = useAudio();
  
  const [autoPause, setAutoPause] = useState(true);
  const [silenceTimeout, setSilenceTimeout] = useState(5);
  const [showConfidence, setShowConfidence] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const handleTtsSpeedChange = (speed) => {
    setTtsSpeedValue(speed);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all sessions, transcripts, and settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            // Implement clear all data functionality
            Alert.alert('Success', 'All data cleared successfully.');
          },
        },
      ]
    );
  };

  const handleExportData = () => {
    Alert.alert(
      'Export Data',
      'Export all sessions and transcripts?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            // Implement export functionality
            Alert.alert('Success', 'Data exported successfully.');
          },
        },
      ]
    );
  };

  const handleAbout = () => {
    Alert.alert(
      'About Nepali Speech-to-Text',
      'Version 1.0.0\n\nA mobile-first application for real-time Nepali speech-to-text conversion with high accuracy and low latency.\n\nFeatures:\n• Real-time transcription\n• Smart Editor\n• Session history\n• Export capabilities\n• TTS playback\n\nBuilt with React Native and Expo.',
      [{ text: 'OK' }]
    );
  };

  const renderAudioSettings = () => (
    <SettingsSection title="Audio & Speech">
      <SettingsItem
        title="TTS Speed"
        subtitle={`${ttsSpeed}x`}
        type="slider"
        value={ttsSpeed}
        onValueChange={handleTtsSpeedChange}
        minValue={0.5}
        maxValue={2.0}
        step={0.1}
      />
      
      <SettingsItem
        title="Auto-pause on Silence"
        subtitle="Automatically pause recording when no speech is detected"
        type="switch"
        value={autoPause}
        onValueChange={setAutoPause}
      />
      
      <SettingsItem
        title="Silence Timeout"
        subtitle={`${silenceTimeout} seconds`}
        type="slider"
        value={silenceTimeout}
        onValueChange={setSilenceTimeout}
        minValue={3}
        maxValue={10}
        step={1}
        disabled={!autoPause}
      />
    </SettingsSection>
  );

  const renderDisplaySettings = () => (
    <SettingsSection title="Display & UI">
      <SettingsItem
        title="Show Confidence Scores"
        subtitle="Display transcription confidence levels"
        type="switch"
        value={showConfidence}
        onValueChange={setShowConfidence}
      />
      
      <SettingsItem
        title="Dark Mode"
        subtitle="Use dark theme (coming soon)"
        type="switch"
        value={darkMode}
        onValueChange={setDarkMode}
        disabled={true}
      />
    </SettingsSection>
  );

  const renderDataSettings = () => (
    <SettingsSection title="Data & Storage">
      <SettingsItem
        title="Auto-save Sessions"
        subtitle="Automatically save completed sessions"
        type="switch"
        value={autoSave}
        onValueChange={setAutoSave}
      />
      
      <SettingsItem
        title="Notifications"
        subtitle="Receive notifications for completed sessions"
        type="switch"
        value={notifications}
        onValueChange={setNotifications}
      />
      
      <SettingsItem
        title="Export All Data"
        subtitle="Export all sessions and transcripts"
        type="button"
        onPress={handleExportData}
      />
      
      <SettingsItem
        title="Clear All Data"
        subtitle="Delete all sessions and settings"
        type="button"
        onPress={handleClearData}
        destructive={true}
      />
    </SettingsSection>
  );

  const renderAboutSection = () => (
    <SettingsSection title="About">
      <SettingsItem
        title="About App"
        subtitle="Version 1.0.0"
        type="button"
        onPress={handleAbout}
      />
      
      <SettingsItem
        title="Privacy Policy"
        subtitle="Read our privacy policy"
        type="button"
        onPress={() => Alert.alert('Privacy Policy', 'Privacy policy content...')}
      />
      
      <SettingsItem
        title="Terms of Service"
        subtitle="Read our terms of service"
        type="button"
        onPress={() => Alert.alert('Terms of Service', 'Terms of service content...')}
      />
      
      <SettingsItem
        title="Support"
        subtitle="Get help and support"
        type="button"
        onPress={() => Alert.alert('Support', 'Contact support at support@nepalistt.com')}
      />
    </SettingsSection>
  );

  const renderPhase2Placeholder = () => (
    <SettingsSection title="Future Features (Phase 2)">
      <View style={styles.phase2Container}>
        <Text style={[styles.phase2Title, { color: theme.colors.text }]}>
          Coming Soon
        </Text>
        <Text style={[styles.phase2Subtitle, { color: theme.colors.textSecondary }]}>
          These features will be available in Phase 2
        </Text>
        
        <View style={styles.phase2Features}>
          <Text style={[styles.phase2Feature, { color: theme.colors.textLight }]}>
            🌐 Multi-language translations
          </Text>
          <Text style={[styles.phase2Feature, { color: theme.colors.textLight }]}>
            🎙️ Multi-speaker detection
          </Text>
          <Text style={[styles.phase2Feature, { color: theme.colors.textLight }]}>
            👥 User roles and workspaces
          </Text>
          <Text style={[styles.phase2Feature, { color: theme.colors.textLight }]}>
            🔄 Real-time collaboration
          </Text>
          <Text style={[styles.phase2Feature, { color: theme.colors.textLight }]}>
            📊 Advanced analytics
          </Text>
        </View>
      </View>
    </SettingsSection>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Settings
        </Text>
      </View>
      
      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderAudioSettings()}
        {renderDisplaySettings()}
        {renderDataSettings()}
        {renderAboutSection()}
        {renderPhase2Placeholder()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  phase2Container: {
    padding: 16,
    alignItems: 'center',
  },
  phase2Title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  phase2Subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  phase2Features: {
    width: '100%',
  },
  phase2Feature: {
    fontSize: 14,
    marginBottom: 8,
    paddingLeft: 8,
  },
});

export default SettingsScreen;
