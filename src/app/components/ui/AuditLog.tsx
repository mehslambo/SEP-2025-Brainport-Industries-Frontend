import React from "react";
import AccessibleTable from "./AccessibleTable";
import Card from "./Card";
import { LogItem } from "@/lib/api/auditLogApi";
import { TableRow } from "./tableRow";

interface AuditLogProps {
  caption: string;
  logItems: LogItem[];
}

export default function AuditLog({
  caption,
  logItems,
}: AuditLogProps) {
  return logItems.length > 0 ? (
    <Card>
      <h2 className="text-xl font-semibold mb-4">Audit Log</h2>
      <AccessibleTable caption={caption}>
        <thead className="border-b">
          <tr>
            <td className="py-3 px-6 text-left">Time</td>
            <td className="py-3 px-6 text-left">User</td>
            <td className="py-3 px-6 text-left">Action</td>
            <td className="py-3 px-6 text-left">Changes</td>
          </tr>
        </thead>
        <tbody>
          {logItems.map((log) => (
            <TableRow key={log.id}>
              <td className="py-3 px-6 text-left">{new Date(log.timestamp).toLocaleString()}</td>
              <td className="py-3 px-6 text-left">{log.actor_username}</td>
              <td className="py-3 px-6 text-left">{log.action}</td>
              <td className="py-3 px-6 text-left">{log.changes}</td>
            </TableRow>
          ))}
        </tbody>
      </AccessibleTable>
    </Card>
  ) : (
    <Card>
        <h2 className="text-xl font-semibold mb-4">Audit Log</h2>
        <p className="">No audit logs available.</p>
    </Card>
  );
}
