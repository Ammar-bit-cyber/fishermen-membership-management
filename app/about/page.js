import Link from "next/link";

export default function About() {
  return (
    <main className="min-h-screen bg-[#f8fafc] text-[#10254b]">
      <header className="relative h-[160px] border-b border-blue-100 bg-gradient-to-r from-[#e7f3ff] via-white to-[#dceefe]">
        <div className="absolute -bottom-20 left-0 h-40 w-full rounded-[50%] bg-blue-100/30" />
        <div className="relative mx-auto flex h-full max-w-[1500px] items-center px-6 lg:px-8">
          <div className="flex items-center gap-5 lg:gap-6">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-[4px] border-[#12345f] bg-white/80 shadow-sm">
              <span className="text-3xl lg:text-4xl">🎣</span>
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-wide text-[#12345f] sm:text-4xl lg:text-5xl">
                ABOUT US
              </h1>
              <div className="mt-2 h-px w-full max-w-[400px] bg-blue-300" />
            </div>
          </div>
          <div className="absolute bottom-0 right-8 hidden text-6xl opacity-50 lg:block">
            🚢
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="space-y-12">
          <section className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm sm:p-12">
            <h2 className="text-3xl font-bold text-[#102d5b] mb-6">
              Fishermen&rsquo;s Membership Management System
            </h2>
            <p className="text-lg leading-8 text-[#162d52] mb-6">
              The Fishermen&rsquo;s Membership Management System is a comprehensive
              digital solution designed to streamline the registration, tracking,
              and management of fishermen members and their share holdings.
            </p>
            <p className="text-lg leading-8 text-[#162d52] mb-6">
              The system facilitates the recording of member personal details,
              identification documents, membership types, share allocations,
              bonus shares, and complete address information. With efficient
              search capabilities by name, membership number, CNIC, or contact,
              administrators can quickly access and update member records.
            </p>
            <p className="text-lg leading-8 text-[#162d52]">
              The platform supports bulk data import from Excel (XLSX) files,
              enabling rapid onboarding of existing membership databases. All
              member information is securely stored and managed through a
              MongoDB database with Mongoose ODM.
            </p>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm sm:p-12">
            <h2 className="text-2xl font-bold text-[#102d5b] mb-6">
              Developer
            </h2>
            <div className="flex items-center gap-6">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-[3px] border-[#12345f] bg-blue-100">
                <span className="text-3xl">👨‍💻</span>
              </div>
              <div>
                <p className="text-xl text-[#162d52]">
                  <span className="font-bold">Muhammad Ammar Khan</span>
                  <br />
                  Son of Muhammad Amir Khan
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Full Stack Developer &amp; Software Engineer
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm sm:p-12">
            <h2 className="text-2xl font-bold text-[#102d5b] mb-6">
              Key Features
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[#162d52]">
              <li className="flex items-center gap-3">
                <span className="text-blue-600">✓</span>
                Member Registration &amp; Management
              </li>
              <li className="flex items-center gap-3">
                <span className="text-blue-600">✓</span>
                Advanced Search by Name, CNIC, Membership
              </li>
              <li className="flex items-center gap-3">
                <span className="text-blue-600">✓</span>
                Membership &amp; Share Details Tracking
              </li>
              <li className="flex items-center gap-3">
                <span className="text-blue-600">✓</span>
                Bonus Shares Management
              </li>
              <li className="flex items-center gap-3">
                <span className="text-blue-600">✓</span>
                Excel (XLSX) Bulk Import
              </li>
              <li className="flex items-center gap-3">
                <span className="text-blue-600">✓</span>
                Member Detail View &amp; Edit
              </li>
            </ul>
          </section>

          <div className="text-center">
            <Link
              href="/"
              className="inline-block rounded-md bg-[#1554b4] px-8 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:scale-105 hover:bg-[#124695] hover:shadow-lg"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <footer className="bg-[#082c58] px-5 py-4 text-sm text-white sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>Fishermen&rsquo;s Membership Management System</span>
          <span>© 2025 All Rights Reserved</span>
        </div>
      </footer>
    </main>
  );
}
