import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { useState } from "react";
import { ExtraFieldType } from "@prisma/client";
import withPermission, { type WithPermissionProps } from "@/hof/withPermission";
import NotAuthorized from "../ui-component/NotAuthorized";
import withSnackbar, { type WithSnackbarProps } from "@/hoc/withSnackbar";
import ExtraFieldsInput from "../ui-component/ExtraFieldsInputs";

const CreateUserExtraField = ({ checkPermission, toggleToast }: WithPermissionProps & WithSnackbarProps) => {
    const router = useRouter();

    const [titleUserExtraField, setTitleUserExtraField] = useState<string>();
    const [identificationUserExtraField, setIdentificationUserExtraField] = useState<string>();
    const [placeholderUserExtraField, setPlaceholderUserExtraField] = useState<string>();
    const [descriptionUserExtraField, setDescriptionUserExtraField] = useState<string>();
    const [optionsValue, setOptionsValue] = useState<string>();
    const [requireUserExtraField, setRequireUserExtraField] = useState<boolean>();
    const [typeUserExtraField, setTypeUserExtraField] = useState<ExtraFieldType>();
    const [classIdeaExtraField, setClassIdeaExtraField] = useState<string>();
    const [hidenInView, setHidenInView] = useState<boolean>();
    const [position, setPosition] = useState(0);
    
    const userExtraFieldMutation = api.userExtraField.create.useMutation();

    const createUserExtraField = () => {
        userExtraFieldMutation.mutateAsync({
            description: descriptionUserExtraField ?? '',
            identification: identificationUserExtraField ?? '',
            placeholder: placeholderUserExtraField ?? '',
            title: titleUserExtraField ?? '',
            required: requireUserExtraField ?? false,
            options: optionsValue,
            position: position,
            hide: hidenInView ?? false,
            class: classIdeaExtraField ?? '',
            type: typeUserExtraField ?? ExtraFieldType.STRING
        })
            .then((val) => router.push(`/admin/config/userExtraFields/${val.id}/view`))
            .catch((err) => toggleToast(err as string))
    }

    const isAllowed = checkPermission('create_update_user_extra_field');

    if (!isAllowed) return <NotAuthorized />

    return (
        <ExtraFieldsInput user title={titleUserExtraField as string}  className={classIdeaExtraField as string}
        setClass={(val) => setClassIdeaExtraField(val)} setTitle={(val) => setTitleUserExtraField(val)}
            identification={identificationUserExtraField as string} setIdentification={(val) => setIdentificationUserExtraField(val)} 
            placeholder={placeholderUserExtraField as string} setPlaceholder={(val) => setPlaceholderUserExtraField(val)}
            options={optionsValue as string} setOptions={(val) => setOptionsValue(val)}
            description={descriptionUserExtraField as string} setDescription={(val) => setDescriptionUserExtraField(val)}
            type={typeUserExtraField as ExtraFieldType} setType={(val) => setTypeUserExtraField(val as ExtraFieldType)}
            require={requireUserExtraField as boolean} setRequire={() => setRequireUserExtraField((prev) => !prev)}
            hide={hidenInView as boolean} setHide={() => setHidenInView((prev) => !prev)}
            position={position} setPosition={(val) => setPosition(val)}
            mutation={() => createUserExtraField()} />
    )
}

export default withSnackbar(withPermission(CreateUserExtraField));