import React, { useState, useEffect } from 'react';

interface ProgressBarProps {
  color?: string;
  height?: number;
  visible: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ 
  color = '#3b82f6', // Mavi renk
  height = 4,
  visible = false
}) => {
  const [isVisible, setIsVisible] = useState(visible);
  const [currentProgress, setCurrentProgress] = useState(0);

  useEffect(() => {
    setIsVisible(visible);
    if (visible) {
      setCurrentProgress(0);
      // Gerçek zamanlı ilerleme animasyonu
      const startTime = Date.now();
      const duration = 2000; // 2 saniye
      
      const animation = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const newProgress = Math.min(100, (elapsed / duration) * 100);
        setCurrentProgress(newProgress);
        
        if (newProgress >= 100) {
          clearInterval(animation);
        }
      }, 16); // Her 16ms'de güncelle (60fps)
      
      return () => clearInterval(animation);
    } else {
      // Gizlendiğinde ilerlemeyi sıfırla
      setCurrentProgress(0);
    }
  }, [visible]);



  if (!isVisible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      <div 
        className="h-1 bg-gray-200"
        style={{ height: `${height}px` }}
      >
        <div
          className="h-full transition-all duration-50 ease-linear"
          style={{ 
            width: `${currentProgress}%`,
            backgroundColor: color,
            height: `${height}px`
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
