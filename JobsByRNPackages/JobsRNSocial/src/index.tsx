import { AvatarHistory } from './Sections/feature-pages/AvatarHistory';
import { Comments } from './Sections/feature-pages/Comments';
import { MessageListDemo } from './Sections/feature-pages/MessageListDemo';
import { Messages } from './Sections/feature-pages/Messages';
import { Moments } from './Sections/basic-navigation/Moments';
import { MediaGridDemo } from './Sections/basic-navigation/MediaGridDemo';

export function supportsSocialDemo({ id }: { id: string }) {
  return [
    'JobsMediaGridDemoVC',
    'JobsMediaGridMomentsDemoVC',
    'MessageListDemoVC',
    'JobsAvatarHistoryDemoVC',
    'JobsSwiftCommentDemoVC',
    'GKPhotoBrowserByUIKitDemoVC',
    'GKPhotoBrowserByTextureSwiftSupportDemoVC',
  ].includes(id);
}

export function SocialDemo({ id, onOpenOrdinaryMessages }: { id: string; onOpenOrdinaryMessages?: () => void }) {
  switch (id) {
    case 'JobsMediaGridDemoVC':
      return <MediaGridDemo />;
    case 'JobsMediaGridMomentsDemoVC':
      return <Moments texture={false} />;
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

export { JobsAvatarHistory, type JobsAvatarItem, type JobsAvatarSelection } from './Sections/feature-pages/AvatarHistory';
export { useSocialFeedback } from './feedback';
