export const rawFormat = (date: string)=>{
    const fechaOriginal = new Date(date);

    const year = fechaOriginal.getFullYear(); // Obtener el año (ej. 2023)
    const month = `0${fechaOriginal.getMonth() + 1}`.slice(-2); // Obtener el mes (agregando un cero al principio y tomando los dos últimos dígitos)
    const day = `0${fechaOriginal.getDate()}`.slice(-2); // Obtener el día (agregando un cero al principio y tomando los dos últimos dígitos)
    
    const fechaFormateada = `${year}-${month}-${day}T00:00:00`;
  
  
    return fechaFormateada
}