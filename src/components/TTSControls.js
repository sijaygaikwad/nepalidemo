import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const TTSControls = ({ 
  isPlaying, 
  onSpeak, 
  onStop, 
  disabled = false 
}) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          {
            backgroundColor: isPlaying 
              ? theme.colors.error 
              : disabled 
                ? theme.colors.textLight 
                : theme.colors.accent,
          },
        ]}
        onPress={isPlaying ? onStop : onSpeak}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonIcon}>
          {isPlaying ? '⏹️' : '🔊'}
        </Text>
        <Text style={styles.buttonText}>
          {isPlaying ? 'Stop' : 'Speak'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  buttonIcon: {
    fontSize: 16,
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default TTSControls;
