export interface BreadcrumbItem {
  label: string;
  path?: string;
  isLink: boolean;
  onClick?: () => void;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate?: (path: string) => void;
}

export default function Breadcrumbs({ items, onNavigate }: BreadcrumbsProps) {
  return (
    <nav className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm font-medium text-gray-500 dark:text-slate-400 overflow-x-auto whitespace-nowrap scrollbar-thin">
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center space-x-1 sm:space-x-2">
          {idx > 0 && (
            <span className="text-gray-300 dark:text-slate-600 select-none">/</span>
          )}
          {item.isLink ? (
            <button
              type="button"
              onClick={() => {
                if (item.onClick) {
                  item.onClick();
                } else if (item.path && onNavigate) {
                  onNavigate(item.path);
                }
              }}
              className="text-primary dark:text-blue-400 hover:text-primary-hover dark:hover:text-blue-300 hover:underline transition-colors font-medium bg-transparent border-0 p-0 cursor-pointer"
            >
              {item.label}
            </button>
          ) : (
            <span className="text-gray-800 dark:text-slate-100 font-semibold select-none">
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
