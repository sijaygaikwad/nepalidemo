import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const GrammarCheckPanel = ({ issues = [], onFixIssue, onClose }) => {
  const theme = useTheme();

  const getIssueIcon = (type) => {
    switch (type) {
      case 'spacing':
        return '📝';
      case 'punctuation':
        return '🔤';
      case 'honorific':
        return '🙏';
      case 'spelling':
        return '✏️';
      default:
        return '⚠️';
    }
  };

  const getIssueColor = (type) => {
    switch (type) {
      case 'spacing':
        return theme.colors.warning;
      case 'punctuation':
        return theme.colors.accent;
      case 'honorific':
        return theme.colors.primary;
      case 'spelling':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Grammar Check ({issues.length} issues)
        </Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={[styles.closeText, { color: theme.colors.textSecondary }]}>
            ✕
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {issues.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No grammar issues found! 🎉
            </Text>
          </View>
        ) : (
          issues.map((issue) => (
            <View key={issue.id} style={styles.issueItem}>
              <View style={styles.issueHeader}>
                <Text style={styles.issueIcon}>
                  {getIssueIcon(issue.type)}
                </Text>
                <View style={[
                  styles.issueType,
                  { backgroundColor: getIssueColor(issue.type) }
                ]}>
                  <Text style={styles.issueTypeText}>
                    {issue.type}
                  </Text>
                </View>
              </View>
              
              <Text style={[styles.issueMessage, { color: theme.colors.text }]}>
                {issue.message}
              </Text>
              
              <View style={styles.suggestionContainer}>
                <Text style={[styles.suggestionLabel, { color: theme.colors.textSecondary }]}>
                  Suggestion:
                </Text>
                <Text style={[styles.suggestionText, { color: theme.colors.text }]}>
                  {issue.suggestion}
                </Text>
              </View>
              
              <TouchableOpacity
                style={[styles.fixButton, { backgroundColor: theme.colors.primary }]}
                onPress={() => onFixIssue(issue)}
              >
                <Text style={styles.fixButtonText}>Apply Fix</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '60%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 20,
    fontWeight: '600',
  },
  content: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
  },
  issueItem: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  issueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  issueIcon: {
    fontSize: 20,
  },
  issueType: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  issueTypeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  issueMessage: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  suggestionContainer: {
    marginBottom: 12,
  },
  suggestionLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  suggestionText: {
    fontSize: 14,
    fontWeight: '500',
    fontStyle: 'italic',
  },
  fixButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  fixButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default GrammarCheckPanel;
