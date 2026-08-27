import { isAxiosError } from 'axios';
import { toast } from 'sonner';

/**
 * Handles API errors and displays a toast notification.
 *
 * It checks for:
 * 1. Axios errors with a response message (e.g., error.response.data.message)
 * 2. Axios errors with a generic message (e.g., Network Error)
 * 3. Standard JS Error objects
 * 4. String errors
 * 5. Unknown error types
 *
 * @param error - The error object or message to handle
 * @param fallbackMessage - A fallback message if the error details cannot be extracted
 */
export const toastError = (
  error: unknown,
  fallbackMessage = 'An unexpected error occurred. Please try again.'
) => {
  let message = fallbackMessage;

  if (isAxiosError(error)) {
    // Prioritize backend error message if available
    const responseMessage =
      error.response?.data?.message || error.response?.data?.error;

    if (responseMessage) {
      // If message is an array (e.g., validation errors), join them
      message = Array.isArray(responseMessage)
        ? responseMessage.join(', ')
        : String(responseMessage);
    } else if (error.message) {
      // Fallback to axios error message (e.g., "Network Error")
      message = error.message;
    }
  } else if (error instanceof Error) {
    // Standard JS Error
    message = error.message;
  } else if (typeof error === 'string') {
    // Direct string error
    message = error;
  }

  // Display the toast
  toast.error(message);

  // Return the message in case the caller wants to use it for logging or other purposes
  return message;
};
