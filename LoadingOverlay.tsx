import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingOverlayProps {
  message: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message }) => {
  return (
    <div className="fixed inset-0 bg-spark-primary/90 z-50 flex flex-col items-center justify-center text-white p-4">
      <Loader2 className="w-16 h-16 animate-spin mb-4 text-spark-accent" />
      <h2 className="text-2xl font-display font-bold animate-pulse text-center">{message}</h2>
    </div>
  );
};

export default LoadingOverlay;
