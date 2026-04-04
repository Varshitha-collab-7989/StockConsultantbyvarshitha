export const Button = ({ children, onClick, disabled, className = "", variant = "default" }: any) => {
  const baseClasses = "button";
  const variantClasses = variant === "ghost" ? "button-ghost" : "button-default";
  
  return (
    <button
      className={`${baseClasses} ${variantClasses} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};
