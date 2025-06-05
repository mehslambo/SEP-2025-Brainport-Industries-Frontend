import React, { useState } from "react";
import AccessibleTable from "./AccessibleTable";
import Card from "./Card";
import { AuditLogActionDefinition, LogItem } from "@/lib/api/auditLogApi";
import { TableRow } from "./tableRow";
import { MobileTableCard } from "./MobileTableCard";

interface AuditLogProps {
    caption: string;
    logItems: LogItem[];
}

export default function AuditLog({
    caption,
    logItems,
}: AuditLogProps) {
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const toggleExpanded = (id: number) => {
        setExpandedId(prev => (prev === id ? null : id));
    };

    return logItems.length > 0 ? (
        <Card>
        <h2 className="text-xl font-semibold mb-4">Audit Log</h2>

        {/* Desktop view */}
        <AccessibleTable caption={caption} className="hidden lg:block max-w-full">
            <thead className="border-b font-bold text-xl">
                <tr>
                    <td className="py-3 px-6 text-left">Time</td>
                    <td className="py-3 px-6 text-left">User</td>
                    <td className="py-3 px-6 text-left">Action</td>
                    <td className="py-3 px-6 text-left">Changes</td>
                </tr>
            </thead>
            <tbody>
                {logItems.map((log) => (
                    <TableRow key={log.id} onClick={() => toggleExpanded(log.id)} className="cursor-pointer">
                        <td className="py-3 px-6 text-left whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                        <td className="py-3 px-6 text-left">{log.actor_username}</td>
                        <td className="py-3 px-6 text-left">{AuditLogActionDefinition[log.action]}</td>
                        <td 
                            className={`py-3 px-6 text-left ${expandedId !== log.id ? "truncate" : ""}`}
                        >
                            {log.changes}
                        </td>
                    </TableRow>
                ))}
            </tbody>
        </AccessibleTable>

        {/* Mobile view */}
        <div className="lg:hidden">
            {logItems.map((log) => (
                <MobileTableCard
                    title = {new Date(log.timestamp).toLocaleString()}
                    fields = {[
                        { label: "User", value: log.actor_username },
                        { label: "Action", value: AuditLogActionDefinition[log.action] },
                        { label: "Changes", value: log.changes },
                    ]}
                />
            ))}
        </div>
    </Card>
    ) : (
        <Card>
            <h2 className="text-xl font-semibold mb-4">Audit Log</h2>
            <p className="">No audit logs available.</p>
        </Card>
    );
}
