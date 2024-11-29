import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { ExtraFieldType } from '@prisma/client';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '../../../ui-component/NotAuthorized';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import ExtraFieldsInput from '../../../ui-component/ExtraFieldsInputs';

export const typeOptions = () => {
  return [
    { text: ExtraFieldType.STRING, value: ExtraFieldType.STRING },
    { text: ExtraFieldType.AUTOCOMPLETE, value: ExtraFieldType.AUTOCOMPLETE },
    { text: ExtraFieldType.BOOLEAN, value: ExtraFieldType.BOOLEAN },
    { text: ExtraFieldType.NUMBER, value: ExtraFieldType.NUMBER },
    { text: ExtraFieldType.RADIO, value: ExtraFieldType.RADIO },
    { text: ExtraFieldType.HIDDEN, value: ExtraFieldType.HIDDEN },
    { text: ExtraFieldType.LONGTEXT, value: ExtraFieldType.LONGTEXT },
    { text: ExtraFieldType.CHECK, value: ExtraFieldType.CHECK },
    { text: ExtraFieldType.TIME, value: ExtraFieldType.TIME },
    { text: ExtraFieldType.DATE, value: ExtraFieldType.DATE }
  ];
};

const CreateIdeaExtraField = ({ checkPermission, toggleToast }: WithPermissionProps & WithSnackbarProps) => {
  const router = useRouter();

  const [titleIdeaExtraField, setTitleIdeaExtraField] = useState<string>();
  const [classIdeaExtraField, setClassIdeaExtraField] = useState<string>();
  const [identificationIdeaExtraField, setIdentificationIdeaExtraField] = useState<string>();
  const [placeholderIdeaExtraField, setPlaceholderIdeaExtraField] = useState<string>();
  const [descriptionIdeaExtraField, setDescriptionIdeaExtraField] = useState<string>();
  const [optionsValue, setOptionsValue] = useState<string>();
  const [requireIdeaExtraField, setRequireIdeaExtraField] = useState<boolean>();
  const [typeIdeaExtraField, setTypeIdeaExtraField] = useState<ExtraFieldType>();
  const [hidenInView, setHidenInView] = useState<boolean>();
  const [position, setPosition] = useState(0);

  const ideaExtraFieldMutation = api.ideaExtraField.create.useMutation();

  const createIdeaExtraField = () => {
    ideaExtraFieldMutation
      .mutateAsync({
        description: descriptionIdeaExtraField ?? '',
        identification: identificationIdeaExtraField ?? '',
        placeholder: placeholderIdeaExtraField ?? '',
        title: titleIdeaExtraField ?? '',
        class: classIdeaExtraField,
        required: requireIdeaExtraField ?? false,
        options: optionsValue,
        position: position,
        hide: hidenInView ?? false,
        type: typeIdeaExtraField ?? ExtraFieldType.STRING
      })
      .then((val) => router.push(`/admin/config/ideaExtraFields/${val.id}/view`))
      .catch((err) => toggleToast(err as string));
  };

  const isAllowed = checkPermission('create_update_idea_extra_fields');

  if (!isAllowed) return <NotAuthorized />;

  return (
    <div className='w-full flex justify-center'>
      {isAllowed && (
        <ExtraFieldsInput
          user={false}
          title={titleIdeaExtraField as string}
          className={classIdeaExtraField as string}
          setClass={(val) => setClassIdeaExtraField(val)}
          setTitle={(val) => setTitleIdeaExtraField(val)}
          identification={identificationIdeaExtraField as string}
          setIdentification={(val) => setIdentificationIdeaExtraField(val)}
          placeholder={placeholderIdeaExtraField as string}
          setPlaceholder={(val) => setPlaceholderIdeaExtraField(val)}
          options={optionsValue as string}
          setOptions={(val) => setOptionsValue(val)}
          description={descriptionIdeaExtraField as string}
          setDescription={(val) => setDescriptionIdeaExtraField(val)}
          type={typeIdeaExtraField as ExtraFieldType}
          setType={(val) => setTypeIdeaExtraField(val as ExtraFieldType)}
          require={requireIdeaExtraField as boolean}
          setRequire={() => setRequireIdeaExtraField((prev) => !prev)}
          mutation={() => createIdeaExtraField()}
          hide={hidenInView as boolean}
          setHide={() => setHidenInView((prev) => !prev)}
          position={position}
          setPosition={(val) => setPosition(val)}
        />
      )}
    </div>
  );
};

export default withSnackbar(withPermission(CreateIdeaExtraField));
