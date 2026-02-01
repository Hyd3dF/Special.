import React from 'react';

const AvatarBadge: React.FC<{ letters: string; size?: 'sm' | 'md' | 'lg'; className?: string }> = ({
  letters,
  size = 'md',
  className = ''
}) => {
  const sizeClass =
    size === 'lg' ? 'w-20 h-20 text-2xl' : size === 'sm' ? 'w-10 h-10 text-xs' : 'w-12 h-12 text-sm';

  return (
    <div className={`avatar-badge flex items-center justify-center ${sizeClass} ${className}`}>
      <span className="font-bold uppercase tracking-widest text-[var(--text-primary)]">{letters}</span>
    </div>
  );
};

export default AvatarBadge;
