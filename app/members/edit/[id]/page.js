'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { uploadEmployeeImage } from '@/app/Newmember/action';
import { useEmployees } from '@/contexts/EmployeeContext';

export default function EditMember() {
    const params = useParams();
    const router = useRouter();
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        const fetchEmployee = async () => {
            try {
                const emp = await getEmployeeById(params.id);
                if (emp) {
                    setEmployee(emp);
                } else {
                    setEmployee(null);
                }
            } catch (err) {
                console.error('Fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchEmployee();
    }, [params.id, getEmployeeById]);

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        const val = type === 'number' ? (value === '' ? '' : Number(value)) : value;
        setEmployee((prev) => ({
            ...prev,
            [name]: val
        }));
        updateEmployee(params.id, { [name]: val });
    };

    const handleUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setUploading(true);
            const formData = new FormData();
            formData.append('file', file);
            const uploadedUrl = await uploadEmployeeImage(formData);
            setEmployee((prev) => ({
                ...prev,
                imageurl: uploadedUrl
            }));
            updateEmployee(params.id, { imageurl: uploadedUrl });
            alert("Image uploaded successfully!");
        } catch (err) {
            console.error("Upload failed:", err);
            alert("Could not upload image.");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setSuccess(null);

        try {
            const res = await fetch(`/api/employees/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(employee),
            });
            const data = await res.json();
            if (data.success) {
                updateEmployee(params.id, data.employee);
                setEmployee(data.employee);
                setSuccess('Member updated successfully.');
                setTimeout(() => router.push('/members'), 1500);
            } else {
                alert(data.error || 'Failed to update member.');
            }
        } catch (err) {
            console.error("Error:", err);
            alert("An error occurred while updating.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50/50 p-6 md:p-8 font-sans">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center py-16 text-slate-500">Loading employee details...</div>
                </div>
            </div>
        );
    }

    if (!employee) {
        return (
            <div className="min-h-screen bg-slate-50/50 p-6 md:p-8 font-sans">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center py-16 text-red-500">Employee not found.</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/50 p-6 md:p-8 font-sans text-slate-700">
            <div className="max-w-7xl mx-auto mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Edit Member</h1>
                    <p className="text-sm text-slate-500 mt-1">Update member information</p>
                </div>
                <Link
                    href="/members"
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-sm transition-all"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    Back to Members
                </Link>
            </div>

            <div className="max-w-7xl mx-auto space-y-6">
                <form className="space-y-6" onSubmit={handleSubmit}>

                    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-200/80 flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            <h2 className="font-semibold text-slate-800">PERSONAL & IDENTIFICATION INFORMATION</h2>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Name of Member <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="nameOfMember"
                                    value={employee?.nameOfMember || ''}
                                    onChange={handleChange}
                                    placeholder="Enter full name"
                                    required
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Identity Card No. <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="identityCardNo"
                                    value={employee?.identityCardNo || ''}
                                    onChange={handleChange}
                                    placeholder="e.g. 42101-0000000-0"
                                    required
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">New Identity Card No.</label>
                                <input
                                    type="text"
                                    name="newIdentityCardNo"
                                    value={employee?.newIdentityCardNo || ''}
                                    onChange={handleChange}
                                    placeholder="Enter new ID card no"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Old NIC1</label>
                                <input
                                    type="text"
                                    name="oldNIC1"
                                    value={employee?.oldNIC1 || ''}
                                    onChange={handleChange}
                                    placeholder="Enter old NIC"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">CNIC1</label>
                                <input
                                    type="text"
                                    name="cnic1"
                                    value={employee?.cnic1 || ''}
                                    onChange={handleChange}
                                    placeholder="Enter CNIC1"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Name of Nominee / Relationship</label>
                                <input
                                    type="text"
                                    name="nomineeName"
                                    value={employee?.nomineeName || ''}
                                    onChange={handleChange}
                                    placeholder="Nominee Name (e.g. Son)"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Nominee Relationship</label>
                                <input
                                    type="text"
                                    name="nomineeRelationship"
                                    value={employee?.nomineeRelationship || ''}
                                    onChange={handleChange}
                                    placeholder="Relationship (e.g. Son)"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div className="lg:col-span-3">
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Member Photo</label>
                                <input
                                    name="imageUpload"
                                    id="imageUpload"
                                    type="file"
                                    onChange={handleUpload}
                                    accept="image/png,image/jpeg,image/webp"
                                    className="block w-full cursor-pointer rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-full file:border-0 file:bg-teal-500 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-teal-600 dark:bg-slate-900/60 dark:text-slate-200"
                                />
                                {employee?.imageurl && (
                                    <div className="mt-3">
                                        <img
                                            src={employee.imageurl}
                                            alt="Member"
                                            className="h-24 w-24 rounded-lg object-cover"
                                        />
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-200/80 flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            <h2 className="font-semibold text-slate-800">ADDRESS & LOCATION</h2>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Address</label>
                                <input
                                    type="text"
                                    name="address"
                                    value={employee?.address || ''}
                                    onChange={handleChange}
                                    placeholder="Street Address"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Complete Address</label>
                                <input
                                    type="text"
                                    name="completeAddress"
                                    value={employee?.completeAddress || ''}
                                    onChange={handleChange}
                                    placeholder="Complete address details"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Area Code</label>
                                <input
                                    type="text"
                                    name="areaCode"
                                    value={employee?.areaCode || ''}
                                    onChange={handleChange}
                                    placeholder="e.g. 75000"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Area Wise</label>
                                <input
                                    type="text"
                                    name="areaWise"
                                    value={employee?.areaWise || ''}
                                    onChange={handleChange}
                                    placeholder="Enter area name"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-200/80 flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                            <h2 className="font-semibold text-slate-800">MEMBERSHIP & SHARES DETAILS</h2>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Membership</label>
                                <input
                                    type="text"
                                    name="membership"
                                    value={employee?.membership || ''}
                                    onChange={handleChange}
                                    placeholder="Membership Type / ID"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">TYPE</label>
                                <select
                                    name="memberType"
                                    value={employee?.memberType || ''}
                                    onChange={handleChange}
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                >
                                    <option value="">Select Member Type</option>
                                    <option value="bonafied">Bonafied</option>
                                    <option value="non-bonafied">Non Bonafied</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Date of Membership</label>
                                <input
                                    type="date"
                                    name="dateOfMembership"
                                    value={employee?.dateOfMembership ? new Date(employee.dateOfMembership).toISOString().split('T')[0] : ''}
                                    onChange={handleChange}
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Date of Renewal/ Purchase More Share</label>
                                <input
                                    type="date"
                                    name="dateOfRenewal"
                                    value={employee?.dateOfRenewal ? new Date(employee.dateOfRenewal).toISOString().split('T')[0] : ''}
                                    onChange={handleChange}
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Boat No</label>
                                <input
                                    type="text"
                                    name="boatNo"
                                    value={employee?.boatNo || ''}
                                    onChange={handleChange}
                                    placeholder="Enter boat number"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Receipt No</label>
                                <input
                                    type="text"
                                    name="receiptNo"
                                    value={employee?.receiptNo || ''}
                                    onChange={handleChange}
                                    placeholder="Enter receipt number"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Status <span className="text-red-500">*</span></label>
                                <select
                                    name="status"
                                    value={employee?.status || 'alive'}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                >
                                    <option value="alive">Alive</option>
                                    <option value="dead">Dead</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Amount</label>
                                <div className="relative rounded-lg shadow-sm">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                                        <span className="text-slate-400 text-sm">PKR</span>
                                    </div>
                                    <input
                                        type="number"
                                        name="amount"
                                        value={employee?.amount || ''}
                                        onChange={handleChange}
                                        placeholder="0.00"
                                        className="w-full pl-12 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Shares</label>
                                <input
                                    type="text"
                                    name="shares"
                                    value={employee?.shares || ''}
                                    onChange={handleChange}
                                    placeholder="Enter share details"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">No of Shares</label>
                                <input
                                    type="number"
                                    name="noOfShares"
                                    value={employee?.noOfShares || ''}
                                    onChange={handleChange}
                                    placeholder="0"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Share Certificate No.</label>
                                <input
                                    type="text"
                                    name="shareCertificateNo"
                                    value={employee?.shareCertificateNo || ''}
                                    onChange={handleChange}
                                    placeholder="Certificate No"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Distinctive No.</label>
                                <input
                                    type="text"
                                    name="distinctiveNo"
                                    value={employee?.distinctiveNo || ''}
                                    onChange={handleChange}
                                    placeholder="Distinctive No"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Total Shares</label>
                                <input
                                    type="number"
                                    name="totalShares"
                                    value={employee?.totalShares || ''}
                                    onChange={handleChange}
                                    placeholder="0"
                                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-900"
                                />
                            </div>

                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-200/80 flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <h2 className="font-semibold text-slate-800">BONUS SHARES INFORMATION</h2>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Bonus Shares in lieu of dividend</label>
                                <input
                                    type="text"
                                    name="bonusShares"
                                    value={employee?.bonusShares || ''}
                                    onChange={handleChange}
                                    placeholder="Enter bonus shares"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Bonus Shares Certificate No</label>
                                <input
                                    type="text"
                                    name="bonusSharesCertificateNo"
                                    value={employee?.bonusSharesCertificateNo || ''}
                                    onChange={handleChange}
                                    placeholder="Bonus Certificate No"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Bonus Shares Distinctive No</label>
                                <input
                                    type="text"
                                    name="bonusSharesDistinctiveNo"
                                    value={employee?.bonusSharesDistinctiveNo || ''}
                                    onChange={handleChange}
                                    placeholder="Bonus Distinctive No"
                                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                />
                            </div>

                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-200/80 flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            <h2 className="font-semibold text-slate-800">REMARKS</h2>
                        </div>
                        <div className="p-6">
                            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Remarks</label>
                            <textarea
                                name="remarks"
                                value={employee?.remarks || ''}
                                onChange={handleChange}
                                rows="4"
                                placeholder="Enter any additional remarks or notes..."
                                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                            ></textarea>
                        </div>
                    </div>

                    {success && (
                        <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800">
                            {success}
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                        <Link
                            href="/members"
                            className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-all shadow-sm"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-6 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-all focus:ring-2 focus:ring-emerald-500/20 inline-flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                            {submitting ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}
