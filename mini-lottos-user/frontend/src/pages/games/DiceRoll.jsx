import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, DollarSign, Dice1, Dice2, Dice3, Dice4, Dice5, Dice6 } from 'lucide-react';
import MobileLayout from '../../components/MobileLayout';
import BottomNav from '../../components/BottomNav';
import { useToast } from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const diceIcons = { 1: Dice1, 2: Dice2, 3: Dice3, 4: Dice4, 5: Dice5, 6: Dice6 };

export default function DiceRoll() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, refreshUser } = useAuth();
  const [pick, setPick] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [dice, setDice] = useState([1, 1]);
  const [sum, setSum] = useState(2);
  const [result, setResult] = useState(null);
  const [coins, setCoins] = useState(user?.coins ?? 0);
  const [lastWin, setLastWin] = useState(null);

  const roll = useCallback(async () => {
    if (rolling || pick === null) return;
    setRolling(true);
    setResult(null);
    setLastWin(null);

    const rollInterval = setInterval(() => {
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      setDice([d1, d2]);
      setSum(d1 + d2);
    }, 80);

    try {
      const res = await api.post('/games/play', { gameType: 'dice-roll', pick });
      const data = res.data;

      setTimeout(() => {
        clearInterval(rollInterval);
        setDice([data.details.die1, data.details.die2]);
        setSum(data.details.sum);
        setRolling(false);

        if (data.coinsWon > 0) {
          setResult('win');
          setLastWin(data.coinsWon);
          toast(`🎉 Sum ${data.details.sum}! You won ${data.coinsWon} coins!`, 'success');
        } else {
          setResult('lose');
          toast(`Sum was ${data.details.sum}. Try again!`, 'error');
        }

        setCoins(data.coins);
        refreshUser();
      }, 1000);
    } catch {
      clearInterval(rollInterval);
      setRolling(false);
      toast('Not enough coins!', 'error');
    }
  }, [rolling, pick, refreshUser, toast]);

  const DiceFace = diceIcons[dice[0]];
  const DiceFace2 = diceIcons[dice[1]];

  return (
    <MobileLayout>
      <div className="px-5 pt-6 pb-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/games')} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ArrowLeft size={22} className="text-gray-600" />
          </button>
          <div>
            <h1 className="font-bold text-xl text-gray-800">Dice Roll</h1>
            <p className="text-xs text-gray-400">Predict the sum & win 6x!</p>
          </div>
          <div className="ml-auto flex items-center gap-2 bg-orange-50 px-3 py-1.5 rounded-xl">
            <DollarSign size={16} className="text-orange-500" />
            <span className="font-bold text-orange-600">{coins}</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-3xl p-6 shadow-xl mb-6">
          <p className="text-center text-white/70 text-sm font-medium mb-4">🎲 PICK YOUR NUMBER</p>

          <div className="grid grid-cols-5 gap-2 mb-6">
            {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
              <button
                key={num}
                onClick={() => !rolling && setPick(num)}
                className={`py-2.5 rounded-xl font-bold text-sm transition-all ${
                  pick === num
                    ? 'bg-white text-blue-600 shadow-md scale-105'
                    : 'bg-white/20 text-white hover:bg-white/30'
                } ${rolling ? 'opacity-50' : ''}`}
              >
                {num}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-6 mb-4">
            <div className={`w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-inner ${rolling ? 'animate-bounce' : ''}`}>
              {DiceFace ? <DiceFace size={40} className="text-blue-600" /> : <span className="text-4xl">🎲</span>}
            </div>
            <span className="text-white text-3xl font-bold">+</span>
            <div className={`w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-inner ${rolling ? 'animate-bounce' : ''}`} style={{ animationDelay: '150ms' }}>
              {DiceFace2 ? <DiceFace2 size={40} className="text-blue-600" /> : <span className="text-4xl">🎲</span>}
            </div>
          </div>

          {!rolling && (
            <div className="text-center">
              <p className={`text-2xl font-extrabold ${result === 'win' ? 'text-yellow-300' : result === 'lose' ? 'text-red-300' : 'text-white'}`}>
                Sum: {sum}
              </p>
              {lastWin && <p className="text-yellow-300 font-bold text-lg mt-1">+{lastWin} coins!</p>}
            </div>
          )}
        </div>

        <button
          onClick={roll}
          disabled={rolling || pick === null}
          className={`w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-lg ${
            rolling || pick === null
              ? 'bg-gray-200 text-gray-400'
              : 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white hover:from-blue-600 hover:to-cyan-700 active:scale-95'
          }`}
        >
          {rolling ? '🎲 Rolling...' : '🎲 ROLL (1 coin)'}
        </button>

        <div className="mt-6 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <p className="font-semibold text-gray-700 mb-2 text-sm">📊 How to Play</p>
          <p className="text-sm text-gray-500">Pick a number (2-12), roll two dice. If the sum matches your pick, you win 6 coins!</p>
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
