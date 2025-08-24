import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Alert, Platform } from 'react-native';
import { useTheme } from 'react-native-paper';

const AudioContext = createContext();

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
};

export const AudioProvider = ({ children }) => {
  const theme = useTheme();
  const [recording, setRecording] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [audioPermission, setAudioPermission] = useState(false);
  const [speechPermission, setSpeechPermission] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ttsSpeed, setTtsSpeed] = useState(1.0);
  
  const recordingRef = useRef(null);
  const audioLevelInterval = useRef(null);

  // Request permissions on mount
  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      // Request audio recording permission
      const { status: audioStatus } = await Audio.requestPermissionsAsync();
      setAudioPermission(audioStatus === 'granted');

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      // Speech permission is handled by expo-speech automatically
      setSpeechPermission(true);
    } catch (error) {
      console.error('Error requesting permissions:', error);
      Alert.alert('Permission Error', 'Please grant microphone permissions to use speech recognition.');
    }
  };

  const startRecording = async () => {
    try {
      if (!audioPermission) {
        await requestPermissions();
        return;
      }

      console.log('Starting recording...');
      
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
        onRecordingStatusUpdate,
        100 // Update every 100ms
      );

      setRecording(newRecording);
      setIsRecording(true);
      setIsListening(true);
      recordingRef.current = newRecording;

      // Start audio level monitoring
      startAudioLevelMonitoring();

    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Recording Error', 'Failed to start recording. Please try again.');
    }
  };

  const stopRecording = async () => {
    try {
      if (!recording) return;

      console.log('Stopping recording...');
      
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      
      setRecording(null);
      setIsRecording(false);
      setIsListening(false);
      recordingRef.current = null;

      // Stop audio level monitoring
      stopAudioLevelMonitoring();

      return uri;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Recording Error', 'Failed to stop recording.');
    }
  };

  const onRecordingStatusUpdate = (status) => {
    if (status.isRecording) {
      // Calculate audio level (0-1)
      const level = status.metering ? status.metering / 100 : 0;
      setAudioLevel(Math.max(0, Math.min(1, level)));
    }
  };

  const startAudioLevelMonitoring = () => {
    audioLevelInterval.current = setInterval(() => {
      if (recordingRef.current) {
        recordingRef.current.getStatusAsync().then(status => {
          if (status.isRecording) {
            const level = status.metering ? status.metering / 100 : 0;
            setAudioLevel(Math.max(0, Math.min(1, level)));
          }
        });
      }
    }, 100);
  };

  const stopAudioLevelMonitoring = () => {
    if (audioLevelInterval.current) {
      clearInterval(audioLevelInterval.current);
      audioLevelInterval.current = null;
    }
    setAudioLevel(0);
  };

  const speakText = async (text, options = {}) => {
    try {
      if (!text || text.trim() === '') return;

      const defaultOptions = {
        language: 'ne-NP', // Nepali
        pitch: 1.0,
        rate: ttsSpeed,
        volume: 1.0,
        onStart: () => setIsPlaying(true),
        onDone: () => setIsPlaying(false),
        onError: (error) => {
          console.error('TTS Error:', error);
          setIsPlaying(false);
        },
      };

      const finalOptions = { ...defaultOptions, ...options };
      
      await Speech.speak(text, finalOptions);
    } catch (error) {
      console.error('TTS Error:', error);
      setIsPlaying(false);
    }
  };

  const stopSpeaking = async () => {
    try {
      await Speech.stop();
      setIsPlaying(false);
    } catch (error) {
      console.error('Error stopping TTS:', error);
    }
  };

  const pauseSpeaking = async () => {
    try {
      await Speech.pause();
    } catch (error) {
      console.error('Error pausing TTS:', error);
    }
  };

  const resumeSpeaking = async () => {
    try {
      await Speech.resume();
    } catch (error) {
      console.error('Error resuming TTS:', error);
    }
  };

  const setTtsSpeedValue = (speed) => {
    setTtsSpeed(Math.max(0.5, Math.min(2.0, speed)));
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recording) {
        recording.stopAndUnloadAsync();
      }
      stopAudioLevelMonitoring();
      Speech.stop();
    };
  }, []);

  const value = {
    // Recording state
    isRecording,
    isListening,
    audioLevel,
    audioPermission,
    speechPermission,
    
    // Recording functions
    startRecording,
    stopRecording,
    
    // TTS state
    isPlaying,
    ttsSpeed,
    
    // TTS functions
    speakText,
    stopSpeaking,
    pauseSpeaking,
    resumeSpeaking,
    setTtsSpeedValue,
    
    // Utility functions
    requestPermissions,
  };

  return (
    <AudioContext.Provider value={value}>
      {children}
    </AudioContext.Provider>
  );
};
