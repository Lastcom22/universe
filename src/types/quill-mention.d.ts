import { type UserSearchData } from '@actions/User/User';

declare module 'quill-mention' {
  export interface SuggestedMention extends UserSearchData {
    id: string | number;
    value: string;
    denotationChar?: string;
    link?: string;
    target?: string;
    disabled?: boolean;
  }

  export type QuillModule = 'toolbar' | 'mention';

  export declare type SuggestMentionFn = (searchTerm: string) => Promise<readonly SuggestedMention[]>;

  export declare type RenderListFn = (matches: readonly SuggestedMention[], searchTerm?: string) => void;

  export declare type MentionProps =
    | {
        withMentions?: false;
        suggestMention?: never;
        mentionsConfig?: never;
      }
    | {
        withMentions: true;
        suggestMention: SuggestMentionFn;
        mentionsConfig: Partial<MentionsConfig>;
      };

  export interface MentionsConfig {
    source?: (searchTerm: string, renderList: RenderListFn, mentionChar: string) => void; // null
    renderItem?: (item: SuggestedMention, searchTerm: string) => React.ReactNode; // function
    allowedChars?: string | ((denotationChar: string) => string); // [a-zA-Z0-9_]
    minChars?: number; // 0
    maxChars?: number; // 31
    offsetTop?: number; // 2
    offsetLeft?: number; // 0
    mentionDenotationChars?: string[]; // ["@"]
    isolateCharacter?: boolean; // false
    fixMentionsToQuill?: boolean; // false
    showDenotationChar?: boolean; // true
    defaultMenuOrientation?: 'bottom' | 'top'; // 'bottom'
    blotName?: string; // 'mention'
    dataAttributes?: string[]; // ['id', 'value', 'denotationChar', 'link', 'target','disabled']
    onOpen?: () => void;
    onBeforeClose?: () => void;
    onClose?: () => void;
    onSelect?: (item: SuggestedMention, insertItem: (item: SuggestedMention, programmaticInsert?: boolean) => void) => void;
    linkTarget?: '_blank' | '_self' | '_parent' | '_top';
    listItemClass?: string; // 'ql-mention-list-item'
    mentionContainerClass?: string; // 'ql-mention-list-container'
    mentionListClass?: string; // 'ql-mention-list
    spaceAfterInsert?: boolean; // true
    positioningStrategy?: 'absolute' | 'normal' | 'fixed'; // 'absolute'
    renderLoading?: () => React.ReactNode;
    selectKeys?: number[]; // [13]
  }
}
