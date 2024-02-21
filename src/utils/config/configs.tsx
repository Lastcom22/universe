/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { useEffect, useState } from "react";

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
 const fetchConfigs = async () => {
    try {
        const response = await fetch('/api/edgeConfig');
        if (response.ok) {
            const result = await response.json();
            return result;
          } else {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Error en la solicitud de la API.');
          }
    }catch {

    }
} 

 const ConfigsEdge = () => {
    const [config, setConfig] = useState('')
   
    useEffect(() => {
        async function getConfig() {
            const config = await fetchConfigs();
            setConfig(config);
        }
        getConfig();
    }, []);

    return config;

}
export default ConfigsEdge;
