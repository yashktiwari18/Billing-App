import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, useIsPresent } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({ title, onClose, children, wide = false }) {
  const isPresent = useIsPresent();

  // While closing, swallow input so a double-click can't submit twice
  const blockWhileClosing = (e) => {
    if (isPresent) return;
    e.preventDefault();
    e.stopPropagation();
  };

  useEffect(() => {
    if (!isPresent) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isPresent]);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClickCapture={blockWhileClosing}
      onSubmitCapture={blockWhileClosing}
      onKeyDownCapture={blockWhileClosing}
      className="overlay fixed inset-0 z-40 bg-slate-900/30 grid place-items-center p-3"
      onMouseDown={(e) => {
        if (isPresent && e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ y: 16, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 10, scale: 0.98 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        role="dialog"
        aria-label={title}
        className={`bg-white rounded-2xl shadow-xl w-full ${
          wide ? 'max-w-3xl' : 'max-w-lg'
        } max-h-[92vh] supports-[height:100dvh]:max-h-[92dvh] overflow-auto overscroll-contain p-6`}
      >
        <div className="noprint flex justify-between items-center mb-4">
          <h2 className="font-semibold text-lg">{title}</h2>
          <button className="tap hover:text-slate-900" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>,
    document.body
  );
}

