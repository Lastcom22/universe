/* eslint-disable @typescript-eslint/no-unsafe-assignment */
export const FormatDataChartjs = (EvaluationsData: ({ techAverage: number; FormatFromUser?: number } | undefined)[], formatFromUserNumber: number ) => {
    const rangeStart = 0;
    const rangeEnd = formatFromUserNumber;
    const step = 20; // Definir el paso del rango (en este caso, 20)

    const labels = [];
    for (let i = rangeStart; i <= rangeEnd; i += step) {
      labels.push(i);
    }
    const dataByFormatFromUser: number[] = new Array(labels.length).fill(0);

    EvaluationsData?.forEach((data) => {
      const { techAverage } = data as { techAverage: number; FormatFromUser: number };
      const index = Math.floor((techAverage - rangeStart) / step);

      if (index >= 0 && index < dataByFormatFromUser.length) {
        dataByFormatFromUser[index]++;
      }
    });

    return { dataByFormatFromUser, labels };
  };