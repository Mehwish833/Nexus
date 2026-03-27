import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

const router = express.Router();


// 💰 GET BALANCE
router.get("/balance", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.json({ balance: user.balance });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ➕ DEPOSIT
router.post("/deposit", protect, async (req, res) => {
  try {
    let { amount } = req.body;

    amount = Number(amount);

    if (!amount || amount <= 0 || amount > 100000) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    const user = await User.findById(req.user.id);

    user.balance += amount;
    await user.save();

    await Transaction.create({
      user: user._id,
      type: "deposit",
      amount,
      status: "completed"
    });

    res.json({
      message: "Deposit successful",
      balance: user.balance
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ➖ WITHDRAW
router.post("/withdraw", protect, async (req, res) => {
  try {
    let { amount } = req.body;

    amount = Number(amount);

    if (!amount || amount <= 0 || amount > 100000) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    const user = await User.findById(req.user.id);

    if (user.balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    user.balance -= amount;
    await user.save();

    await Transaction.create({
      user: user._id,
      type: "withdraw",
      amount,
      status: "completed"
    });

    res.json({
      message: "Withdraw successful",
      balance: user.balance
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 🔄 TRANSFER (NEW FEATURE)
router.post("/transfer", protect, async (req, res) => {
  try {
    let { receiverId, amount } = req.body;

    amount = Number(amount);

    if (!receiverId || !amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid data" });
    }

    const sender = await User.findById(req.user.id);
    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    if (sender.balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // 💰 Update balances
    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save();
    await receiver.save();

    // 🧾 Transactions
    await Transaction.create({
      user: sender._id,
      type: "transfer",
      amount,
      status: "completed"
    });

    await Transaction.create({
      user: receiver._id,
      type: "deposit",
      amount,
      status: "completed"
    });

    res.json({
      message: "Transfer successful",
      balance: sender.balance
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 📜 TRANSACTION HISTORY
router.get("/transactions", protect, async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.json(transactions);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


export default router;