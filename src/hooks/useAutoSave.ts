import { useCallback, useEffect, useRef } from 'react';
import { useUIStore } from '../stores/uiStore';
import { useToasts } from '../stores/uiStore';
import { ErrorHandler } from '../utils/errorHandler';

interface UseAutoSaveOptions {
  key: string;
  data: any;
  onSave?: (data: any) => Promise<void>;
  delay?: number;
  enabled?: boolean;
}

export const useAutoSave = ({
  key,
  data,
  onSave,
  delay = 2000,
  enabled = true
}: UseAutoSaveOptions) => {
  const { updateFormProgress } = useUIStore();
  const { showError, showWarning } = useToasts();
  const timeoutRef = useRef<number | null>(null);
  const lastSavedRef = useRef<string>('');
  const isSavingRef = useRef(false);
  const retryCountRef = useRef(0);
  const maxRetries = 3;

  const save = useCallback(async (dataToSave: any) => {
    if (isSavingRef.current) return;

    const dataString = JSON.stringify(dataToSave);
    if (dataString === lastSavedRef.current) return;

    isSavingRef.current = true;
    
    try {
      // Always save to localStorage
      updateFormProgress(key, dataToSave);
      
      // Call custom save function if provided
      if (onSave) {
        await onSave(dataToSave);
      }
      
      lastSavedRef.current = dataString;
      retryCountRef.current = 0; // Reset retry count on success
    } catch (error) {
      const appError = ErrorHandler.parseError(error, 'auto-save');
      console.error('Auto-save failed:', appError);
      
      // Handle different error types
      if (appError.type === 'STORAGE_QUOTA') {
        showError(
          'Storage Full',
          'Your browser storage is full. Please free up space to continue saving your progress.'
        );
      } else if (appError.retryable && retryCountRef.current < maxRetries) {
        retryCountRef.current++;
        showWarning(
          'Auto-save Issue',
          `Failed to save progress (attempt ${retryCountRef.current}/${maxRetries}). Will retry automatically.`
        );
        
        // Retry after a delay
        setTimeout(() => {
          save(dataToSave);
        }, 2000 * retryCountRef.current); // Exponential backoff
      } else {
        showError(
          'Auto-save Failed',
          appError.userMessage || 'Failed to save your progress automatically. Please save manually.'
        );
      }
    } finally {
      isSavingRef.current = false;
    }
  }, [key, updateFormProgress, onSave, showError, showWarning]);

  const debouncedSave = useCallback((dataToSave: any) => {
    if (!enabled) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = window.setTimeout(() => {
      save(dataToSave);
    }, delay);
  }, [save, delay, enabled]);

  // Auto-save when data changes
  useEffect(() => {
    if (data && enabled) {
      debouncedSave(data);
    }
  }, [data, debouncedSave, enabled]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Manual save function
  const saveNow = useCallback(async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    await save(data);
  }, [save, data]);

  return {
    saveNow,
    isSaving: isSavingRef.current
  };
};

export default useAutoSave;