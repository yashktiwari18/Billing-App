import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="overlay fixed inset-0 z-40 bg-slate-900/30 grid place-items-center p-3"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ y: 16 }}
        animate={{ y: 0 }}
        role="dialog"
        aria-label={title}
        className={`bg-white rounded-2xl shadow-xl w-full ${
          wide ? 'max-w-3xl' : 'max-w-lg'
        } max-h-[92vh] overflow-auto p-6`}
      >
        <div className="noprint flex justify-between items-center mb-4">
          <h2 className="font-semibold text-lg">{title}</h2>
          <button aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>,
    document.body
  );
}

