import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

interface PlanivaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  inverted?: boolean;
}

export const PlanivaLogo: React.FC<PlanivaLogoProps> = ({
  size = 'md',
  showTagline = false,
  inverted = false,
}) => {
  const iconBox = size === 'sm' ? 32 : size === 'lg' ? 52 : 40;
  const iconRadius = size === 'sm' ? 10 : size === 'lg' ? 16 : 13;
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 26 : 20;
  const wordSize = size === 'sm' ? 16 : size === 'lg' ? 28 : 21;
  const tracking = size === 'sm' ? 1.6 : size === 'lg' ? 3 : 2.2;

  return (
    <View style={styles.row}>
      {/* Geometric Layered Emblem */}
      <View
        style={[
          styles.emblemOuter,
          {
            width: iconBox,
            height: iconBox,
            borderRadius: iconRadius,
          },
        ]}
      >
        <View
          style={[
            styles.emblemAccentCorner,
            {
              width: iconBox * 0.52,
              height: iconBox * 0.52,
              borderRadius: iconRadius * 0.65,
            },
          ]}
        />
        <Ionicons name="sparkles" size={iconSize} color="#FFFFFF" />
      </View>

      <View style={styles.textWrap}>
        <View style={styles.wordmarkRow}>
          <Text
            style={[
              styles.wordmark,
              {
                fontSize: wordSize,
                letterSpacing: tracking,
                color: inverted ? '#FFFFFF' : colors.text,
              },
            ]}
          >
            PLAN<Text style={{ color: colors.primary }}>IVA</Text>
          </Text>
          <View
            style={[
              styles.dot,
              size === 'sm' && { width: 5, height: 5, marginBottom: 3 },
            ]}
          />
        </View>
        {showTagline && (
          <Text
            style={[
              styles.tagline,
              inverted && { color: 'rgba(255,255,255,0.72)' },
            ]}
          >
            Student Festival Planner
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  emblemOuter: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  emblemAccentCorner: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#4F46E5',
    opacity: 0.85,
  },
  textWrap: {
    justifyContent: 'center',
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  wordmark: {
    fontWeight: '900',
    lineHeight: 26,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4F46E5',
    marginLeft: 3,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginTop: 1,
  },
});
