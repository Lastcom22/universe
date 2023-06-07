import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { ExtraFieldType, UserExtraField } from "@prisma/client";
import withPermission, { type WithPermissionProps } from "@/hof/withPermission";
import NotAuthorized from "../ui-component/NotAuthorized";
import ExtraFieldsInput from "../ui-component/ExtrraFieldsInputs";

const EditUserExtraField = ({ userExtraField, checkPermission } : {userExtraField: UserExtraField} & WithPermissionProps) => {
    const router = useRouter();

    const [titleUserExtraField, setTitleUserExtraField] = useState<string>(userExtraField?.title ?? '');
    const [identificationUserExtraField, setIdentificationUserExtraField] = useState<string>(userExtraField?.identification ?? '');
    const [placeholderUserExtraField, setPlaceholderUserExtraField] = useState<string>(userExtraField?.placeholder ?? '');
    const [descriptionUserExtraField, setDescriptionUserExtraField] = useState<string>(userExtraField?.description ?? '');
    const [optionsValue, setOptionsValue] = useState<string>(userExtraField?.options ?? '');
    const [requireUserExtraField, setRequireUserExtraField] = useState<boolean>(userExtraField?.required ?? false);
    const [typeUserExtraField, setTypeUserExtraField] = useState<ExtraFieldType>(userExtraField?.type ?? ExtraFieldType.STRING);

    useEffect(() => {
        if(userExtraField) {
            setTitleUserExtraField(userExtraField?.title)
            setIdentificationUserExtraField(userExtraField?.identification)
            setPlaceholderUserExtraField(userExtraField?.placeholder ?? '')
            setDescriptionUserExtraField(userExtraField?.description)
            setRequireUserExtraField(userExtraField?.required)
            setOptionsValue(userExtraField?.options ?? '')
            setTypeUserExtraField(userExtraField?.type)
        }
    }, [userExtraField])

    const userExtraFieldMutation = api.userExtraField.edit.useMutation();

    const editUserExtraEdit = () => {
        userExtraFieldMutation.mutateAsync({
            id: userExtraField.id,
            description: descriptionUserExtraField ?? '',
            identification: identificationUserExtraField ?? '',
            placeholder: placeholderUserExtraField ?? '',
            title: titleUserExtraField ?? '',
            required: requireUserExtraField ?? false,
            type: typeUserExtraField ?? ExtraFieldType.STRING
        })
        .then((val) => router.push(`/userExtraFields/${val.id}/view`))
        .catch((err) => console.log(err))
    }

    const isAllowed = checkPermission("create_update_user_extra_field")

    return(
        <>
            {!isAllowed && <NotAuthorized/>}
            {isAllowed  && <ExtraFieldsInput title={titleUserExtraField as string} setTitle={(val) => setTitleUserExtraField(val as string)}
            identification={identificationUserExtraField as string} setIdentification={(val) => setIdentificationUserExtraField(val as string)} 
            placeholder={placeholderUserExtraField as string} setPlaceholder={(val) => setPlaceholderUserExtraField(val as string)}
            options={optionsValue as string} setOptions={(val) => setOptionsValue(val as string)}
            description={descriptionUserExtraField as string} setDescription={(val) => setDescriptionUserExtraField(val)}
            type={typeUserExtraField as ExtraFieldType} setType={(val) => setTypeUserExtraField(val as ExtraFieldType)}
            require={requireUserExtraField as boolean} setRequire={() => setRequireUserExtraField((prev) => !prev)}
            mutation={() => editUserExtraEdit()} />}
        </>
    )
}

export default withPermission(EditUserExtraField);