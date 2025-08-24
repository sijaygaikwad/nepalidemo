import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { useTheme } from 'react-native-paper';

const { width } = Dimensions.get('window');

const AudioVisualizer = ({ 
  audioLevel = 0, 
  isActive = false, 
  style,
  barCount = 20,
  minHeight = 4,
  maxHeight = 40,
}) => {
  const theme = useTheme();
  const barAnimations = useRef([]).current;
  const baseAnimations = useRef([]).current;

  // Initialize animations
  useEffect(() => {
    if (barAnimations.length === 0) {
      for (let i = 0; i < barCount; i++) {
        barAnimations.push(new Animated.Value(minHeight));
        baseAnimations.push(new Animated.Value(minHeight));
      }
    }
  }, [barCount, barAnimations, baseAnimations, minHeight]);

  useEffect(() => {
    if (isActive) {
      // Create wave effect
      const animations = barAnimations.map((anim, index) => {
        const delay = index * 50; // Stagger the animations
        const targetHeight = minHeight + (audioLevel * (maxHeight - minHeight));
        
        // Add some randomness to create a more natural wave
        const randomFactor = 0.7 + Math.random() * 0.6; // 0.7 to 1.3
        const finalHeight = targetHeight * randomFactor;
        
        return Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: finalHeight,
            duration: 200,
            useNativeDriver: false,
          }),
          Animated.timing(anim, {
            toValue: minHeight,
            duration: 300,
            useNativeDriver: false,
          }),
        ]);
      });

      Animated.loop(
        Animated.parallel(animations)
      ).start();
    } else {
      // Reset all bars to minimum height
      barAnimations.forEach(anim => {
        anim.stopAnimation();
        anim.setValue(minHeight);
      });
    }
  }, [isActive, audioLevel, barAnimations, minHeight, maxHeight]);

  const renderBars = () => {
    return barAnimations.map((anim, index) => (
      <Animated.View
        key={index}
        style={[
          styles.bar,
          {
            height: anim,
            backgroundColor: isActive 
              ? theme.colors.primary 
              : theme.colors.border,
            opacity: isActive ? 0.8 : 0.3,
          },
        ]}
      />
    ));
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.visualizerContainer}>
        {renderBars()}
      </View>
      
      {isActive && (
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, { backgroundColor: theme.colors.primary }]} />
          <View style={styles.statusText}>Recording</View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  visualizerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    height: 60,
    paddingHorizontal: 10,
  },
  bar: {
    width: 3,
    marginHorizontal: 1,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
});

export default AudioVisualizer;
