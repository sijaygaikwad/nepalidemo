import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const StylePills = ({ 
  styles: styleOptions, 
  selectedStyle, 
  onStyleSelect, 
  disabled = false 
}) => {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {styleOptions.map((style) => (
        <TouchableOpacity
          key={style.id}
          style={[
            styles.pill,
            {
              backgroundColor: selectedStyle === style.id 
                ? theme.colors.primary 
                : theme.colors.border,
              opacity: disabled ? 0.5 : 1,
            },
          ]}
          onPress={() => onStyleSelect(style.id)}
          disabled={disabled}
          activeOpacity={0.8}
        >
          <Text style={styles.pillIcon}>{style.icon}</Text>
          <Text style={[
            styles.pillText,
            { 
              color: selectedStyle === style.id ? 'white' : theme.colors.text,
            },
          ]}>
            {style.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 4,
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    minWidth: 80,
    justifyContent: 'center',
  },
  pillIcon: {
    fontSize: 16,
  },
  pillText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default StylePills;
