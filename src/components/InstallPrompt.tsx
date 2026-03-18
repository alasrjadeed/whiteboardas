import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, X, CheckCircle, Smartphone } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

export const InstallPrompt: React.FC = () => {
  const { isInstallable, isInstalled, promptInstall } = usePWA();
  const [dismissed, setDismissed] = React.useState(false);

  if (dismissed || isInstalled) return null;

  return (
    <AnimatePresence>
      {isInstallable && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-[9999]"
        >
          <div className="bg-white rounded-2xl shadow-2xl border-2 border-emerald-500 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <Smartphone className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Install AsarBoard</h3>
                    <p className="text-white/90 text-sm">Access instantly from your home screen</p>
                  </div>
                </div>
                <button
                  onClick={() => setDismissed(true)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-colors text-white"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-4 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>✓ Instant access without browser</li>
                  <li>✓ Works offline</li>
                  <li>✓ Faster loading</li>
                  <li>✓ Always up-to-date</li>
                </ul>
              </div>

              <button
                onClick={promptInstall}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-bold hover:from-emerald-600 hover:to-teal-600 transition-colors flex items-center justify-center gap-2 shadow-lg"
              >
                <Download size={18} />
                Install Now
              </button>

              <button
                onClick={() => setDismissed(true)}
                className="w-full py-2 text-gray-500 text-sm font-medium hover:text-gray-700 transition-colors"
              >
                Maybe later
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
