import React from 'react';

export const Label = React.forwardRef<HTMLLabelElement, any>(
  ({ className = "", ...props }, ref) => (
    <label
      ref={ref}
      className={`label-field ${className}`}
      {...props}
    />
  )
);
Label.displayName = "Label";
