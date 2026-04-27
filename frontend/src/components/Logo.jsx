export default function Logo({ size = 'md' }) {
  const sizes = {
    sm: 'w-8 h-8 text-lg',
    md: 'w-12 h-12 text-2xl',
    lg: 'w-20 h-20 text-4xl'
  };
  
  return (
    <div className={`${sizes[size]} bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg`}>
      <span className="text-white font-bold">K</span>
    </div>
  );
}