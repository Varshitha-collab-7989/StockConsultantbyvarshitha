import React from 'react';

export const Input = React.forwardRef<HTMLInputElement, any>(
  ({ className = "", ...props }, ref) => {
    return (
      <input
        className={`input-field ${className}`}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
