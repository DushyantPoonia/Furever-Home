import { motion } from 'framer-motion';

export default function SkeletonCard() {
  return (
    <div className="relative bg-white rounded-[2rem] p-4 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)] flex flex-col h-full animate-pulse">
      <div className="w-full h-[220px] bg-gray-200 rounded-[1.5rem] mb-5"></div>
      
      <div className="px-2 pb-2 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="h-6 bg-gray-200 rounded-md w-1/2"></div>
            <div className="h-6 bg-gray-200 rounded-full w-16"></div>
          </div>
          <div className="h-4 bg-gray-200 rounded-md w-3/4 mb-4"></div>
        </div>
        
        <div className="border-t border-gray-100/80 pt-4 mt-2">
          <div className="h-4 bg-gray-200 rounded-md w-2/3"></div>
        </div>
      </div>
    </div>
  );
}
