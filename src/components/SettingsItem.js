import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const SettingsItem = ({
  title,
  subtitle,
  type = 'button',
  value,
  onValueChange,
  onPress,
  minValue,
  maxValue,
  step,
  disabled = false,
  destructive = false,
}) => {
  const theme = useTheme();

  const renderContent = () => {
    switch (type) {
      case 'switch':
        return (
          <Switch
            value={value}
            onValueChange={onValueChange}
            disabled={disabled}
            trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            thumbColor={value ? 'white' : theme.colors.textLight}
          />
        );
      
      case 'slider':
        return (
          <View style={styles.sliderContainer}>
            <Text style={[styles.sliderValue, { color: theme.colors.primary }]}>
              {value}
            </Text>
          </View>
        );
      
      case 'button':
      default:
        return (
          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: destructive ? theme.colors.error : theme.colors.primary,
                opacity: disabled ? 0.5 : 1,
              },
            ]}
            onPress={onPress}
            disabled={disabled}
          >
            <Text style={styles.buttonText}>
              {subtitle}
            </Text>
          </TouchableOpacity>
        );
    }
  };

  return (
    <View style={[
      styles.container,
      { borderBottomColor: theme.colors.border }
    ]}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={[
            styles.title,
            { 
              color: destructive ? theme.colors.error : theme.colors.text,
              opacity: disabled ? 0.5 : 1,
            }
          ]}>
            {title}
          </Text>
          {subtitle && type === 'button' && (
            <Text style={[
              styles.subtitle,
              { 
                color: theme.colors.textSecondary,
                opacity: disabled ? 0.5 : 1,
              }
            ]}>
              {subtitle}
            </Text>
          )}
        </View>
        
        {renderContent()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  sliderContainer: {
    alignItems: 'center',
    minWidth: 60,
  },
  sliderValue: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SettingsItem;
