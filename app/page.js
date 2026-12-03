import Link from "next/link";
import OceanExperience from "./components/ocean/OceanExperience";

export default function Home() {
  const fields = [
    "♟  Name",
    "♟  F.Name",
    "▣  CNIC",
    "●  Address",
    "☎  Contact No.",
    "▥  City",
    "▣  Membership Number",
    "ⓢ  Amount",
    "#  Share Number",
    "▤  Receipt No.",
    "▣  Date",
  ];

  return (
    <main className="relative min-h-screen overflow-hidden text-[#10254b]">

      <OceanExperience />

      <div id="dashboard-content" className="relative z-10">

      {/* HEADER */}
      <header className="relative h-[190px] overflow-hidden border-b border-blue-100 bg-gradient-to-r from-[#e7f3ff] via-white to-[#dceefe]">

        <div className="absolute -bottom-20 left-0 h-40 w-full rounded-[50%] bg-blue-100/30" />

        <div className="relative mx-auto flex h-full max-w-[1500px] items-center px-6 lg:px-8">

          <div className="flex items-center gap-5 lg:gap-6">

            {/* Logo */}
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-[4px] border-[#12345f] bg-white/80 shadow-sm transition-transform duration-500 hover:scale-105 lg:h-32 lg:w-32">
              <span className="text-5xl lg:text-6xl">🎣</span>
            </div>

            <div>
              <h1 className="text-3xl font-black tracking-wide text-[#12345f] sm:text-4xl lg:text-5xl">
                FISHERMEN’S MEMBERSHIP
              </h1>

              <p className="mt-1 text-xl tracking-[0.12em] text-[#183866] sm:text-2xl lg:text-3xl">
                MANAGEMENT SYSTEM
              </p>

              <div className="mt-3 h-px w-full max-w-[600px] bg-blue-300" />

              <p className="mt-3 text-sm tracking-wide text-[#273b5d] sm:text-base lg:text-lg">
                Manage <span className="mx-2">•</span>
                Register <span className="mx-2">•</span>
                Search <span className="mx-2">•</span>
                Record
              </p>
            </div>

          </div>

          {/* Boat */}
          <div className="absolute bottom-0 right-8 hidden text-8xl opacity-60 transition-transform duration-700 hover:-translate-x-3 lg:block">
            🚢
          </div>

        </div>
      </header>


      {/* TOP BAR */}
      <div className="border-b border-blue-100 bg-white">

        <div className="mx-auto flex max-w-[1500px] items-center justify-end gap-5 px-6 py-4 lg:px-8">

          <div className="flex items-center gap-2 text-sm text-[#1a3157]">
            <span className="text-lg">▣</span>
            <span>22 May 2025</span>
          </div>

          <div className="h-7 w-px bg-gray-300" />

          <div className="flex cursor-pointer items-center gap-3 text-sm font-medium transition-colors duration-300 hover:text-blue-700">
            <span className="text-xl">♟</span>
            <span>Admin</span>
            <span>⌄</span>
          </div>

        </div>

      </div>


      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-[1500px] space-y-5 px-5 py-6 sm:px-6 lg:px-10 lg:py-7">


        {/* WELCOME */}
        <section className="group relative overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-r from-[#edf8ff] to-[#e5f2ff] px-6 py-6 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-lg sm:px-8 sm:py-7">

          <div className="relative z-10 max-w-[650px]">

            <h2 className="text-2xl font-bold text-[#102d5b] sm:text-3xl">
              Welcome Admin!
            </h2>

            <p className="mt-2 text-base leading-7 inline text-[#162d52] sm:text-lg sm:leading-8">
              This system helps you manage fisherman’s membership
              records easily and efficiently. And is made by<span className="font-bold text-[#20837b] sm:text-lg"> Muhammad Ammar Khan.</span>
            </p>

          </div>

          <div className="absolute bottom-0 right-6 text-6xl opacity-70 transition-transform duration-700 group-hover:translate-x-4 sm:right-10 sm:text-8xl">
            🎣〰️
          </div>

        </section>


        {/* ACTION CARDS */}
        <div className="grid gap-5 md:grid-cols-2">


          {/* NEW MEMBER */}
          <section className="group relative min-h-[215px] overflow-hidden rounded-2xl border border-green-500 bg-white p-6 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-xl sm:p-7">

            <div className="relative z-10">

              <h3 className="text-2xl font-bold text-[#278447]">
                NEW MEMBER
              </h3>

              <p className="mt-2 max-w-[270px] text-base leading-7 sm:text-lg">
                Register a new fisherman and add membership details.
              </p>

              <Link
                href="/Newmember"
                className="mt-5 inline-block rounded-md bg-[#239447] px-8 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:scale-105 hover:bg-[#1d7d3c] hover:shadow-lg active:scale-95 sm:px-10"
              >
                Create New Member
              </Link>

            </div>

            <div className="absolute right-8 top-8 text-7xl opacity-80 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 sm:right-12 sm:text-8xl">
              👤+
            </div>

          </section>


          {/* SEARCH MEMBER */}
          <section className="group relative min-h-[215px] overflow-hidden rounded-2xl border border-blue-600 bg-white p-6 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-xl sm:p-7">

            <div className="relative z-10">

              <h3 className="text-2xl font-bold text-[#1450a3]">
                SEARCH MEMBER
              </h3>

              <p className="mt-2 max-w-[320px] text-base leading-7 sm:text-lg">
                Search any member by name, membership number,
                CNIC or contact.
              </p>

              <Link
                href="/members"
                className="mt-5 inline-block rounded-md bg-[#1554b4] px-8 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:scale-105 hover:bg-[#124695] hover:shadow-lg active:scale-95 sm:px-10"
              >
                Search Member
              </Link>

            </div>

            <div className="absolute right-8 top-7 text-7xl opacity-80 transition-all duration-500 group-hover:scale-110 sm:right-12 sm:text-8xl">
              🔍
            </div>

          </section>

        </div>


        {/* QUICK OVERVIEW */}
        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow duration-300 hover:shadow-md">

          <h3 className="mb-3 px-2 text-lg font-semibold text-[#154aa0]">
            QUICK OVERVIEW
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">


            {/* TOTAL MEMBERS */}
            <div className="group rounded-xl border border-blue-200 bg-gradient-to-br from-[#edf7ff] to-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">

              <div className="flex items-center gap-5">

                <span className="text-5xl transition-transform duration-300 group-hover:scale-110">
                  👥
                </span>

                <div>
                  <p className="text-3xl font-bold text-[#1452ad]">
                    11182
                  </p>

                  <p className="text-base">
                    Total Members
                  </p>
                </div>

              </div>

            </div>


            {/* NEW MEMBERS */}
            <div className="group rounded-xl border border-green-200 bg-gradient-to-br from-[#f0fff5] to-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">

              <div className="flex items-center gap-5">

                <span className="text-5xl transition-transform duration-300 group-hover:scale-110">
                  👤+
                </span>

                <div>
                  <p className="text-3xl font-bold text-[#238143]">
                    8
                  </p>

                  <p className="text-base">
                    New Members
                    <br />
                    (This Month)
                  </p>
                </div>

              </div>

            </div>


          


          </div>

        </section>


        {/* MEMBER FIELDS */}
        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow duration-300 hover:shadow-md">

          <h3 className="mb-3 px-2 text-lg font-semibold text-[#154aa0]">
            NEW MEMBER FIELDS (DETAILS STORED)
          </h3>

          <div className="flex flex-wrap gap-3">

            {fields.map((field) => (
              <div
                key={field}
                className="cursor-default rounded-md border border-blue-200 bg-[#f3f8ff] px-4 py-2 text-sm text-[#17335e] transition-all duration-300 hover:-translate-y-1 hover:border-blue-400 hover:bg-blue-50 hover:shadow-sm"
              >
                {field}
              </div>
            ))}

          </div>

        </section>

      </div>


      {/* FOOTER */}
      <footer className="bg-[#082c58] px-5 py-4 text-sm text-white sm:px-8">

        <div className="mx-auto flex max-w-[1500px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

          <span>
            Fishermen’s Membership Management System
          </span>

          <span>
            © 2025 All Rights Reserved
          </span>

        </div>

      </footer>

      </div>

    </main>
  );
}