"use client";

interface ButtonProps {
  children?: React.ReactNode;
  text?: string;           // pour compatibilité
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
}

const Button = ({ 
  children, 
  text, 
  type = "submit", 
  onClick, 
  disabled = false,
  variant = "primary"
}: ButtonProps) => {
  const content = text || children;
  
  const variants = {
    primary: "bg-secondary hover:bg-primary text-white",
    secondary: "bg-gray-500 hover:bg-gray-600 text-white",
    danger: "bg-red-600 hover:bg-red-700 text-white",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full px-4 py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]}`}
    >
      {disabled ? (
        <span className="flex items-center justify-center gap-2">
          <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Chargement...
        </span>
      ) : content}
    </button>
  );
};

export default Button;