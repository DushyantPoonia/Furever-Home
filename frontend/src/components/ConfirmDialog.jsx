import { AnimatePresence, motion } from 'framer-motion'
import Button from './Button'

export default function ConfirmDialog({
  isOpen,
  title = 'Are you sure?',
  description = 'Please confirm this action.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'primary',
  onCancel,
  onConfirm,
  isLoading = false,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 18 }}
            className="w-full max-w-md rounded-[28px] border border-[#eee5da] bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.18)]"
          >
            <h3 className="text-2xl font-extrabold tracking-tight text-[#1f2937]">{title}</h3>
            <p className="mt-3 text-sm leading-7 text-[#6b7280]">{description}</p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button type="button" variant="outline" className="flex-1" onClick={onCancel} disabled={isLoading}>
                {cancelLabel}
              </Button>
              <Button type="button" variant={confirmVariant} className="flex-1" onClick={onConfirm} disabled={isLoading}>
                {isLoading ? 'Please wait...' : confirmLabel}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
