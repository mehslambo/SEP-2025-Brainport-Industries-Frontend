import { useState, useEffect} from 'react';
import { CircleHelp } from 'lucide-react'; // Import the icon

// Tooltip texts for each field
const tooltipTexts = {
  name: "Enter the full name of the product. This field is required.",
  amount: "Specify the amount of material in kilograms. Must be a positive number (e.g., 2.5). This field is required.",
  inStock: "Indicate if the product is currently available in stock.",
};

export default function ProductInfo({ validate }: { validate: (isValid: boolean) => void }) {
  const [formData, setFormData] = useState<Record<string, any>>({
    name: "",
    amount: "", // Initialize amount as empty string
    inStock: false,
    productUnits: "kg",
    lifespanUnits: "years"
  });

  // errors state will now primarily be used to determine if a field is invalid (for red border)
  const [errors, setErrors] = useState<Record<string, boolean>>({
    name: false,
    amount: false,
  });

  const validateFields = () => {
    const newErrorsState: Record<string, boolean> = { name: false, amount: false };
    let formIsValid = true;

    // Validate name
    if (!formData.name.trim()) {
      newErrorsState.name = true;
      formIsValid = false;
    }

    // Validate amount
    const amountStr = String(formData.amount).trim();
    if (amountStr === "") {
      newErrorsState.amount = true;
      formIsValid = false;
    } else {
      const amountValue = parseFloat(amountStr);
      if (isNaN(amountValue) || amountValue <= 0) {
        newErrorsState.amount = true;
        formIsValid = false;
      }
    }

    setErrors(newErrorsState);
    validate(formIsValid); // Notify parent about overall validity of this tab
  };

  useEffect(() => {
    validateFields();
  }, [formData]); // Run validation on mount and when formData changes

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const newFieldValue = type === "checkbox" ? checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: newFieldValue,
    }));
    // Validation is handled by the useEffect hook watching formData (via validateFields dependency)
  };

  // Base CSS classes for the tooltip
  const tooltipBaseClass = "absolute left-full ml-2 top-1/2 transform -translate-y-1/2 w-max max-w-xs px-3 py-1.5 text-xs text-white bg-gray-800 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10";

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Product Information</h2>
      {/* Name Input */}
      <div className="mb-4">
        <div className="flex items-center mb-1">
          <label htmlFor="productName" className="block text-sm font-medium text-gray-700">
            Manufacturer <span className="text-red-500">*</span>
          </label>
          <div className="relative group ml-2">
            <CircleHelp className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
            <span className={tooltipBaseClass}>
              {tooltipTexts.name}
            </span>
          </div>
        </div>
        <input
          type="text"
          name="name"
          id="manufacturer"
          value={formData.name}
          onChange={handleChange}
          className={`mt-1 block w-full rounded-md border ${
            errors.name ? "border-red-500" : "border-gray-300" // Conditional red border
          } shadow-sm focus:border-green-500 focus:ring focus:ring-green-500 focus:ring-opacity-50 pl-4`}
          placeholder="Enter product name"
        />
        {/* Inline error message removed */}
      </div>

      {/* Name Input */}
      <div className="mb-4">
        <div className="flex items-center mb-1">
          <label htmlFor="productName" className="block text-sm font-medium text-gray-700">
            Product name / SKU <span className="text-red-500">*</span>
          </label>
          <div className="relative group ml-2">
            <CircleHelp className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
            <span className={tooltipBaseClass}>
              {tooltipTexts.name}
            </span>
          </div>
        </div>
        <input
          type="text"
          name="name"
          id="productName"
          value={formData.name}
          onChange={handleChange}
          className={`mt-1 block w-full rounded-md border ${
            errors.name ? "border-red-500" : "border-gray-300" // Conditional red border
          } shadow-sm focus:border-green-500 focus:ring focus:ring-green-500 focus:ring-opacity-50 pl-4`}
          placeholder="Enter product name"
        />
        {/* Inline error message removed */}
      </div>

      {/* Amount Input */}
      <div className="mb-4">
        <div className="flex items-center mb-1">
          <label htmlFor="productAmount" className="block text-sm font-medium text-gray-700">
            Amount (kg) <span className="text-red-500">*</span>
          </label>
          <div className="relative group ml-2">
            <CircleHelp className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
            <span className={tooltipBaseClass}>
              {tooltipTexts.amount}
            </span>
          </div>
        </div>
        <input
          type="number"
          name="amount"
          id="productAmount"
          value={formData.amount}
          onChange={handleChange}
          className={`mt-1 block w-full rounded-md border ${
            errors.amount ? "border-red-500" : "border-gray-300" // Conditional red border
          } shadow-sm focus:border-green-500 focus:ring focus:ring-green-500 focus:ring-opacity-50 pl-4`}
          placeholder="e.g., 2.5"
        />
        {/* Inline error message removed */}
      </div>

      {/* In Stock Checkbox */}
      <div className="mb-4">
        <div className="flex items-center mb-1">
          <label className="block text-sm font-medium text-gray-700">
            In Stock <span className="text-red-500">*</span>
          </label>
          <div className="relative group ml-2">
            <CircleHelp className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" />
            <span className={tooltipBaseClass}>
              {tooltipTexts.inStock}
            </span>
          </div>
        </div>
        <div className="mt-1 flex items-center">
          <input
            type="checkbox"
            name="inStock"
            id="inStock"
            checked={formData.inStock || false}
            onChange={handleChange}
            className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
          />
          <label htmlFor="inStock" className="ml-2 text-sm text-gray-700">
            This product is currently in stock
          </label>
        </div>
      </div>
    </div>
  );
}