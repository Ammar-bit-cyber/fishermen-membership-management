'use client';

import Link from "next/link";
import { useState, useEffect } from 'react';

function EmployeeCard({ emp }) {
  const typeClass = emp.memberType === 'bonafied'
    ? 'bg-green-100 text-green-800'
    : 'bg-blue-100 text-blue-800';

  return (
    <Link
      href={`/employee/${emp._id}`}
      className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-6 py-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
    >
      <div className="flex items-center gap-4">
        {emp.imageurl ? (
          <img
            src={emp.imageurl}
            alt={emp.nameOfMember || 'Member'}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 font-bold text-lg">
            {(emp.nameOfMember || '?').charAt(0)}
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold text-slate-800">{emp.nameOfMember || 'Unnamed Member'}</h3>
          <p className="text-sm text-slate-500">{emp.identityCardNo || 'No ID on record'}</p>
          <span className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full ${typeClass}`}>
            {emp.memberType || 'N/A'}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 text-sm">
        <div className="text-center">
          <span className="text-xs text-slate-400 block">Membership</span>
          <p className="font-medium text-slate-700">{emp.membership || '—'}</p>
        </div>
        <div className="text-center">
          <span className="text-xs text-slate-400 block">Boat No</span>
          <p className="font-medium text-slate-700">{emp.boatNo || '—'}</p>
        </div>
        <div className="text-center">
          <span className="text-xs text-slate-400 block">Shares</span>
          <p className="font-medium text-slate-700">{emp.noOfShares || 0}</p>
        </div>
        <div className="text-center">
          <span className="text-xs text-slate-400 block">Amount</span>
          <p className="font-medium text-slate-700">{emp.amount ? `PKR ${emp.amount}` : '—'}</p>
        </div>
        <div className="text-center">
          <span className="text-xs text-slate-400 block">Status</span>
          <p className={`font-medium ${emp.status === 'dead' ? 'text-red-600' : 'text-green-600'}`}>{emp.status || 'alive'}</p>
        </div>
        <span className="text-slate-400 self-stretch text-lg">→</span>
      </div>
    </Link>
  );
}

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [searchtype, setSearchtype] = useState('nameOfMember');

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await fetch('/api/employees');
        const data = await res.json();
        setEmployees(data.employees);
        setLoading(false);

     

// console.log("API RESPONSE:", data);
// console.log("IS ARRAY:", Array.isArray(data));

      } catch (err) {
  console.error('Error fetching employees:', err);
  setError('Failed to fetch members. Please try again later.');
}
    };
    fetchEmployees();
  }, []);

 const filtered = employees.filter((emp) => {
  const q = search.trim().toLowerCase();

  if (!q) return true;

  const value = String(emp[searchtype] || '').toLowerCase();

  return value.includes(q);
});


  if (loading && employees.length === 0) {
    return (
      <main className="min-h-screen bg-slate-50 py-20">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="text-center py-12 text-slate-500">Loading members...</div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 py-20">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="text-center py-12 text-red-500">{error}</div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-20">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mb-12 max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-[#12345f] mb-3">All Members</h1>
          <p className="text-slate-600">Search and manage fishermen membership records.</p>
        </div>

        <div className="mb-8 max-w-md mx-auto">
          {
            search?   <button
            className="items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md"
              onClick={() => {
                window.print();
              }}
            >
              Download Profile
            </button> : null
          }
          <input
            type="text"
            placeholder="Search by name, membership, CNIC, boat..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />

          <select
            value={searchtype}
            onChange={(e) => setSearchtype(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          >
            <option value="nameOfMember">Name</option>
            <option value="membership">Membership</option>
            <option value="identityCardNo">CNIC</option>
            <option value="boatNo">Boat</option>
            {/* <option value="areawise">Area</option> */}
          </select>
        </div>

        <section className="flex flex-col gap-4">
          {filtered.length > 0 ? (
            filtered.map((emp) => (
              <EmployeeCard key={emp._id} emp={emp} />
            ))
          ) : (
            <div className="text-center py-12 text-slate-500">No members found.</div>

            
          )}
        </section>
      </div>
    </main>
  );
}
