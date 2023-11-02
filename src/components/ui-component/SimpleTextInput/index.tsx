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
};

const SimpleTextInput = ({
  changeText,
  placeholder,
  theme,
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
  const modules: Record<string, string[][]> = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['link', 'clean']
    ]
  };

  return (
    <div className={`my-5 w-full bg-white ${containerClassName ?? ''}`}>
      <TitleRequired id={id} title={title} required={required} />
      <ReactQuillDynamic
        modules={modules}
        className={`${styles.quill ?? ''} ${theme === 'bubble' ? styles.quillBubble ?? '' : ''} ${className ?? ''}`}
        theme={theme ?? 'snow'}
        placeholder={placeholder}
        defaultValue={textValue}
        onChange={changeText}
        bounds={selectorContainer}
        onBlur={onBlur ?? emptyAction}
      />
      <p className="text-right text-[10px] text-primary">{subtitle}</p>
    </div>
  );
};

export default SimpleTextInput;
