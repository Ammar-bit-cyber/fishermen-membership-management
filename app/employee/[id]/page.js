'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

export default function EmployeeDetail() {
  const params = useParams();
  const router = useRouter();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await fetch(`/api/employees/${params.id}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Employee not found');
        }
        setEmployee(data.employee);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchEmployee();
  }, [params.id]);






  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    try {
      const res = await fetch(`/api/employees/${params.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        router.push('/members');
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 py-20">
        <div className="container mx-auto max-w-3xl px-4">
          <div className="text-center py-16 text-slate-500">Loading employee details...</div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 py-20">
        <div className="container mx-auto max-w-3xl px-4">
          <div className="text-center py-16 text-red-500">{error}</div>
        </div>
      </main>
    );
  }

  if (!employee) return null;

  const fullName = employee.nameOfMember;
  const imageSrc = employee.imageurl
    ? (employee.imageurl.startsWith('http') || employee.imageurl.startsWith('/')
        ? employee.imageurl
        : `/${employee.imageurl}`)
    : null;
  const memberType = employee.memberType || 'N/A';
  const memberTypeColor = memberType === 'bonafied'
    ? 'bg-green-100 text-green-800'
    : 'bg-blue-100 text-blue-800';

  return (
    <main className="relative min-h-screen bg-slate-50 py-20 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-br from-blue-200/40 to-cyan-200/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-gradient-to-br from-emerald-200/40 to-teal-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-4xl px-4">

        {/* HEADER */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/members"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:text-blue-700 hover:gap-3"
          >
            <span aria-hidden="true">←</span>
            Back to Members
          </Link>
          <div className="flex gap-3">
            <Link
              href={`/members/edit/${params.id}`}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md"
            >
              Edit Member
            </Link>
            <button
              onClick={handleDelete}
              className="inline-flex items-center justify-center rounded-lg border border-transparent bg-red-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-600 hover:shadow-md"
            >
              Delete Member
            </button>
            <button
            className="items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md"
              onClick={() => {
                window.print();
              }}
            >
              Download Profile
            </button>
          </div>
        </header>

        {/* MAIN CARD */}
        <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm before:absolute before:inset-0 before:bg-gradient-to-br before:from-slate-50/60 before:to-transparent">
          <div className="relative p-8">

            {/* TITLE BAR */}
            <div className="mb-8 flex items-start justify-between gap-6">
              <div className="min-w-0 flex-1">
                <h1 className="text-3xl font-bold text-slate-800">{fullName || 'Unnamed Member'}</h1>
                <p className="mt-1 text-sm text-slate-500">
                  {employee.identityCardNo || 'No ID on record'}
                </p>
              </div>

              {imageSrc ? (
                <div className="shrink-0 overflow-hidden rounded-xl border-2 border-slate-200 bg-slate-100">
                  <img
                    src={imageSrc}
                    alt={fullName || 'Member'}
                    className="h-24 w-24 object-cover"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                </div>
              ) : (
                <div className="flex shrink-0 h-24 w-24 items-center justify-center rounded-xl border-2 border-slate-200 bg-slate-100 text-3xl text-slate-400">
                  👤
                </div>
              )}

              <span className={`text-xs font-medium px-3 py-1 rounded-full ${memberTypeColor}`}>
                {memberType}
              </span>
            </div>

            {/* CONTENT GRID */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

              {/* LEFT COLUMN */}
              <div className="space-y-6">

                {/* Personal Info */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                    Personal & Identification Information
                  </h3>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-xs text-slate-500">Name of Member</dt>
                      <dd className="text-slate-800 font-medium">{fullName || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Identity Card No.</dt>
                      <dd className="text-slate-800">{employee.identityCardNo || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">New Identity Card No.</dt>
                      <dd className="text-slate-800">{employee.newIdentityCardNo || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Old NIC1</dt>
                      <dd className="text-slate-800">{employee.oldNIC1 || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">CNIC1</dt>
                      <dd className="text-slate-800">{employee.cnic1 || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Nominee / Relationship</dt>
                      <dd className="text-slate-800">{employee.nomineeName || '—'} ({employee.nomineeRelationship || '—'})</dd>
                    </div>
                  </dl>
                </div>

                {/* Membership */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                    Membership & Shares Details
                  </h3>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-xs text-slate-500">Membership</dt>
                      <dd className="text-slate-800 font-medium">{employee.membership || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Member Type</dt>
                      <dd className="text-slate-800">{memberType}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Status</dt>
                      <dd className="text-slate-800 capitalize">{employee.status || 'alive'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Date of Membership</dt>
                      <dd className="text-slate-800">{employee.dateOfMembership ? new Date(employee.dateOfMembership).toLocaleDateString() : '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Date of Renewal</dt>
                      <dd className="text-slate-800">{employee.dateOfRenewal ? new Date(employee.dateOfRenewal).toLocaleDateString() : '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Boat No</dt>
                      <dd className="text-slate-800">{employee.boatNo || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Receipt No</dt>
                      <dd className="text-slate-800">{employee.receiptNo || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Amount</dt>
                      <dd className="text-slate-800">{employee.amount ? `PKR ${employee.amount}` : '—'}</dd>
                    </div>
                  </dl>
                </div>

              </div>

              {/* RIGHT COLUMN */}
              <div className="space-y-6">

                {/* Shares Info */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                    Shares Information
                  </h3>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-xs text-slate-500">Shares</dt>
                      <dd className="text-slate-800">{employee.shares || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">No of Shares</dt>
                      <dd className="text-slate-800 font-medium">{employee.noOfShares || 0}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Share Certificate No.</dt>
                      <dd className="text-slate-800">{employee.shareCertificateNo || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Distinctive No.</dt>
                      <dd className="text-slate-800">{employee.distinctiveNo || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Total Shares</dt>
                      <dd className="text-slate-800">{employee.totalShares || 0}</dd>
                    </div>
                  </dl>
                </div>

                {/* Address */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                    Address & Location
                  </h3>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-xs text-slate-500">Address</dt>
                      <dd className="text-slate-800">{employee.address || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Complete Address</dt>
                      <dd className="text-slate-800">{employee.completeAddress || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Area Code</dt>
                      <dd className="text-slate-800">{employee.areaCode || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Area Wise</dt>
                      <dd className="text-slate-800">{employee.areaWise || '—'}</dd>
                    </div>
                  </dl>
                </div>

                {/* Bonus Shares */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                    Bonus Shares Information
                  </h3>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-xs text-slate-500">Bonus Shares</dt>
                      <dd className="text-slate-800">{employee.bonusShares || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Bonus Certificate No.</dt>
                      <dd className="text-slate-800">{employee.bonusSharesCertificateNo || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Bonus Distinctive No.</dt>
                      <dd className="text-slate-800">{employee.bonusSharesDistinctiveNo || '—'}</dd>
                    </div>
                  </dl>
                </div>

                {/* Remarks */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-5">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                    Remarks
                  </h3>
                  <p className="text-slate-700">{employee.remarks || 'No remarks'}</p>
                </div>

              </div>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
