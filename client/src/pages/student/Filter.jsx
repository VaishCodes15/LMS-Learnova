import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { CATEGORY_GROUPS } from "@/constants/categories";

// groups shown before "Show all categories"
const VISIBLE_GROUPS = 2;

const SORT_OPTIONS = [
  { value: "", label: "Newest" },
  { value: "low", label: "Price: Low to High" },
  { value: "high", label: "Price: High to Low" },
];

// Controlled filter panel: the parent page owns the selected values
// (so the desktop sidebar and the mobile drawer always show the same filters).
const Filter = ({ selectedCategories, sortByPrice, onChange }) => {
  const [showAll, setShowAll] = useState(false);

  const toggleCategory = (category) => {
    const next = selectedCategories.includes(category)
      ? selectedCategories.filter((c) => c !== category)
      : [...selectedCategories, category];
    onChange(next, sortByPrice);
  };

  const groups = showAll ? CATEGORY_GROUPS : CATEGORY_GROUPS.slice(0, VISIBLE_GROUPS);
  const hasFilters = selectedCategories.length > 0 || sortByPrice;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">Filters</h2>
        {hasFilters && (
          <button
            type="button"
            onClick={() => onChange([], "")}
            className="text-sm font-semibold text-primary hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Sort by</p>
        <div className="flex flex-wrap gap-2">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => onChange(selectedCategories, option.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                sortByPrice === option.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/50"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</p>
        {groups.map(({ group, items }) => (
          <div key={group} className="mb-4">
            <p className="mb-1.5 text-sm font-semibold text-foreground">{group}</p>
            {items.map((category) => {
              const id = `category-${category}`;
              return (
                <div key={category} className="flex items-center gap-2.5 py-1.5">
                  <Checkbox
                    id={id}
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={() => toggleCategory(category)}
                  />
                  <Label htmlFor={id} className="cursor-pointer text-sm font-normal text-muted-foreground">
                    {category}
                  </Label>
                </div>
              );
            })}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="text-sm font-semibold text-primary hover:underline"
        >
          {showAll ? "Show fewer categories" : `Show all categories (${CATEGORY_GROUPS.length} groups)`}
        </button>
      </div>
    </div>
  );
};

export default Filter;
