import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface NetworkErrorRecoveryProps {
  error: {
    message: string;
    retryable: boolean;
  };
  onRetry: () => void;
  onCancel?: () => void;
  maxRetries?: number;
}

/**
 * Network Error Recovery Component
 * 
 * Displays user-friendly error messages for network issues
 * and provides retry functionality with exponential backoff.
 */
export const NetworkErrorRecovery: React.FC<NetworkErrorRecoveryProps> = ({
  error,
  onRetry,
  onCancel,
  maxRetries = 3
}) => {
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && isRetrying) {
      handleRetry();
    }
  }, [countdown, isRetrying]);

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      await onRetry();
      setRetryCount(0);
      setIsRetrying(false);
    } catch (err) {
      setRetryCount(prev => prev + 1);
      setIsRetrying(false);
    }
  };

  const handleAutoRetry = () => {
    if (retryCount >= maxRetries) {
      return;
    }

    // Exponential backoff: 2^retryCount seconds
    const delay = Math.pow(2, retryCount);
    setCountdown(delay);
    setIsRetrying(true);
  };

  const canRetry = error.retryable && retryCount < maxRetries;

  return (
    <Card className="p-6 border-l-4 border-orange-500">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg
            className="h-6 w-6 text-orange-500"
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

        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Connection Issue
          </h3>

          <p className="text-gray-700 mb-4">
            {error.message}
          </p>

          {retryCount > 0 && (
            <p className="text-sm text-gray-600 mb-4">
              Retry attempt {retryCount} of {maxRetries}
            </p>
          )}

          {countdown > 0 && (
            <p className="text-sm text-gray-600 mb-4">
              Retrying in {countdown} second{countdown !== 1 ? 's' : ''}...
            </p>
          )}

          <div className="flex gap-3">
            {canRetry && !isRetrying && (
              <>
                <Button
                  variant="primary"
                  onClick={handleRetry}
                  disabled={isRetrying}
                >
                  Retry Now
                </Button>

                {retryCount === 0 && (
                  <Button
                    variant="secondary"
                    onClick={handleAutoRetry}
                    disabled={isRetrying}
                  >
                    Auto Retry
                  </Button>
                )}
              </>
            )}

            {isRetrying && (
              <Button variant="secondary" disabled>
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Retrying...
                </span>
              </Button>
            )}

            {!canRetry && retryCount >= maxRetries && (
              <div className="text-sm text-red-600">
                Maximum retry attempts reached. Please check your connection and refresh the page.
              </div>
            )}

            {onCancel && (
              <Button
                variant="secondary"
                onClick={onCancel}
                disabled={isRetrying}
              >
                Cancel
              </Button>
            )}
          </div>

          <div className="mt-4 text-sm text-gray-600">
            <p className="font-semibold mb-1">Troubleshooting tips:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Check your internet connection</li>
              <li>Try refreshing the page</li>
              <li>Clear your browser cache</li>
              <li>Try again in a few moments</li>
            </ul>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default NetworkErrorRecovery;
