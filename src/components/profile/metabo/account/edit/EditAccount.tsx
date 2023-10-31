/* eslint-disable react/no-unescaped-entities */
import SelectMetabo from '@/components/ui-component/SelectMetabo';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextAreaMetabo from '@/components/ui-component/TextAreaMetabo';
import { useState } from 'react';

const data = [
  {
    id: '11',
    section: 'Features Activation',
    slug: 'Multilanguage',
    type: 'options',
    desc: 'Whether problems feature is active or not and who can create problems',
    value: 'en-US, es-ES',
    options: ['true', 'false']
  },
  {
    id: '12',
    section: '',
    slug: 'Interface languages',
    type: 'check',
    desc: 'Languages enabled for the UI.',
    value: 'false',
    options: ['ca-ES', 'de-DE', 'en-US', 'es-ES', 'fr-FR', 'it-IT', 'pl-PL', 'pt-BR', 'pt-PT']
  },

  {
    id: '20',
    section: 'Login And Registration',
    slug: 'Days until automatic deactivation',
    type: 'text',
    desc: 'The number of days until is automatically user account locked. If this happens to some user, this needs to request a link and unlock his account.',
    value: '99999',
    options: []
  }
];

const EditAccount = () => {
  const [newData, setNewData] = useState(data);

  const onchange = (newValue: string, id?: string) => {
    const updatedData = [...data];

    const itemToUpdate = updatedData.find((item) => item.id === id);

    if (itemToUpdate) {
      itemToUpdate.value = newValue;
      setNewData(updatedData);
    }
  };

  return (
    <div className="flex w-full justify-center">
      <div className="ml-0 lg:ml-[200px]">
        <h1 className="mb-8 flex justify-center">Comunidad de Innovación</h1>
        {newData.map((x) => {
          return (
            <>
            {x.section && (
               <div className="mb-4 mt-16 flex justify-center text-center">
               <h3>{x.section}</h3>
             </div>
            )}
              <Grid container spacing={2} className="my-5">
                <Grid item xs={12} md={3}>
                  <Box>
                    <h6 className="text-sm font-semibold">{x.slug}:</h6>
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Box>
                    {x.type === 'options' ? (
                      <div>
                        <SelectMetabo items={x.options} onChange={(value) => onchange(value, x.id)} label="Multilanguage" value={x.value} />
                        <p className="text-gray-500">{x.desc}</p>
                      </div>
                    ) : x.type === 'text' ? (
                      <div>
                        <TextAreaMetabo value={x.value} />
                        <p className="mt-2 w-full text-gray-500 md:mt-0 md:w-[505px]">{x.desc}</p>
                      </div>
                    ) : (
                      <div>
                        <FormGroup>
                          {x.options.map((Intlang, i) => (
                            <FormControlLabel key={i} control={<Checkbox />} label={Intlang} />
                          ))}
                        </FormGroup>
                        <p className="text-gray-500">{x.desc}</p>
                      </div>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </>
          );
        })}
      </div>
      <div style={{ position: 'fixed', bottom: 0, width: '100%' }} className="z-10 flex justify-center bg-white p-4">
        <button
          className="focus:shadow-outline mr-[200px] rounded bg-blue-500 px-6 py-3 font-bold text-white hover:bg-blue-700 focus:outline-none"
          type="button"
        >
          Update
        </button>
      </div>
    </div>
  );
};

export default EditAccount;
