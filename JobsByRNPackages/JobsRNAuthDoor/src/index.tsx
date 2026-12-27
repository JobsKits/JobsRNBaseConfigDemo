import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Action, type DemoColors } from '@jobs-rn/controls';

export type JobsAuthMode = 'login' | 'register' | 'recovery';
export type JobsAuthSubmit = { mode: JobsAuthMode; account: string; password: string; remember: boolean };
type AuthField = 'account' | 'password' | 'confirmation';
export type JobsAuthError = { field: AuthField; text: string };
export type JobsAuthSuggestion = { account: string; password?: string };
type Translate = (value: string) => string;

const modeTitles = { login: '登录', register: '注册', recovery: '忘记密码' } as const;
const usernamePattern = /^[A-Za-z0-9_]{3,32}$/;

function passwordIsValid(password: string, minimum: number) {
  const characters = Array.from(password);
  const bytes = characters.reduce((length, character) => {
    const value = character.codePointAt(0) ?? 0;
    return length + (value < 0x80 ? 1 : value < 0x800 ? 2 : value < 0x10000 ? 3 : 4);
  }, 0);
  return characters.length >= Math.max(1, minimum) && characters.length <= 128 && bytes <= 512;
}

function Input({ colors, t, name, label, text, onChange, error, secret, disabled, children }: {
  colors: DemoColors;
  t: Translate;
  name: AuthField;
  label: string;
  text: string;
  onChange: (value: string) => void;
  error?: string;
  secret?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const shake = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!error) return;
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(reduced => {
      if (reduced || !active) return;
      Animated.sequence([-5, 4, -3, 2, 0].map(toValue =>
        Animated.timing(shake, { toValue, duration: 48, useNativeDriver: true }),
      )).start();
    });
    return () => {
      active = false;
      shake.stopAnimation();
      shake.setValue(0);
    };
  }, [error, shake]);

  return (
    <View>
      {!!error && <Text accessibilityLiveRegion="polite" style={{ color: colors.danger, marginBottom: 5 }}>{error}</Text>}
      <Animated.View style={[
        styles.field, { borderColor: error ? colors.danger : focused ? colors.accent : colors.border,
          backgroundColor: colors.background, transform: [{ translateX: shake }] },
      ]}>
        <TextInput
          keyboardAppearance={colors.keyboardAppearance}
          testID={`jobs.auth.${name}`}
          accessibilityLabel={label}
          placeholder={label}
          placeholderTextColor={colors.muted}
          style={[styles.input, { color: colors.text }]}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!disabled}
          secureTextEntry={secret && !revealed}
          value={text}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {focused && !!text && !disabled && (
          <Pressable testID={`jobs.auth.${name}.clear`} accessibilityRole="button" accessibilityLabel={t('清除输入')}
            style={styles.accessory} onPress={() => onChange('')}>
            <Text style={{ color: colors.accent, fontSize: 20 }}>×</Text>
          </Pressable>
        )}
        {secret && (
          <Pressable testID={`jobs.auth.${name}.visibility`} accessibilityRole="button" disabled={disabled}
            style={styles.accessory} onPress={() => setRevealed(value => !value)}>
            <Text style={{ color: colors.accent }}>{t(revealed ? '隐藏密码' : '显示密码')}</Text>
          </Pressable>
        )}
      </Animated.View>
      {focused && children}
    </View>
  );
}

export function JobsAuthDoor({
  colors, t = value => value, variant = '1', suggestions = [], minimumPasswordLength = 4, onRememberChange, onModeFeedback, submit,
}: {
  colors: DemoColors;
  t?: Translate;
  variant?: '1' | '2';
  suggestions?: readonly JobsAuthSuggestion[];
  minimumPasswordLength?: number;
  onRememberChange?: (account: string, remember: boolean) => void;
  onModeFeedback?: () => void;
  submit: (request: JobsAuthSubmit) => Promise<JobsAuthError | undefined> | JobsAuthError | undefined;
}) {
  const [mode, setMode] = useState<JobsAuthMode>('login');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<JobsAuthError>();
  const [pending, setPending] = useState(false);
  const [pickedSuggestion, setPickedSuggestion] = useState<string>();
  const inFlight = useRef(false);

  const switchTo = (next: JobsAuthMode) => {
    if (next === mode || inFlight.current) return;
    Keyboard.dismiss();
    setMode(next);
    setError(undefined);
    setPassword('');
    setConfirmation('');
    setRemember(false);
    setPickedSuggestion(undefined);
    onModeFeedback?.();
  };

  const normalizedPassword = password.normalize('NFC');
  const normalizedConfirmation = confirmation.normalize('NFC');
  const needsConfirmation = mode !== 'login';
  const mismatch = needsConfirmation && confirmation.length > 0 && normalizedConfirmation !== normalizedPassword;
  const canSubmit = usernamePattern.test(account.trim()) && !pending && (
    needsConfirmation
      ? passwordIsValid(normalizedPassword, minimumPasswordLength) && normalizedConfirmation === normalizedPassword
      : password.length > 0
  );

  const handleSubmit = async () => {
    if (!canSubmit || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    Keyboard.dismiss();
    try {
      const failure = await submit({ mode, account: account.trim(), password: normalizedPassword,
        remember: mode === 'login' && remember });
      setError(failure);
      if (!failure) {
        setPassword('');
        setConfirmation('');
        setMode('login');
        setPickedSuggestion(undefined);
      }
    } catch {
      setError({ field: 'password', text: t('操作未完成') });
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  };

  const query = account.trim().toLocaleLowerCase();
  const matches = query && !pickedSuggestion && !pending && mode === 'login'
    ? suggestions.filter(entry => entry.account.toLocaleLowerCase().includes(query)).slice(0, 5)
    : [];

  const switchLabel = t(mode === 'login' ? '新用户注册' : '返回登录');

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border },
      variant === '1' ? styles.split : undefined]}>
      {variant === '1' && (
        <Pressable disabled={pending} accessibilityRole="button" style={[styles.rail, { backgroundColor: colors.accent }]}
          onPress={() => switchTo(mode === 'login' ? 'register' : 'login')}>
          <Text style={[styles.railIcon, { color: colors.accent, backgroundColor: colors.accentText }]}>
            {mode === 'login' ? '+' : '←'}
          </Text>
          <Text style={[styles.railText, { color: colors.accentText }]}>{switchLabel}</Text>
        </Pressable>
      )}
      <View style={styles.body}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>{t(modeTitles[mode])}</Text>
        <Input colors={colors} t={t} key={mode + 'account'} name="account" label={t('用户名')} text={account} disabled={pending}
          error={error?.field === 'account' ? error.text : undefined}
          onChange={value => {
            setAccount(value);
            setError(undefined);
            if (pickedSuggestion && pickedSuggestion !== value.trim()) {
              setPassword('');
              setRemember(false);
              setPickedSuggestion(undefined);
            }
          }}>
          {matches.map(entry => {
            const start = entry.account.toLocaleLowerCase().indexOf(query);
            return (
              <Pressable key={entry.account} accessibilityRole="button" style={styles.suggestion} onPress={() => {
                setAccount(entry.account);
                setPassword(entry.password ?? '');
                setRemember(entry.password !== undefined);
                setPickedSuggestion(entry.account);
                setError(undefined);
              }}>
                <Text style={{ color: colors.text }}>
                  {entry.account.slice(0, start)}
                  <Text style={{ color: colors.accent, fontWeight: '700' }}>{entry.account.slice(start, start + query.length)}</Text>
                  {entry.account.slice(start + query.length)}
                </Text>
              </Pressable>
            );
          })}
        </Input>
        <Input colors={colors} t={t} key={mode + 'password'} name="password" label={t('密码')} text={password} secret disabled={pending}
          error={error?.field === 'password' ? error.text : undefined}
          onChange={value => { setPassword(value); setError(undefined); }} />
        {needsConfirmation && (
          <Input colors={colors} t={t} name="confirmation" label={t('确认密码')} text={confirmation} secret disabled={pending}
            error={mismatch ? t('两次输入内容不一致') : error?.field === 'confirmation' ? error.text : undefined}
            onChange={value => { setConfirmation(value); setError(undefined); }} />
        )}
        {mode === 'login' && (
          <View style={styles.options}>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: remember, disabled: pending }} disabled={pending}
              onPress={() => {
                setRemember(!remember);
                onRememberChange?.(account.trim(), !remember);
              }}>
              <Text style={{ color: colors.accent }}>{remember ? '☑ ' : '☐ '}{t('记住密码')}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={pending} onPress={() => switchTo('recovery')}>
              <Text style={{ color: colors.accent }}>{t('找回密码')}</Text>
            </Pressable>
          </View>
        )}
        <Action colors={colors} title={t(mode === 'recovery' ? '重置密码' : modeTitles[mode])}
          disabled={!canSubmit} onPress={() => void handleSubmit()} />
        <Text style={{ color: colors.muted, textAlign: 'center', fontSize: 12 }}>{t('Jobs 荣誉出品')}</Text>
        {variant === '2' && (
          <Action colors={colors} disabled={pending} title={switchLabel}
            onPress={() => switchTo(mode === 'login' ? 'register' : 'login')} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 18, overflow: 'hidden' },
  split: { flexDirection: 'row' },
  rail: { alignItems: 'center', justifyContent: 'center', gap: 10, width: 64, paddingHorizontal: 9 },
  railIcon: { textAlign: 'center', textAlignVertical: 'center', lineHeight: 34, width: 34, height: 34,
    borderRadius: 17, overflow: 'hidden', fontSize: 21, fontWeight: '700' },
  railText: { textAlign: 'center', fontWeight: '600', fontSize: 15 },
  body: { flex: 1, gap: 12, padding: 14 },
  title: { textAlign: 'center', fontWeight: '700', fontSize: 23, marginVertical: 4 },
  field: { minHeight: 48, borderRadius: 11, borderWidth: 1, flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, fontSize: 15, paddingHorizontal: 10, minHeight: 48 },
  accessory: { minWidth: 36, minHeight: 44, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  options: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  suggestion: { paddingVertical: 9, paddingHorizontal: 10 },
});
