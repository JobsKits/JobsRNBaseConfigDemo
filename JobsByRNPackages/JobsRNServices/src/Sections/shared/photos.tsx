import { feedbackText, useServiceText, type ServiceFeedback } from '../../localization';
import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useVideoPlayer, VideoView } from 'expo-video';
import { decode as decodeJPEG } from 'jpeg-js';
import {
  Actions, Console, Note, ServiceAction, ServiceScreen, errorText, type ServiceProps,
} from '../../ui';
import { decodeImage, encodeImage, encodePNG, imageCodecs, type ImageCodec } from '@jobs-rn/codecs';

const filterOptions = ['原图', '黑白', '铬黄', '怀旧', '鲜艳', '漫画'] as const;
type Filter = typeof filterOptions[number];

type Media = {
  asset: ImagePicker.ImagePickerAsset;
  filtered?: string;
  filter: Filter;
};

function VideoPreview({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri);
  return <VideoView player={player} nativeControls style={styles.preview} />;
}

function transformPixel(filter: Filter, red: number, green: number, blue: number): [number, number, number] {
  const luma = red * 0.299 + green * 0.587 + blue * 0.114;
  switch (filter) {
    case '黑白': {
      const reflected = (luma - 128) * 1.22 + 128;
      return [reflected, reflected, reflected];
    }
    case '铬黄':
      return [red * 1.16 + 12, green * 1.07 + 9, blue * 0.74];
    case '怀旧':
      return [
        red * 0.393 + green * 0.769 + blue * 0.189,
        red * 0.349 + green * 0.686 + blue * 0.168,
        red * 0.272 + green * 0.534 + blue * 0.131,
      ];
    case '鲜艳':
      return [luma + (red - luma) * 1.45, luma + (green - luma) * 1.45, luma + (blue - luma) * 1.45];
    case '漫画':
      return [red, green, blue].map(channel => Math.round(channel / 51) * 51) as [number, number, number];
    case '原图':
      return [red, green, blue];
  }
}

async function applyPhotoFilter(uri: string, width: number, filter: Filter) {
  const context = ImageManipulator.manipulate(uri);
  if (width > 900) context.resize({ width: 900 });
  const snapshot = await context.renderAsync();
  const converted = await snapshot.saveAsync({ format: SaveFormat.JPEG, compress: 0.92 });
  const originalFile = new File(converted.uri);
  const source = await originalFile.bytes();
  const decoded = decodeJPEG(source, { useTArray: true, maxMemoryUsageInMB: 48, maxResolutionInMP: 4 });
  for (let index = 0; index < decoded.data.length; index += 4) {
    const [red, green, blue] = transformPixel(
      filter, decoded.data[index] ?? 0, decoded.data[index + 1] ?? 0, decoded.data[index + 2] ?? 0,
    );
    decoded.data[index] = Math.max(0, Math.min(255, Math.round(red)));
    decoded.data[index + 1] = Math.max(0, Math.min(255, Math.round(green)));
    decoded.data[index + 2] = Math.max(0, Math.min(255, Math.round(blue)));
  }
  const result = encodePNG(decoded.width, decoded.height, decoded.data);
  const output = new File(Paths.cache, `jobs-photo-${Date.now()}.png`);
  await output.write(result);
  originalFile.delete();
  return output.uri;
}

export function PhotoAlbumDemo({ colors }: ServiceProps) {
  const t = useServiceText();
  const [media, setMedia] = useState<Media | null>(null);
  const [feedback, setFeedback] = useState<ServiceFeedback>('');
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function pick(camera: boolean, video: boolean) {
    if (busy) return;
    setBusy(true);
    setFeedback('');
    try {
      if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        throw new Error('相机权限未授予。');
      }
      if (!mounted.current) return;
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: video ? ['videos'] : ['images'], quality: 0.9, videoMaxDuration: 60,
      };
      const picked = camera
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
      if (mounted.current && !picked.canceled && picked.assets[0]) {
        setMedia({ asset: picked.assets[0], filter: '原图' });
        setFeedback(`${picked.assets[0].width} × ${picked.assets[0].height}`);
      }
    } catch (error) {
      if (mounted.current) setFeedback(errorText(error));
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  async function selectFilter(filter: Filter) {
    if (!media || busy) return;
    if (filter === '原图') {
      setMedia({ asset: media.asset, filter });
      return;
    }
    setBusy(true);
    try {
      const filtered = await applyPhotoFilter(media.asset.uri, media.asset.width, filter);
      setMedia({ asset: media.asset, filtered, filter });
      setFeedback(['已应用%@滤镜。', filter]);
    } catch (error) {
      setFeedback(['滤镜处理失败：%@', errorText(error)]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ServiceScreen colors={colors}>
      <Actions>
        <ServiceAction colors={colors} title={t('调用相机照相 + 滤镜')} onPress={() => void pick(true, false)} disabled={busy} />
        <ServiceAction colors={colors} title={t('从系统相册选图')} variant="secondary" onPress={() => void pick(false, false)} disabled={busy} />
      </Actions>
      <Actions>
        <ServiceAction colors={colors} title={t('调用相机录像')} onPress={() => void pick(true, true)} disabled={busy} />
        <ServiceAction colors={colors} title={t('从系统相册选视频')} variant="secondary" onPress={() => void pick(false, true)} disabled={busy} />
      </Actions>
      {media ? (
        media.asset.type === 'video'
          ? <VideoPreview key={media.asset.uri} uri={media.asset.uri} />
          : (
            <>
              <Image
                accessibilityLabel={t('选择的照片')}
                source={{ uri: media.filtered ?? media.asset.uri }}
                resizeMode="contain"
                style={[styles.preview, { backgroundColor: colors.surface }]}
              />
              <Actions>
                {filterOptions.map(filter => (
                  <ServiceAction
                    colors={colors} title={t(filter)} key={filter} selected={media.filter === filter}
                    variant={filter === media.filter ? 'primary' : 'secondary'}
                    onPress={() => void selectFilter(filter)} disabled={busy}
                  />
                ))}
              </Actions>
            </>
          )
      ) : <Note colors={colors}>{t('拍摄照片或选择相册项目后可在这里预览。')}</Note>}
      {feedback ? <Note colors={colors}>{feedbackText(t, feedback)}</Note> : null}
    </ServiceScreen>
  );
}

export function SaltedImageDemo({ colors, title, id }: ServiceProps) {
  const t = useServiceText();
  const codecLabel = (code: ImageCodec) => code === 'Hexadecimal' ? t('十六进制') : code;
  const routeCodec = imageCodecs.find(code => `${id} ${title}`.toLowerCase().includes(code.toLowerCase()));
  const [codec, setCodec] = useState<ImageCodec>(routeCodec ?? 'Base64');
  const [uri, setURI] = useState<string | null>(null);
  const [archive, setArchive] = useState('');
  const [restored, setRestored] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<ServiceFeedback>('');
  const [busy, setBusy] = useState(false);

  async function choose() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset) throw new Error('相册未返回可用图片');
      const context = ImageManipulator.manipulate(asset.uri);
      if (asset.width > 900) context.resize({ width: 900 });
      const snapshot = await context.renderAsync();
      const png = await snapshot.saveAsync({ format: SaveFormat.PNG });
      const bytes = await new File(png.uri).bytes();
      setURI(png.uri);
      setArchive(encodeImage(bytes, codec));
      setRestored(null);
      setFeedback(['编码完成 · %@ B', bytes.length]);
    } catch (error) {
      setFeedback(['编码失败：%@', errorText(error)]);
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    try {
      if (!archive) throw new Error('请先选取图片并完成编码');
      const bytes = decodeImage(archive, codec);
      const file = new File(Paths.cache, `jobs-restored-${Date.now()}.png`);
      await file.write(bytes);
      setRestored(file.uri);
      setFeedback(['图片往返成功：%@ B', bytes.length]);
    } catch (error) {
      setFeedback(['去盐或还原失败：%@', errorText(error)]);
    }
  }

  return (
    <ServiceScreen colors={colors}>
      {!routeCodec && (
        <Actions>
          {imageCodecs.map(option => (
            <ServiceAction
              colors={colors} title={codecLabel(option)} key={option}
              selected={codec === option} variant={codec === option ? 'primary' : 'secondary'}
              onPress={() => {
                setCodec(option);
                setURI(null);
                setArchive('');
                setRestored(null);
                setFeedback('');
              }}
              disabled={busy}
            />
          ))}
        </Actions>
      )}
      <Actions>
        <ServiceAction colors={colors} title={t('选取相册图片')} onPress={() => void choose()} disabled={busy} />
        <ServiceAction colors={colors} title={t('编码转译成图片')} variant="secondary" onPress={restore} disabled={!archive || busy} />
      </Actions>
      {uri && (
        <View style={styles.imageRow}>
          <Image accessibilityLabel={t('原始图片')} source={{ uri }} resizeMode="contain" style={styles.thumbnail} />
          {restored ? (
            <Image accessibilityLabel={t('已还原的图片')} source={{ uri: restored }} resizeMode="contain" style={styles.thumbnail} />
          ) : null}
        </View>
      )}
      {feedback ? <Note colors={colors}>{feedbackText(t, feedback)}</Note> : null}
      <Console
        colors={colors}
        label={t('%@ 编码数据', codecLabel(codec))}
        value={archive ? archive.slice(0, 1000) + (archive.length > 1000 ? '\n\n' + t('……仅展示前 1000 个字符') : '') : t('暂无编码数据')}
      />
    </ServiceScreen>
  );
}

const styles = StyleSheet.create({
  preview: { width: '100%', height: 240, borderRadius: 10 },
  imageRow: { flexDirection: 'row', gap: 10, minHeight: 96 },
  thumbnail: { flex: 1, height: 96, borderRadius: 8 },
});
