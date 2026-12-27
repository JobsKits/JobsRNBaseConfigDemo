import { useServiceText } from '../../localization';
import { useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import {
  Actions, Console, Field, Note, ServiceAction, ServiceScreen, errorText, type ServiceProps,
} from '../../ui';
import { compressString, decompressString } from '@jobs-rn/codecs';

export function CompressionDemo({ colors }: ServiceProps) {
  const t = useServiceText();
  const [decompressing, switchOperation] = useState(false);
  const [customPlain, setPlain] = useState<string>();
  const plain = customPlain ?? t('这是一个需要压缩的字符串');
  const [compressed, setCompressed] = useState('');
  const [mirrored, setMirrored] = useState('');
  const [toDecode, setToDecode] = useState('');
  const [decoded, setDecoded] = useState('');
  const [failure, setFailure] = useState('');

  function run() {
    try {
      if (decompressing) {
        setDecoded(decompressString(toDecode));
      } else {
        const output = compressString(plain);
        setCompressed(output);
        if (!toDecode || toDecode === mirrored) {
          setToDecode(output);
          setMirrored(output);
          setDecoded('');
        }
      }
      setFailure('');
    } catch (error) {
      if (decompressing) setDecoded('');
      else setCompressed('');
      setFailure(t(decompressing ? '解压失败：%@' : '压缩失败：%@', t(errorText(error))));
    }
  }

  return (
    <ServiceScreen colors={colors}>
      <Actions>
        <ServiceAction
          colors={colors}
          title={t('字符串压缩')}
          selected={!decompressing}
          variant={decompressing ? 'secondary' : 'primary'}
          onPress={() => { switchOperation(false); setFailure(''); }}
        />
        <ServiceAction
          colors={colors}
          title={t('字符串解压')}
          selected={decompressing}
          variant={decompressing ? 'primary' : 'secondary'}
          onPress={() => { switchOperation(true); setFailure(''); }}
        />
      </Actions>
      <Field
        colors={colors}
        label={t(decompressing ? '压缩后字符串' : '原始字符串')}
        value={decompressing ? toDecode : plain}
        onChangeText={decompressing ? setToDecode : setPlain}
        autoCorrect={false}
        autoCapitalize="none"
        multiline
      />
      <Field
        colors={colors}
        label={t(decompressing ? '原始字符串' : '压缩后字符串')}
        value={decompressing ? decoded : compressed}
        editable={false}
        multiline
      />
      <Actions><ServiceAction colors={colors} title={t(decompressing ? '开始解压' : '开始压缩')} onPress={run} /></Actions>
      {failure ? <Note colors={colors}>{failure}</Note> : null}
    </ServiceScreen>
  );
}

export function ClipboardDemo({ colors }: ServiceProps) {
  const t = useServiceText();
  const copiedSample = t('财神到，四季发财！！！！');
  const [customInput, setInput] = useState<string>();
  const input = customInput ?? t('请粘贴！！！');
  const [feedback, setFeedback] = useState('');

  async function copy() {
    try {
      await Clipboard.setStringAsync(copiedSample);
      setFeedback(t('已复制，请在下方文本框长按粘贴'));
    } catch (error) {
      setFeedback(t('复制失败') + ' · ' + t(errorText(error)));
    }
  }

  return (
    <ServiceScreen colors={colors}>
      <Actions>
        <ServiceAction
          colors={colors}
          title={t('请点击复制：%@', copiedSample)}
          onPress={() => void copy()}
          onLongPress={() => void copy()}
          variant="secondary"
        />
      </Actions>
      <Field colors={colors} label={t('粘贴内容')} value={input} onChangeText={setInput} multiline />
      {feedback ? <Console colors={colors} label={t('剪贴板提示')} value={feedback} /> : null}
    </ServiceScreen>
  );
}
