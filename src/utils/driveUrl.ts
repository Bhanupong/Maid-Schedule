/**
 * Convert Google Drive view links to embeddable URLs
 * Supports both /file/d/ID/view and /open?id=ID formats
 */
export function convertDriveUrl(url: string): string {
    if (!url) return '';

    // Already a direct image or standard URL
    if (!url.includes('drive.google.com')) {
        return url;
    }

    // Extract file ID from various Google Drive URL formats
    let fileId = '';

    // Format: /file/d/FILE_ID/view
    const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch) {
        fileId = fileMatch[1];
    }

    // Format: /open?id=FILE_ID
    const openMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (openMatch) {
        fileId = openMatch[1];
    }

    if (!fileId) return url;

    // Return preview URL for embedding
    return `https://drive.google.com/file/d/${fileId}/preview`;
}

/**
 * Check if URL points to a PDF
 */
export function isPdfUrl(url: string): boolean {
    if (!url) return false;

    // Check file extension
    if (url.toLowerCase().endsWith('.pdf')) return true;

    // Google Drive PDFs - we'll assume preview URLs work for both
    return false;
}

/**
 * Check if URL points to an image
 */
export function isImageUrl(url: string): boolean {
    if (!url) return false;

    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const lowerUrl = url.toLowerCase();

    return imageExtensions.some(ext => lowerUrl.includes(ext));
}
