import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// page numbers to show, e.g. [1, "...", 4, 5, 6, "...", 12]
const pageList = (page, totalPages, siblings) => {
  const pages = [];
  const start = Math.max(2, page - siblings);
  const end = Math.min(totalPages - 1, page + siblings);
  pages.push(1);
  if (start > 2) pages.push("start-gap");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < totalPages - 1) pages.push("end-gap");
  if (totalPages > 1) pages.push(totalPages);
  return pages;
};

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const numberButton = (p) => (
    <Button
      key={p}
      variant={p === page ? "default" : "outline"}
      size="icon-lg"
      className="rounded-xl"
      onClick={() => onPageChange(p)}
      aria-label={`Page ${p}`}
      aria-current={p === page ? "page" : undefined}
    >
      {p}
    </Button>
  );

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="lg"
          className="rounded-xl"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft /> <span className="hidden sm:inline">Previous</span>
        </Button>

        {/* desktop: page numbers */}
        <div className="hidden items-center gap-1.5 sm:flex">
          {pageList(page, totalPages, 1).map((p) =>
            typeof p === "number" ? (
              numberButton(p)
            ) : (
              <span key={p} className="px-1 text-muted-foreground">
                …
              </span>
            )
          )}
        </div>
        {/* mobile: compact */}
        <span className="px-3 text-sm font-semibold sm:hidden">
          Page {page} of {totalPages}
        </span>

        <Button
          variant="outline"
          size="lg"
          className="rounded-xl"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span> <ChevronRight />
        </Button>
      </div>
    </nav>
  );
};

export default Pagination;
