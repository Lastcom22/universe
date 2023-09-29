/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import CardGeneral from '@/components/ui-component/CardAnalyticsGeneral';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import ViewContest from './ReportsInnovation/ViewContest';
import ViewBags from './ReportsInnovation/ViewBags';
import ViewCategory from './ReportsInnovation/ViewCategory';
import ViewOthers from './ReportsInnovation/ViewOther';
import ViewRoom from './ReportsInnovation/ViewRoom';
import FlashMessage from '@/utils/flash-messages/messages';

type Option = {
  category: string;
  label: string;
  year: number;
};

const ActivityInnovation = () => {

  const OptionsSelector: Option[] = [
    { category: 'room', label: 'Sala 1', year: 1994 },
    { category: 'room', label: 'Sala 2', year: 1994 },
    { category: 'Bags', label: 'Saco 1', year: 1994 },
    { category: 'contest', label: 'concurso', year: 1994 },
    { category: 'room', label: 'Sala 3', year: 1972 },
    { category: 'room',label: 'Sala 4', year: 1974 },
    { category: 'contest', label: 'contest 3', year: 2008 }
  ];

  const [selectedOption, setSelectedOption] = useState<Option | null>(null);

  const handleAutocompleteChange = (event: any, newValue: Option | null) => {
    setSelectedOption(newValue);
  };

  return (
    <div>
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        <CardGeneral counter={5} icon={true} tooltip="En el periodo seleccionado" title="Concursos activos " />
        <CardGeneral counter={5} icon={true} tooltip="En el periodo seleccionado" title="Salas activas " />
        <CardGeneral counter={5} icon={true} tooltip="Con ideas en el periodo seleccionado" title="Categorías activas " />
        <CardGeneral counter={5} icon={true} tooltip="Con ideas en el periodo seleccionado" title="Sacos activos " />
        <CardGeneral counter={5} icon={true} tooltip="Creadas fuera de concursos y salas" title="Ideas fuera de actividades " />
      </div>
      <div className="flex justify-end my-6">
      <Autocomplete
      id="grouped-demo"
      options={OptionsSelector.sort((a, b) => -b.category.localeCompare(a.category))}
      groupBy={(option) => option.category}
      getOptionLabel={(option) => option.label}
      sx={{ width: 300 }}
      onChange={handleAutocompleteChange}
      renderInput={(params) => <TextField {...params} label="Ver reporte sobre una actividad de innovación" />}
    />
      </div>
     <div className="my-9">
        {!selectedOption && <FlashMessage open={true} severity='info' title={'Por favor, selecciona una actividad de innovación'}/> }
        {selectedOption && selectedOption.category === 'room' && <ViewRoom />}
        {selectedOption && selectedOption.category === 'Bags' && <ViewBags />}
        {selectedOption && selectedOption.category === 'contest' && <ViewContest />}
        {selectedOption && selectedOption.category === 'category' && <ViewCategory />}
        {selectedOption && selectedOption.category === 'others' && <ViewOthers />}
      </div>
    </div>
  );
};

export default ActivityInnovation;
