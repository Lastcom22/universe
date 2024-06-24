/* eslint-disable @typescript-eslint/no-explicit-any */
import 'react-quill/dist/quill.snow.css';
import 'react-quill/dist/quill.bubble.css';
import 'quill-mention/dist/quill.mention.css';
import styles from './SimpleTextInput.module.css';
import dynamic from 'next/dynamic';
import TitleRequired from '@/components/ui-component/TitleRequired';
import { env } from '@/env.mjs';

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
    [{ 'color': ['#000000', '#e60000', '#ff9900', '#ffff00', '#008a00', '#0066cc', '#9933ff', '#ffffff', '#facccc', '#ffebcc', '#ffffcc', '#cce8cc', '#cce0f5', '#ebd6ff', '#bbbbbb', '#f06666', '#ffc266', '#ffff66', '#66b966', '#66a3e0', '#c285ff', '#888888', '#a10000', '#b26b00', '#b2b200', '#006100', '#0047b2', '#6b24b2', '#444444', '#5c0000', '#663d00', '#666600', '#003700', '#002966', '#3d1466', env.NEXT_PUBLIC_PRIMARY, env.NEXT_PUBLIC_PRIMARY_DARK, env.NEXT_PUBLIC_SECONDARY, env.NEXT_PUBLIC_SECONDARY_DARK, env.NEXT_PUBLIC_TERTIARY, '#ff6200'] }],
    [{ 'background': ['#000000', '#e60000', '#ff9900', '#ffff00', '#008a00', '#0066cc', '#9933ff', '#ffffff', '#facccc', '#ffebcc', '#ffffcc', '#cce8cc', '#cce0f5', '#ebd6ff', '#bbbbbb', '#f06666', '#ffc266', '#ffff66', '#66b966', '#66a3e0', '#c285ff', '#888888', '#a10000', '#b26b00', '#b2b200', '#006100', '#0047b2', '#6b24b2', '#444444', '#5c0000', '#663d00', '#666600', '#003700', '#002966', '#3d1466', env.NEXT_PUBLIC_PRIMARY, env.NEXT_PUBLIC_PRIMARY_DARK, env.NEXT_PUBLIC_SECONDARY, env.NEXT_PUBLIC_SECONDARY_DARK, env.NEXT_PUBLIC_TERTIARY, '#ff6200'] }],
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
