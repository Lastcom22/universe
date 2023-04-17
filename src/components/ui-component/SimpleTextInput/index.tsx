import 'react-quill/dist/quill.snow.css';
import 'react-quill/dist/quill.bubble.css';
import 'quill-mention/dist/quill.mention.css';
import styles from './SimpleTextInput.module.css';
import dynamic from 'next/dynamic';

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
  label?: string;
  containerClassName?: string;
  required?: boolean;
  id?: string;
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
  label,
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
    <div className={`my-5 w-full ${containerClassName ?? ''}`}>
      {!!label && (
        <label htmlFor={id} className="block font-semibold">
          {required ? (
            <abbr title="necesario" className="cursor-help">
              *
            </abbr>
          ) : (
            ''
          )}
          {label}
        </label>
      )}

      <ReactQuillDynamic
        modules={modules}
        className={`${styles.quill ?? ''} ${theme === 'bubble' ? styles.quillBubble ?? '' : ''} ${className ?? ''}`}
        theme={theme ?? 'snow'}
        placeholder={placeholder}
        value={textValue}
        onChange={changeText}
        bounds={selectorContainer}
        onBlur={onBlur ?? emptyAction}
      />
      <p className="text-right text-[10px] text-primary">{subtitle}</p>
    </div>
  );
};

export default SimpleTextInput;
