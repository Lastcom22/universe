import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { ExtraFieldType, type IdeaExtraField } from '@prisma/client';
import NotAuthorized from '../../../ui-component/NotAuthorized';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import ExtraFieldsInput from '../../../ui-component/ExtraFieldsInputs';

const EditIdeaExtraField = ({ ideaExtraField, checkPermission }: { ideaExtraField: IdeaExtraField } & WithPermissionProps) => {
  const router = useRouter();

  const [titleIdeaExtraField, setTitleIdeaExtraField] = useState<string>(ideaExtraField?.title ?? '');
  const [classIdeaExtraField, setClassIdeaExtraField] = useState<string>(ideaExtraField?.class ?? '');
  const [identificationIdeaExtraField, setIdentificationIdeaExtraField] = useState<string>(ideaExtraField?.identification ?? '');
  const [placeholderIdeaExtraField, setPlaceholderIdeaExtraField] = useState<string>(ideaExtraField?.placeholder ?? '');
  const [descriptionIdeaExtraField, setDescriptionIdeaExtraField] = useState<string>(ideaExtraField?.description ?? '');
  const [requireIdeaExtraField, setRequireIdeaExtraField] = useState<boolean>(ideaExtraField?.required ?? false);
  const [optionsValue, setOptionsValue] = useState<string>(ideaExtraField?.options ?? '');
  const [typeIdeaExtraField, setTypeIdeaExtraField] = useState<ExtraFieldType>(ideaExtraField?.type ?? ExtraFieldType.STRING);
  const [hidenInView, setHidenInView] = useState<boolean>(ideaExtraField?.hide);
  const [position, setPosition] = useState(ideaExtraField.position ?? 0);

  const ideaExtraFieldMutation = api.ideaExtraField.edit.useMutation();

  const editIdeaExtrEdit = () => {
    ideaExtraFieldMutation
      .mutateAsync({
        id: ideaExtraField.id,
        description: descriptionIdeaExtraField ?? '',
        identification: identificationIdeaExtraField ?? '',
        placeholder: placeholderIdeaExtraField ?? '',
        title: titleIdeaExtraField ?? '',
        options: optionsValue ?? '',
        position: position,
        class: classIdeaExtraField ?? '',
        required: requireIdeaExtraField ?? false,
        hide: hidenInView ?? false,
        type: typeIdeaExtraField ?? ExtraFieldType.STRING
      })
      .then((val) => router.push(`/admin/config/ideaExtraFields/${val.id}/view`).catch((err) => console.log(err)))
      .catch((err) => console.log(err));
  };

  const isAllowed = checkPermission('create_update_idea_extra_fields');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <ExtraFieldsInput
          user={false}
          title={titleIdeaExtraField}
          setTitle={(val) => setTitleIdeaExtraField(val)}
          identification={identificationIdeaExtraField}
          setIdentification={(val) => setIdentificationIdeaExtraField(val)}
          placeholder={placeholderIdeaExtraField}
          setPlaceholder={(val) => setPlaceholderIdeaExtraField(val)}
          className={classIdeaExtraField}
          setClass={(val) => setClassIdeaExtraField(val)}
          options={optionsValue}
          setOptions={(val) => setOptionsValue(val)}
          description={descriptionIdeaExtraField}
          setDescription={(val) => setDescriptionIdeaExtraField(val)}
          type={typeIdeaExtraField}
          setType={(val) => setTypeIdeaExtraField(val as ExtraFieldType)}
          require={requireIdeaExtraField}
          setRequire={() => setRequireIdeaExtraField((prev) => !prev)}
          hide={hidenInView}
          setHide={() => setHidenInView((prev) => !prev)}
          mutation={() => editIdeaExtrEdit()}
          position={position}
          setPosition={(val) => setPosition(val)}
        />
      )}
    </>
  );
};

export default withPermission(EditIdeaExtraField);
