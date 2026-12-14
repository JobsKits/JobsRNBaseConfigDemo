import type { VideoSource } from 'expo-video';
import type { ImageSourcePropType } from 'react-native';

export type MediaGridItem = {
  id: number | string;
  uri?: string;
  image?: ImageSourcePropType;
  video?: VideoSource;
};
