"use client";

import { FC, useState } from "react";
import { SquarePlus, SquareMinus } from "lucide-react";

export interface EmissionTrace {
  total: number;
  label: string;
  methodology: string;
  emissions_subtotal: { [key: string]: number };
  children: {
    emission_trace: EmissionTrace;
    quantity: number;
  }[];
  mentions: { mention_class: "Information" | "Warning" | "Error"; message: string }[];
}

export interface EmissionsTableProps {
  emissions: EmissionTrace;
}

export interface EmissionTreeItemProps {
  emission: EmissionTrace;
  depth?: number;
  quantity?: number;
  isChild?: boolean;
  toggleRow: (isOpening: boolean) => void;
}

export const EmissionTreeItem: FC<EmissionTreeItemProps> = ({
  emission,
  depth = 0,
  quantity = 1,
  isChild = false,
  toggleRow,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const emissionFactor = Object.values(emission.emissions_subtotal)[0];
  const emissionValue = emissionFactor * quantity;

  const handleClick = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    toggleRow(nextOpen);
  };

  return (
    <>
      <tr data-open={isOpen} className="hover:bg-gray-50 dark:hover:bg-gray-800">
        <td 
          className="px-2 py-2 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white"
          style={{ paddingLeft: `${depth * 25}px` }}>
          <div className="px-2 flex items-center">
            {(emission.children?.length + emission.mentions?.length) > 0 && (
              <button onClick={handleClick} className="mr-2">
                {isOpen ? <SquareMinus size={16} /> : <SquarePlus size={16} />}
              </button>
            )}
            {emission.label}
          </div>
        </td>
        <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
          {emission.methodology}
        </td>
        <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 hidden-when-closed">
          {isChild ? quantity : ""}
        </td>
        <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 hidden-when-closed">
          {isChild ? emissionFactor : ""}
        </td>
        <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
          {emissionValue}
        </td>
      </tr>
      {isOpen &&
        emission.children?.map((child, index) => (
          <EmissionTreeItem
            key={`${child.emission_trace.label}-${index}`}
            emission={child.emission_trace}
            depth={depth + 1}
            quantity={child.quantity}
            isChild={true}
            toggleRow={toggleRow}
          />
        ))}
        {isOpen && emission.mentions?.map((mention, index) => (
          <tr
            key={`mention-${index}`}
            className="hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <td
              colSpan={5}
              className="py-2 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white"
              style={{ paddingLeft: `${(depth + 1) * 25}px` }}
            >
              <div className="flex items-center">
                <span className="px-2 font-bold">{mention.mention_class}:</span>{"\u00A0"}
                {mention.message}
              </div>
            </td>
          </tr>
        ))}
    </>
  );
};

export const EmissionsTable: FC<EmissionsTableProps> = ({ emissions }) => {
  const [openRows, setOpenRows] = useState(0);
  const toggleRow = (isOpening: boolean) => setOpenRows(count => count + (isOpening ? 1 : -1));

  return (
    <div className="overflow-x-auto">
      <table
        data-expanded={openRows > 0}
        className="min-w-full divide-y divide-gray-200 dark:divide-gray-700"
      >
        <style jsx>{`
          .hidden-when-closed {
            visibility: hidden;
          }
          /* Reveal Quantity and Factor when at least one row is open */
          table[data-expanded="true"] .hidden-when-closed {
            visibility: visible;
          }
        `}</style>
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th
              scope="col"
              className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400"
            >
              Label
            </th>
            <th
              scope="col"
              className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400"
            >
              Methodology
            </th>
            <th
              scope="col"
              className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400 hidden-when-closed min-w-[70px]"
            >
              Quantity
            </th>
            <th
              scope="col"
              className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400 hidden-when-closed min-w-[70px]"
            >
              Factor
            </th>
            <th
              scope="col"
              className="px-2 py-2 text-left text-xs font-medium text-gray-500 tracking-wider dark:text-gray-400"
            >
              EMISSIONS (kg CO2e)
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-900 dark:divide-gray-700">
          {emissions.children.map((child, index) => (
            <EmissionTreeItem
              key={`${child.emission_trace.label}-${index}`}
              emission={child.emission_trace}
              depth={0}
              quantity={child.quantity}
              toggleRow={toggleRow}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
