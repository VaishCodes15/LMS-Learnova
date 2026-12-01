// Simple underline tabs used on admin list pages
const StatusTabs = ({ tabs, value, onChange }) => (
  <div className="flex gap-1 overflow-x-auto border-b border-border">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        type="button"
        onClick={() => onChange(tab.id)}
        className={`-mb-px shrink-0 border-b-2 px-3.5 pb-3 text-sm font-semibold transition ${
          value === tab.id
            ? "border-primary text-primary"
            : "border-transparent text-muted-foreground hover:text-foreground"
        }`}
      >
        {tab.label}
      </button>
    ))}
  </div>
);

export default StatusTabs;
