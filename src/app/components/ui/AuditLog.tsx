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

            <div className="max-w-full min-w-full">
                {/* Desktop view */}
                <AccessibleTable caption={caption} className="hidden md:block" scrollable={false}>
                    <thead className="border-b font-bold text-l w-full">
                        <tr>
                            <td className="py-3 px-6 text-left">Time</td>
                            <td className="py-3 px-6 text-left">User</td>
                            <td className="py-3 px-6 text-left">Action</td>
                            <td className="py-3 px-6 text-left">Changes</td>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {logItems.map((log) => (
                            <TableRow key={log.id} onClick={() => toggleExpanded(log.id)} className="cursor-pointer">
                                <td className="py-3 px-6 text-left whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                                <td className={"py-3 px-6 text-left"}>{log.actor_username}</td>
                                <td className="py-3 px-6 text-left">{AuditLogActionDefinition[log.action]}</td>
                                <td 
                                    className={`py-3 px-6 text-left break-words w-full ${expandedId !== log.id ? "truncate max-w-[1px]" : "max-w-[1px]"}`}
                                >
                                    {log.changes}
                                </td>
                            </TableRow>
                        ))}
                    </tbody>
                </AccessibleTable>

                {/* Mobile view */}
                <div className="md:hidden">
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
            </div>
        </Card>
    ) : (
        <Card>
            <h2 className="text-xl font-semibold mb-4">Audit Log</h2>
            <p className="">No audit logs available.</p>
        </Card>
    );
}
