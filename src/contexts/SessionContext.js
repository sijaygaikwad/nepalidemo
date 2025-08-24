import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import { useAudio } from './AudioContext';
import { useHistory } from './HistoryContext';

const SessionContext = createContext();

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};

export const SessionProvider = ({ children }) => {
  const { startRecording, stopRecording, speakText } = useAudio();
  const { saveSession, saveUtterance } = useHistory();
  
  const [currentSession, setCurrentSession] = useState(null);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [transcripts, setTranscripts] = useState([]);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionConfidence, setTranscriptionConfidence] = useState(0);
  const [networkStatus, setNetworkStatus] = useState('connected');
  const [pendingSync, setPendingSync] = useState(false);
  
  const sessionTimerRef = useRef(null);
  const transcriptionTimeoutRef = useRef(null);
  const silenceTimeoutRef = useRef(null);

  // Mock ASR service (replace with actual API integration)
  const mockASRService = {
    transcribe: async (audioData) => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
      
      // Mock Nepali transcriptions
      const mockTranscripts = [
        'नमस्ते, म तपाईंको सहायता गर्न चाहन्छु।',
        'यो एउटा परीक्षण संदेश हो।',
        'म नेपाली बोल्छु र अंग्रेजी पनि बुझ्छु।',
        'यो receipt मा order गर्नुहोस्।',
        'धन्यवाद, तपाईंको सहायताको लागि।',
        'म तपाईंको नाम सुन्न चाहन्छु।',
        'यो कति पर्छ?',
        'मलाई थाहा छैन।',
        'कृपया दोहोर्याउनुहोस्।',
        'यो राम्रो छ।'
      ];
      
      const randomTranscript = mockTranscripts[Math.floor(Math.random() * mockTranscripts.length)];
      const confidence = 0.7 + Math.random() * 0.3; // 0.7-1.0
      
      return {
        text: randomTranscript,
        confidence,
        isFinal: Math.random() > 0.3, // 70% chance of being final
        timestamp: Date.now()
      };
    }
  };

  const startNewSession = async () => {
    try {
      const sessionId = `session_${Date.now()}`;
      const startTime = new Date();
      
      const session = {
        id: sessionId,
        started_at: startTime,
        device: 'mobile',
        notes: '',
        status: 'active'
      };

      setCurrentSession(session);
      setIsSessionActive(true);
      setSessionStartTime(startTime);
      setSessionDuration(0);
      setTranscripts([]);
      setCurrentTranscript('');
      setIsTranscribing(false);
      setTranscriptionConfidence(0);
      setNetworkStatus('connected');
      setPendingSync(false);

      // Save session to history
      await saveSession(session);

      // Start session timer
      startSessionTimer();

      return session;
    } catch (error) {
      console.error('Error starting new session:', error);
      Alert.alert('Session Error', 'Failed to start new session.');
    }
  };

  const endSession = async () => {
    try {
      if (!currentSession) return;

      // Stop recording if active
      if (isTranscribing) {
        await stopTranscription();
      }

      // Clear timers
      stopSessionTimer();
      clearTranscriptionTimeout();
      clearSilenceTimeout();

      // Save final session data
      const endTime = new Date();
      const finalSession = {
        ...currentSession,
        ended_at: endTime,
        duration: sessionDuration,
        status: 'completed',
        transcript_count: transcripts.length
      };

      await saveSession(finalSession);

      // Reset state
      setCurrentSession(null);
      setIsSessionActive(false);
      setSessionStartTime(null);
      setSessionDuration(0);
      setTranscripts([]);
      setCurrentTranscript('');
      setIsTranscribing(false);
      setTranscriptionConfidence(0);

      return finalSession;
    } catch (error) {
      console.error('Error ending session:', error);
      Alert.alert('Session Error', 'Failed to end session.');
    }
  };

  const startTranscription = async () => {
    try {
      if (!isSessionActive || isTranscribing) return;

      setIsTranscribing(true);
      setCurrentTranscript('');
      setTranscriptionConfidence(0);

      // Start recording
      await startRecording();

      // Start transcription processing
      processTranscription();

      // Set silence timeout
      startSilenceTimeout();

    } catch (error) {
      console.error('Error starting transcription:', error);
      setIsTranscribing(false);
      Alert.alert('Transcription Error', 'Failed to start transcription.');
    }
  };

  const stopTranscription = async () => {
    try {
      if (!isTranscribing) return;

      setIsTranscribing(false);
      
      // Stop recording
      const audioUri = await stopRecording();
      
      // Clear timeouts
      clearTranscriptionTimeout();
      clearSilenceTimeout();

      // Save final transcript if exists
      if (currentTranscript.trim()) {
        await saveFinalTranscript(currentTranscript, transcriptionConfidence);
      }

      setCurrentTranscript('');
      setTranscriptionConfidence(0);

    } catch (error) {
      console.error('Error stopping transcription:', error);
    }
  };

  const processTranscription = async () => {
    if (!isTranscribing) return;

    try {
      // Simulate real-time transcription
      const result = await mockASRService.transcribe();
      
      if (result.isFinal) {
        // Final transcript
        await saveFinalTranscript(result.text, result.confidence);
        setCurrentTranscript('');
        setTranscriptionConfidence(0);
      } else {
        // Partial transcript
        setCurrentTranscript(result.text);
        setTranscriptionConfidence(result.confidence);
      }

      // Continue processing if still transcribing
      if (isTranscribing) {
        transcriptionTimeoutRef.current = setTimeout(processTranscription, 2000);
      }

    } catch (error) {
      console.error('Transcription processing error:', error);
      setNetworkStatus('disconnected');
      setPendingSync(true);
      
      // Retry after delay
      if (isTranscribing) {
        transcriptionTimeoutRef.current = setTimeout(processTranscription, 5000);
      }
    }
  };

  const saveFinalTranscript = async (text, confidence) => {
    try {
      const utterance = {
        id: `utterance_${Date.now()}`,
        session_id: currentSession.id,
        started_at: new Date(Date.now() - 2000), // Approximate start time
        ended_at: new Date(),
        text: text.trim(),
        is_final: true,
        confidence,
        timestamp: Date.now()
      };

      // Add to local state
      setTranscripts(prev => [...prev, utterance]);

      // Save to history
      await saveUtterance(utterance);

    } catch (error) {
      console.error('Error saving transcript:', error);
    }
  };

  const startSessionTimer = () => {
    sessionTimerRef.current = setInterval(() => {
      setSessionDuration(prev => prev + 1);
    }, 1000);
  };

  const stopSessionTimer = () => {
    if (sessionTimerRef.current) {
      clearInterval(sessionTimerRef.current);
      sessionTimerRef.current = null;
    }
  };

  const startSilenceTimeout = () => {
    clearSilenceTimeout();
    silenceTimeoutRef.current = setTimeout(() => {
      if (isTranscribing) {
        // Auto-pause after 5 seconds of silence
        Alert.alert(
          'Silence Detected',
          'No speech detected. Would you like to pause recording?',
          [
            { text: 'Continue', onPress: () => startSilenceTimeout() },
            { text: 'Pause', onPress: () => stopTranscription() }
          ]
        );
      }
    }, 5000);
  };

  const clearSilenceTimeout = () => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
  };

  const clearTranscriptionTimeout = () => {
    if (transcriptionTimeoutRef.current) {
      clearTimeout(transcriptionTimeoutRef.current);
      transcriptionTimeoutRef.current = null;
    }
  };

  const speakLastTranscript = async () => {
    if (transcripts.length > 0) {
      const lastTranscript = transcripts[transcripts.length - 1];
      await speakText(lastTranscript.text);
    }
  };

  const formatSessionDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSessionTimer();
      clearTranscriptionTimeout();
      clearSilenceTimeout();
    };
  }, []);

  const value = {
    // Session state
    currentSession,
    isSessionActive,
    sessionStartTime,
    sessionDuration,
    transcripts,
    currentTranscript,
    isTranscribing,
    transcriptionConfidence,
    networkStatus,
    pendingSync,
    
    // Session functions
    startNewSession,
    endSession,
    startTranscription,
    stopTranscription,
    speakLastTranscript,
    formatSessionDuration,
    
    // Utility functions
    saveFinalTranscript,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
};
