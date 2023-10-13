


import React from "react";

type filterDate = {
    createdByIdea?: {
      some?: {
        active: boolean;
      };
    };
    createdAt?: {
      gte?: string;
      lte?: string;
    };
    category?: {
      in?: string[]; 
    };
  };

type ChildComponentProps = {
  filterDate: filterDate;
  setFilter: React.Dispatch<React.SetStateAction<filterDate>>; // Tipo de la función setFilter
};

function FilterComponent({filterDate,  setFilter }: ChildComponentProps) {
    const updateFilter = () => {
        setFilter({
          ...filterDate,
          category: {
            in: ["value1", "value2", "value3"],
          },
       
        });
      };
    
      return (
        <div>
          {/* Contenido de tu componente secundario */}
          <button onClick={updateFilter}>Actualizar Filtro</button>
        </div>
      );
    }
    
export default FilterComponent;
