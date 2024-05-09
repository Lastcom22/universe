/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useMemo } from 'react';
import PaginationButton from '@/components/ui-component/PaginationButton';
import { useTranslations } from 'next-intl';
import { faAngleLeft, faAngleRight, faAnglesLeft, faAnglesRight } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

const Pagination = ({
  viewing,
  total,
  elementsPerPage,
  currentPage,
  isFirst,
  isLast,
  goToPage,
  nextPage,
  prevPage,
  firstPage,
  lastPage
}: {
  viewing: number;
  total: number;
  elementsPerPage: number;
  currentPage: number;
  isFirst?: boolean;
  isLast?: boolean;
  goToPage: (page: number) => () => void;
  nextPage: () => void;
  prevPage: () => void;
  firstPage: () => void;
  lastPage: () => void;
}) => {
  const t = useTranslations('Pagination');

  const pages: Array<number> = useMemo(() => {
    const numPages = Math.ceil(total / elementsPerPage);
    const pagesToShow = 5;
    let startPage = Math.max(0, currentPage - Math.floor(pagesToShow / 2));
    let endPage = startPage + pagesToShow - 1;

    if (endPage >= numPages) {
      endPage = numPages - 1;
      startPage = Math.max(0, endPage - pagesToShow + 1);
    }

    return Array.from({ length: endPage - startPage + 1 }, (_, index) => startPage + index);
  }, [total, elementsPerPage, currentPage]);

  return (
    <>
      <div className="flex w-full flex-col items-end ">
        <div>
          {!isFirst && <PaginationButton label={t('button.first')} icon={faAnglesLeft as IconProp} onClick={firstPage} iconStart />}
          {!isFirst && <PaginationButton label={t('button.prev')} icon={faAngleLeft as IconProp} onClick={prevPage} iconStart />}

          {!(total <= elementsPerPage) && (
            <>
              {pages.map((pageNum) => (
                <PaginationButton
                  active={pageNum === currentPage}
                  key={`page-btn-${pageNum}`}
                  label={(pageNum + 1).toString()}
                  icon={faAngleLeft as IconProp}
                  onClick={goToPage(pageNum)}
                />
              ))}
              {pages.length > 0 && pages[pages.length - 1]! < (Math.ceil(total / elementsPerPage) - 1) && (
                <>
                  <span className='mx-3 ml-5'>...</span>
                  <PaginationButton
                    label={Math.ceil(total / elementsPerPage).toString()}
                    icon={faAngleLeft as IconProp}
                    onClick={goToPage(Math.ceil(total / elementsPerPage) - 1)}
                  />
                </>
              )}
            </>
          )}

          {!isLast && <PaginationButton label={t('button.next')} icon={faAngleRight as IconProp} onClick={nextPage} iconEnd />}
          {!isLast && <PaginationButton label={t('button.last')} icon={faAnglesRight as IconProp} onClick={lastPage} iconEnd />}
        </div>
        <p className="my-5">
          {t('show')}{' '}
          <b>
            {currentPage * elementsPerPage + 1} - {viewing}
          </b>{' '}
          {t('of')} <b>{total}</b>
        </p>
      </div>
    </>
  );
};

export default Pagination;