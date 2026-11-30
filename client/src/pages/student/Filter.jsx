import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CATEGORY_GROUPS } from "@/constants/categories";
import React, { useState } from "react";

// groups shown before clicking "Show all categories"
const VISIBLE_GROUPS = 2;

const Filter = ({ handleFilterChange }) => {
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortByPrice, setSortByPrice] = useState("");
  const [showAll, setShowAll] = useState(false);

  // category value = exact category name saved on the course (server matches ignoring case)
  const handleCategoryChange = (category) => {
    const newCategories = selectedCategories.includes(category)
      ? selectedCategories.filter((c) => c !== category)
      : [...selectedCategories, category];
    setSelectedCategories(newCategories);
    handleFilterChange(newCategories, sortByPrice);
  };

  const selectByPriceHandler = (selectedValue) => {
    setSortByPrice(selectedValue);
    handleFilterChange(selectedCategories, selectedValue);
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSortByPrice("");
    handleFilterChange([], "");
  };

  const groups = showAll ? CATEGORY_GROUPS : CATEGORY_GROUPS.slice(0, VISIBLE_GROUPS);

  return (
    <div className="w-full md:w-[22%]">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-semibold text-lg md:text-xl">Filter Options</h1>
        <Select value={sortByPrice || undefined} onValueChange={selectByPriceHandler}>
          <SelectTrigger>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup className="bg-white">
              <SelectLabel>Sort by Price</SelectLabel>
              <SelectItem value="low">Low to High</SelectItem>
              <SelectItem value="high">High to Low</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {(selectedCategories.length > 0 || sortByPrice) && (
        <button
          type="button"
          onClick={clearFilters}
          className="mt-3 text-sm text-blue-600 hover:underline cursor-pointer"
        >
          Clear all filters
        </button>
      )}

      <Separator className="my-4" />
      <div>
        <h1 className="font-semibold mb-2">Category</h1>
        {groups.map(({ group, items }) => (
          <div key={group} className="mb-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {group}
            </p>
            {items.map((category) => {
              const id = `category-${category}`;
              return (
                <div key={category} className="flex items-center space-x-2 my-2">
                  <Checkbox
                    id={id}
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={() => handleCategoryChange(category)}
                  />
                  <Label
                    htmlFor={id}
                    className="cursor-pointer text-sm font-medium leading-none"
                  >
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
          className="text-sm font-medium text-blue-600 hover:underline cursor-pointer"
        >
          {showAll ? "Show fewer categories" : "Show all categories"}
        </button>
      </div>
    </div>
  );
};

export default Filter;
