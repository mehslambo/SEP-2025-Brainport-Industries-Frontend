import { FC } from "react";
import Card from "../../../components/ui/Card";
import { EmissionsTable } from "../EmissionsTable";
import { EmissionTrace } from "@/lib/api/productApi";

interface EmissionsBreakdownCardProps {
  emissions: EmissionTrace | null;
}

export const EmissionsBreakdownCard: FC<EmissionsBreakdownCardProps> = ({ emissions }) => {
  return (
    <Card className="mb-6" as="section" aria-labelledby="emissions-breakdown-heading">
      <div className="flex justify-between items-center mb-4">
        <h2 id="emissions-breakdown-heading" className="text-xl font-semibold">
          Emissions Breakdown
        </h2>
      </div>

      {/* Render emissions table if data is available, otherwise show message */}
      {emissions && emissions.children.length > 0 ? (
        <div role="region" aria-label="Interactive emissions breakdown table">
          <EmissionsTable emissions={emissions} />
        </div>
      ) : (
        <div className="text-center py-6" role="status">
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            No detailed emission data available.
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Emission data may still be processing or unavailable for this product.
          </p>
        </div>
      )}
    </Card>
  );
};