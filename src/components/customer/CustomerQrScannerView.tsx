import React, { useState, useRef, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { HoneycombBg } from '../common/HoneycombBg';
import {
  Camera,
  AlertTriangle,
  QrCode,
  Upload,
  ShieldCheck,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';

interface CustomerQrScannerViewProps {
  onBottleDetected: (bottleId: string) => void;
  onBackToHome?: () => void;
}

type CameraErrorType = 'permission' | 'not_found' | 'custom' | null;

export const CustomerQrScannerView: React.FC<CustomerQrScannerViewProps> = ({
  onBottleDetected,
  onBackToHome
}) => {
  const { t } = useLanguage();
  const { bottles, setRole } = useAppState();
  const [isScanning, setIsScanning] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [cameraErrorType, setCameraErrorType] = useState<CameraErrorType>(null);
  const [customErrorMessage, setCustomErrorMessage] = useState<string | null>(null);

  const qrScannerRef = useRef<Html5Qrcode | null>(null);
  const isStartingRef = useRef(false);
  const mountedRef = useRef(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Helper to safely stop and clear scanner
  const stopAndClearScanner = async () => {
    if (qrScannerRef.current) {
      const scanner = qrScannerRef.current;
      qrScannerRef.current = null;
      try {
        if (scanner.isScanning) {
          await scanner.stop();
        }
      } catch (e) {
        console.warn('Error stopping scanner:', e);
      }
      try {
        scanner.clear();
      } catch (e) {
        console.warn('Error clearing scanner:', e);
      }
    }
  };

  const parseBottleId = (text: string): string | null => {
    if (!text) return null;
    const trimmed = text.trim();

    // 1. Matches ?bottle=B001 or &bottle=B001
    const urlMatch = trimmed.match(/[?&]bottle=([A-Za-z0-9-_]+)/i);
    if (urlMatch) return urlMatch[1].toUpperCase();

    // 2. Matches /customer/scan/B001 or /scan/B001
    const scanMatch = trimmed.match(/\/(?:customer\/)?scan\/([A-Za-z0-9-_]+)/i);
    if (scanMatch) return scanMatch[1].toUpperCase();

    // 3. Matches direct bottle identifier (e.g. B001, B002)
    const directMatch = trimmed.match(/^B\d{3,}$/i);
    if (directMatch) return directMatch[0].toUpperCase();

    // 4. Matches any bottle in our inventory if exact match
    const foundBottle = bottles.find(
      (b) => b.id.toUpperCase() === trimmed.toUpperCase()
    );
    if (foundBottle) return foundBottle.id;

    return null;
  };

  const handleStartScan = async () => {
    if (isStartingRef.current) return;
    isStartingRef.current = true;
    setIsStarting(true);
    setCameraErrorType(null);
    setCustomErrorMessage(null);

    try {
      // 1. Stop any currently running instance first
      await stopAndClearScanner();

      if (!mountedRef.current) return;

      const container = document.getElementById('qr-reader');
      if (!container) {
        throw new Error('Scanner container element (#qr-reader) not found');
      }

      const scanner = new Html5Qrcode('qr-reader');
      qrScannerRef.current = scanner;

      const qrConfig = {
        fps: 10,
        qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
          const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
          const edgeSize = Math.max(160, Math.min(260, Math.floor(minEdge * 0.72)));
          return { width: edgeSize, height: edgeSize };
        },
        aspectRatio: 1.0
      };

      const onScanSuccess = (decodedText: string) => {
        const bottleId = parseBottleId(decodedText);
        if (bottleId) {
          stopAndClearScanner().finally(() => {
            if (mountedRef.current) {
              setIsScanning(false);
              onBottleDetected(bottleId);
            }
          });
        }
      };

      const onScanFailure = () => {
        // Ignored during normal frame analysis
      };

      try {
        // Attempt with back/rear camera first
        await scanner.start(
          { facingMode: 'environment' },
          qrConfig,
          onScanSuccess,
          onScanFailure
        );
      } catch (envErr: any) {
        console.warn('facingMode environment unavailable, trying getCameras fallback:', envErr);
        const cameras = await Html5Qrcode.getCameras();
        if (cameras && cameras.length > 0) {
          const cameraId = cameras[cameras.length - 1].id;
          await scanner.start(
            cameraId,
            qrConfig,
            onScanSuccess,
            onScanFailure
          );
        } else {
          throw envErr;
        }
      }

      if (!mountedRef.current) {
        await stopAndClearScanner();
        return;
      }

      setIsScanning(true);
      setCameraErrorType(null);
    } catch (err: any) {
      if (!mountedRef.current) return;
      console.warn('Camera start error:', err);
      const errString = (err?.name || '') + ' ' + (err?.message || err?.toString?.() || '');
      if (
        errString.includes('NotAllowedError') ||
        errString.includes('Permission') ||
        errString.includes('denied')
      ) {
        setCameraErrorType('permission');
      } else if (
        errString.includes('NotFoundError') ||
        errString.includes('DevicesNotFoundError') ||
        errString.includes('camera')
      ) {
        setCameraErrorType('not_found');
      } else {
        setCameraErrorType('permission');
      }
      setIsScanning(false);
    } finally {
      isStartingRef.current = false;
      if (mountedRef.current) {
        setIsStarting(false);
      }
    }
  };

  const handleStopScan = async () => {
    await stopAndClearScanner();
    if (mountedRef.current) {
      setIsScanning(false);
    }
  };

  // Auto-start camera when component mounts
  useEffect(() => {
    mountedRef.current = true;

    // Small delay ensures DOM container (#qr-reader) is mounted and sized
    const timer = setTimeout(() => {
      if (mountedRef.current) {
        handleStartScan();
      }
    }, 150);

    return () => {
      mountedRef.current = false;
      clearTimeout(timer);
      stopAndClearScanner();
    };
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setCameraErrorType(null);
      setCustomErrorMessage(null);
      const tempScanner = new Html5Qrcode('file-scanner-temp');
      const result = await tempScanner.scanFile(file, true);
      const bottleId = parseBottleId(result);
      if (bottleId) {
        await stopAndClearScanner();
        onBottleDetected(bottleId);
      } else {
        setCameraErrorType('custom');
        setCustomErrorMessage('QR detected, but could not identify a valid bottle ID. Found: ' + result);
      }
      tempScanner.clear();
    } catch (err) {
      setCameraErrorType('custom');
      setCustomErrorMessage('Could not read a QR code from the selected image file. Please try another image.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const getErrorMessage = () => {
    if (cameraErrorType === 'permission') return t.cameraPermissionRequired;
    if (cameraErrorType === 'not_found') return t.cameraNotFound;
    if (cameraErrorType === 'custom') return customErrorMessage;
    return null;
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden bg-[#FFFDF7] pb-16">
      <HoneycombBg />
      <div id="file-scanner-temp" className="hidden" />

      {/* Hidden file input for uploading QR screenshots/photos */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      <main className="relative z-10 max-w-xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 w-full space-y-6">
        {/* Top Back / Switch Bar */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToHome || (() => setRole('landing'))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-amber-200 text-stone-700 hover:bg-amber-50 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-amber-800" />
            <span>{t.home}</span>
          </button>

          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-900 bg-amber-100/80 px-2.5 py-1 rounded-full border border-amber-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>{t.verifiedPureHoney}</span>
          </span>
        </div>

        {/* Header Section */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-400 to-amber-500 text-stone-950 flex items-center justify-center text-3xl mx-auto shadow-md border-2 border-amber-300">
            📷
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif tracking-tight">
            {t.scanQr}
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
            {t.scanQrDesc}
          </p>
        </div>

        {/* Camera Scanner Viewport Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-7 border-2 border-amber-300 shadow-xl space-y-5 text-center relative overflow-hidden">
          {/* Scoped CSS ensuring video element visibility, aspect ratio, and responsiveness */}
          <style>{`
            #qr-reader {
              width: 100% !important;
              min-height: 280px !important;
              max-width: 100% !important;
              position: relative !important;
              overflow: hidden !important;
              border-radius: 1rem !important;
              background-color: #1c1917 !important;
              border: 2px solid rgba(245, 158, 11, 0.8) !important;
            }
            #qr-reader video {
              width: 100% !important;
              height: 100% !important;
              min-height: 280px !important;
              max-width: 100% !important;
              object-fit: cover !important;
              border-radius: 0.875rem !important;
              display: block !important;
            }
            #qr-reader__scan_region {
              width: 100% !important;
              min-height: 280px !important;
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
            }
            #qr-reader__scan_region video {
              width: 100% !important;
              min-height: 280px !important;
              object-fit: cover !important;
            }
            #qr-reader__dashboard_section {
              display: none !important;
            }
            #qr-reader img[alt="Info icon"] {
              display: none !important;
            }
            #qr-reader__status_span {
              display: none !important;
            }
          `}</style>

          {/* Scanner Output Viewport */}
          <div className="relative w-full max-w-sm mx-auto aspect-square min-h-[280px] rounded-2xl overflow-hidden shadow-inner">
            <div
              id="qr-reader"
              className="w-full h-full min-h-[280px]"
            />

            {/* Starting / Loading Overlay */}
            {isStarting && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-stone-950/85 text-white p-4 space-y-3 rounded-2xl">
                <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
                <p className="text-xs font-semibold text-amber-200">{t.cameraStarting}</p>
              </div>
            )}

            {/* Inactive State Overlay (When not scanning and not starting) */}
            {!isScanning && !isStarting && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-stone-900/90 text-white p-6 space-y-3 rounded-2xl border-2 border-amber-400/50">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-400">
                  <QrCode className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <strong className="block text-sm font-bold text-amber-100 font-serif">
                    {t.scanQr}
                  </strong>
                  <p className="text-xs text-stone-300 max-w-xs">
                    {t.cameraScanPrompt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleStartScan}
                  className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{t.scanQr}</span>
                </button>
              </div>
            )}
          </div>

          {/* Camera Scanning Indicator Overlay */}
          {isScanning && (
            <p className="text-xs text-emerald-800 font-bold flex items-center justify-center gap-1.5 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span>{t.cameraScanPrompt}</span>
            </p>
          )}

          {/* Camera Error / Permission Fallback Notice */}
          {cameraErrorType !== null && (
            <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-950 text-xs text-left space-y-2.5 animate-in fade-in duration-200">
              <div className="flex items-center gap-2 font-bold text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Notice</span>
              </div>
              <p className="leading-relaxed text-[11px] text-rose-800">
                {getErrorMessage()}
              </p>
              <button
                type="button"
                onClick={() => handleStartScan()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.allowCameraTryAgain}</span>
              </button>
            </div>
          )}

          {/* Primary Action Button */}
          <div className="space-y-3 pt-2">
            {!isScanning ? (
              <button
                type="button"
                onClick={handleStartScan}
                disabled={isStarting}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-stone-950 font-black text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-95 disabled:opacity-60"
              >
                {isStarting ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>{t.cameraStarting}</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-5 h-5 text-amber-950" />
                    <span>{t.scanQr}</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopScan}
                className="w-full py-3 px-6 rounded-2xl bg-stone-800 hover:bg-stone-900 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                {t.stopScanner}
              </button>
            )}

            {/* Alternative: Upload Image of QR Code */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-amber-700" />
              <span>{t.uploadQrImage}</span>
            </button>
          </div>
        </div>

        {/* Quick Testing Helper: Sample Bottles from Distributor Inventory */}
        <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-xs space-y-3 text-center">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
            {t.orSelectTestBottle}:
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {bottles.slice(0, 4).map((b) => (
              <button
                type="button"
                key={b.id}
                onClick={() => onBottleDetected(b.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs hover:scale-105 active:scale-95 ${
                  b.status === 'Sold'
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <span>🍾</span>
                <span>{b.id}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                  b.status === 'Sold' ? 'bg-rose-200/80 text-rose-950 font-sans' : 'bg-emerald-100 text-emerald-900 font-sans'
                }`}>
                  {b.status === 'Sold' ? t.bottleSold : t.bottleAvailable}
                </span>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
