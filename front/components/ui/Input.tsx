"use client";

interface InputProps {
  label: string;
  type?: string;          
  name: string;
  value: string | number;  
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  placeholder?: string;
  step?: string;           
  required?: boolean;    
}

const Input = ({ 
  label, 
  type = "text",    //  valeur par défaut
  name, 
  value, 
  onChange, 
  error, 
  onBlur, 
  placeholder,
  step,
  required = false
}: InputProps) => {
  const displayValue = typeof value === 'number' ? value.toString() : value;
  
  return (
    <div className="mb-5">
      <label className="block text-sm font-semibold text-primary mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={displayValue}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        step={step}
        className={`w-full px-4 py-2 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent ${
          error 
            ? "border-red-500 focus:ring-red-500" 
            : "border-gray-300 hover:border-secondary"
        }`}
      />
      {error && (
        <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
          <span>⚠️</span> {error}
        </p>
      )}
    </div>
  );
};

export default Input;