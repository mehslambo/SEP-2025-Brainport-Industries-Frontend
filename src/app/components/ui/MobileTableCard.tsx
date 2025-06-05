type MobileTableCardProps = {
    title: string;
    fields: { label: string; value: string | number}[];
    onClick?: () => void;
}

export const MobileTableCard = ({ title, fields, onClick }: MobileTableCardProps) => {
    return (
        <div
            className="border rounded-md p-4 shadow-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition cursor-pointer"
            onClick={onClick}
        >
            <div className="mb-2 font-semibold text-gray-900 dark:text-gray-100">
                {title}
            </div>

            <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                {fields.map((field, idx) => (
                    <p key={idx}>
                        <span className="font-medium">{field.label}:</span> {field.value}
                    </p>
                ))}
            </div>
        </div>
    );
};