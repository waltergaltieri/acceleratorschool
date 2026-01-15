/**
 * Comprehensive Error Handling Utility
 * 
 * Provides centralized error handling for:
 * - localStorage quota limits
 * - Network errors and timeouts
 * - Validation errors
 * - Critical failures with fallback states
 */

export const ErrorType = {
  STORAGE_QUOTA: 'STORAGE_QUOTA',
  STORAGE_ERROR: 'STORAGE_ERROR',
  NETWORK_TIMEOUT: 'NETWORK_TIMEOUT',
  NETWORK_ERROR: 'NETWORK_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
} as const;

export type ErrorType = typeof ErrorType[keyof typeof ErrorType];

export interface AppError {
  type: ErrorType;
  message: string;
  userMessage: string;
  recoverable: boolean;
  retryable: boolean;
  details?: any;
  timestamp: string;
}

export class ErrorHandler {
  private static errorLog: AppError[] = [];
  private static readonly MAX_LOG_SIZE = 100;

  /**
   * Create a standardized error object
   */
  static createError(
    type: ErrorType,
    message: string,
    userMessage: string,
    options?: {
      recoverable?: boolean;
      retryable?: boolean;
      details?: any;
    }
  ): AppError {
    const error: AppError = {
      type,
      message,
      userMessage,
      recoverable: options?.recoverable ?? true,
      retryable: options?.retryable ?? false,
      details: options?.details,
      timestamp: new Date().toISOString()
    };

    this.logError(error);
    return error;
  }

  /**
   * Handle localStorage quota exceeded errors
   */
  static handleStorageQuotaError(operation: string): AppError {
    return this.createError(
      ErrorType.STORAGE_QUOTA,
      `Storage quota exceeded during ${operation}`,
      'Your browser storage is full. Please clear some space or use a different browser.',
      {
        recoverable: true,
        retryable: false,
        details: { operation }
      }
    );
  }

  /**
   * Handle general localStorage errors
   */
  static handleStorageError(operation: string, originalError?: any): AppError {
    return this.createError(
      ErrorType.STORAGE_ERROR,
      `Storage error during ${operation}: ${originalError?.message || 'Unknown error'}`,
      'Failed to save your data. Please try again.',
      {
        recoverable: true,
        retryable: true,
        details: { operation, originalError: originalError?.message }
      }
    );
  }

  /**
   * Handle network timeout errors
   */
  static handleNetworkTimeout(operation: string): AppError {
    return this.createError(
      ErrorType.NETWORK_TIMEOUT,
      `Network timeout during ${operation}`,
      'The request took too long. Please check your connection and try again.',
      {
        recoverable: true,
        retryable: true,
        details: { operation }
      }
    );
  }

  /**
   * Handle general network errors
   */
  static handleNetworkError(operation: string, originalError?: any): AppError {
    return this.createError(
      ErrorType.NETWORK_ERROR,
      `Network error during ${operation}: ${originalError?.message || 'Unknown error'}`,
      'Network error occurred. Please check your connection and try again.',
      {
        recoverable: true,
        retryable: true,
        details: { operation, originalError: originalError?.message }
      }
    );
  }

  /**
   * Handle validation errors
   */
  static handleValidationError(field: string, reason: string): AppError {
    return this.createError(
      ErrorType.VALIDATION_ERROR,
      `Validation failed for ${field}: ${reason}`,
      `Please check your ${field}: ${reason}`,
      {
        recoverable: true,
        retryable: false,
        details: { field, reason }
      }
    );
  }

  /**
   * Handle not found errors
   */
  static handleNotFoundError(resource: string, id?: string): AppError {
    return this.createError(
      ErrorType.NOT_FOUND,
      `${resource} not found${id ? ` (ID: ${id})` : ''}`,
      `The requested ${resource.toLowerCase()} could not be found.`,
      {
        recoverable: false,
        retryable: false,
        details: { resource, id }
      }
    );
  }

  /**
   * Handle permission denied errors
   */
  static handlePermissionError(action: string): AppError {
    return this.createError(
      ErrorType.PERMISSION_DENIED,
      `Permission denied for action: ${action}`,
      'You do not have permission to perform this action.',
      {
        recoverable: false,
        retryable: false,
        details: { action }
      }
    );
  }

  /**
   * Handle unknown errors
   */
  static handleUnknownError(operation: string, originalError?: any): AppError {
    return this.createError(
      ErrorType.UNKNOWN_ERROR,
      `Unknown error during ${operation}: ${originalError?.message || 'No details available'}`,
      'An unexpected error occurred. Please try again.',
      {
        recoverable: true,
        retryable: true,
        details: { operation, originalError: originalError?.message, stack: originalError?.stack }
      }
    );
  }

  /**
   * Parse and categorize errors from various sources
   */
  static parseError(error: any, operation: string): AppError {
    // Check for DOMException (localStorage quota)
    if (error instanceof DOMException) {
      if (error.name === 'QuotaExceededError' || error.code === 22) {
        return this.handleStorageQuotaError(operation);
      }
      return this.handleStorageError(operation, error);
    }

    // Check for network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return this.handleNetworkError(operation, error);
    }

    // Check for timeout errors
    if (error?.message?.includes('timeout') || error?.code === 'ETIMEDOUT') {
      return this.handleNetworkTimeout(operation);
    }

    // Check for validation errors
    if (error?.type === 'validation' || error?.name === 'ValidationError') {
      return this.handleValidationError(
        error.field || 'input',
        error.message || 'Invalid value'
      );
    }

    // Check for not found errors
    if (error?.code === 404 || error?.message?.includes('not found')) {
      return this.handleNotFoundError(operation);
    }

    // Check for permission errors
    if (error?.code === 403 || error?.message?.includes('permission')) {
      return this.handlePermissionError(operation);
    }

    // Default to unknown error
    return this.handleUnknownError(operation, error);
  }

  /**
   * Log error to internal log
   */
  private static logError(error: AppError): void {
    this.errorLog.push(error);
    
    // Keep log size manageable
    if (this.errorLog.length > this.MAX_LOG_SIZE) {
      this.errorLog.shift();
    }

    // Log to console in development
    if (import.meta.env.DEV) {
      console.error('[ErrorHandler]', error);
    }
  }

  /**
   * Get recent errors
   */
  static getRecentErrors(count: number = 10): AppError[] {
    return this.errorLog.slice(-count);
  }

  /**
   * Clear error log
   */
  static clearErrorLog(): void {
    this.errorLog = [];
  }

  /**
   * Get error statistics
   */
  static getErrorStats(): {
    total: number;
    byType: Record<ErrorType, number>;
    recoverable: number;
    retryable: number;
  } {
    const stats = {
      total: this.errorLog.length,
      byType: {} as Record<ErrorType, number>,
      recoverable: 0,
      retryable: 0
    };

    // Initialize counts for all error types
    Object.values(ErrorType).forEach(type => {
      stats.byType[type] = 0;
    });

    // Count errors
    this.errorLog.forEach(error => {
      stats.byType[error.type]++;
      if (error.recoverable) stats.recoverable++;
      if (error.retryable) stats.retryable++;
    });

    return stats;
  }
}

/**
 * Safe localStorage wrapper with error handling
 */
export class SafeStorage {
  /**
   * Safely get item from localStorage
   */
  static getItem<T>(key: string, defaultValue?: T): T | null {
    try {
      const item = localStorage.getItem(key);
      if (item === null) return defaultValue ?? null;
      return JSON.parse(item) as T;
    } catch (error) {
      const appError = ErrorHandler.parseError(error, `getItem(${key})`);
      console.error('SafeStorage.getItem failed:', appError);
      return defaultValue ?? null;
    }
  }

  /**
   * Safely set item in localStorage with quota handling
   */
  static setItem(key: string, value: any): { success: boolean; error?: AppError } {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
      return { success: true };
    } catch (error) {
      const appError = ErrorHandler.parseError(error, `setItem(${key})`);
      
      // If quota exceeded, try to free up space
      if (appError.type === ErrorType.STORAGE_QUOTA) {
        const freed = this.freeUpSpace(key);
        if (freed) {
          // Retry once after freeing space
          try {
            const serialized = JSON.stringify(value);
            localStorage.setItem(key, serialized);
            return { success: true };
          } catch (retryError) {
            return { 
              success: false, 
              error: ErrorHandler.parseError(retryError, `setItem(${key}) retry`)
            };
          }
        }
      }
      
      return { success: false, error: appError };
    }
  }

  /**
   * Safely remove item from localStorage
   */
  static removeItem(key: string): { success: boolean; error?: AppError } {
    try {
      localStorage.removeItem(key);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: ErrorHandler.parseError(error, `removeItem(${key})`)
      };
    }
  }

  /**
   * Clear all localStorage
   */
  static clear(): { success: boolean; error?: AppError } {
    try {
      localStorage.clear();
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: ErrorHandler.parseError(error, 'clear()')
      };
    }
  }

  /**
   * Get storage usage information
   */
  static getStorageInfo(): {
    used: number;
    available: number;
    percentage: number;
  } {
    try {
      let used = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          used += localStorage[key].length + key.length;
        }
      }

      // Most browsers have 5-10MB limit, we'll use 5MB as conservative estimate
      const available = 5 * 1024 * 1024; // 5MB in bytes
      const percentage = (used / available) * 100;

      return {
        used,
        available,
        percentage: Math.min(percentage, 100)
      };
    } catch (error) {
      return {
        used: 0,
        available: 0,
        percentage: 0
      };
    }
  }

  /**
   * Try to free up space by removing old or non-critical data
   */
  private static freeUpSpace(excludeKey?: string): boolean {
    try {
      const keys = Object.keys(localStorage);
      
      // Priority order for removal (least important first)
      const removalPriority = [
        'accelerator-ui-storage', // UI state can be recreated
        'accelerator_history_events', // History can be regenerated
        'accelerator_messages' // Messages can be refetched
      ];

      for (const priorityKey of removalPriority) {
        const matchingKeys = keys.filter(k => 
          k.includes(priorityKey) && k !== excludeKey
        );
        
        if (matchingKeys.length > 0) {
          matchingKeys.forEach(key => localStorage.removeItem(key));
          return true;
        }
      }

      return false;
    } catch (error) {
      console.error('Failed to free up storage space:', error);
      return false;
    }
  }

  /**
   * Check if storage is available
   */
  static isAvailable(): boolean {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (error) {
      return false;
    }
  }
}

export default ErrorHandler;
