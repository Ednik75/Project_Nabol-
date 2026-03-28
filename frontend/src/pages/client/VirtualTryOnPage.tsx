import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Camera, CameraOff, ArrowLeft, Download } from 'lucide-react';
import api from '@/lib/api';
import { Monture } from '@/types';
import toast from 'react-hot-toast';

export default function VirtualTryOnPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data: monture } = useQuery<Monture>({
    queryKey: ['monture', id],
    queryFn: () => api.get(`/montures/${id}`).then(r => r.data.data),
  });

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
      startFaceDetection();
    } catch {
      toast.error('Impossible d\'accéder à la caméra');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCameraActive(false);
    setFaceDetected(false);
  };

  const startFaceDetection = () => {
    // Simulated face detection loop using canvas overlay
    const detect = () => {
      if (!videoRef.current || !canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      const { videoWidth: w, videoHeight: h } = videoRef.current;
      canvasRef.current.width = w;
      canvasRef.current.height = h;
      ctx.drawImage(videoRef.current, 0, 0);
      // Draw frame overlay on estimated face region
      const fx = w * 0.25, fy = h * 0.1, fw = w * 0.5, fh = h * 0.5;
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.strokeRect(fx, fy, fw, fh);
      // Overlay glasses SVG approximation
      if (monture) {
        ctx.fillStyle = 'rgba(59,130,246,0.15)';
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 3;
        const eyeY = fy + fh * 0.38;
        const leftX = fx + fw * 0.05;
        const rightX = fx + fw * 0.55;
        const lensW = fw * 0.38;
        const lensH = fh * 0.22;
        ctx.beginPath(); ctx.ellipse(leftX + lensW/2, eyeY, lensW/2, lensH/2, 0, 0, 2*Math.PI); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(rightX + lensW/2, eyeY, lensW/2, lensH/2, 0, 0, 2*Math.PI); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(leftX + lensW, eyeY); ctx.lineTo(rightX, eyeY); ctx.stroke();
        // Bridge text
        ctx.fillStyle = '#1d4ed8';
        ctx.font = `bold ${Math.max(10, fw * 0.06)}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(monture.nom, w / 2, eyeY + lensH + 20);
      }
      setFaceDetected(true);
      if (streamRef.current) requestAnimationFrame(detect);
    };
    videoRef.current?.addEventListener('play', () => requestAnimationFrame(detect), { once: true });
  };

  const takeScreenshot = async () => {
    if (!canvasRef.current) return;
    setSaving(true);
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (!blob) return;
        const formData = new FormData();
        formData.append('screenshot', blob, 'essai.png');
        formData.append('montureId', id!);
        await api.post('/users/essais', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        // Also download locally
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `essai-${monture?.nom || 'monture'}.png`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Essai sauvegardé !');
      });
    } catch { toast.error('Erreur lors de la sauvegarde'); }
    finally { setSaving(false); }
  };

  useEffect(() => () => stopCamera(), []);

  return (
    <div>
      <button onClick={() => { stopCamera(); navigate(-1); }} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" /> Retour
      </button>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Essai virtuel</h1>
          {monture && <p className="text-gray-500 text-sm mb-4">Vous essayez : <strong>{monture.nom}</strong> — {monture.marque}</p>}

          <div className="relative bg-gray-900 rounded-2xl overflow-hidden aspect-video">
            <video ref={videoRef} className={`absolute inset-0 w-full h-full object-cover ${cameraActive ? '' : 'hidden'}`} muted playsInline />
            <canvas ref={canvasRef} className={`absolute inset-0 w-full h-full ${cameraActive ? '' : 'hidden'}`} />
            {!cameraActive && (
              <div className="flex flex-col items-center justify-center h-full text-white gap-4 py-16">
                <CameraOff className="w-16 h-16 opacity-40" />
                <p className="text-gray-400">Activez la caméra pour l'essai virtuel</p>
              </div>
            )}
            {cameraActive && faceDetected && (
              <div className="absolute top-3 left-3 badge bg-green-500 text-white">Visage détecté</div>
            )}
          </div>

          <div className="flex gap-3 mt-4">
            {!cameraActive ? (
              <button onClick={startCamera} className="btn-primary flex items-center gap-2 flex-1">
                <Camera className="w-4 h-4" /> Activer la caméra
              </button>
            ) : (
              <>
                <button onClick={stopCamera} className="btn-secondary flex items-center gap-2 flex-1">
                  <CameraOff className="w-4 h-4" /> Arrêter
                </button>
                <button onClick={takeScreenshot} disabled={saving} className="btn-primary flex items-center gap-2 flex-1">
                  <Download className="w-4 h-4" /> {saving ? 'Sauvegarde...' : 'Capturer'}
                </button>
              </>
            )}
          </div>
        </div>

        {monture && (
          <div className="lg:w-72">
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-3">Détails de la monture</h3>
              {monture.images[0] && <img src={monture.images[0]} alt={monture.nom} className="w-full h-32 object-cover rounded-xl mb-3" />}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Marque</span><span className="font-medium">{monture.marque}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Forme</span><span className="font-medium">{monture.forme}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Couleur</span><span className="font-medium">{monture.couleur}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Prix</span><span className="font-bold text-primary-600">{Number(monture.prix).toFixed(2)} €</span></div>
              </div>
              <button onClick={() => navigate(`/montures/${monture.id}`)} className="btn-primary w-full mt-4 text-sm">
                Commander cette monture
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
