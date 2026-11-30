import { useAudioPlayer } from 'expo-audio';
import { useCallback } from 'react';
import { Vibration } from 'react-native';

const whoosh = require('../Resource/transition-whoosh.wav') as number;

export function useSocialFeedback() {
  const player = useAudioPlayer(whoosh);
  return useCallback(() => {
    Vibration.vibrate(24);
    void player.seekTo(0).then(() => player.play()).catch(() => {});
  }, [player]);
}
