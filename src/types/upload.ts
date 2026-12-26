export interface UploadedImage {
    url: string;
    width: number | null;
    height: number | null;
    format: string | null;
}

export interface ImageUploadResponse {
    success: boolean;
    message: string;
    data: UploadedImage;
}
