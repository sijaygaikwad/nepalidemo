import React from 'react';
import {
  View,
  TextInput,
  StyleSheet,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const SearchBar = ({ 
  value, 
  onChangeText, 
  placeholder = 'Search...', 
  style 
}) => {
  const theme = useTheme();

  return (
    <View style={[styles.container, style]}>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
            color: theme.colors.text,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textLight}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
  },
});

export default SearchBar;
