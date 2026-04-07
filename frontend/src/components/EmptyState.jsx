import { motion } from 'framer-motion';
import Button from './Button';

export default function EmptyState({ title = "No pets found", description = "Try adjusting your filters or search criteria." }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full py-20 px-4 flex flex-col items-center justify-center text-center bg-gray-50 rounded-[2.5rem] border border-dashed border-gray-200"
    >
      <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 text-4xl">
        🔍
      </div>
      <h3 className="text-2xl font-bold text-gray-900 tracking-tight mb-2">{title}</h3>
      <p className="text-gray-500 max-w-md mx-auto mb-8 font-medium">{description}</p>
      <Button variant="outline" onClick={() => window.location.reload()}>Clear Filters</Button>
    </motion.div>
  );
}
