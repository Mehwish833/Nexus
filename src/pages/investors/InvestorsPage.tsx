import React, { useEffect, useState } from 'react';
import { Search, Filter } from 'lucide-react';
import axios from 'axios';

import { Input } from '../../components/ui/Input';
import { InvestorCard } from '../../components/investor/InvestorCard';

export const InvestorsPage: React.FC = () => {

  const [investors, setInvestors] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const token = localStorage.getItem("token");

  // 🔥 FETCH FROM BACKEND
  useEffect(() => {
    const fetchInvestors = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/users",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        // 👉 only investors
        const onlyInvestors = res.data.filter(
          (u: any) => u.role === "investor"
        );

        setInvestors(onlyInvestors);

      } catch (error) {
        console.log(error);
      }
    };

    fetchInvestors();
  }, []);

  // 🔍 SEARCH
  const filteredInvestors = investors.filter(i =>
    i.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold">Find Investors</h1>
        <p className="text-gray-600">
          Real investors from database
        </p>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <Input
          placeholder="Search investors..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          startAdornment={<Search size={18} />}
          fullWidth
        />

        <div className="flex items-center gap-2">
          <Filter size={18} />
          <span>{filteredInvestors.length} results</span>
        </div>
      </div>

      {/* Investors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredInvestors.map((investor) => (
          <InvestorCard
            key={investor._id} // ✅ FIXED
            investor={investor}
          />
        ))}
      </div>

    </div>
  );
};