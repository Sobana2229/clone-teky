import { CaretLeft, CaretRight } from "@phosphor-icons/react";

function PaginationPages({ totalPages = 0, currentPage = 1, setCurrentPage }) {
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
    }
  };

  const renderPageNumbers = () => {
    const pageNumbers = [];
    const maxPages = 7;
    const range = 1;
    let startPage = Math.max(1, currentPage - range);
    let endPage = Math.min(totalPages, currentPage + range);

    if (totalPages <= maxPages) {
        for (let i = 1; i <= totalPages; i++) {
            pageNumbers.push(i);
        }

        return pageNumbers;
    }

    if (startPage > 1) {
        pageNumbers.push(1);
        if (startPage > 2) {
            pageNumbers.push("...");
        }
    }

    for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            pageNumbers.push("...");
        }
        pageNumbers.push(totalPages);
    }

    return pageNumbers;
  };

  return (
    <div className="h-8 w-fit flex items-center gap-2">
      {/* Previous button */}
      <button
        className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-gray-100 disabled:hover:bg-transparent disabled:cursor-not-allowed disabled:opacity-40"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={totalPages <= 1 || currentPage === 1}
      >
        <CaretLeft size={18} weight="bold" className="text-gray-600" />
      </button>

      {/* Page numbers */}
      <div className="h-8 flex items-center gap-2">
        {renderPageNumbers().map((page, index) => {
          if (page === "...") {
            return (
              <span
                key={index}
                className="px-2 text-gray-400 select-none"
              >
                {page}
              </span>
            );
          }

          const isActive = currentPage == page;
          return (
            <button
              key={index}
              className={`h-8 min-w-8 px-3 flex items-center justify-center rounded-lg transition-colors ${
                isActive
                  ? "bg-gray-100 text-gray-900 font-medium"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
              }`}
              onClick={() => typeof page === "number" && handlePageChange(page)}
            >
              {page}
            </button>
          );
        })}
      </div>

      {/* Next button */}
      <button
        className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-gray-100 disabled:hover:bg-transparent disabled:cursor-not-allowed disabled:opacity-40"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={totalPages <= 1 || currentPage === totalPages}
      >
        <CaretRight size={18} weight="bold" className="text-gray-600" />
      </button>
    </div>
  );
}

export default PaginationPages;
