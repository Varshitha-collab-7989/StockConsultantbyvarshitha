export const Card = ({ children, className = "" }: any) => (
  <div className={`card ${className}`}>{children}</div>
);

export const CardHeader = ({ children, className = "" }: any) => (
  <div className={`card-header ${className}`}>{children}</div>
);

export const CardTitle = ({ children, className = "" }: any) => (
  <h2 className={`card-title ${className}`}>{children}</h2>
);

export const CardDescription = ({ children, className = "" }: any) => (
  <p className={`card-description ${className}`}>{children}</p>
);

export const CardContent = ({ children, className = "" }: any) => (
  <div className={`card-content ${className}`}>{children}</div>
);
