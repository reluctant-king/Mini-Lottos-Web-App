const User = require('../models/User');
const GamePlay = require('../models/GamePlay');

const SYMBOLS = ['🍒', '🍋', '🍊', '🍇', '🔔', '⭐', '💎'];

const WHEEL_SEGMENTS = [0, 0, 1, 1, 2, 3, 5, 10];

const getGames = async (req, res) => {
  try {
    const Game = require('../models/Game');
    const games = await Game.find({ isActive: true });
    res.json({ success: true, games });
  } catch (error) {
    console.error('Get games error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const playGame = async (req, res) => {
  try {
    const { gameType } = req.body;
    if (!gameType) {
      return res.status(400).json({ success: false, message: 'Game type required' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let result;

    switch (gameType) {
      case 'slot-machine':
        result = await playSlotMachine(user);
        break;
      case 'dice-roll':
        result = await playDiceRoll(user, req.body);
        break;
      case 'number-guess':
        result = await playNumberGuess(user, req.body);
        break;
      case 'spin-wheel':
        result = await playSpinWheel(user);
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid game type' });
    }

    await GamePlay.create({
      userId: user._id,
      gameType,
      result: result.coinsWon > 0 ? 'win' : 'lose',
      coinsWon: result.coinsWon,
      coinsCost: result.coinsCost,
      details: result.details || {}
    });

    const netCoins = result.coinsWon - result.coinsCost;
    user.coins += netCoins;
    await user.save();

    res.json({
      success: true,
      ...result,
      netCoins,
      balance: user.balance,
      coins: user.coins
    });
  } catch (error) {
    console.error('Play game error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

async function playSlotMachine(user) {
  const COST = 2;
  if (user.coins < COST) {
    throw new Error('Insufficient coins');
  }

  const spin = () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  const reels = [spin(), spin(), spin()];

  let coinsWon = 0;
  if (reels[0] === reels[1] && reels[1] === reels[2]) {
    coinsWon = reels[0] === '💎' ? 50 : 10;
  } else if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) {
    coinsWon = 3;
  }

  return { coinsWon, coinsCost: COST, details: { reels } };
}

async function playDiceRoll(user, body) {
  const COST = 1;
  if (user.coins < COST) {
    throw new Error('Insufficient coins');
  }

  const pick = body.pick;
  if (!pick || pick < 2 || pick > 12) {
    throw new Error('Pick a number between 2 and 12');
  }

  const die1 = Math.floor(Math.random() * 6) + 1;
  const die2 = Math.floor(Math.random() * 6) + 1;
  const sum = die1 + die2;

  const coinsWon = sum === pick ? 6 : 0;

  return { coinsWon, coinsCost: COST, details: { die1, die2, sum, pick } };
}

async function playNumberGuess(user, body) {
  const COST = 1;
  if (user.coins < COST) {
    throw new Error('Insufficient coins');
  }

  const guess = body.guess;
  if (!guess || guess < 1 || guess > 10) {
    throw new Error('Guess a number between 1 and 10');
  }

  const target = Math.floor(Math.random() * 10) + 1;
  const coinsWon = guess === target ? 8 : 0;

  return { coinsWon, coinsCost: COST, details: { guess, target } };
}

async function playSpinWheel(user) {
  const COST = 1;
  if (user.coins < COST) {
    throw new Error('Insufficient coins');
  }

  const index = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
  const coinsWon = WHEEL_SEGMENTS[index];

  return { coinsWon, coinsCost: COST, details: { segment: index, value: coinsWon } };
}

const getHistory = async (req, res) => {
  try {
    const history = await GamePlay.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, history });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getGames, playGame, getHistory };
