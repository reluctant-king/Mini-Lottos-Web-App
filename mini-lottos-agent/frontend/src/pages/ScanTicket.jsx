import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Ticket, X, Camera, Keyboard, UserPlus } from 'lucide-react';
import { useToast } from '../components/Toast';
import MobileLayout from '../components/MobileLayout';
import BottomNav from '../components/BottomNav';
import TopHeader from '../components/TopHeader';
import api from '../api/axios';

export default function ScanTicket() {
  const navigate = useNavigate();
  const toast = useToast();
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [showManual, setShowManual] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current) {
        try { html5QrCodeRef.current.stop(); } catch {}
      }
    };
  }, []);

  const startCamera = async () => {
    setError(null);
    setResult(null);
    setScanning(true);

    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const scanner = new Html5Qrcode('qr-reader');
      html5QrCodeRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        onScanSuccess,
        onScanFailure
      );

      setCameraActive(true);
    } catch (err) {
      setError(err.message || 'Camera access denied. Please grant camera permission or use manual entry.');
      setScanning(false);
    }
  };

  const stopCamera = async () => {
    if (html5QrCodeRef.current) {
      try { await html5QrCodeRef.current.stop(); } catch {}
      html5QrCodeRef.current = null;
    }
    setCameraActive(false);
    setScanning(false);
  };

  const onScanSuccess = async (decodedText) => {
    await stopCamera();
    lookupTicket(decodedText.trim());
  };

  const onScanFailure = () => {};

  const lookupTicket = async (code) => {
    if (!code) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/tickets/scan-code', { code });
      setResult(res.data);
      toast('Ticket scanned successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Ticket not found');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = () => {
    if (!manualCode.trim()) return;
    lookupTicket(manualCode.trim());
    setShowManual(false);
    setManualCode('');
  };

  const handleContinue = () => {
    if (!result) return;
    if (result.status === 'won') {
      navigate(`/winner-alert/${result._id}`);
    } else {
      navigate('/tickets');
    }
  };

  return (
    <MobileLayout>
      <TopHeader title="Scan Ticket" showBack showAvatar={false} showLocation={false} />

      <div className="px-5 pt-5 pb-4">
        <div className="relative mb-4">
          <div
            id="qr-reader"
            className={`w-full aspect-square rounded-2xl overflow-hidden transition-all ${
              cameraActive ? 'bg-transparent' : 'bg-gray-900 flex items-center justify-center'
            }`}
          >
            {!cameraActive && !result && (
              <div className="text-center text-white/60">
                <Camera size={48} className="mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium">Camera preview will appear here</p>
              </div>
            )}
          </div>

          {cameraActive && (
            <div className="absolute inset-0 rounded-2xl pointer-events-none">
              <div className="absolute top-4 left-4 w-12 h-12 border-l-4 border-t-4 border-white/80 rounded-tl" />
              <div className="absolute top-4 right-4 w-12 h-12 border-r-4 border-t-4 border-white/80 rounded-tr" />
              <div className="absolute bottom-4 left-4 w-12 h-12 border-l-4 border-b-4 border-white/80 rounded-bl" />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-r-4 border-b-4 border-white/80 rounded-br" />
              <div className="absolute inset-12 flex items-center justify-center pointer-events-none">
                <div className="w-full h-0.5 bg-white/60 animate-pulse shadow-lg" />
              </div>
              <button
                onClick={stopCamera}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 flex items-center justify-center z-10"
              >
                <X size={18} className="text-white" />
              </button>
            </div>
          )}
        </div>

        {loading && (
          <div className="text-center py-4">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-sm text-gray-500">Looking up ticket...</p>
          </div>
        )}

        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
            <p className="text-sm font-medium text-red-700">{error}</p>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Ticket size={20} className="text-blue-600" />
                <span className="font-bold text-gray-900">{result.ticketNumber}</span>
              </div>
              <span className={`px-3 py-1 text-[10px] font-bold rounded-full flex items-center gap-1 ${
                result.status === 'won' ? 'bg-green-100 text-green-700' : 
                result.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                'bg-blue-100 text-blue-700'
              }`}>
                <Check size={12} /> {result.result || result.status.toUpperCase()}
              </span>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <p><span className="font-medium">Category:</span> {result.category}</p>
              {result.numbers?.length > 0 && <p><span className="font-medium">Numbers:</span> {result.numbers.join(', ')}</p>}
              <p><span className="font-medium">Draw Date:</span> {result.drawDate ? new Date(result.drawDate).toLocaleDateString() : 'N/A'}</p>
              {result.prize > 0 && <p><span className="font-medium">Prize:</span> ₹{result.prize.toLocaleString('en-IN')}</p>}
              {result.user && (
                <p><span className="font-medium">User:</span> {result.user.name} ({result.user.phone})</p>
              )}
            </div>

            {result.status === 'pending' && (
              <button
                onClick={() => {
                  localStorage.setItem('pending_ticket_id', result._id);
                  navigate('/link');
                }}
                className="w-full mt-4 bg-emerald-600 text-white font-semibold text-sm py-3 rounded-xl hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
              >
                <UserPlus size={16} /> Link to User
              </button>
            )}
          </div>
        )}

        {!cameraActive && !result && !loading && (
          <button
            onClick={startCamera}
            className="w-full bg-primary text-white font-bold text-sm py-3.5 rounded-xl hover:bg-primary-dark transition-colors mb-3 flex items-center justify-center gap-2"
          >
            <Camera size={18} /> OPEN CAMERA
          </button>
        )}

        {result && (
          <button
            onClick={handleContinue}
            className="w-full bg-gray-900 text-white font-bold text-sm py-3.5 rounded-xl hover:bg-gray-800 transition-colors mb-3"
          >
            Continue Processing &gt;
          </button>
        )}

        {cameraActive && (
          <p className="text-center text-xs text-white/80 bg-black/40 rounded-xl py-2 mb-3">
            Point camera at the ticket's QR code
          </p>
        )}

        {!showManual ? (
          <button
            onClick={() => { setShowManual(true); if (cameraActive) stopCamera(); }}
            className="w-full text-center text-xs text-primary font-medium py-2 hover:underline flex items-center justify-center gap-1"
          >
            <Keyboard size={14} /> Enter Code Manually
          </button>
        ) : (
          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
            <p className="text-xs font-semibold text-gray-500 mb-2">Enter Ticket Number</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                placeholder="e.g. ML-8742"
                className="flex-1 px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <button
                onClick={handleManualSubmit}
                disabled={!manualCode.trim() || loading}
                className="px-5 py-2.5 bg-primary text-white font-semibold text-sm rounded-xl hover:bg-primary-dark transition-colors disabled:opacity-50"
              >
                {loading ? '...' : 'Find'}
              </button>
            </div>
            <button
              onClick={() => { setShowManual(false); setManualCode(''); }}
              className="text-xs text-gray-400 mt-2 hover:underline"
            >
              Cancel
            </button>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-4">
          Use the camera to scan a ticket's QR code or enter the number manually
        </p>
      </div>

      <BottomNav />
    </MobileLayout>
  );
}
