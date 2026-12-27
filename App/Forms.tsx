import AsyncStorage from '@react-native-async-storage/async-storage';
import { Action, Card, DemoPage, Field, Label, Segmented } from '@jobs-rn/controls';
import { JobsAuthDoor, type JobsAuthSubmit } from '@jobs-rn/auth-door';
import { useSocialFeedback } from '@jobs-rn/social';
import { Icon, ListRow, useEnvironment } from '@jobs-rn/shell';
import { useNavigation, usePreventRemove } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

const formIDs = new Set(['JobsPostDraftDemoVC', 'LGOEditProfileDemoVC', 'JobsAppDoorDemoVC']);
const draftKey = 'jobs.rn.post-draft.v1';
export const profileStorageKey = 'jobs.rn.profile.v1';
type Media = { uri: string; type: 'image' | 'video' };
type Draft = { text: string; media: Media[] };
const emptyDraft: Draft = { text: '', media: [] };

export function supportsFormDemo({ id }: { id: string }) {
  return formIDs.has(id);
}

export function FormDemo({ id }: { id: string }) {
  if (id === 'JobsPostDraftDemoVC') return <PostDraft />;
  if (id === 'LGOEditProfileDemoVC') return <Profile />;
  return <AuthDemo />;
}

async function pickMedia(directory: string, mediaTypes: ImagePicker.MediaType[], multiple: boolean): Promise<Media[]> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes, allowsMultipleSelection: multiple, quality: 0.8 });
  if (result.canceled) return [];
  const folder = new Directory(Paths.document, directory);
  folder.create({ idempotent: true, intermediates: true });
  return Promise.all(result.assets.map(async (item, index) => {
    const file = new File(item.uri);
    const destination = new File(folder, Date.now() + '-' + index + (file.extension || (item.type === 'video' ? '.mp4' : '.jpg')));
    await file.copy(destination);
    return { uri: destination.uri, type: item.type === 'video' ? 'video' : 'image' };
  }));
}

function PostDraft() {
  const { colors, t, notify } = useEnvironment();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [ready, setReady] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [picking, setPicking] = useState(false);
  const pending = useRef<(() => void) | undefined>(undefined);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(draftKey).then((raw) => {
      if (raw && active) setDraft(JSON.parse(raw));
    }).catch(() => {}).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  usePreventRemove(dirty, ({ data }) => {
    Alert.alert(t('提示'), t('保存草稿？'), [
      { text: t('取消'), style: 'cancel' },
      { text: t('不保存'), style: 'destructive', onPress: () => {
        AsyncStorage.removeItem(draftKey).then(() => {
          pending.current = () => { navDispatch.current?.(data.action); };
          setDirty(false);
        }).catch(() => notify(t('保存失败')));
      } },
      { text: t('保存'), onPress: () => {
        AsyncStorage.setItem(draftKey, JSON.stringify(draft)).then(() => {
          pending.current = () => { navDispatch.current?.(data.action); };
          setDirty(false);
        }).catch(() => notify(t('保存失败')));
      } },
    ]);
  });

  const navigation = useNavigation();
  const navDispatch = useRef(navigation.dispatch);
  navDispatch.current = navigation.dispatch;
  useEffect(() => {
    if (dirty || !pending.current) return;
    const resume = pending.current;
    pending.current = undefined;
    resume();
  }, [dirty]);
  const append = async (type: ImagePicker.MediaType) => {
    setPicking(true);
    try {
      const media = await pickMedia('jobs-post', [type], true);
      if (!media.length) return;
      setDraft((old) => ({ ...old, media: [...old.media, ...media].slice(0, 9) }));
      setDirty(true);
    } catch {
      notify(t('选择媒体失败'));
    } finally {
      setPicking(false);
    }
  };
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <DemoPage colors={colors}>
        <Field colors={colors} value={draft.text} maxLength={500} multiline editable={ready} placeholder={t('分享此刻的想法')}
          onChangeText={(text) => { setDraft((old) => ({ ...old, text })); setDirty(true); }} />
        <Label colors={colors} muted>{draft.text.length}/500</Label>
        <View style={styles.media}>
          {draft.media.map((item) => (
            <Pressable key={item.uri} accessibilityRole="button" accessibilityLabel={t('删除')} onLongPress={() => {
              setDraft((old) => ({ ...old, media: old.media.filter(({ uri }) => uri !== item.uri) }));
              setDirty(true);
            }} style={[styles.thumbnail, { backgroundColor: colors.surface }]}>
              {item.type === 'image' ? <Image source={{ uri: item.uri }} style={styles.thumbnail} /> : <Icon name="play-circle-outline" color={colors.accent} />}
            </Pressable>
          ))}
        </View>
        <Action colors={colors} title={t('选择媒体')} disabled={!ready || picking || draft.media.length >= 9} onPress={() => Alert.alert(t('选择媒体'), undefined, [
          { text: t('选择图片'), onPress: () => void append('images') },
          { text: t('选择视频'), onPress: () => void append('videos') },
          { text: t('取消'), style: 'cancel' },
        ])} />
        <Action colors={colors} title={t('发布')} disabled={!draft.text.trim() && !draft.media.length}
          onPress={() => AsyncStorage.removeItem(draftKey).then(() => {
            setDraft(emptyDraft);
            setDirty(false);
            notify(t('已完成本地发布演示'));
          }).catch(() => notify(t('保存失败')))} />
      </DemoPage>
    </KeyboardAvoidingView>
  );
}

type ProfileData = { avatar?: string; nickname: string; gender: string; birthday?: string; bio: string };
const defaultProfile: ProfileData = { nickname: 'Jobs', gender: '未设置', bio: '' };
const datePart = (value: number) => String(value).padStart(2, '0');
const range = (max: number) => Array.from({ length: max }, (_, index) => index + 1);

function Profile() {
  const { colors, t, notify } = useEnvironment();
  const [profile, setProfile] = useState(defaultProfile);
  const [editing, setEditing] = useState(false);
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [day, setDay] = useState(now.getDate());
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(profileStorageKey).then((value) => {
      if (active && value) setProfile({ ...defaultProfile, ...JSON.parse(value) });
    }).catch(() => {}).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(profileStorageKey, JSON.stringify(profile)).catch(() => notify(t('保存失败')));
  }, [profile, loaded]);
  const maxMonth = year === now.getFullYear() ? now.getMonth() + 1 : 12;
  const safeMonth = Math.min(month, maxMonth);
  const lastDay = new Date(year, safeMonth, 0).getDate();
  const maxDay = year === now.getFullYear() && safeMonth === now.getMonth() + 1 ? now.getDate() : lastDay;
  const safeDay = Math.min(day, maxDay);
  const openBirthday = () => {
    const [savedYear, savedMonth, savedDay] = profile.birthday?.split('-').map(Number) ?? [];
    setYear(savedYear ?? now.getFullYear());
    setMonth(savedMonth ?? now.getMonth() + 1);
    setDay(savedDay ?? now.getDate());
    setEditing(true);
  };
  return (
    <DemoPage colors={colors}>
      <View style={[styles.formCard, { backgroundColor: colors.surface }]}>
        <ListRow title={t('头像')} icon="person-circle-outline" onPress={() => {
          if (!loaded) return;
          pickMedia('jobs-profile', ['images'], false).then(([asset]) => {
            if (asset) setProfile((old) => ({ ...old, avatar: asset.uri }));
          }).catch(() => notify(t('选择图片失败')));
        }} action={profile.avatar ? <Image source={{ uri: profile.avatar }} style={styles.avatar} /> : <Icon name="chevron-forward" size={17} />} />
        <ListRow title={t('昵称')} subtitle={profile.nickname} icon="person-outline" onPress={() => Alert.alert(t('等级达到2级才能修改昵称'))} />
        <ListRow title={t('性别')} subtitle={t(profile.gender)} icon="people-outline" onPress={() => Alert.alert(t('性别'), undefined, [
          { text: t('男'), onPress: () => setProfile((old) => ({ ...old, gender: '男' })) },
          { text: t('女'), onPress: () => setProfile((old) => ({ ...old, gender: '女' })) },
          { text: t('取消'), style: 'cancel' },
        ])} />
        <ListRow title={t('生日')} subtitle={profile.birthday ?? t('选择年月日')} icon="calendar-outline" onPress={openBirthday} separate={false} />
      </View>
      <Modal supportedOrientations={['portrait', 'portrait-upside-down', 'landscape']}
        visible={editing} transparent animationType="slide" onRequestClose={() => setEditing(false)}>
        <View style={[styles.modal, { backgroundColor: colors.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: colors.background }]}>
            <View style={styles.sheetActions}>
              <Action colors={colors} title={t('取消')} onPress={() => setEditing(false)} />
              <Action colors={colors} title={t('确定')} onPress={() => {
                setProfile((old) => ({ ...old, birthday: `${year}-${datePart(safeMonth)}-${datePart(safeDay)}` }));
                setEditing(false);
              }} />
            </View>
            <View style={styles.wheels}>
              <Picker accessibilityLabel={t('年')} style={styles.wheel} selectedValue={year} onValueChange={setYear} itemStyle={{ color: colors.text }}>
                {range(now.getFullYear() - 1899).reverse().map((item) => <Picker.Item color={colors.text} key={item} label={String(item + 1899)} value={item + 1899} />)}
              </Picker>
              <Picker accessibilityLabel={t('月')} style={styles.wheel} selectedValue={safeMonth} onValueChange={setMonth} itemStyle={{ color: colors.text }}>
                {range(maxMonth).map((item) => <Picker.Item color={colors.text} key={item} label={datePart(item)} value={item} />)}
              </Picker>
              <Picker accessibilityLabel={t('日')} style={styles.wheel} selectedValue={safeDay} onValueChange={setDay} itemStyle={{ color: colors.text }}>
                {range(maxDay).map((item) => <Picker.Item color={colors.text} key={item} label={datePart(item)} value={item} />)}
              </Picker>
            </View>
          </View>
        </View>
      </Modal>
    </DemoPage>
  );
}

function AuthDemo() {
  const { colors, t, notify } = useEnvironment();
  const feedback = useSocialFeedback();
  const [variant, setVariant] = useState<'1' | '2'>('1');
  const [session, setSession] = useState('');
  const [users, setUsers] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<Record<string, string | undefined>>({});
  const submit = ({ mode, account, password, remember }: JobsAuthSubmit) => {
    const exists = Object.hasOwn(users, account);
    if (mode === 'register') {
      if (exists) return { field: 'account', text: t('用户名已经被注册') } as const;
      setUsers(previous => ({ ...previous, [account]: password }));
      notify(t('注册成功'));
      return;
    }
    if (!exists) return { field: 'account', text: t('不存在此用户名') } as const;
    if (mode === 'recovery') {
      setUsers(previous => ({ ...previous, [account]: password }));
      if (Object.hasOwn(history, account)) {
        setHistory(previous => ({ ...previous, [account]: undefined }));
      }
      notify(t('密码已重置'));
      return;
    }
    if (users[account] !== password) return { field: 'password', text: t('密码错误') } as const;
    setHistory(previous => ({ ...previous, [account]: remember ? password : undefined }));
    setSession(account);
  };
  return (
    <DemoPage colors={colors}>
      <Segmented colors={colors} options={['1', '2'] as const} value={variant} onChange={setVariant} />
      {session ? <Card colors={colors}>
        <Label colors={colors}>{session}</Label>
        <Action colors={colors} title={t('退出登录')} onPress={() => setSession('')} />
      </Card> : (
        <JobsAuthDoor colors={colors} t={t} variant={variant} onModeFeedback={feedback}
          suggestions={Object.entries(history).map(([account, password]) => ({ account, password }))}
          onRememberChange={(account, enabled) => {
            if (!enabled && Object.hasOwn(history, account)) {
              setHistory(previous => ({ ...previous, [account]: undefined }));
            }
          }}
          submit={submit} />
      )}
    </DemoPage>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  media: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumbnail: { width: 78, height: 78, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  formCard: { borderRadius: 13, overflow: 'hidden' },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  modal: { flex: 1, justifyContent: 'flex-end' },
  sheet: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 26, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  sheetActions: { flexDirection: 'row', justifyContent: 'space-between' },
  wheels: { flexDirection: 'row' },
  wheel: { flex: 1 },
});
