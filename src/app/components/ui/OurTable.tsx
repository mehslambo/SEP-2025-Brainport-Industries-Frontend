// React core imports for component functionality and type definitions
// React: Required for JSX and component creation
// ReactNode: Enables flexible content types for custom cell rendering
// useState: Manages pagination state for table navigation
import React, { ReactNode, useState } from "react";
// Custom button component with accessibility features and consistent styling
// Used for pagination controls with proper disabled states and interactions
import Button from "./Button";
// Mobile-optimized card component for responsive table display on small screens
// Provides touch-friendly alternative to traditional table layout
import { MobileTableCard } from "./MobileTableCard";
// Custom table row component with enhanced styling and interaction capabilities
// Provides consistent row appearance and hover states across table implementations
import { TableRow } from "./tableRow";

// Generic column interface for flexible table configuration
// Supports type-safe column definitions with custom rendering capabilities
// Enables both property-based and computed column content
export interface Column<T> {
  key: keyof T | string; // "actions" is a special value for buttons.
  label: string;
  render?: (value: unknown, row: T) => ReactNode; // Allows modifications to the rendering of the value.
}

interface OurTableProps<T> {
  title?: string;
  description?: string;
  caption: string;
  cardTitle?: string;
  items: T[];
  columns: Column<T>[];
}

// Generic responsive table component with built-in pagination and dual-layout support
// Automatically switches between desktop table and mobile cards based on screen size
// Implements accessibility best practices with proper ARIA labels and semantic HTML
// Features type-safe column configuration and flexible content rendering
// Supports custom cell rendering for complex data types and interactive elements
export function OurTable<T>({
  title,
  description,
  caption,
  cardTitle,
  items,
  columns,
}: OurTableProps<T>) {
  // Current page state for pagination functionality
  // Starts at page 1 and controls which subset of data is displayed
  // Enables navigation through large datasets without performance impact
  const [currentPage, setCurrentPage] = useState(1);
  
  // Items per page configuration for pagination performance optimization
  // Fixed at 10 items to balance data visibility with loading performance
  // Prevents DOM complexity issues with large datasets
  const itemsPerPage = 10;

  // Pagination calculations for efficient data slicing and navigation
  // Computes current page boundaries and total page count dynamically
  // Ensures proper pagination behavior regardless of data size
  const startIndex = (currentPage - 1) * itemsPerPage;   // Starting index for current page slice
  const endIndex = startIndex + itemsPerPage;           // Ending index for current page slice
  const paginatedItems = items.slice(startIndex, endIndex); // Current page data subset
  const totalPages = Math.ceil(items.length / itemsPerPage); // Total pages needed for all data

  // Type guard function for safe property access on generic data objects
  // Ensures type safety when accessing dynamic properties from unknown object types
  // Prevents runtime errors from undefined property access
  // Returns true if the key exists as a property on the item object
  function isKnownKey<T>(item: T, key: string): key is Extract<keyof T, string> {
    return Object.prototype.hasOwnProperty.call(item, key);
  }

  return (
    <div className="min-w-full">
      {title && <h2 className="text-xl font-semibold">{title}</h2>}
      {description && <h3 className="text-md mb-4 dark:text-gray-400"> {description} </h3>}

      {paginatedItems.length > 0 ? (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full">
              <caption className="sr-only">{caption}</caption>
              <thead className="border-b font-bold text-md">
                <tr>
                  {columns.map(({ key, label }, idx) => {
                    const alignmentClass = key === "actions" ? "text-right" : "text-left";
                    return (
                      <th key={idx} className={`p-2 ${alignmentClass}`}>
                        {label}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="text-sm">
                {paginatedItems.map((item, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {columns.map(({ key, render }, colIndex) => {
                      let value: unknown = undefined;

                      if (key !== "actions" && typeof key === "string" && isKnownKey(item, key)) {
                        value = item[key];
                      }

                      const alignmentClass = key === "actions" ? "text-right" : "text-left";

                      return (
                        <td key={colIndex} className={`p-2 ${alignmentClass}`}>
                          {render ? render(value, item) : String(value ?? "")}
                        </td>
                      );
                    })}
                  </TableRow>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-2">
            {paginatedItems.map((item, rowIndex) => {
              const fields = columns
                .filter(col => col.key !== "actions")
                .map(col => {
                  let rawValue: unknown = undefined;

                  if (typeof col.key === "string" && isKnownKey(item, col.key)) {
                    rawValue = item[col.key];
                  }

                  const rendered = col.render ? col.render(rawValue, item) : rawValue;

                  return {
                    label: col.label,
                    value: rendered as ReactNode,
                  };
                });

              return (
                <MobileTableCard
                  key={rowIndex}
                  title={cardTitle ? cardTitle + (rowIndex + 1) : fields[0].value}
                  fields={cardTitle ? fields : fields.slice(1)}
                  actions={columns.find(col => col.key === "actions")?.render?.(undefined, item)}
                />
              );
            })}
          </div>

          {/* Pagination */}
          <nav className="flex justify-between items-center mt-4" aria-label="Pagination">
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="hover:cursor-pointer"
              >
                Previous
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="hover:cursor-pointer"
              >
                Next
              </Button>
            </div>
          </nav>
        </>
      ) : (
        <p>No data available.</p>
      )}
    </div>
  );
}
