interface AccessibleTableProps {
  caption: string;
  children: React.ReactNode;
  className?: string;
  scrollable?: boolean;
}

export default function AccessibleTable({
  caption,
  children,
  className = "",
  scrollable = true,
}: AccessibleTableProps) {
  return (
    <div className={scrollable ? "overflow-x-auto" : "overflow-hidden"} role="region" aria-label={caption}>
      <table className={`min-w-full ${scrollable ? "table-auto" : "table-fixed"} ${className}`}>
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  );
}
