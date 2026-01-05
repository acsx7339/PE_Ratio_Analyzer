// Error handling utilities

export class ApiError extends Error {
    constructor(
        message: string,
        public statusCode?: number,
        public details?: any
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

export class NetworkError extends Error {
    constructor(message: string = '網路連線失敗，請檢查您的網路設定') {
        super(message);
        this.name = 'NetworkError';
    }
}

export class ValidationError extends Error {
    constructor(message: string, public field?: string) {
        super(message);
        this.name = 'ValidationError';
    }
}

// Error logging
export const logError = (error: Error, context?: string) => {
    console.error(`[Error${context ? ` in ${context}` : ''}]:`, {
        name: error.name,
        message: error.message,
        stack: error.stack,
    });
};

// Get user-friendly error message
export const getUserFriendlyMessage = (error: Error): string => {
    if (error instanceof NetworkError) {
        return error.message;
    }

    if (error instanceof ApiError) {
        return error.message || '資料獲取失敗，請稍後重試';
    }

    if (error instanceof ValidationError) {
        return error.message;
    }

    // Generic error
    return '發生未知錯誤，請稍後重試';
};

// Retry helper
export const retryAsync = async <T,>(
    fn: () => Promise<T>,
    maxAttempts: number = 3,
    delay: number = 1000
): Promise<T> => {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error as Error;
            logError(lastError, `Attempt ${attempt}/${maxAttempts}`);

            if (attempt < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, delay * attempt));
            }
        }
    }

    throw lastError!;
};

// Async error wrapper
export const withErrorHandling = async <T,>(
    fn: () => Promise<T>,
    context?: string
): Promise<T> => {
    try {
        return await fn();
    } catch (error) {
        const err = error as Error;
        logError(err, context);
        throw err;
    }
};
