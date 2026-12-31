import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const STORAGE_FOLDER_NAME = 'professionalmate_files';

function sanitizeFileName(fileName: string): string {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
}

/**
 * Copies a picked certificate PDF, certificate image, or profile photo
 * into the app's persistent document directory so it survives restarts.
 * On Web, returns the original URI unchanged.
 */
export async function persistFileUri(sourceUri: string, fileName: string): Promise<string> {
  if (Platform.OS === 'web' || !sourceUri) return sourceUri;

  try {
    const dir = new Directory(Paths.document, STORAGE_FOLDER_NAME);
    if (!dir.exists) {
      dir.create({ intermediates: true });
    }

    const safeName = `${Date.now()}_${sanitizeFileName(fileName)}`;
    const dest = new File(dir, safeName);
    const source = new File(sourceUri);

    source.copy(dest);
    return dest.uri;
  } catch {
    return sourceUri;
  }
}

/**
 * Removes a previously persisted file if it resides in the app's
 * document directory. Safe no-op on Web or missing files.
 */
export async function deleteStoredFile(uri?: string): Promise<void> {
  if (Platform.OS === 'web' || !uri) return;
  if (!uri.includes(STORAGE_FOLDER_NAME)) return;

  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore cleanup errors for already-removed files
  }
}
