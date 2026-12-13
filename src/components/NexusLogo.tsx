import React from 'react';
import { Image } from 'react-native';

export function NexusLogo({ size = 46 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/nexus-logo.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="NEXUS Logo"
    />
  );
}
