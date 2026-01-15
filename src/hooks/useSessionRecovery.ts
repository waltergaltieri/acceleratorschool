import { useEffect, useState } from 'react';
import { useUIStore } from '../stores/uiStore';
import { useToasts } from '../stores/uiStore';

interface UseSessionRecoveryOptions {
  key: string;
  onRecover?: (data: any) => void;
  showRecoveryPrompt?: boolean;
}

export const useSessionRecovery = ({
  key,
  onRecover,
  showRecoveryPrompt = true
}: UseSessionRecoveryOptions) => {
  const { getFormProgress, clearFormProgress } = useUIStore();
  const { showInfo } = useToasts();
  const [hasRecoveredData, setHasRecoveredData] = useState(false);
  const [recoveredData, setRecoveredData] = useState<any>(null);

  useEffect(() => {
    const savedData = getFormProgress(key);
    
    if (savedData && Object.keys(savedData).length > 0) {
      setRecoveredData(savedData);
      setHasRecoveredData(true);
      
      if (showRecoveryPrompt) {
        showInfo(
          'Previous Session Found',
          'We found a previous session of your application. Your progress has been restored.'
        );
      }
      
      onRecover?.(savedData);
    }
  }, [key, getFormProgress, onRecover, showRecoveryPrompt, showInfo]);

  const clearRecoveredData = () => {
    clearFormProgress();
    setHasRecoveredData(false);
    setRecoveredData(null);
  };

  const getRecoveryInfo = () => {
    if (!recoveredData) return null;

    const lastUpdated = recoveredData.updatedAt 
      ? new Date(recoveredData.updatedAt)
      : null;

    const completedSteps = Object.keys(recoveredData).filter(
      key => key !== 'updatedAt' && recoveredData[key] && Object.keys(recoveredData[key]).length > 0
    );

    return {
      lastUpdated,
      completedSteps: completedSteps.length,
      data: recoveredData
    };
  };

  return {
    hasRecoveredData,
    recoveredData,
    clearRecoveredData,
    getRecoveryInfo
  };
};

export default useSessionRecovery;