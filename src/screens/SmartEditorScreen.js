import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useHistory } from '../contexts/HistoryContext';
import { useAudio } from '../contexts/AudioContext';

// Import components
import StylePills from '../components/StylePills';
import GrammarCheckPanel from '../components/GrammarCheckPanel';
import EditHistory from '../components/EditHistory';
import ShareExportPanel from '../components/ShareExportPanel';

const { width, height } = Dimensions.get('window');

const SmartEditorScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const { sessionId, transcripts } = route.params || {};
  const { getSessionUtterances, getSessionTranscript } = useHistory();
  const { speakText, isPlaying, stopSpeaking } = useAudio();

  const [originalText, setOriginalText] = useState('');
  const [editedText, setEditedText] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('original');
  const [showTrackChanges, setShowTrackChanges] = useState(false);
  const [editHistory, setEditHistory] = useState([]);
  const [currentEditIndex, setCurrentEditIndex] = useState(-1);
  const [grammarIssues, setGrammarIssues] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showGrammarPanel, setShowGrammarPanel] = useState(false);
  const [showSharePanel, setShowSharePanel] = useState(false);

  const textInputRef = useRef(null);

  // Available editing styles
  const editingStyles = [
    { id: 'original', name: 'Original', icon: '📄' },
    { id: 'polite', name: 'Polite', icon: '🙏' },
    { id: 'formal', name: 'Formal', icon: '👔' },
    { id: 'informal', name: 'Informal', icon: '😊' },
    { id: 'casual', name: 'Casual', icon: '😎' },
    { id: 'simplistic', name: 'Simple', icon: '📝' },
    { id: 'humanized', name: 'Human', icon: '👤' },
    { id: 'official', name: 'Official', icon: '🏛️' },
  ];

  useEffect(() => {
    loadSessionData();
  }, [sessionId]);

  const loadSessionData = () => {
    try {
      let sessionTranscripts = transcripts;
      
      if (!sessionTranscripts && sessionId) {
        sessionTranscripts = getSessionUtterances(sessionId);
      }

      if (sessionTranscripts && sessionTranscripts.length > 0) {
        const fullTranscript = sessionTranscripts
          .sort((a, b) => new Date(a.started_at) - new Date(b.started_at))
          .map(u => u.text)
          .join(' ');

        setOriginalText(fullTranscript);
        setEditedText(fullTranscript);
        
        // Initialize edit history
        setEditHistory([{
          id: 'original',
          text: fullTranscript,
          style: 'original',
          timestamp: new Date(),
        }]);
        setCurrentEditIndex(0);
      }
    } catch (error) {
      console.error('Error loading session data:', error);
      Alert.alert('Error', 'Failed to load session data.');
    }
  };

  const handleStyleChange = async (styleId) => {
    if (styleId === selectedStyle) return;

    try {
      setIsProcessing(true);
      setSelectedStyle(styleId);

      // Mock style transformation (replace with actual API call)
      const transformedText = await transformText(editedText, styleId);
      
      setEditedText(transformedText);
      
      // Add to edit history
      const newEdit = {
        id: `edit_${Date.now()}`,
        text: transformedText,
        style: styleId,
        timestamp: new Date(),
      };
      
      setEditHistory(prev => [...prev, newEdit]);
      setCurrentEditIndex(prev => prev + 1);

    } catch (error) {
      console.error('Error applying style:', error);
      Alert.alert('Error', 'Failed to apply style transformation.');
    } finally {
      setIsProcessing(false);
    }
  };

  const transformText = async (text, style) => {
    // Mock transformation - replace with actual API
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
    
    const transformations = {
      polite: text.replace(/हो/g, 'हुनुहुन्छ').replace(/छ/g, 'छन्'),
      formal: text.replace(/तपाईं/g, 'तपाईंले').replace(/गर्नुहोस्/g, 'गर्नुहुन्छ'),
      informal: text.replace(/हुनुहुन्छ/g, 'हो').replace(/छन्/g, 'छ'),
      casual: text.replace(/धन्यवाद/g, 'थैंक्स').replace(/नमस्ते/g, 'हाय'),
      simplistic: text.replace(/कृपया/g, '').replace(/धन्यवाद/g, ''),
      humanized: text + ' (मानवीय रूपमा)',
      official: text.replace(/हो/g, 'होइन').replace(/छ/g, 'छैन'),
    };

    return transformations[style] || text;
  };

  const handleGrammarCheck = async () => {
    try {
      setIsProcessing(true);
      setShowGrammarPanel(true);

      // Mock grammar check (replace with actual API)
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockIssues = [
        {
          id: 'issue_1',
          type: 'spacing',
          message: 'Extra space detected',
          suggestion: 'Remove extra space',
          range: { start: 10, end: 12 },
        },
        {
          id: 'issue_2',
          type: 'punctuation',
          message: 'Missing punctuation',
          suggestion: 'Add period',
          range: { start: 25, end: 25 },
        },
        {
          id: 'issue_3',
          type: 'honorific',
          message: 'Incorrect honorific usage',
          suggestion: 'Use proper honorific',
          range: { start: 15, end: 20 },
        },
      ];

      setGrammarIssues(mockIssues);

    } catch (error) {
      console.error('Error checking grammar:', error);
      Alert.alert('Error', 'Failed to check grammar.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFixIssue = (issue) => {
    // Apply the suggested fix
    const before = editedText.substring(0, issue.range.start);
    const after = editedText.substring(issue.range.end);
    const fixedText = before + issue.suggestion + after;
    
    setEditedText(fixedText);
    
    // Remove the fixed issue
    setGrammarIssues(prev => prev.filter(i => i.id !== issue.id));
  };

  const handleUndo = () => {
    if (currentEditIndex > 0) {
      const newIndex = currentEditIndex - 1;
      setCurrentEditIndex(newIndex);
      setEditedText(editHistory[newIndex].text);
      setSelectedStyle(editHistory[newIndex].style);
    }
  };

  const handleRedo = () => {
    if (currentEditIndex < editHistory.length - 1) {
      const newIndex = currentEditIndex + 1;
      setCurrentEditIndex(newIndex);
      setEditedText(editHistory[newIndex].text);
      setSelectedStyle(editHistory[newIndex].style);
    }
  };

  const handleSave = async () => {
    try {
      // Save the edited version
      const savedEdit = {
        id: `saved_${Date.now()}`,
        text: editedText,
        style: selectedStyle,
        timestamp: new Date(),
        isSaved: true,
      };
      
      setEditHistory(prev => [...prev, savedEdit]);
      setCurrentEditIndex(prev => prev + 1);
      
      Alert.alert('Success', 'Edited version saved successfully!');
    } catch (error) {
      console.error('Error saving edit:', error);
      Alert.alert('Error', 'Failed to save edit.');
    }
  };

  const handleSpeakText = async () => {
    if (editedText.trim()) {
      await speakText(editedText);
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
        
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Smart Editor
        </Text>
        
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.headerButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleSave}
          >
            <Text style={styles.headerButtonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderStylePills = () => (
    <View style={styles.styleSection}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
        Edit Style
      </Text>
      <StylePills
        styles={editingStyles}
        selectedStyle={selectedStyle}
        onStyleSelect={handleStyleChange}
        disabled={isProcessing}
      />
    </View>
  );

  const renderEditorControls = () => (
    <View style={styles.editorControls}>
      <View style={styles.controlRow}>
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: theme.colors.secondary }]}
          onPress={handleGrammarCheck}
          disabled={isProcessing}
        >
          <Text style={styles.controlButtonText}>Grammar Check</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: theme.colors.accent }]}
          onPress={handleSpeakText}
          disabled={isPlaying}
        >
          <Text style={styles.controlButtonText}>
            {isPlaying ? 'Speaking...' : 'Speak'}
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.controlRow}>
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: theme.colors.textLight }]}
          onPress={handleUndo}
          disabled={currentEditIndex <= 0}
        >
          <Text style={styles.controlButtonText}>Undo</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: theme.colors.textLight }]}
          onPress={handleRedo}
          disabled={currentEditIndex >= editHistory.length - 1}
        >
          <Text style={styles.controlButtonText}>Redo</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => setShowSharePanel(true)}
        >
          <Text style={styles.controlButtonText}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTextEditor = () => (
    <View style={styles.textEditorSection}>
      <View style={styles.editorHeader}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          {showTrackChanges ? 'Original vs Edited' : 'Edit Text'}
        </Text>
        <TouchableOpacity
          style={[styles.trackChangesButton, { 
            backgroundColor: showTrackChanges ? theme.colors.primary : theme.colors.border 
          }]}
          onPress={() => setShowTrackChanges(!showTrackChanges)}
        >
          <Text style={[styles.trackChangesText, { 
            color: showTrackChanges ? 'white' : theme.colors.text 
          }]}>
            Track Changes
          </Text>
        </TouchableOpacity>
      </View>
      
      {showTrackChanges ? (
        <View style={styles.trackChangesContainer}>
          <View style={styles.originalSection}>
            <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
              Original
            </Text>
            <ScrollView style={styles.originalTextContainer}>
              <Text style={[styles.originalText, { color: theme.colors.textLight }]}>
                {originalText}
              </Text>
            </ScrollView>
          </View>
          
          <View style={styles.editedSection}>
            <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
              Edited
            </Text>
            <TextInput
              ref={textInputRef}
              style={[styles.editedTextInput, { 
                color: theme.colors.text,
                borderColor: theme.colors.border 
              }]}
              value={editedText}
              onChangeText={setEditedText}
              multiline
              placeholder="Edit your text here..."
              placeholderTextColor={theme.colors.textLight}
            />
          </View>
        </View>
      ) : (
        <TextInput
          ref={textInputRef}
          style={[styles.textInput, { 
            color: theme.colors.text,
            borderColor: theme.colors.border 
          }]}
          value={editedText}
          onChangeText={setEditedText}
          multiline
          placeholder="Edit your Nepali text here..."
          placeholderTextColor={theme.colors.textLight}
        />
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {renderHeader()}
        
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {renderStylePills()}
          {renderEditorControls()}
          {renderTextEditor()}
        </ScrollView>
        
        {showGrammarPanel && (
          <GrammarCheckPanel
            issues={grammarIssues}
            onFixIssue={handleFixIssue}
            onClose={() => setShowGrammarPanel(false)}
          />
        )}
        
        {showSharePanel && (
          <ShareExportPanel
            text={editedText}
            onClose={() => setShowSharePanel(false)}
          />
        )}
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
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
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
    paddingHorizontal: 16,
  },
  styleSection: {
    marginTop: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  editorControls: {
    marginBottom: 20,
  },
  controlRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  controlButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  controlButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  textEditorSection: {
    flex: 1,
    marginBottom: 20,
  },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  trackChangesButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  trackChangesText: {
    fontSize: 12,
    fontWeight: '500',
  },
  trackChangesContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  originalSection: {
    flex: 1,
  },
  editedSection: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  originalTextContainer: {
    height: 200,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#F9FAFB',
  },
  originalText: {
    fontSize: 14,
    lineHeight: 20,
  },
  editedTextInput: {
    height: 200,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  textInput: {
    height: 200,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
});

export default SmartEditorScreen;
