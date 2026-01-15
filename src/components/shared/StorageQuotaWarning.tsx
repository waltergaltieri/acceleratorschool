import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { SafeStorage } from '../../utils/errorHandler';

interface StorageQuotaWarningProps {
  onClearData?: () => void;
  threshold?: number; // Percentage threshold to show warning (default 80%)
}

/**
 * Storage Quota Warning Component
 * 
 * Monitors localStorage usage and displays warnings when approaching quota limits.
 * Provides options to clear non-critical data.
 */
export const StorageQuotaWarning: React.FC<StorageQuotaWarningProps> = ({
  onClearData,
  threshold = 80
}) => {
  const [storageInfo, setStorageInfo] = useState(SafeStorage.getStorageInfo());
  const [showWarning, setShowWarning] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    // Check storage on mount and periodically
    const checkStorage = () => {
      const info = SafeStorage.getStorageInfo();
      setStorageInfo(info);
      setShowWarning(info.percentage >= threshold);
    };

    checkStorage();
    const interval = setInterval(checkStorage, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [threshold]);

  const handleClearNonCriticalData = async () => {
    setIsClearing(true);
    try {
      // Clear UI state (can be recreated)
      SafeStorage.removeItem('accelerator-ui-storage');
      
      // Clear history events (can be regenerated)
      SafeStorage.removeItem('accelerator_history_events');
      
      // Clear messages (can be refetched)
      SafeStorage.removeItem('accelerator_messages');

      // Call custom clear handler if provided
      onClearData?.();

      // Recheck storage
      const info = SafeStorage.getStorageInfo();
      setStorageInfo(info);
      setShowWarning(info.percentage >= threshold);
    } catch (error) {
      console.error('Failed to clear data:', error);
    } finally {
      setIsClearing(false);
    }
  };

  const handleDismiss = () => {
    setShowWarning(false);
  };

  if (!showWarning) {
    return null;
  }

  const isNearFull = storageInfo.percentage >= 90;
  const isFull = storageInfo.percentage >= 95;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md">
      <Card className={`p-4 shadow-lg border-l-4 ${
        isFull ? 'border-red-500 bg-red-50' :
        isNearFull ? 'border-orange-500 bg-orange-50' :
        'border-yellow-500 bg-yellow-50'
      }`}>
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg
              className={`h-6 w-6 ${
                isFull ? 'text-red-500' :
                isNearFull ? 'text-orange-500' :
                'text-yellow-500'
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>

          <div className="ml-3 flex-1">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">
              {isFull ? 'Storage Full' : isNearFull ? 'Storage Almost Full' : 'Storage Warning'}
            </h3>

            <p className="text-sm text-gray-700 mb-2">
              Your browser storage is {storageInfo.percentage.toFixed(0)}% full 
              ({(storageInfo.used / 1024).toFixed(0)} KB used).
              {isFull && ' Some features may not work properly.'}
            </p>

            <div className="mb-3">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    isFull ? 'bg-red-500' :
                    isNearFull ? 'bg-orange-500' :
                    'bg-yellow-500'
                  }`}
                  style={{ width: `${Math.min(storageInfo.percentage, 100)}%` }}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={handleClearNonCriticalData}
                disabled={isClearing}
              >
                {isClearing ? 'Clearing...' : 'Free Up Space'}
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={handleDismiss}
                disabled={isClearing}
              >
                Dismiss
              </Button>
            </div>

            <p className="text-xs text-gray-600 mt-2">
              Clearing will remove non-critical data like UI preferences and cached history.
              Your application data will be preserved.
            </p>
          </div>

          <button
            onClick={handleDismiss}
            className="ml-2 text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </Card>
    </div>
  );
};

export default StorageQuotaWarning;
