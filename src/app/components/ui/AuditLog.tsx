import AccessibleTable from "./AccessibleTable";
import Card from "./Card";

interface AuditLogProps {
  caption: string;
  children: React.ReactNode;
  className?: string;
}

export default function AuditLog({
  caption,
  children,
  className = "",
}: AuditLogProps) {
  return (
    <Card>
        <AccessibleTable caption={caption}>  
            <thead>
                <tr></tr>

            </thead>
            <tbody>

            </tbody>
        </AccessibleTable>
    </Card>
  );
}
