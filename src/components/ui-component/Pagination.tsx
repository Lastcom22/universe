import { ReactElement, useMemo } from "react";
import PaginationButton from "./PaginationButton";
import { useTranslations } from "next-intl";
import { faAngleLeft, faAngleRight, faAnglesLeft, faAnglesRight } from "@fortawesome/free-solid-svg-icons";
import { getUserLocaleMessages } from "@/utils/messages";
import Layout from "@/layout";
import { GetServerSidePropsContext } from "next";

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
      const arrLen = Math.ceil(total / elementsPerPage);
      return new Array<number>(arrLen > 0 ? arrLen : 0).fill(0);
    }, [total, elementsPerPage]);
  
    return (
      <>
        <div className="flex w-full flex-col items-end ">
          <div>
            {!isFirst && <PaginationButton label={t('button.first')} icon={faAnglesLeft} onClick={firstPage} iconStart />}
            {!isFirst && <PaginationButton label={t('button.prev')} icon={faAngleLeft} onClick={prevPage} iconStart />}
  
            {!(total <= elementsPerPage) &&
              pages.map((_, pageNum) => (
                <PaginationButton
                  active={pageNum === currentPage}
                  key={`page-btn-${pageNum}`}
                  label={(pageNum + 1).toString()}
                  icon={faAngleLeft}
                  onClick={goToPage(pageNum)}
                />
              ))}
  
            {!isLast && <PaginationButton label={t('button.next')} icon={faAngleRight} onClick={nextPage} iconEnd />}
            {!isLast && <PaginationButton label={t('button.last')} icon={faAnglesRight} onClick={lastPage} iconEnd />}
          </div>
          <p>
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
