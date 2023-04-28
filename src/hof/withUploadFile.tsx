import uploadFile from '@/hooks/uploadFile';

export interface WithUploadFileProps {
  uploadFn: (file: File[], errorCallback: (err: Error) => void) => Promise<string[]>;
}

const withUploadFile = <P extends object>(WrappedComponent: React.ComponentType<P>): React.FC<Omit<P, 'uploadFn'>> => {
  const Component = ({ ...props }: Omit<P, 'uploadFn'>) => {
    const uploadFn = (file: File[], errorCallback: (err: Error) => void) => {
      return uploadFile(file)
        .then((uploadedFileUrl) => (uploadedFileUrl && uploadedFileUrl.length > 0 ? uploadedFileUrl : ['']))
        .catch(errorCallback);
    };

    return <WrappedComponent {...(props as P)} uploadFn={uploadFn} />;
  };
  Component.displayName = 'withUploadFile';
  return Component;
};

export default withUploadFile;
