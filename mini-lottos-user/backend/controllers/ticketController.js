const Ticket = require('../models/Ticket');
const User = require('../models/User');

const TICKET_PRICES = {
  'Mini Lottos': { coins: 10, balance: 10 },
  'Mega Jackpot': { coins: 25, balance: 25 },
  'Daily Draw': { coins: 8, balance: 8 },
  'Quick Pick': { coins: 5, balance: 5 },
  'Bumper': { coins: 15, balance: 15 }
};

const getTickets = async (req, res) => {
  try {
    const { status } = req.query;
    let filter = {
      $or: [
        { userId: req.user._id },
        { userPhone: req.user.phone }
      ]
    };

    if (status === 'active') {
      filter.$or = [
        { userId: req.user._id, status: { $in: ['active', 'pending'] } },
        { userPhone: req.user.phone, status: { $in: ['active', 'pending'] } }
      ];
    } else if (status === 'past') {
      filter.$or = [
        { userId: req.user._id, status: { $in: ['won', 'lost'] } },
        { userPhone: req.user.phone, status: { $in: ['won', 'lost'] } }
      ];
    }

    const tickets = await Ticket.find(filter).sort({ drawDate: -1 });
    res.json({ success: true, tickets });
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findOne({
      _id: req.params.id,
      $or: [
        { userId: req.user._id },
        { userPhone: req.user.phone }
      ]
    });
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    res.json({ success: true, ticket });
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const purchaseTicket = async (req, res) => {
  try {
    const { category, numbers, paymentMethod } = req.body;

    if (!category || !TICKET_PRICES[category]) {
      return res.status(400).json({ success: false, message: 'Invalid ticket category' });
    }

    const price = TICKET_PRICES[category];
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (paymentMethod === 'coins') {
      if (user.coins < price.coins) {
        return res.status(400).json({ success: false, message: 'Insufficient coins' });
      }
    } else if (paymentMethod === 'balance') {
      if (user.balance < price.balance) {
        return res.status(400).json({ success: false, message: 'Insufficient balance' });
      }
    } else {
      return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }

    let ticketNumbers = numbers;
    if (!ticketNumbers || !Array.isArray(ticketNumbers) || ticketNumbers.length === 0) {
      ticketNumbers = generateQuickPick();
    }

    if (ticketNumbers.length !== 5 || new Set(ticketNumbers).size !== 5) {
      return res.status(400).json({ success: false, message: 'You must pick exactly 5 unique numbers' });
    }
    for (const n of ticketNumbers) {
      if (n < 1 || n > 49 || !Number.isInteger(n)) {
        return res.status(400).json({ success: false, message: 'Numbers must be integers between 1 and 49' });
      }
    }

    const ticketNumber = `ML-${Date.now()}-${Math.floor(Math.random() * 900) + 100}`;

    const ticket = await Ticket.create({
      ticketNumber,
      userId: user._id,
      userPhone: user.phone,
      userIdCode: user.userIdCode,
      numbers: ticketNumbers.sort((a, b) => a - b),
      category,
      price: paymentMethod === 'coins' ? price.coins : price.balance,
      drawDate: new Date(Date.now() + 7 * 86400000),
      status: 'active',
      gameName: category
    });

    if (paymentMethod === 'coins') {
      user.coins -= price.coins;
    } else {
      user.balance -= price.balance;
    }
    await user.save();

    res.json({ success: true, ticket, coins: user.coins, balance: user.balance });
  } catch (error) {
    console.error('Purchase ticket error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

function generateQuickPick() {
  const numbers = new Set();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 49) + 1);
  }
  return [...numbers].sort((a, b) => a - b);
}

module.exports = { getTickets, getTicket, purchaseTicket };
