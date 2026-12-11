"use client";

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { UploadCloud, AlertCircle, Trash2, Star } from 'lucide-react';
import { FormControl, FormDescription, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export interface UploadedImage {
  id: string;
  preview: string;
  dataUri: string;
  file: File;
}

interface PhotoStepProps {
  images: UploadedImage[];
  setImages: React.Dispatch<React.SetStateAction<UploadedImage[]>>;
  primaryImageId: string | null;
  setPrimaryImageId: (id: string | null) => void;
  imageError: string | null;
  setImageError: (error: string | null) => void;
}

const MAX_IMAGES = 3;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_PHOTO_EDGE = 1600;

// The photo travels as base64 in the server action body, and Vercel rejects bodies over 4.5 MB.
async function toCompressedDataUri(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available.');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.85);
}

export default function PhotoStep({ images, setImages, primaryImageId, setPrimaryImageId, imageError, setImageError }: PhotoStepProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const isFull = images.length >= MAX_IMAGES;

  const processFiles = (files: FileList | null) => {
    if (!files) return;
    setImageError(null);

    let currentImageCount = images.length;

    for (const file of Array.from(files)) {
      if (currentImageCount >= MAX_IMAGES) {
        toast({ title: "Image Limit Reached", description: `You can upload a maximum of ${MAX_IMAGES} images.`, variant: "default" });
        break;
      }
      if (!file.type.startsWith('image/')) {
        setImageError(`File "${file.name}" is not a valid image type. Please upload JPEG, PNG, GIF, or WEBP.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        setImageError(`File "${file.name}" is too large. Maximum size is 20MB.`);
        continue;
      }

      toCompressedDataUri(file).then((dataUri) => {
        const newImage: UploadedImage = {
          id: `${file.name}-${file.lastModified}-${Math.random().toString(36).substring(2,9)}`,
          preview: dataUri,
          dataUri,
          file: file,
        };

        setImages(prev => {
          const updated = [...prev, newImage].slice(0, MAX_IMAGES);
          if (updated.length > 0 && !primaryImageId) {
            setPrimaryImageId(updated[0].id);
          } else if (primaryImageId && !updated.find(img => img.id === primaryImageId) && updated.length > 0) {
            setPrimaryImageId(updated[0].id);
          } else if (updated.length === 0) {
            setPrimaryImageId(null);
          }
          return updated;
        });
      }).catch(() => {
        setImageError(`Could not read "${file.name}". Try a JPEG or PNG photo.`);
      });
      currentImageCount++;
    }
  };

  const handleImageInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(event.target.files);
    if (event.target) event.target.value = '';
  };

  const handleRemoveImage = (idToRemove: string) => {
    setImages(prevImages => {
      const newImages = prevImages.filter(image => image.id !== idToRemove);
      if (primaryImageId === idToRemove) {
        setPrimaryImageId(newImages.length > 0 ? newImages[0].id : null);
      }
      if (newImages.length < MAX_IMAGES) setImageError(null);
      return newImages;
    });
  };

  const handleDragEnter = (event: React.DragEvent<HTMLLabelElement>) => { event.preventDefault(); event.stopPropagation(); setIsDraggingOver(true); };
  const handleDragLeave = (event: React.DragEvent<HTMLLabelElement>) => { event.preventDefault(); event.stopPropagation(); setIsDraggingOver(false); };
  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => { event.preventDefault(); event.stopPropagation(); };
  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault(); event.stopPropagation(); setIsDraggingOver(false);
    processFiles(event.dataTransfer.files);
    if (fileInputRef.current) {
      try {
        fileInputRef.current.value = "";
      } catch (e) { console.warn("Could not clear file input on drop: ", e); }
    }
  };

  return (
    <div className="space-y-6">
      <FormItem>
        <FormLabel>Upload Eye Image(s) (At least 1 required, up to {MAX_IMAGES})</FormLabel>
        <FormControl>
          <div className="flex items-center justify-center w-full">
            <label
              htmlFor="dropzone-file"
              className={`flex flex-col items-center justify-center w-full h-48 border border-dashed rounded-md cursor-pointer transition-colors duration-150
                          ${isDraggingOver ? 'border-primary bg-accent' : 'border-input bg-muted/60 hover:bg-muted'}
                          ${isFull ? 'opacity-50 cursor-not-allowed' : ''}`}
              onDragEnter={isFull ? undefined : handleDragEnter}
              onDragLeave={isFull ? undefined : handleDragLeave}
              onDragOver={isFull ? undefined : handleDragOver}
              onDrop={isFull ? undefined : handleDrop}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <UploadCloud className="w-7 h-7 mb-3 text-muted-foreground" aria-hidden="true" />
                <p className="mb-2 text-sm text-muted-foreground">
                  {isFull
                    ? `Maximum ${MAX_IMAGES} images uploaded`
                    : <><span className="font-semibold">Click to upload</span> or drag and drop</>
                  }
                </p>
                <p className="text-xs text-muted-foreground">JPEG, PNG, GIF, WEBP (MAX. 20MB each)</p>
                <p className="text-xs text-muted-foreground">Uploaded: {images.length}/{MAX_IMAGES}</p>
              </div>
              <Input id="dropzone-file" type="file" className="hidden" accept="image/*" multiple onChange={handleImageInputChange} ref={fileInputRef} disabled={isFull} />
            </label>
          </div>
        </FormControl>
        <FormDescription>Capture clear photos of the anterior eye. Ensure good lighting. Select one image as primary for AI analysis.</FormDescription>
        {imageError && <FormMessage className="text-destructive flex items-center gap-1"><AlertCircle size={16}/> {imageError}</FormMessage>}
      </FormItem>

      {images.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {images.map((image) => {
            const isPrimary = primaryImageId === image.id;
            return (
              <li key={image.id} className={`relative border ${isPrimary ? 'border-foreground/80' : 'border-foreground/15'}`}>
                <Image src={image.preview} alt={`Eye photo ${image.file.name}`} width={240} height={240} className="aspect-square w-full bg-muted object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(image.id)}
                  aria-label={`Remove ${image.file.name}`}
                  className="absolute right-1.5 top-1.5 inline-flex h-9 w-9 items-center justify-center rounded-sm border border-foreground/15 bg-background/90 text-destructive transition-colors duration-150 hover:bg-background"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="flex h-10 items-center border-t border-foreground/15 px-2">
                  {isPrimary ? (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium">
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Primary
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPrimaryImageId(image.id)}
                      className="h-10 whitespace-nowrap text-xs font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
                    >
                      Set as primary
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
