import React, { useEffect, useState } from 'react';
import { Search, Filter } from 'lucide-react';
import axios from 'axios';

import { Input } from '../../components/ui/Input';
import { EntrepreneurCard } from '../../components/entrepreneur/EntrepreneurCard';

export const EntrepreneursPage: React.FC = () => {

  const [entrepreneurs, setEntrepreneurs] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const token = localStorage.getItem("token");

  // 🔥 FETCH FROM BACKEND
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/users",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        // 👉 Only entrepreneurs
        const onlyEntrepreneurs = res.data.filter(
          (u: any) => u.role === "entrepreneur"
        );

        setEntrepreneurs(onlyEntrepreneurs);

      } catch (error) {
        console.log(error);
      }
    };

    fetchUsers();
  }, []);

  // 🔍 SEARCH FILTER
  const filteredEntrepreneurs = entrepreneurs.filter(e =>
    e.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold">Find Startups</h1>
        <p className="text-gray-600">
          Discover real entrepreneurs from database
        </p>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <Input
          placeholder="Search entrepreneurs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          startAdornment={<Search size={18} />}
          fullWidth
        />

        <div className="flex items-center gap-2">
          <Filter size={18} />
          <span>{filteredEntrepreneurs.length} results</span>
        </div>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredEntrepreneurs.map((entrepreneur) => (
          <EntrepreneurCard
            key={entrepreneur._id} // 🔥 FIXED
            entrepreneur={entrepreneur}
          />
        ))}
      </div>

    </div>
  );
};