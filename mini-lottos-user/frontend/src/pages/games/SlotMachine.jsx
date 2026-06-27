import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, DollarSign, RotateCcw } from 'lucide-react';
import MobileLayout from '../../components/MobileLayout';
import BottomNav from '../../components/BottomNav';
import { useToast } from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const SYMBOLS = ['🍒', '🍋', '🍊', '🍇', '🔔', '⭐', '💎'];

export default function SlotMachine() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, refreshUser } = useAuth();
  const [reels, setReels] = useState(['🍒', '🍋', '🍊']);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [coins, setCoins] = useState(user?.coins ?? 0);
  const [lastWin, setLastWin] = useState(null);

  const spin = useCallback(async () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    setLastWin(null);

    const spinInterval = setInterval(() => {
      setReels([
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      ]);
    }, 100);

    try {
      const res = await api.post('/games/play', { gameType: 'slot-machine' });
      const data = res.data;

      setTimeout(() => {
        clearInterval(spinInterval);
        setReels(data.details.reels);
        setSpinning(false);

        if (data.coinsWon > 0) {
          setResult('win');
          setLastWin(data.coinsWon);
          toast(`🎉 You won ${data.coinsWon} coins!`, 'success');
        } else {
          setResult('lose');
          toast('No match. Try again!', 'error');
        }

        setCoins(data.coins);
        refreshUser();
      }, 800);
    } catch {
      clearInterval(spinInterval);
      setSpinning(false);
      toast('Not enough coins!', 'error');
    }
  }, [spinning, refreshUser, toast]);

  return (
    <MobileLayout>
      <div className="px-5 pt-6 pb-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/games')} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ArrowLeft size={22} className="text-gray-600" />
          </button>
          <div>
            <h1 className="font-bold text-xl text-gray-800">Slot Machine</h1>
            <p className="text-xs text-gray-400">Match 3 symbols to win!</p>
          </div>
          <div className="ml-auto flex items-center gap-2 bg-orange-50 px-3 py-1.5 rounded-xl">
            <DollarSign size={16} className="text-orange-500" />
            <span className="font-bold text-orange-600">{coins}</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500 via-red-600 to-pink-600 rounded-3xl p-6 shadow-xl mb-6">
          <p className="text-center text-white/70 text-sm font-medium mb-4">🎰 SPIN TO WIN</p>

          <div className="flex gap-3 justify-center mb-4">
            {reels.map((symbol, i) => (
              <div
                key={i}
                className={`w-24 h-28 bg-white rounded-2xl flex items-center justify-center text-5xl shadow-inner transition-all duration-150 ${
                  spinning ? 'scale-95' : 'scale-100'
                } ${result === 'win' ? 'animate-bounce' : ''}`}
                style={{ animationDelay: `${i * 150}ms` }}
              >
                {symbol}
              </div>
            ))}
          </div>

          {lastWin && (
            <div className="text-center mb-2">
              <p className="text-yellow-300 font-bold text-lg">+{lastWin} coins!</p>
            </div>
          )}
        </div>

        <button
          onClick={spin}
          disabled={spinning}
          className={`w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-lg flex items-center justify-center gap-2 ${
            spinning
              ? 'bg-gray-200 text-gray-400'
              : 'bg-gradient-to-r from-red-500 to-pink-600 text-white hover:from-red-600 hover:to-pink-700 active:scale-95'
          }`}
        >
          {spinning ? (
            <><RotateCcw size={20} className="animate-spin" /> Spinning...</>
          ) : (
            <>🎰 SPIN (2 coins)</>
          )}
        </button>

        <div className="mt-6 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <p className="font-semibold text-gray-700 mb-2 text-sm">💰 Payouts</p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between"><span>💎💎💎 Jackpot</span><span className="font-bold text-green-600">50 coins</span></div>
            <div className="flex justify-between"><span>Any 3 matching</span><span className="font-bold text-green-600">10 coins</span></div>
            <div className="flex justify-between"><span>Any 2 matching</span><span className="font-bold text-green-600">3 coins</span></div>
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
