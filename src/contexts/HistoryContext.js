import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { Alert } from 'react-native';

const HistoryContext = createContext();

export const useHistory = () => {
  const context = useContext(HistoryContext);
  if (!context) {
    throw new Error('useHistory must be used within a HistoryProvider');
  }
  return context;
};

export const HistoryProvider = ({ children }) => {
  const [sessions, setSessions] = useState([]);
  const [utterances, setUtterances] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredSessions, setFilteredSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  // Load data on mount
  useEffect(() => {
    loadHistory();
  }, []);

  // Filter sessions when search query changes
  useEffect(() => {
    filterSessions();
  }, [searchQuery, sessions]);

  const loadHistory = async () => {
    try {
      setIsLoading(true);
      
      // Load sessions from AsyncStorage
      const sessionsData = await AsyncStorage.getItem('nepali_stt_sessions');
      const utterancesData = await AsyncStorage.getItem('nepali_stt_utterances');
      
      if (sessionsData) {
        const parsedSessions = JSON.parse(sessionsData);
        setSessions(parsedSessions);
      }
      
      if (utterancesData) {
        const parsedUtterances = JSON.parse(utterancesData);
        setUtterances(parsedUtterances);
      }
      
      setLastSync(new Date());
    } catch (error) {
      console.error('Error loading history:', error);
      Alert.alert('Error', 'Failed to load history data.');
    } finally {
      setIsLoading(false);
    }
  };

  const saveSession = async (session) => {
    try {
      const updatedSessions = [...sessions];
      const existingIndex = updatedSessions.findIndex(s => s.id === session.id);
      
      if (existingIndex >= 0) {
        updatedSessions[existingIndex] = session;
      } else {
        updatedSessions.unshift(session); // Add to beginning
      }
      
      setSessions(updatedSessions);
      await AsyncStorage.setItem('nepali_stt_sessions', JSON.stringify(updatedSessions));
      
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };

  const saveUtterance = async (utterance) => {
    try {
      const updatedUtterances = [...utterances];
      const existingIndex = updatedUtterances.findIndex(u => u.id === utterance.id);
      
      if (existingIndex >= 0) {
        updatedUtterances[existingIndex] = utterance;
      } else {
        updatedUtterances.unshift(utterance); // Add to beginning
      }
      
      setUtterances(updatedUtterances);
      await AsyncStorage.setItem('nepali_stt_utterances', JSON.stringify(updatedUtterances));
      
    } catch (error) {
      console.error('Error saving utterance:', error);
    }
  };

  const getSessionUtterances = (sessionId) => {
    return utterances.filter(u => u.session_id === sessionId);
  };

  const getSessionTranscript = (sessionId) => {
    const sessionUtterances = getSessionUtterances(sessionId);
    return sessionUtterances
      .sort((a, b) => new Date(a.started_at) - new Date(b.started_at))
      .map(u => u.text)
      .join(' ');
  };

  const filterSessions = () => {
    if (!searchQuery.trim()) {
      setFilteredSessions(sessions);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = sessions.filter(session => {
      // Search in session metadata
      const sessionMatch = 
        session.id.toLowerCase().includes(query) ||
        session.notes.toLowerCase().includes(query) ||
        session.device.toLowerCase().includes(query);
      
      if (sessionMatch) return true;
      
      // Search in session transcripts
      const sessionUtterances = getSessionUtterances(session.id);
      const transcriptMatch = sessionUtterances.some(utterance =>
        utterance.text.toLowerCase().includes(query)
      );
      
      return transcriptMatch;
    });
    
    setFilteredSessions(filtered);
  };

  const deleteSession = async (sessionId) => {
    try {
      Alert.alert(
        'Delete Session',
        'Are you sure you want to delete this session? This action cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              // Remove session
              const updatedSessions = sessions.filter(s => s.id !== sessionId);
              setSessions(updatedSessions);
              await AsyncStorage.setItem('nepali_stt_sessions', JSON.stringify(updatedSessions));
              
              // Remove associated utterances
              const updatedUtterances = utterances.filter(u => u.session_id !== sessionId);
              setUtterances(updatedUtterances);
              await AsyncStorage.setItem('nepali_stt_utterances', JSON.stringify(updatedUtterances));
              
              Alert.alert('Success', 'Session deleted successfully.');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error deleting session:', error);
      Alert.alert('Error', 'Failed to delete session.');
    }
  };

  const exportSession = async (sessionId, format = 'txt') => {
    try {
      const session = sessions.find(s => s.id === sessionId);
      if (!session) {
        Alert.alert('Error', 'Session not found.');
        return;
      }

      const sessionUtterances = getSessionUtterances(sessionId);
      const transcript = getSessionTranscript(sessionId);
      
      let content = '';
      let filename = '';
      let mimeType = '';

      if (format === 'txt') {
        content = generateTxtContent(session, sessionUtterances, transcript);
        filename = `nepali_stt_session_${sessionId}.txt`;
        mimeType = 'text/plain';
      } else if (format === 'pdf') {
        content = generatePdfContent(session, sessionUtterances, transcript);
        filename = `nepali_stt_session_${sessionId}.pdf`;
        mimeType = 'application/pdf';
      }

      // Save file
      const fileUri = `${FileSystem.documentDirectory}${filename}`;
      await FileSystem.writeAsStringAsync(fileUri, content, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Share file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType,
          dialogTitle: `Export Session - ${session.id}`,
        });
      } else {
        Alert.alert('Sharing not available', 'File saved to device storage.');
      }

    } catch (error) {
      console.error('Error exporting session:', error);
      Alert.alert('Error', 'Failed to export session.');
    }
  };

  const generateTxtContent = (session, utterances, transcript) => {
    let content = `Nepali Speech-to-Text Session Export\n`;
    content += `=====================================\n\n`;
    content += `Session ID: ${session.id}\n`;
    content += `Started: ${new Date(session.started_at).toLocaleString()}\n`;
    if (session.ended_at) {
      content += `Ended: ${new Date(session.ended_at).toLocaleString()}\n`;
    }
    content += `Duration: ${formatDuration(session.duration || 0)}\n`;
    content += `Device: ${session.device}\n`;
    content += `Status: ${session.status}\n`;
    if (session.notes) {
      content += `Notes: ${session.notes}\n`;
    }
    content += `\n=====================================\n`;
    content += `TRANSCRIPT\n`;
    content += `=====================================\n\n`;

    // Add individual utterances with timestamps
    utterances
      .sort((a, b) => new Date(a.started_at) - new Date(b.started_at))
      .forEach((utterance, index) => {
        const timestamp = new Date(utterance.started_at).toLocaleTimeString();
        content += `[${timestamp}] ${utterance.text}\n`;
        if (utterance.confidence) {
          content += `(Confidence: ${(utterance.confidence * 100).toFixed(1)}%)\n`;
        }
        content += `\n`;
      });

    content += `\n=====================================\n`;
    content += `FULL TRANSCRIPT\n`;
    content += `=====================================\n\n`;
    content += transcript;

    return content;
  };

  const generatePdfContent = (session, utterances, transcript) => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Nepali Speech-to-Text Session</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .session-info { margin-bottom: 20px; }
            .transcript { margin-top: 20px; }
            .utterance { margin-bottom: 10px; }
            .timestamp { color: #666; font-size: 12px; }
            .confidence { color: #999; font-size: 11px; }
            .full-transcript { margin-top: 30px; padding: 15px; background: #f5f5f5; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Nepali Speech-to-Text Session Export</h1>
          </div>
          
          <div class="session-info">
            <p><strong>Session ID:</strong> ${session.id}</p>
            <p><strong>Started:</strong> ${new Date(session.started_at).toLocaleString()}</p>
            ${session.ended_at ? `<p><strong>Ended:</strong> ${new Date(session.ended_at).toLocaleString()}</p>` : ''}
            <p><strong>Duration:</strong> ${formatDuration(session.duration || 0)}</p>
            <p><strong>Device:</strong> ${session.device}</p>
            <p><strong>Status:</strong> ${session.status}</p>
            ${session.notes ? `<p><strong>Notes:</strong> ${session.notes}</p>` : ''}
          </div>
          
          <div class="transcript">
            <h2>Transcript</h2>
            ${utterances
              .sort((a, b) => new Date(a.started_at) - new Date(b.started_at))
              .map(utterance => `
                <div class="utterance">
                  <div class="timestamp">[${new Date(utterance.started_at).toLocaleTimeString()}]</div>
                  <div>${utterance.text}</div>
                  ${utterance.confidence ? `<div class="confidence">Confidence: ${(utterance.confidence * 100).toFixed(1)}%</div>` : ''}
                </div>
              `).join('')}
          </div>
          
          <div class="full-transcript">
            <h2>Full Transcript</h2>
            <p>${transcript}</p>
          </div>
        </body>
      </html>
    `;

    return htmlContent;
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    }
    return `${secs}s`;
  };

  const clearAllHistory = async () => {
    try {
      Alert.alert(
        'Clear All History',
        'Are you sure you want to delete all sessions and transcripts? This action cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Clear All',
            style: 'destructive',
            onPress: async () => {
              setSessions([]);
              setUtterances([]);
              setFilteredSessions([]);
              await AsyncStorage.removeItem('nepali_stt_sessions');
              await AsyncStorage.removeItem('nepali_stt_utterances');
              Alert.alert('Success', 'All history cleared successfully.');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error clearing history:', error);
      Alert.alert('Error', 'Failed to clear history.');
    }
  };

  const value = {
    // State
    sessions,
    utterances,
    filteredSessions,
    searchQuery,
    isLoading,
    lastSync,
    
    // Functions
    loadHistory,
    saveSession,
    saveUtterance,
    getSessionUtterances,
    getSessionTranscript,
    filterSessions,
    deleteSession,
    exportSession,
    clearAllHistory,
    setSearchQuery,
  };

  return (
    <HistoryContext.Provider value={value}>
      {children}
    </HistoryContext.Provider>
  );
};
