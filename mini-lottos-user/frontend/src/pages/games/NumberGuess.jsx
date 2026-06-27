import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, DollarSign } from 'lucide-react';
import MobileLayout from '../../components/MobileLayout';
import BottomNav from '../../components/BottomNav';
import { useToast } from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function NumberGuess() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, refreshUser } = useAuth();
  const [guess, setGuess] = useState(null);
  const [guessing, setGuessing] = useState(false);
  const [target, setTarget] = useState(null);
  const [result, setResult] = useState(null);
  const [coins, setCoins] = useState(user?.coins ?? 0);
  const [lastWin, setLastWin] = useState(null);

  const handleGuess = useCallback(async () => {
    if (guessing || guess === null) return;
    setGuessing(true);
    setResult(null);
    setLastWin(null);
    setTarget(null);

    try {
      const res = await api.post('/games/play', { gameType: 'number-guess', guess });
      const data = res.data;
      setTarget(data.details.target);

      setTimeout(() => {
        setGuessing(false);

        if (data.coinsWon > 0) {
          setResult('win');
          setLastWin(data.coinsWon);
          toast(`🎉 It was ${data.details.target}! You won ${data.coinsWon} coins!`, 'success');
        } else {
          setResult('lose');
          toast(`It was ${data.details.target}. Try again!`, 'error');
        }

        setCoins(data.coins);
        refreshUser();
      }, 600);
    } catch {
      setGuessing(false);
      toast('Not enough coins!', 'error');
    }
  }, [guessing, guess, refreshUser, toast]);

  return (
    <MobileLayout>
      <div className="px-5 pt-6 pb-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/games')} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ArrowLeft size={22} className="text-gray-600" />
          </button>
          <div>
            <h1 className="font-bold text-xl text-gray-800">Number Guess</h1>
            <p className="text-xs text-gray-400">Guess 1-10 and win 8x!</p>
          </div>
          <div className="ml-auto flex items-center gap-2 bg-orange-50 px-3 py-1.5 rounded-xl">
            <DollarSign size={16} className="text-orange-500" />
            <span className="font-bold text-orange-600">{coins}</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl p-6 shadow-xl mb-6">
          <p className="text-center text-white/70 text-sm font-medium mb-4">🔢 PICK A NUMBER 1-10</p>

          <div className="grid grid-cols-5 gap-2 mb-6">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
              <button
                key={num}
                onClick={() => !guessing && setGuess(num)}
                className={`py-3 rounded-xl font-bold text-base transition-all ${
                  guess === num
                    ? 'bg-white text-purple-600 shadow-md scale-110'
                    : 'bg-white/20 text-white hover:bg-white/30'
                } ${guessing ? 'opacity-50' : ''}`}
              >
                {num}
              </button>
            ))}
          </div>

          {target && (
            <div className="text-center">
              <p className="text-white/70 text-sm mb-1">The number was...</p>
              <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl text-4xl font-extrabold ${
                result === 'win' ? 'bg-yellow-300 text-purple-700 animate-bounce' : 'bg-white/20 text-white'
              }`}>
                {target}
              </div>
              {lastWin && <p className="text-yellow-300 font-bold text-lg mt-2">+{lastWin} coins!</p>}
              {result === 'lose' && <p className="text-red-300 font-bold mt-2">You picked {guess}</p>}
            </div>
          )}

          {guessing && (
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/20 text-4xl animate-pulse">
                ?
              </div>
            </div>
          )}
        </div>

        <button
          onClick={handleGuess}
          disabled={guessing || guess === null}
          className={`w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-lg ${
            guessing || guess === null
              ? 'bg-gray-200 text-gray-400'
              : 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700 active:scale-95'
          }`}
        >
          {guessing ? '🔮 Revealing...' : '🔮 GUESS (1 coin)'}
        </button>

        <div className="mt-6 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <p className="font-semibold text-gray-700 mb-2 text-sm">💰 Payout</p>
          <p className="text-sm text-gray-500">Guess correctly and win <span className="font-bold text-green-600">8 coins</span> (8x your bet)!</p>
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
