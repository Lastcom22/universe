/* eslint-disable @typescript-eslint/no-explicit-any */
import 'react-quill/dist/quill.snow.css';
import 'react-quill/dist/quill.bubble.css';
import 'quill-mention/dist/quill.mention.css';
import styles from './SimpleTextInput.module.css';
import dynamic from 'next/dynamic';
import TitleRequired from '@/components/ui-component/TitleRequired';

const ReactQuillDynamic = dynamic(() => import('react-quill'), { ssr: false });

function emptyAction() {
  return;
}


type ToolbarOption =
| string
| { [key: string]: any };

type ToolbarOptions = Array<Array<ToolbarOption>>;
type ModuleOptions = Record<string, Array<Array<string | { [key: string]: any }>>>;

type Props = {
  changeText?: (text: string) => void;
  textValue?: string;
  placeholder: string;
  theme?: 'bubble' | 'snow';
  selectorContainer?: string;
  className?: string;
  onBlur?: () => void;
  title?: string;
  containerClassName?: string;
  required?: boolean;
  id: string;
  subtitle?: string;
  removeHeight?: boolean;
};

const SimpleTextInput = ({
  changeText,
  placeholder,
  theme,
  removeHeight,
  textValue,
  selectorContainer,
  className,
  onBlur,
  title,
  containerClassName,
  required,
  id,
  subtitle
}: Props) => {


const toolbarOptions: ToolbarOptions = [
  ['bold', 'italic', 'underline', 'strike'],
  ['blockquote', 'code-block'],
  ['link', 'image', 'video', 'formula'],
  [{ 'header': 1 }, { 'header': 2 }],
  [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'list': 'check' }],
  [{ 'size': ['small', false, 'large', 'huge'] }],
  [{ 'color': [] }, { 'background': [] }],
  [{ 'font': [] }],
  [{ 'align': [] }],
  ['clean']
];

  const modules: ModuleOptions = {
    toolbar: toolbarOptions
  };

  return (
    <div className={`my-5 w-full ${containerClassName ?? ''}`}>
      <TitleRequired id={id} title={title} required={required} />
      <ReactQuillDynamic
        modules={modules}
        className={`${!removeHeight ? styles.quill ?? '': ''} ${theme === 'bubble' ? styles.quillBubble ?? '' : ''} ${className ?? ''}`}
        theme={theme ?? 'snow'}
        placeholder={placeholder}
        defaultValue={textValue}
        value={textValue}
        onChange={changeText}
        bounds={selectorContainer}
        onBlur={onBlur ?? emptyAction}
      />
      <p className="text-right label-text-xs">{subtitle}</p>
    </div>
  );
};

export default SimpleTextInput;
