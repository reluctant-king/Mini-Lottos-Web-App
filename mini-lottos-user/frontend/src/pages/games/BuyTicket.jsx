import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, DollarSign, Coins, Shuffle, Check, Zap } from 'lucide-react';
import MobileLayout from '../../components/MobileLayout';
import BottomNav from '../../components/BottomNav';
import TopHeader from '../../components/TopHeader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';
import api from '../../api/axios';

const CATEGORIES = [
  { name: 'Mini Lottos', coins: 10, balance: 10, desc: 'Standard entry', color: 'from-orange-500 to-amber-500' },
  { name: 'Mega Jackpot', coins: 25, balance: 25, desc: 'Big prize pool', color: 'from-red-500 to-pink-600' },
  { name: 'Daily Draw', coins: 8, balance: 8, desc: 'Quick daily entry', color: 'from-blue-500 to-cyan-500' },
  { name: 'Quick Pick', coins: 5, balance: 5, desc: 'Auto-pick numbers', color: 'from-purple-500 to-indigo-500' },
  { name: 'Bumper', coins: 15, balance: 15, desc: 'Special bumper draw', color: 'from-green-500 to-emerald-500' },
];

export default function BuyTicket() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, refreshUser } = useAuth();
  const [category, setCategory] = useState('Mini Lottos');
  const [selectedNumbers, setSelectedNumbers] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('coins');
  const [buying, setBuying] = useState(false);

  const price = CATEGORIES.find(c => c.name === category);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const toggleNumber = (num) => {
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== num));
    } else if (selectedNumbers.length < 5) {
      setSelectedNumbers([...selectedNumbers, num]);
    }
  };

  const quickPick = () => {
    const nums = new Set();
    while (nums.size < 5) {
      nums.add(Math.floor(Math.random() * 49) + 1);
    }
    setSelectedNumbers([...nums].sort((a, b) => a - b));
  };

  const handleBuy = async () => {
    if (buying) return;

    if (selectedNumbers.length !== 5) {
      toast('Please select 5 numbers or use Quick Pick', 'error');
      return;
    }

    const canPay = paymentMethod === 'coins'
      ? (user?.coins ?? 0) >= (price?.coins ?? 0)
      : (user?.balance ?? 0) >= (price?.balance ?? 0);

    if (!canPay) {
      toast(`Not enough ${paymentMethod}! Earn more by playing games.`, 'error');
      return;
    }

    setBuying(true);
    try {
      const res = await api.post('/tickets/purchase', {
        category: category,
        numbers: selectedNumbers,
        paymentMethod,
      });
      const data = res.data;
      toast(`🎉 Ticket ${data.ticket.ticketNumber} purchased!`, 'success');
      refreshUser();
      navigate(`/tickets/${data.ticket._id}`);
    } catch (err) {
      toast(err.response?.data?.message || 'Purchase failed', 'error');
    } finally {
      setBuying(false);
    }
  };

  return (
    <MobileLayout>
      <div className="px-5 pt-6 pb-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/games')} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ArrowLeft size={22} className="text-gray-600" />
          </button>
          <h1 className="font-bold text-xl text-gray-800">Buy Ticket</h1>
        </div>

        <div className="flex gap-3 mb-6">
          <div className="flex-1 bg-orange-50 rounded-xl p-3 text-center">
            <p className="text-xs text-gray-500">Coins</p>
            <p className="text-lg font-extrabold text-orange-600">{user?.coins ?? 0}</p>
          </div>
          <div className="flex-1 bg-green-50 rounded-xl p-3 text-center">
            <p className="text-xs text-gray-500">Balance</p>
            <p className="text-lg font-extrabold text-green-600">₹{user?.balance?.toFixed(2) ?? '0.00'}</p>
          </div>
        </div>

        <h2 className="font-bold text-gray-800 mb-3">Select Category</h2>
        <div className="space-y-2 mb-6">
          {CATEGORIES.map((cat) => {
            const isSelected = category === cat.name;
            const canAffordCoins = (user?.coins ?? 0) >= cat.coins;
            return (
              <button
                key={cat.name}
                onClick={() => { setCategory(cat.name); setSelectedNumbers([]); }}
                className={`w-full rounded-xl p-3.5 text-left transition-all border-2 ${
                  isSelected ? 'border-orange-500 bg-orange-50' : 'border-gray-100 bg-white hover:border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-800">{cat.name}</p>
                    <p className="text-xs text-gray-400">{cat.desc}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-orange-600">{cat.coins} <span className="text-xs">coins</span></p>
                    <p className="text-xs text-gray-400">or ₹{cat.balance}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <h2 className="font-bold text-gray-800 mb-3">Pick Your Numbers (5)</h2>
        <p className="text-xs text-gray-400 mb-3">Select 5 numbers from 1 to 49</p>

        <button
          onClick={quickPick}
          className="flex items-center gap-2 text-orange-500 font-semibold text-sm mb-3 bg-orange-50 px-4 py-2 rounded-xl hover:bg-orange-100 transition-colors w-fit"
        >
          <Shuffle size={16} /> Quick Pick
        </button>

        <div className="grid grid-cols-7 gap-1.5 mb-6">
          {Array.from({ length: 49 }, (_, i) => i + 1).map((num) => {
            const isSelected = selectedNumbers.includes(num);
            return (
              <button
                key={num}
                onClick={() => toggleNumber(num)}
                disabled={!isSelected && selectedNumbers.length >= 5}
                className={`w-full aspect-square rounded-lg text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-orange-500 text-white shadow-md scale-105'
                    : selectedNumbers.length >= 5
                    ? 'bg-gray-50 text-gray-300'
                    : 'bg-gray-50 text-gray-600 hover:bg-orange-100'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>

        <div className="bg-gray-50 rounded-xl p-3 mb-4">
          <p className="text-xs text-gray-500 mb-1">Your picks:</p>
          <div className="flex gap-2">
            {selectedNumbers.length === 0 ? (
              <span className="text-sm text-gray-400">Select numbers or use Quick Pick</span>
            ) : (
              selectedNumbers.sort((a, b) => a - b).map(n => (
                <span key={n} className="w-8 h-8 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">
                  {n}
                </span>
              ))
            )}
          </div>
        </div>

        <h2 className="font-bold text-gray-800 mb-3">Payment Method</h2>
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setPaymentMethod('coins')}
            className={`flex-1 p-3 rounded-xl border-2 transition-all text-center ${
              paymentMethod === 'coins' ? 'border-orange-500 bg-orange-50' : 'border-gray-100 bg-white'
            }`}
          >
            <Coins size={20} className={`mx-auto mb-1 ${paymentMethod === 'coins' ? 'text-orange-500' : 'text-gray-400'}`} />
            <p className={`text-sm font-semibold ${paymentMethod === 'coins' ? 'text-orange-600' : 'text-gray-600'}`}>Coins</p>
            <p className={`text-xs ${paymentMethod === 'coins' ? 'text-orange-400' : 'text-gray-400'}`}>{price?.coins} coins</p>
          </button>
          <button
            onClick={() => setPaymentMethod('balance')}
            className={`flex-1 p-3 rounded-xl border-2 transition-all text-center ${
              paymentMethod === 'balance' ? 'border-green-500 bg-green-50' : 'border-gray-100 bg-white'
            }`}
          >
            <DollarSign size={20} className={`mx-auto mb-1 ${paymentMethod === 'balance' ? 'text-green-500' : 'text-gray-400'}`} />
            <p className={`text-sm font-semibold ${paymentMethod === 'balance' ? 'text-green-600' : 'text-gray-600'}`}>Balance</p>
            <p className={`text-xs ${paymentMethod === 'balance' ? 'text-green-400' : 'text-gray-400'}`}>₹{price?.balance}</p>
          </button>
        </div>

        <button
          onClick={handleBuy}
          disabled={buying || selectedNumbers.length !== 5}
          className={`w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-lg flex items-center justify-center gap-2 ${
            buying || selectedNumbers.length !== 5
              ? 'bg-gray-200 text-gray-400'
              : 'bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600 active:scale-95'
          }`}
        >
          {buying ? (
            <><Zap size={20} className="animate-spin" /> Purchasing...</>
          ) : (
            <><Check size={20} /> BUY TICKET</>
          )}
        </button>

        <p className="text-center text-xs text-gray-400 mt-3">
          Draw will be held 7 days from purchase
        </p>
      </div>
      <BottomNav />
    </MobileLayout>
  );
}
