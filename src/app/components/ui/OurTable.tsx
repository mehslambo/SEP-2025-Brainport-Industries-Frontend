import React, { useState } from "react";
import AccessibleTable from "./AccessibleTable";
import Card from "./Card";
import Button from "./Button";
import { MobileTableCard } from "./MobileTableCard";

interface OurTableProps {
  title: string;
  caption: string;
  items: Record<string, any>[];
}

export default function OurTable({
  title,
  caption,
  items,
}: OurTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedItems = items.slice(startIndex, endIndex);
  const totalPages = Math.ceil(items.length / itemsPerPage);

  // Headers from first item keys
  const headers = items.length > 0 ? Object.keys(items[0]) : [];

  return (
    <Card>
      <div className="flex">
        <h2 className="text-xl font-semibold mb-4">{title}</h2>
      </div>

      {paginatedItems.length > 0 ? (
        <>
          {/* Desktop Table */}
          <AccessibleTable caption={caption} className="hidden md:block w-full">
            <thead className="border-b font-bold text-l">
              <tr>
                {headers.map((header) => (
                  <td key={header} className="py-3 px-6 text-left">
                    {header}
                  </td>
                ))}
              </tr>
            </thead>
            <tbody className="text-sm">
              {paginatedItems.map((item, rowIndex) => (
                <tr key={rowIndex}>
                  {headers.map((header) => (
                    <td key={header} className="py-3 px-6 text-left">
                      {String(item[header])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </AccessibleTable>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-2">
            {paginatedItems.map((item, index) => (
              <MobileTableCard
                key={index}
                title={String(item[headers[0]]) || `Item ${startIndex + index + 1}`}
                fields={headers.map((header) => ({
                  label: header,
                  value: String(item[header]),
                }))}
              />
            ))}
          </div>

          {/* Pagination */}
          <nav className="flex justify-between items-center mt-4" aria-label="Pagination">
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </nav>
        </>
      ) : (
        <p>No data available.</p>
      )}
    </Card>
  );
}
