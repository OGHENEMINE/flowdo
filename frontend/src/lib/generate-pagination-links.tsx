import {
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import { type JSX } from 'react';

const getPageNumbers = (
  currentPage: number,
  totalPages: number,
  delta: number = 2
): (number | '...')[] => {
  const pages: (number | '...')[] = [];
  // Always show the first and last page,
  // plus a window of pages around the current page.
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - delta && i <= currentPage + delta)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }
  return pages;
};

export const generatePaginationLinks = (
  currentPage: number,
  totalPages: number,
  onPageChange: (page: number) => void
): JSX.Element[] => {
  const pageNumbers = getPageNumbers(currentPage, totalPages);
  return pageNumbers.map((page, index) => {
    if (page === '...') {
      return <PaginationEllipsis key={`ellipsis-${index}`} />;
    }
    return (
      <PaginationItem key={page}>
        <PaginationLink
          className="cursor-pointer"
          onClick={() => onPageChange(page as number)}
          isActive={page === currentPage}
        >
          {page}
        </PaginationLink>
      </PaginationItem>
    );
  });
};
