export default function SqlIcon({ className = '', style = {}, ...props }) {
  return (
    <img 
      src="/sql_logo.png" 
      alt="SQL" 
      className={className} 
      style={{ objectFit: 'contain', ...style }} 
      {...props} 
    />
  );
}
