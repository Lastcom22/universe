import { type HTMLInputTypeAttribute, type ReactElement, useEffect, useRef } from 'react';
import Layout from '@/layout/index';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import Button from '@/components/ui-component/Button';

interface InputTextProps {
  label: string;
  id: string;
  type: HTMLInputTypeAttribute;
  required?: boolean;
	disabled?: boolean;
  defaultValue?: string | number | readonly string[];
  onChange: (value: unknown) => void;
}
const InputText = ({ id, label, type, required, disabled, defaultValue, onChange }: InputTextProps) => {
  const [value, setValue] = useState<string | number | readonly string[]>(defaultValue ?? '');

  useEffect(() => {
    onChange(value);
  }, [value, onChange]);

  return (
    <div className='w-full my-5'>
      <label htmlFor={id} className="block font-semibold">
        {required ? <abbr title="necesario" className='cursor-help'>*</abbr> : ''}
        {label}
      </label>
      <input 
				className='border border-[#ccc] text-[#555] w-full block p-1 px-3 rounded my-2 disabled:bg-[#eee] disabled:cursor-not-allowed'
				id={id} 
				disabled={disabled}
				type={type} 
				value={value} 
				onChange={(ev) => setValue(ev.target.value)} 
			/>
    </div>
  );
};

const Edit = () => {
  const { data } = useSession();

  const user = data?.user;

  const updateName = (val: string) => {
    console.log({ name: val });
  };
  const updateEmail = (val: string) => {
    console.log({ email: val });
  };

  return (
    <>
      <div className='w-1/2'>
        <ul className='list-none flex gap-1 mb-5'>
          <li className='px-5'>Cuenta</li>
          <li className='px-5' >Perfil</li>
          <li className='px-5' >Idioma</li>
        </ul>
        <div className='w-full'>
          <InputText id={"user-name-inpt"} label="Nombre de usuario" type={'text'} required defaultValue={user?.name ?? ''} disabled onChange={updateName} />
          <InputText id={"user-email-inpt"} label="Correo electrónico" type={'email'} required defaultValue={user?.email ?? ''} onChange={updateEmail} />
					<Button label='Guardar cambios'/>
				</div>

      </div>
    </>
  );
};

Edit.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};
export default Edit;
