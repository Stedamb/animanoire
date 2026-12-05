import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence, type Variants } from 'motion/react';
import routes from '../../routes/routes';

const menuVariants: Variants = {
  closed: {
    opacity: 0,
    scale: 0.95,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
  open: {
    opacity: 1,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  closed: {
    opacity: 0,
    y: 20,
    rotate: -5,
  },
  open: {
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

const MobileMenu = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen((open) => !open);

  // Lock page scroll while the menu is open; release it on close and unmount.
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <motion.button
        onClick={toggleMenu}
        className="text-foreground hover:text-muted-foreground relative z-50 p-4 focus:outline-hidden"
        aria-label="Toggle Menu"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          {isOpen ? <X size={40} /> : <Menu size={40} />}
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 min-h-screen bg-black"
          >
            <div className="flex min-h-screen flex-col items-center justify-center">
              <motion.nav
                initial="closed"
                animate="open"
                exit="closed"
                variants={menuVariants}
                className="flex flex-col items-center gap-12 py-8"
              >
                {routes.map((item) =>
                  item.path === '/' && window.location.pathname === '/' ? (
                    <motion.div
                      key={item.label}
                      onClick={toggleMenu}
                      variants={itemVariants}
                      className="font-regular font-title text-foreground hover:text-primary group relative text-5xl transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {item.label}
                      <motion.span
                        className="from-primary to-primary/50 absolute -bottom-2 left-0 h-0.5 w-0 bg-gradient-to-r transition-all duration-300 group-hover:w-full"
                        whileHover={{ width: '100%' }}
                      />
                    </motion.div>
                  ) : (
                    <motion.a
                      key={item.label}
                      href={item.path}
                      variants={itemVariants}
                      className="font-regular font-title text-foreground hover:text-primary group relative text-5xl transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setIsOpen(false)}
                    >
                      {item.label}
                      <motion.span
                        className="from-primary to-primary/50 absolute -bottom-2 left-0 h-0.5 w-0 bg-gradient-to-r transition-all duration-300 group-hover:w-full"
                        whileHover={{ width: '100%' }}
                      />
                    </motion.a>
                  )
                )}
              </motion.nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileMenu;
