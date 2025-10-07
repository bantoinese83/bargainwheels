'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Camera, Upload, X, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from './ui/alert';

interface ImageUploaderProps {
  value: string[];
  onChange: (value: string[]) => void;
  className?: string;
}

export function ImageUploader({ value: imageUrls, onChange, className }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Cleanup camera stream when component unmounts or camera is closed
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleFileChange = (files: FileList | null) => {
    if (!files) return;
    const newImageUrls: string[] = [];
    for (const file of files) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (typeof e.target?.result === 'string') {
            newImageUrls.push(e.target.result);
            if (newImageUrls.length === files.length) {
              onChange([...imageUrls, ...newImageUrls]);
            }
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };
  
  const handleUrlPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedText = e.clipboardData.getData('text');
    // Simple URL validation
    if (pastedText.startsWith('http')) {
        e.preventDefault();
        onChange([...imageUrls, pastedText]);
        (e.target as HTMLInputElement).value = '';
    }
  };

  const removeImage = (index: number) => {
    onChange(imageUrls.filter((_, i) => i !== index));
  };
  
  const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        setIsCameraOpen(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      }
    };
    
  const handleOpenCamera = () => {
    if (hasCameraPermission === null || hasCameraPermission === false) {
        getCameraPermission();
    } else {
        setIsCameraOpen(true);
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      const dataUrl = canvas.toDataURL('image/jpeg');
      onChange([...imageUrls, dataUrl]);
      setIsCameraOpen(false);
       if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  };

  return (
    <Card className={cn('p-4 space-y-4', className)}>
      <div
        className={cn(
          'border-2 border-dashed rounded-lg p-6 text-center transition-colors',
          isDragging ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Upload className="w-8 h-8" />
          <p className="font-semibold">Drag & drop images here</p>
          <p className="text-sm">or click to browse</p>
           <Input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleFileChange(e.target.files)}
                className="sr-only"
                id="file-upload"
            />
             <label htmlFor="file-upload" className="cursor-pointer text-primary underline">browse files</label>
        </div>
      </div>
      
       <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleOpenCamera} className="w-full">
                <Camera className="mr-2" /> Use Camera
            </Button>
            <Input 
              type="text" 
              placeholder="Or paste an image URL"
              onPaste={handleUrlPaste} 
              className="w-full"
            />
       </div>

      {isCameraOpen && (
        <Card className="p-4">
          <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted />
           {!hasCameraPermission && hasCameraPermission !== null && (
                <Alert variant="destructive" className="mt-2">
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                        Please allow camera access to use this feature. You might need to refresh and try again.
                    </AlertDescription>
                </Alert>
            )}
          <div className="flex gap-2 mt-2">
            <Button onClick={handleCapture} className="w-full" disabled={!hasCameraPermission}>Capture Photo</Button>
            <Button variant="outline" onClick={() => setIsCameraOpen(false)} className="w-full">Close Camera</Button>
          </div>
        </Card>
      )}
      <canvas ref={canvasRef} className="hidden" />

      {imageUrls.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {imageUrls.map((url, index) => (
            <div key={index} className="relative group aspect-video">
              <Image
                src={url}
                alt={`Image preview ${index + 1}`}
                layout="fill"
                objectFit="cover"
                className="rounded-md bg-muted"
                onError={(e) => { e.currentTarget.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; }} // Fallback for broken links
              />
              <Button
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => removeImage(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
