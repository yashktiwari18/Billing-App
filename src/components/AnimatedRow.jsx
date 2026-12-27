import { motion, useIsPresent } from 'framer-motion';

export default function AnimatedRow({ children }) {
  const isPresent = useIsPresent();

  return (
    <motion.tr
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ duration: 0.18 }}
      inert={!isPresent}
    >
      {children}
    </motion.tr>
  );
}
