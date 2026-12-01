import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SearchX, Search, SlidersHorizontal, X } from "lucide-react";
import Filter from "./Filter";
import Course from "./Course";
import { CourseSkeleton } from "./Courses";
import Pagination from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useGetSearchCoursesQuery } from "@/features/api/courseApi";

// courses per page on the Explore page (fills 1, 2 and 3 column grids evenly)
const PAGE_SIZE = 12;

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("query") || "";
  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);
  const [searchInput, setSearchInput] = useState(query);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortByPrice, setSortByPrice] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // keep the search box in sync when the URL changes (navbar search, popular topics...)
  useEffect(() => setSearchInput(query), [query]);

  const { data, isLoading, isFetching, isError } = useGetSearchCoursesQuery({
    searchQuery: query,
    categories: selectedCategories,
    sortByPrice,
    page,
    limit: PAGE_SIZE,
  });
  const courses = data?.courses || [];
  const total = data?.total ?? courses.length;
  const totalPages = data?.totalPages || 1;

  // keep ?query and set ?page (page 1 = no page param)
  const goToPage = (nextPage) => {
    const params = { query };
    if (nextPage > 1) params.page = String(nextPage);
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // page number from an old link can be too big after filters -> go to last page
  useEffect(() => {
    if (data && page > totalPages) goToPage(totalPages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, page, totalPages]);

  const handleFilterChange = (categories, price) => {
    setSelectedCategories(categories);
    setSortByPrice(price);
    // new filters -> start again from page 1
    if (page !== 1) setSearchParams({ query });
  };

  const submitSearch = (e) => {
    e.preventDefault();
    setSearchParams({ query: searchInput.trim() });
  };

  const activeFilterCount = selectedCategories.length + (sortByPrice ? 1 : 0);

  return (
    <div>
      {/* ---------- header ---------- */}
      <section className="border-b border-border bg-hero-glow">
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {query ? (
              <>
                Results for <span className="text-brand-gradient">“{query}”</span>
              </>
            ) : (
              "All courses"
            )}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {isLoading
              ? "Searching..."
              : total === 0
                ? "No courses found"
                : `${total} ${total === 1 ? "course" : "courses"} found${
                    totalPages > 1
                      ? ` · showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)}`
                      : ""
                  }`}
          </p>
          <form onSubmit={submitSearch} role="search" className="mt-5 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by title, topic or category"
                aria-label="Search courses"
                className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-10 text-[15px] outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setSearchParams({ query: "" });
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            <Button type="submit" size="lg" className="h-11 rounded-xl px-5 font-semibold">
              Search
            </Button>
          </form>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 md:px-6">
        {/* ---------- desktop filters ---------- */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-border bg-card p-5">
            <Filter
              selectedCategories={selectedCategories}
              sortByPrice={sortByPrice}
              onChange={handleFilterChange}
            />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* ---------- mobile filter button ---------- */}
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="lg" className="rounded-xl font-semibold">
                  <SlidersHorizontal /> Filters
                  {activeFilterCount > 0 && (
                    <span className="ml-1 grid size-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[85%] max-w-sm overflow-y-auto p-5" onOpenAutoFocus={(e) => e.preventDefault()}>
                <SheetTitle className="sr-only">Filters</SheetTitle>
                <div className="pr-6">
                  <Filter
                    selectedCategories={selectedCategories}
                    sortByPrice={sortByPrice}
                    onChange={handleFilterChange}
                  />
                </div>
                <Button size="lg" className="mt-2 h-11 w-full rounded-xl font-semibold" onClick={() => setFiltersOpen(false)}>
                  Show {total} results
                </Button>
              </SheetContent>
            </Sheet>
            {isFetching && !isLoading && <span className="text-sm text-muted-foreground">Updating...</span>}
          </div>

          {/* active filter chips */}
          {selectedCategories.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-2">
              {selectedCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() =>
                    handleFilterChange(selectedCategories.filter((c) => c !== category), sortByPrice)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground hover:bg-secondary/70"
                >
                  {category} <X className="size-3.5" />
                </button>
              ))}
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <CourseSkeleton key={idx} />
              ))}
            </div>
          ) : isError ? (
            <p className="rounded-2xl border border-dashed border-border py-12 text-center text-destructive">
              Could not load courses. Please try again later.
            </p>
          ) : courses.length === 0 ? (
            <CourseNotFound />
          ) : (
            <>
              <div
                className={`grid grid-cols-1 gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${
                  isFetching ? "opacity-60" : ""
                }`}
              >
                {courses.map((course) => (
                  <Course key={course._id} course={course} />
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;

const CourseNotFound = () => (
  <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-6 py-14 text-center">
    <span className="grid size-14 place-items-center rounded-2xl bg-muted">
      <SearchX className="size-7 text-muted-foreground" />
    </span>
    <h2 className="mt-4 text-xl font-bold">No courses found</h2>
    <p className="mt-1 max-w-sm text-muted-foreground">
      Try a different keyword or remove some filters to see more courses.
    </p>
    <Button asChild variant="outline" className="mt-5 rounded-xl">
      <Link to="/course/search?query=">Browse all courses</Link>
    </Button>
  </div>
);
