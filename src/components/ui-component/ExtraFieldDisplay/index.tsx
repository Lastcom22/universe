import { ExtraFieldType } from "@prisma/client"
import InputText from "../InputText"
import { Autocomplete, type AutocompleteRenderInputParams, Checkbox, FormControlLabel, TextField } from "@mui/material"
import type { SyntheticEvent } from "react"

interface Props {
    type: ExtraFieldType,
    id: string,
    title: string,
    require: boolean,
    onChange: (val: string | null | boolean) => void,
    placeholder: string,
    value: string,
    options: string
}

const ExtraFieldDisplay = ({
    type,
    id,
    title,
    require,
    onChange,
    placeholder,
    value,
    options
}: Props) => {
    if (type === ExtraFieldType.STRING || type === ExtraFieldType.NUMBER) {
        return <InputText type={type === ExtraFieldType.STRING ? "search" : "number"} title={title} required={require} onChange={(val) => onChange(val as string | boolean | null)} id={`extra-field-${id}`} placeholder={placeholder ?? ''} value={value} />
    }
    if (type === ExtraFieldType.BOOLEAN) {
        return <FormControlLabel control={<Checkbox onChange={(_, checked) => onChange(checked)} value={value} />} label={title} />
    }
    if (type === ExtraFieldType.AUTOCOMPLETE) {
        return <Autocomplete
            renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label="options" />}
            options={options?.split(",").map((it) => it.trim()) ?? []}
            title={title}
            onChange={(event: SyntheticEvent, value: string | null) => onChange(value)}
            id={`extra-field-${id}`}
            placeholder={placeholder ?? ''}
            value={value} />
    }else {
        return null;
    }
}

export default ExtraFieldDisplay;