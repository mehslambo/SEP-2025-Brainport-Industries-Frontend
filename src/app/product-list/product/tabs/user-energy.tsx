export default function UserEnergy({ validate }: { validate: (isValid: boolean) => void }) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">User Energy</h2>
      <p>Describe the energy usage of the product during its lifecycle by the end user.</p>
    </div>
  );
}