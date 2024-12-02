import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { ExtraFieldType, type UserExtraField } from '@prisma/client';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '../../../ui-component/NotAuthorized';
import ExtraFieldsInput from '../../../ui-component/ExtraFieldsInputs';

const EditUserExtraField = ({ userExtraField, checkPermission }: { userExtraField: UserExtraField } & WithPermissionProps) => {
  const router = useRouter();

  const [titleUserExtraField, setTitleUserExtraField] = useState<string>(userExtraField?.title ?? '');
  const [identificationUserExtraField, setIdentificationUserExtraField] = useState<string>(userExtraField?.identification ?? '');
  const [placeholderUserExtraField, setPlaceholderUserExtraField] = useState<string>(userExtraField?.placeholder ?? '');
  const [descriptionUserExtraField, setDescriptionUserExtraField] = useState<string>(userExtraField?.description ?? '');
  const [optionsValue, setOptionsValue] = useState<string>(userExtraField?.options ?? '');
  const [requireUserExtraField, setRequireUserExtraField] = useState<boolean>(userExtraField?.required ?? false);
  const [typeUserExtraField, setTypeUserExtraField] = useState<ExtraFieldType>(userExtraField?.type ?? ExtraFieldType.STRING);
  const [classIdeaExtraField, setClassIdeaExtraField] = useState<string>(userExtraField?.class ?? '');
  const [hidenInView, setHidenInView] = useState<boolean>(userExtraField?.hide);
  const [position, setPosition] = useState(userExtraField?.position ?? 0);

  const userExtraFieldMutation = api.userExtraField.edit.useMutation();

  const editUserExtraEdit = () => {
    userExtraFieldMutation
      .mutateAsync({
        id: userExtraField.id,
        identification: identificationUserExtraField ?? '',
        placeholder: placeholderUserExtraField ?? '',
        title: titleUserExtraField ?? '',
        position: position,
        options: optionsValue ?? '',
        class: classIdeaExtraField ?? '',
        required: requireUserExtraField ?? false,
        type: typeUserExtraField ?? ExtraFieldType.STRING,
        hide: hidenInView ?? false
      })
      .then((val) => router.push(`/admin/config/userExtraFields/${val.id}/view`))
      .catch((err) => console.log(err));
  };

  const isAllowed = checkPermission('create_update_user_extra_field');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <ExtraFieldsInput
          user
          title={titleUserExtraField}
          setTitle={(val) => setTitleUserExtraField(val)}
          identification={identificationUserExtraField}
          setIdentification={(val) => setIdentificationUserExtraField(val)}
          className={classIdeaExtraField}
          setClass={(val) => setClassIdeaExtraField(val)}
          placeholder={placeholderUserExtraField}
          setPlaceholder={(val) => setPlaceholderUserExtraField(val)}
          options={optionsValue}
          setOptions={(val) => setOptionsValue(val)}
          description={descriptionUserExtraField}
          setDescription={(val) => setDescriptionUserExtraField(val)}
          type={typeUserExtraField}
          setType={(val) => setTypeUserExtraField(val as ExtraFieldType)}
          require={requireUserExtraField}
          setRequire={() => setRequireUserExtraField((prev) => !prev)}
          hide={hidenInView}
          setHide={() => setHidenInView((prev) => !prev)}
          mutation={() => editUserExtraEdit()}
          position={position}
          setPosition={(val) => setPosition(val)}
        />
      )}
    </>
  );
};

export default withPermission(EditUserExtraField);
