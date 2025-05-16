export default function billOfMaterials({ validate }: { validate: (isValid: boolean) => void }) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Company Information</h2>
      <p>Provide details about your company, such as industry sector and employee count.</p>
    </div>
  );
}