import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, DollarSign } from 'lucide-react';
import MobileLayout from '../../components/MobileLayout';
import BottomNav from '../../components/BottomNav';
import { useToast } from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const SEGMENTS = [
  { value: 0, label: '0', color: '#EF4444' },
  { value: 0, label: '0', color: '#F97316' },
  { value: 1, label: '1', color: '#EAB308' },
  { value: 1, label: '1', color: '#22C55E' },
  { value: 2, label: '2', color: '#3B82F6' },
  { value: 3, label: '3', color: '#8B5CF6' },
  { value: 5, label: '5', color: '#EC4899' },
  { value: 10, label: '10', color: '#14B8A6' },
];

export default function SpinWheel() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, refreshUser } = useAuth();
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState(null);
  const [coins, setCoins] = useState(user?.coins ?? 0);
  const [lastWin, setLastWin] = useState(null);
  const [wonSegment, setWonSegment] = useState(null);

  const spin = useCallback(async () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    setLastWin(null);
    setWonSegment(null);

    try {
      const res = await api.post('/games/play', { gameType: 'spin-wheel' });
      const data = res.data;
      const winIndex = data.details.segment;
      const segAngle = 360 / SEGMENTS.length;
      const targetAngle = 1800 + (winIndex * segAngle) + (segAngle / 2);
      setRotation(targetAngle);

      setTimeout(() => {
        setSpinning(false);
        setWonSegment(winIndex);

        if (data.coinsWon > 0) {
          setResult('win');
          setLastWin(data.coinsWon);
          toast(`🎉 You won ${data.coinsWon} coins!`, 'success');
        } else {
          setResult('lose');
          toast('Better luck next time!', 'error');
        }

        setCoins(data.coins);
        refreshUser();
      }, 3000);
    } catch {
      setSpinning(false);
      toast('Not enough coins!', 'error');
    }
  }, [spinning, refreshUser, toast]);

  const segAngle = 360 / SEGMENTS.length;

  return (
    <MobileLayout>
      <div className="px-5 pt-6 pb-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/games')} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ArrowLeft size={22} className="text-gray-600" />
          </button>
          <div>
            <h1 className="font-bold text-xl text-gray-800">Spin the Wheel</h1>
            <p className="text-xs text-gray-400">Spin & win up to 10 coins!</p>
          </div>
          <div className="ml-auto flex items-center gap-2 bg-orange-50 px-3 py-1.5 rounded-xl">
            <DollarSign size={16} className="text-orange-500" />
            <span className="font-bold text-orange-600">{coins}</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-6 shadow-xl mb-6">
          <div className="relative w-64 h-64 mx-auto mb-4">
            <div
              className="w-full h-full rounded-full relative"
              style={{
                background: `conic-gradient(${SEGMENTS.map((s, i) => {
                  const start = i * segAngle;
                  return `${s.color} ${start}deg ${start + segAngle}deg`;
                }).join(', ')})`,
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 2.8s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
                boxShadow: '0 0 0 4px white, 0 0 0 8px rgba(0,0,0,0.1)'
              }}
            >
              {SEGMENTS.map((seg, i) => {
                const midAngle = (i * segAngle + segAngle / 2) * Math.PI / 180;
                const radius = 38;
                const x = 50 + radius * Math.sin(midAngle);
                const y = 50 - radius * Math.cos(midAngle);
                return (
                  <span
                    key={i}
                    className="absolute text-white font-extrabold text-sm drop-shadow-lg"
                    style={{
                      left: `${x}%`,
                      top: `${y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    {seg.label}
                  </span>
                );
              })}
            </div>

            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
              <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-yellow-400 drop-shadow-lg" />
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 bg-white rounded-full shadow-inner border-2 border-gray-200" />
            </div>
          </div>

          {result && (
            <div className="text-center mt-2">
              {lastWin > 0 ? (
                <p className="text-yellow-300 font-bold text-xl">+{lastWin} coins!</p>
              ) : (
                <p className="text-white/70 font-medium">No win this time</p>
              )}
            </div>
          )}
        </div>

        <button
          onClick={spin}
          disabled={spinning}
          className={`w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-lg ${
            spinning
              ? 'bg-gray-200 text-gray-400'
              : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 active:scale-95'
          }`}
        >
          {spinning ? '🎡 Spinning...' : '🎡 SPIN (1 coin)'}
        </button>

        <div className="mt-6 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <p className="font-semibold text-gray-700 mb-2 text-sm">🎯 Wheel Segments</p>
          <div className="flex flex-wrap gap-2">
            {SEGMENTS.map((seg, i) => (
              <span key={i} className="px-3 py-1 rounded-full text-xs font-semibold text-white" style={{ backgroundColor: seg.color }}>
                {seg.value} coin{seg.value !== 1 ? 's' : ''}
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={() => navigate('/games')}
          className="w-full mt-4 py-3 text-gray-500 font-medium bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
        >
          ← Back to Games
        </button>
      </div>
      <BottomNav />
    </MobileLayout>
  );
}
