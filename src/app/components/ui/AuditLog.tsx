import React from "react";
import AccessibleTable from "./AccessibleTable";
import Card from "./Card";

interface AuditLogProps {
  caption: string;
  children: React.ReactNode;
  logItems: logItem[];
}

export default function AuditLog({
  caption,
  children,
  logItems
}: AuditLogProps) {
  return (
    <Card>
        <h2 className="text-xl font-semibold mb-4">Audit Log</h2>
        <AccessibleTable caption={caption}>  
            <thead>
                <tr>
                    <td className="py-3 px-6 text-left">Time</td>
                    <td className="py-3 px-6 text-left">User</td>
                    <td className="py-3 px-6 text-left">Action</td>
                    <td className="py-3 px-6 text-left">Changes</td>
                </tr>
            </thead>
            <tbody>
                {children}
            </tbody>
        </AccessibleTable>
    </Card>
  );
}
