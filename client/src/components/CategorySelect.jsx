import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ALL_CATEGORIES, CATEGORY_GROUPS } from "@/constants/categories";

// Category dropdown grouped by topic (used in Add Course and Edit Course)
const CategorySelect = ({ value, onChange }) => {
  // old course saved with a category that is not in the list -> still show it
  const isCustom = value && !ALL_CATEGORIES.includes(value);

  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger className="w-full sm:w-[260px]">
        <SelectValue placeholder="Select a category" />
      </SelectTrigger>
      <SelectContent position="popper" className="max-h-72 bg-white">
        {isCustom && (
          <SelectGroup>
            <SelectItem value={value}>{value}</SelectItem>
          </SelectGroup>
        )}
        {CATEGORY_GROUPS.map(({ group, items }, index) => (
          <SelectGroup key={group}>
            {(index > 0 || isCustom) && <SelectSeparator />}
            <SelectLabel className="font-semibold text-gray-900">{group}</SelectLabel>
            {items.map((item) => (
              <SelectItem key={item} value={item} className="hover:bg-gray-100">
                {item}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
};

export default CategorySelect;
