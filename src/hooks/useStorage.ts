import { useState, useCallback } from 'react';
import { useDuctapeContext } from '../context';
import { useMutation, MutationOptions, MutationResult } from './useMutation';
import type {
  IStorageResult,
  IDownloadResult,
  IListFilesResult,
  ISignedUrlResult,
} from '@ductape/client';

/**
 * Upload progress info
 */
export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

/**
 * Upload input
 */
export interface UploadInput {
  storage: string;
  fileName: string;
  data: ArrayBuffer | Blob | File | string;
  mimeType?: string;
  metadata?: Record<string, string>;
  public?: boolean;
  /** Session token (required when using publishable key). */
  session?: string;
}

/**
 * Upload state
 */
export interface UploadState {
  isUploading: boolean;
  progress: UploadProgress | null;
  result: IStorageResult | null;
  error: Error | null;
}

/**
 * Upload result
 */
export interface UseUploadResult extends UploadState {
  upload: (input: UploadInput) => Promise<IStorageResult>;
  reset: () => void;
}

/**
 * Hook for file uploads with progress tracking
 *
 * @example
 * ```tsx
 * function FileUploader() {
 *   const { upload, isUploading, progress, error } = useUpload();
 *
 *   const handleFile = async (e) => {
 *     const file = e.target.files[0];
 *     await upload({
 *       storage: 'main',
 *       fileName: file.name,
 *       data: file,
 *     });
 *   };
 *
 *   return (
 *     <div>
 *       <input type="file" onChange={handleFile} disabled={isUploading} />
 *       {isUploading && progress && (
 *         <progress value={progress.percentage} max={100} />
 *       )}
 *       {error && <p>Error: {error.message}</p>}
 *     </div>
 *   );
 * }
 * ```
 */
export function useUpload(): UseUploadResult {
  const { client } = useDuctapeContext();

  const [state, setState] = useState<UploadState>({
    isUploading: false,
    progress: null,
    result: null,
    error: null,
  });

  const reset = useCallback(() => {
    setState({
      isUploading: false,
      progress: null,
      result: null,
      error: null,
    });
  }, []);

  const upload = useCallback(
    async (input: UploadInput): Promise<IStorageResult> => {
      setState((prev) => ({
        ...prev,
        isUploading: true,
        progress: null,
        error: null,
      }));

      try {
        const result = await client.storage.upload(input, (progress) => {
          setState((prev) => ({
            ...prev,
            progress,
          }));
        });

        setState((prev) => ({
          ...prev,
          isUploading: false,
          result,
        }));

        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setState((prev) => ({
          ...prev,
          isUploading: false,
          error,
        }));
        throw error;
      }
    },
    [client]
  );

  return {
    ...state,
    upload,
    reset,
  };
}

/**
 * Download input
 */
export interface DownloadInput {
  storage: string;
  fileName: string;
  /** Session token (required when using publishable key). */
  session?: string;
}

/**
 * Hook for file downloads
 */
export function useDownload(
  options: MutationOptions<IDownloadResult, DownloadInput> = {}
): MutationResult<IDownloadResult, DownloadInput> {
  return useMutation(
    async (client, input) => {
      return client.storage.download(input);
    },
    options
  );
}

/**
 * Result of reading a file from disk (local File/Blob)
 */
export interface ReadFileResult {
  /** File content as base64 string */
  data: string;
  /** File name */
  fileName: string;
  /** MIME type */
  mimeType: string;
}

/**
 * Hook for reading a file from disk (local File or Blob).
 * Uses the FileReader API; does not call Ductape storage.
 * Use this to read a user-selected file before uploading or processing.
 */
export function useReadFile(): {
  readFile: (file: File | Blob, options?: { fileName?: string }) => Promise<ReadFileResult>;
  data: ReadFileResult | null;
  isLoading: boolean;
  error: Error | null;
  reset: () => void;
} {
  const [data, setData] = useState<ReadFileResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  const readFile = useCallback(
    (file: File | Blob, options?: { fileName?: string }): Promise<ReadFileResult> => {
      setError(null);
      setIsLoading(true);
      const fileName = options?.fileName ?? (file instanceof File ? file.name : 'file');
      const mimeType = file.type || 'application/octet-stream';

      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result;
          if (typeof result !== 'string') {
            setError(new Error('Expected base64 result'));
            setIsLoading(false);
            reject(new Error('Expected base64 result'));
            return;
          }
          const base64 = result.startsWith('data:') ? result.split(',')[1] ?? result : result;
          const out: ReadFileResult = { data: base64, fileName, mimeType };
          setData(out);
          setIsLoading(false);
          resolve(out);
        };
        reader.onerror = () => {
          const err = new Error(reader.error?.message ?? 'Failed to read file');
          setError(err);
          setIsLoading(false);
          reject(err);
        };
        reader.readAsDataURL(file);
      });
    },
    []
  );

  return { readFile, data, isLoading, error, reset };
}

/**
 * Delete input
 */
export interface StorageDeleteInput {
  storage: string;
  fileName: string;
  /** Session token (required when using publishable key). */
  session?: string;
}

/**
 * Hook for file deletion
 */
export function useStorageDelete(
  options: MutationOptions<void, StorageDeleteInput> = {}
): MutationResult<void, StorageDeleteInput> {
  return useMutation(
    async (client, input) => {
      return client.storage.remove(input);
    },
    options
  );
}

/**
 * List files input
 */
export interface ListFilesInput {
  storage: string;
  prefix?: string;
  limit?: number;
  cursor?: string;
  /** Session token (required when using publishable key). */
  session?: string;
}

/**
 * Hook for listing files
 */
export function useListFiles(
  options: MutationOptions<IListFilesResult, ListFilesInput> = {}
): MutationResult<IListFilesResult, ListFilesInput> {
  return useMutation(
    async (client, input) => {
      return client.storage.listFiles(input);
    },
    options
  );
}

/**
 * Signed URL input
 */
export interface SignedUrlInput {
  storage: string;
  fileName: string;
  expiresIn?: number;
  operation?: 'get' | 'put';
  /** Session token (required when using publishable key). */
  session?: string;
}

/**
 * Hook for generating signed URLs
 */
export function useSignedUrl(
  options: MutationOptions<ISignedUrlResult, SignedUrlInput> = {}
): MutationResult<ISignedUrlResult, SignedUrlInput> {
  return useMutation(
    async (client, input) => {
      return client.storage.getSignedUrl(input);
    },
    options
  );
}
