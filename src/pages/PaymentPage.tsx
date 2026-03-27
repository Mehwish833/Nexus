import { useEffect, useState } from "react";
import axios from "axios";

export const PaymentPage = () => {

  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState("");
  const [receiverId, setReceiverId] = useState(""); // 🔥 NEW
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  // 📥 Fetch all data
  const fetchData = async () => {
    try {
      setLoading(true);

      const balRes = await axios.get(
        "http://localhost:5000/api/payment/balance",
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const txRes = await axios.get(
        "http://localhost:5000/api/payment/transactions",
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setBalance(balRes.data.balance);
      setTransactions(txRes.data);

    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ➕ Deposit
  const handleDeposit = async () => {
    if (!amount) return alert("Enter amount");

    try {
      await axios.post(
        "http://localhost:5000/api/payment/deposit",
        { amount: Number(amount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAmount("");
      fetchData();

    } catch {
      alert("Deposit failed");
    }
  };

  // ➖ Withdraw
  const handleWithdraw = async () => {
    if (!amount) return alert("Enter amount");

    try {
      await axios.post(
        "http://localhost:5000/api/payment/withdraw",
        { amount: Number(amount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAmount("");
      fetchData();

    } catch (error: any) {
      alert(error.response?.data?.message || "Withdraw failed");
    }
  };

  // 🔄 Transfer
  const handleTransfer = async () => {
    if (!amount || !receiverId) return alert("Enter amount & receiver ID");

    try {
      await axios.post(
        "http://localhost:5000/api/payment/transfer",
        {
          receiverId,
          amount: Number(amount)
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setAmount("");
      setReceiverId("");
      fetchData();

    } catch (error: any) {
      alert(error.response?.data?.message || "Transfer failed");
    }
  };

  return (
    <div className="space-y-6 p-6">

      <h1 className="text-2xl font-bold">💳 Wallet</h1>

      {/* Balance */}
      <div className="bg-green-100 p-4 rounded">
        <h2 className="text-lg font-semibold">Balance</h2>
        <p className="text-2xl font-bold">${balance}</p>
      </div>

      {/* Amount Input */}
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Enter amount"
        className="border p-2 w-full"
      />

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleDeposit}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Deposit
        </button>

        <button
          onClick={handleWithdraw}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Withdraw
        </button>
      </div>

      {/* 🔄 Transfer Section */}
      <div className="border p-4 rounded space-y-2">
        <h2 className="font-semibold">Transfer Money</h2>

        <input
          placeholder="Receiver User ID"
          value={receiverId}
          onChange={(e) => setReceiverId(e.target.value)}
          className="border p-2 w-full"
        />

        <button
          onClick={handleTransfer}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Transfer
        </button>
      </div>

      {/* Transactions */}
      <div>
        <h2 className="text-lg font-semibold mb-2">Transactions</h2>

        {loading ? (
          <p>Loading...</p>
        ) : transactions.length > 0 ? (
          transactions.map((t) => (
            <div
              key={t._id}
              className={`border p-3 rounded flex justify-between ${
                t.type === "deposit"
                  ? "bg-green-100"
                  : t.type === "withdraw"
                  ? "bg-red-100"
                  : "bg-blue-100"
              }`}
            >
              <span>{t.type.toUpperCase()}</span>
              <span>${t.amount}</span>
            </div>
          ))
        ) : (
          <p>No transactions yet</p>
        )}
      </div>

    </div>
  );
};