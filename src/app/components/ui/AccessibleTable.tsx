// Props interface for accessible table component with comprehensive WCAG 2.1 compliance
// Ensures proper semantic structure and screen reader compatibility for data tables
// Designed for responsive layouts with horizontal scrolling on mobile devices
interface AccessibleTableProps {
  caption: string;           // Required caption for table context and accessibility labeling
  children: React.ReactNode; // Table content including thead, tbody, and tr/td elements
  className?: string;        // Optional CSS classes for custom styling and layout adjustments
}

// Accessible table wrapper component with responsive design and ARIA compliance
// Provides horizontal scrolling, proper semantic markup, and screen reader support
// Implements WCAG 2.1 AA standards for data table accessibility and navigation
// Optimized for both desktop and mobile viewing with consistent scroll behavior
// Maintains table structure integrity while allowing flexible content composition
// Uses semantic HTML5 elements and ARIA attributes for assistive technology support
export default function AccessibleTable({
  caption,
  children,
  className = "",
}: AccessibleTableProps) {
  return (
    <div className="w-full">
      <div
        className="overflow-x-auto overflow-y-visible scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100"
        role="region"
        aria-label={caption}
        style={{ maxWidth: "100vw" }}
      >
        <table className={`min-w-full table-auto ${className}`} style={{ minWidth: "600px" }}>
          <caption className="sr-only">{caption}</caption>
          {children}
        </table>
      </div>
    </div>
  );
}
