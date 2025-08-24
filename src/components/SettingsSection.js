import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const SettingsSection = ({ title, children }) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        {title}
      </Text>
      <View style={[styles.content, { backgroundColor: theme.colors.surface }]}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  content: {
    borderRadius: 12,
    overflow: 'hidden',
    marginHorizontal: 16,
  },
});

export default SettingsSection;
