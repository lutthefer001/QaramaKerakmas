import { useEffect, useRef } from 'react';

interface QRCodeDataUrlProps {
  data: string;
  size?: number;
}

export default function QRCodeDataUrl({ data, size = 200 }: QRCodeDataUrlProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Simple QR code generation using a library-free approach
    // For production, use qrcode library
    const qrSize = size;
    canvas.width = qrSize;
    canvas.height = qrSize;

    // Fill white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, qrSize, qrSize);

    // Draw simple pattern (placeholder - in production use proper QR library)
    ctx.fillStyle = '#000000';
    const moduleSize = qrSize / 25;
    
    // Draw corner markers
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 7; j++) {
        if ((i === 0 || i === 6 || j === 0 || j === 6) || (i >= 2 && i <= 4 && j >= 2 && j <= 4)) {
          ctx.fillRect(i * moduleSize, j * moduleSize, moduleSize, moduleSize);
          ctx.fillRect((qrSize - (i + 1) * moduleSize), j * moduleSize, moduleSize, moduleSize);
          ctx.fillRect(i * moduleSize, (qrSize - (j + 1) * moduleSize), moduleSize, moduleSize);
        }
      }
    }

    // Draw data pattern (simplified)
    const hash = data.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    for (let i = 8; i < 17; i++) {
      for (let j = 8; j < 17; j++) {
        if ((hash + i * j) % 3 === 0) {
          ctx.fillRect(i * moduleSize, j * moduleSize, moduleSize, moduleSize);
        }
      }
    }
  }, [data, size]);

  return <canvas ref={canvasRef} className="rounded-lg border" />;
}
