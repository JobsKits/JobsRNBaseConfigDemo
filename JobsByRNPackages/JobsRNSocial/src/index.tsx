import { AvatarHistory } from './AvatarHistory';
import { Comments } from './Comments';
import { MessageListDemo } from './MessageListDemo';
import { Messages } from './Messages';
import { Moments } from './Moments';

export function supportsSocialDemo({ id }: { id: string }) {
  return [
    'MessageListDemoVC',
    'JobsAvatarHistoryDemoVC',
    'JobsSwiftCommentDemoVC',
    'GKPhotoBrowserByUIKitDemoVC',
    'GKPhotoBrowserByTextureSwiftSupportDemoVC',
  ].includes(id);
}

export function SocialDemo({ id, onOpenOrdinaryMessages }: { id: string; onOpenOrdinaryMessages?: () => void }) {
  switch (id) {
    case 'JobsAvatarHistoryDemoVC':
      return <AvatarHistory />;
    case 'MessageListDemoVC':
      return onOpenOrdinaryMessages ? <MessageListDemo onOpenOrdinary={onOpenOrdinaryMessages} /> : <Messages />;
    case 'JobsSwiftCommentDemoVC':
      return <Comments />;
    case 'GKPhotoBrowserByUIKitDemoVC':
      return <Moments texture={false} />;
    case 'GKPhotoBrowserByTextureSwiftSupportDemoVC':
      return <Moments texture />;
    default:
      return null;
  }
}

export { JobsAvatarHistory, type JobsAvatarItem, type JobsAvatarSelection } from './AvatarHistory';
export { useSocialFeedback } from './feedback';
