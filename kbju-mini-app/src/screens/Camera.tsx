import React, { useState, useRef } from 'react';

interface CameraScreenProps {
  onClose: () => void;
  onPhotoCaptured: (imageData: string) => void;
}

export const Camera: React.FC<CameraScreenProps> = ({ onClose, onPhotoCaptured }) => {
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    setIsCapturing(true);

    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        onPhotoCaptured(imageData);
      }
    }

    stopCamera();
    setIsCapturing(false);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onPhotoCaptured(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#000000', color: '#ffffff', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 24px' }}>
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          style={{
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#0a0a0a',
            border: '1px solid #1f1f1f',
            borderRadius: '50%',
            color: '#ffffff',
            fontSize: '18px',
            fontWeight: '600',
            cursor: 'pointer',
          }}
        >
          ←
        </button>
        <div>
          <p style={{ fontSize: '16px', fontWeight: '600', lineHeight: '1.3', letterSpacing: '-0.01em', color: '#ffffff' }}>Сфотографируйте еду</p>
          <p style={{ fontSize: '13px', fontWeight: '400', lineHeight: '1.3', letterSpacing: '-0.01em', color: '#808080' }}>ИИ определит продукт и КБЖУ</p>
        </div>
      </div>

      {/* Camera preview */}
      <div style={{ flex: 1, position: 'relative', background: '#0a0a0a' }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />

        {/* Overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            width: '256px',
            height: '256px',
            border: '2px dashed rgba(255,255,255,0.3)',
            borderRadius: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <span style={{ fontSize: '48px' }}>📸</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ padding: '20px 24px 32px', background: '#000000' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <label style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: '#0a0a0a',
            border: '1px solid #1f1f1f',
            color: '#ffffff',
            padding: '14px',
            borderRadius: '14px',
            fontSize: '14px',
            fontWeight: '500',
            letterSpacing: '-0.01em',
            cursor: 'pointer',
          }}>
            <span style={{ fontSize: '18px' }}>🖼️</span>
            Галерея
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            onClick={capturePhoto}
            disabled={isCapturing}
            style={{
              width: '72px',
              height: '72px',
              background: '#fff',
              borderRadius: '50%',
              border: '4px solid rgba(255,255,255,0.2)',
              cursor: isCapturing ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              position: 'relative',
            }}
          >
            <div style={{
              width: '56px',
              height: '56px',
              background: '#fff',
              borderRadius: '50%',
            }} />
          </button>
        </div>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};
