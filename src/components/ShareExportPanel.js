import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const ShareExportPanel = ({ text, onClose }) => {
  const theme = useTheme();

  const handleCopy = () => {
    // Implement copy to clipboard
    console.log('Copy to clipboard:', text);
    onClose();
  };

  const handleShare = () => {
    // Implement share functionality
    console.log('Share text:', text);
    onClose();
  };

  const handleExportTXT = () => {
    // Implement export to TXT
    console.log('Export as TXT:', text);
    onClose();
  };

  const handleExportPDF = () => {
    // Implement export to PDF
    console.log('Export as PDF:', text);
    onClose();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Share & Export
        </Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={[styles.closeText, { color: theme.colors.textSecondary }]}>
            ✕
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Quick Actions
          </Text>
          
          <View style={styles.buttonGrid}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
              onPress={handleCopy}
            >
              <Text style={styles.actionIcon}>📋</Text>
              <Text style={styles.actionText}>Copy</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.secondary }]}
              onPress={handleShare}
            >
              <Text style={styles.actionIcon}>📤</Text>
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Export Options
          </Text>
          
          <View style={styles.buttonGrid}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.accent }]}
              onPress={handleExportTXT}
            >
              <Text style={styles.actionIcon}>📄</Text>
              <Text style={styles.actionText}>Export TXT</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.warning }]}
              onPress={handleExportPDF}
            >
              <Text style={styles.actionIcon}>📕</Text>
              <Text style={styles.actionText}>Export PDF</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.preview}>
          <Text style={[styles.previewLabel, { color: theme.colors.textSecondary }]}>
            Preview ({text.length} characters):
          </Text>
          <Text style={[styles.previewText, { color: theme.colors.text }]} numberOfLines={3}>
            {text}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '70%',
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  buttonGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 8,
  },
  actionIcon: {
    fontSize: 24,
  },
  actionText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  preview: {
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  previewText: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export default ShareExportPanel;
