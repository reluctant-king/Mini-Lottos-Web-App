import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Ticket, ChevronRight } from 'lucide-react';
import MobileLayout from '../../components/MobileLayout';
import BottomNav from '../../components/BottomNav';
import TopHeader from '../../components/TopHeader';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const gameList = [
  { name: 'Slot Machine', type: 'slot-machine', icon: '🎰', desc: 'Match 3 symbols to win big!', cost: 2, color: 'from-red-500 to-pink-600', path: '/games/slot-machine' },
  { name: 'Dice Roll', type: 'dice-roll', icon: '🎲', desc: 'Predict the dice sum!', cost: 1, color: 'from-blue-500 to-cyan-600', path: '/games/dice-roll' },
  { name: 'Number Guess', type: 'number-guess', icon: '🔢', desc: 'Guess 1-10, win 8x!', cost: 1, color: 'from-purple-500 to-indigo-600', path: '/games/number-guess' },
  { name: 'Spin the Wheel', type: 'spin-wheel', icon: '🎡', desc: 'Spin & win up to 10 coins!', cost: 1, color: 'from-green-500 to-emerald-600', path: '/games/spin-wheel' },
];

export default function GamesHub() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [games, setGames] = useState([]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  return (
    <MobileLayout>
      <div className="px-5 pt-6 pb-8">
        <TopHeader title="Games & Rewards" />

        <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-5 shadow-lg mb-6 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full" />
          <p className="text-white/80 text-sm font-medium">Your Balance</p>
          <div className="flex items-center gap-3 mt-2">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
              <DollarSign size={28} className="text-white" />
            </div>
            <div>
              <p className="text-white text-4xl font-extrabold">{user?.coins ?? 0}</p>
              <p className="text-white/70 text-sm">coins</p>
            </div>
          </div>
        </div>

        <h2 className="font-bold text-gray-800 text-lg mb-4">🎮 Play & Earn Coins</h2>

        <div className="grid grid-cols-2 gap-3 mb-8">
          {gameList.map((game) => (
            <button
              key={game.type}
              onClick={() => navigate(game.path)}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-left hover:shadow-md transition-all active:scale-95"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center text-2xl mb-3`}>
                {game.icon}
              </div>
              <p className="font-bold text-gray-800 text-sm">{game.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{game.desc}</p>
              <p className="text-xs font-semibold text-orange-500 mt-2">{game.cost} coin{game.cost > 1 ? 's' : ''} per play</p>
            </button>
          ))}
        </div>

        <h2 className="font-bold text-gray-800 text-lg mb-4">🎫 Ticket Shop</h2>

        <button
          onClick={() => navigate('/buy-ticket')}
          className="w-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-5 shadow-lg text-left relative overflow-hidden group"
        >
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full" />
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
              <Ticket size={28} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="text-white font-bold text-lg">Buy Lottery Tickets</p>
              <p className="text-white/70 text-sm">Use coins or balance to enter draws</p>
            </div>
            <ChevronRight size={20} className="text-white/70 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        <div className="mt-6 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl p-5 shadow-lg">
          <p className="text-white/80 text-sm font-medium">💡 How it works</p>
          <div className="mt-3 space-y-2 text-white/90 text-sm">
            <p>1. Play games and earn coins</p>
            <p>2. Use coins to buy lottery tickets</p>
            <p>3. Win real prizes in draws!</p>
          </div>
        </div>
      </div>
      <BottomNav />
    </MobileLayout>
  );
}
