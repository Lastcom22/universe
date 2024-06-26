import React from 'react';
import { type Prisma } from '@prisma/client';
import { type contentCarrousel } from '../../Admin/CMS/Carrousel/View';
import CardWidgetView from '../../CardWidget';
import { api } from '@/utils/api';

const CardWidget = ({ widget }: { widget: { type: string; content: Prisma.JsonValue } }) => {
  const widgetContent = widget.content as { ids: contentCarrousel[] };
  const ids = widgetContent.ids?.map((id) => id);
  const allIds = ids?.map((item) => item.id);
  const { data, isLoading } = api.cardWidget.getAll.useQuery({ id: allIds });
  if (isLoading) return <>...</>;

  return (
    <div className="mb-12 w-full max-w-6xl mx-auto">
      <div className="m-2 grid w-full grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-3">
        {data?.map((card) => (
          <CardWidgetView key={card.id} card={card} />
        ))}
      </div>
    </div>
  );
};

export default CardWidget;
