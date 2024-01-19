/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/restrict-plus-operands */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */


export const centerTextPlugin = {
    id: 'centerText',
    beforeDraw: (chart: { data: any; width: any; height: any; ctx: any }) => {
      const totalUser = chart.data.datasets[0].data[0] + chart.data.datasets[0].data[1];
      const percentage = (chart.data.datasets[0].data[0] / totalUser) * 100;
      const width = chart.width;
      const height = chart.height;
      const ctx = chart.ctx;
      ctx.restore();
      const fontSizeBig = (height / 120).toFixed(2);
      ctx.font = fontSizeBig + 'em sans-serif';
      ctx.textBaseline = 'middle';
      const textBig = isNaN(percentage) ? '0%' : `${percentage.toFixed(0)}%`;
      const textXBig = Math.round((width - ctx.measureText(textBig).width) / 2);
      const textYBig = height / 2 - 20;
      ctx.fillText(textBig, textXBig, textYBig);
      const fontSizeSmall = (height / 250).toFixed(2);
      ctx.font = fontSizeSmall + 'em sans-serif';
      const textSmall = `${chart.data.datasets[0].data[0]}/${totalUser}`;
      const textXSmall = Math.round((width - ctx.measureText(textSmall).width) / 2);
      const textYSmall = height / 2 + 10;
      ctx.fillText(textSmall, textXSmall, textYSmall);
      ctx.save();
    }
  };