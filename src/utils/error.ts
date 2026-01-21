import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query/react';


// Define a type for the expected error data structure
interface CustomErrorResponse {
  status: number;
  message: string;
}

// Helper function to check if the error is FetchBaseQueryError
function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error != null && 'status' in error;
}

// Helper function to check if the error is SerializedError
function isSerializedError(error: unknown): error is SerializedError {
  return typeof error === 'object' && error != null && 'message' in error;
}

// Helper function to check if the error matches our CustomErrorResponse
function isCustomErrorResponse(error: unknown): error is CustomErrorResponse {
  return (
    typeof error === 'object' &&
    error != null &&
    'status' in error &&
    'message' in error &&
    typeof (error as CustomErrorResponse).status === 'number' &&
    typeof (error as CustomErrorResponse).message === 'string'
  );
}

// Helper function to extract error message
export function getErrorMessage(error: FetchBaseQueryError | SerializedError | undefined): string {
  if (isFetchBaseQueryError(error)) {
    // Handle the custom error response
    if (error.status === 404 || error.status === 400||error.status === 401) {
      const customError = error.data as CustomErrorResponse;
      if (isCustomErrorResponse(customError)) {
        return `Error: ${customError.message}`;
      }
    }
    // Handle other FetchBaseQueryError cases
    return `Error: ${JSON.stringify(error.data)}`;
  }
  if (isSerializedError(error)) {
    return `Error: ${error.message}`;
  }
  return 'An unknown error occurred';
}
