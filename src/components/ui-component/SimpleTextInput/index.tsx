/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/display-name */
/* eslint-disable @typescript-eslint/no-explicit-any */
import 'react-quill/dist/quill.snow.css';
import 'react-quill/dist/quill.bubble.css';
import 'quill-mention/dist/quill.mention.css';
import styles from './SimpleTextInput.module.css';
import dynamic from 'next/dynamic';
import withUploadFile, { type WithUploadFileProps } from '@/hof/withUploadFile';
import TitleRequired from '@/components/ui-component/TitleRequired';
import { env } from '@/env.mjs';
import { type MutableRefObject, useMemo, useRef, useState } from 'react';
import type ReactQuill from 'react-quill';
import { type ReactQuillProps } from 'react-quill';
import { CircularProgress } from '@mui/material';

const QuillNoSSRWrapper = dynamic(
  async () => {
    const { default: RQ } = await import('react-quill');

    return ({ forwardRef, ...props }: ReactQuillProps & { forwardRef: MutableRefObject<any> }) => <RQ ref={forwardRef} {...props} />;
  },
  { ssr: false }
);

function emptyAction() {
  return;
}

type ToolbarOption = string | { [key: string]: any };

type ToolbarOptions = Array<Array<ToolbarOption>>;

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
  uploadFn,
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
}: Props & WithUploadFileProps) => {
  const [loading, setLoading] = useState(false);

  const quillRef = useRef<ReactQuill | null>(null);

  const quillImageCallback = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();

    input.onchange = async () => {
      const file = input.files?.[0];

      if (!file) return;

      setLoading(true);

      try {
        const [uploadedUrl] = await uploadFn([file], handleUploadError);
        if (!uploadedUrl) {
          console.error('Error: No se pudo obtener la URL de la imagen subida.');
          setLoading(false);
          return;
        }

        insertImageInEditor(uploadedUrl);
      } catch (error) {
        console.error('Error al subir la imagen:', error);
      } finally {
        setLoading(false);
      }
    };
  };

  const handleUploadError = (error: any) => {
    console.error('Error al subir la imagen:', error);
  };

  const insertImageInEditor = (imageUrl: string) => {
    const quillObj = quillRef?.current?.getEditor();
    const range = quillObj?.getSelection();

    if (quillObj && range) {
      quillObj.insertEmbed(range.index, 'image', imageUrl);
    } else {
      console.error('Error: No se pudo obtener la instancia del editor o la selección.');
    }
  };

  const toolbarOptions: ToolbarOptions = [
    ['bold', 'italic', 'underline', 'strike'],
    ['blockquote', 'code-block'],
    ['link', 'image', 'video', 'formula'],
    [{ header: 1 }, { header: 2 }],
    [{ list: 'ordered' }, { list: 'bullet' }, { list: 'check' }],
    [{ size: ['small', false, 'large', 'huge'] }],
    [
      {
        color: [
          '#000000',
          '#e60000',
          '#ff9900',
          '#ffff00',
          '#008a00',
          '#0066cc',
          '#9933ff',
          '#ffffff',
          '#facccc',
          '#ffebcc',
          '#ffffcc',
          '#cce8cc',
          '#cce0f5',
          '#ebd6ff',
          '#bbbbbb',
          '#f06666',
          '#ffc266',
          '#ffff66',
          '#66b966',
          '#66a3e0',
          '#c285ff',
          '#888888',
          '#a10000',
          '#b26b00',
          '#b2b200',
          '#006100',
          '#0047b2',
          '#6b24b2',
          '#444444',
          '#5c0000',
          '#663d00',
          '#666600',
          '#003700',
          '#002966',
          '#3d1466',
          env.NEXT_PUBLIC_PRIMARY,
          env.NEXT_PUBLIC_PRIMARY_DARK,
          env.NEXT_PUBLIC_SECONDARY,
          env.NEXT_PUBLIC_SECONDARY_DARK,
          env.NEXT_PUBLIC_TERTIARY,
          '#ff6200'
        ]
      }
    ],
    [
      {
        background: [
          '#000000',
          '#e60000',
          '#ff9900',
          '#ffff00',
          '#008a00',
          '#0066cc',
          '#9933ff',
          '#ffffff',
          '#facccc',
          '#ffebcc',
          '#ffffcc',
          '#cce8cc',
          '#cce0f5',
          '#ebd6ff',
          '#bbbbbb',
          '#f06666',
          '#ffc266',
          '#ffff66',
          '#66b966',
          '#66a3e0',
          '#c285ff',
          '#888888',
          '#a10000',
          '#b26b00',
          '#b2b200',
          '#006100',
          '#0047b2',
          '#6b24b2',
          '#444444',
          '#5c0000',
          '#663d00',
          '#666600',
          '#003700',
          '#002966',
          '#3d1466',
          env.NEXT_PUBLIC_PRIMARY,
          env.NEXT_PUBLIC_PRIMARY_DARK,
          env.NEXT_PUBLIC_SECONDARY,
          env.NEXT_PUBLIC_SECONDARY_DARK,
          env.NEXT_PUBLIC_TERTIARY,
          '#ff6200'
        ]
      }
    ],
    [{ font: [] }],
    [{ align: [] }],
    ['clean']
  ];

  const modules = useMemo(
    () => ({
      toolbar: {
        container: toolbarOptions,
        handlers: {
          image: quillImageCallback
        }
      }
    }),
    []
  );

  return (
    <div className={`relative my-5 w-full ${containerClassName ?? ''}`}>
      {loading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white bg-opacity-75">
          <CircularProgress />
        </div>
      )}
      <div className={loading ? 'cursor-wait' : ''}>
        <TitleRequired id={id} title={title} required={required} />
        <QuillNoSSRWrapper
          forwardRef={quillRef}
          modules={modules}
          className={`${!removeHeight ? styles.quill ?? '' : ''} ${theme === 'bubble' ? styles.quillBubble ?? '' : ''} ${className ?? ''}`}
          theme={theme ?? 'snow'}
          placeholder={placeholder}
          defaultValue={textValue}
          value={textValue}
          onChange={changeText}
          bounds={selectorContainer}
          onBlur={onBlur ?? emptyAction}
        />
        <p className="label-text-xs text-right">{subtitle}</p>
      </div>
    </div>
  );
};

export default withUploadFile(SimpleTextInput);
