'use client';

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";


const navItems = [
  { href: "/", label: "Dashboard", src: "/home.png", alt: "Dashboard" },
  { href: "/Newmember", label: "New Member", src: "/new.png", alt: "New Member" },
  { href: "/members", label: "All Members", src: "/members.png", alt: "All Members" },
  { href: "/about", label: "About", src: "/about.png", alt: "About" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <div className="fixed top-0 left-0 z-50 h-screen w-[250px] overflow-y-auto bg-gradient-to-b from-[#06376B] via-[#052c55] to-[#041f3d] p-3 text-white shadow-2xl">

      {/* Logo / Brand */}
      <div className="mb-10 flex items-center gap-3 px-2 py-3">
        <span className="text-3xl">🎣</span>
        <span className="text-xl font-bold">Fishermen's Membership</span>
      </div>

      <div className="mt-4 space-y-1">

        {navItems.map(({ href, label, src, alt }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`
                flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium
                transition-all duration-200
                hover:translate-x-1 hover:bg-[#0B4B87]
                ${isActive
                  ? "bg-[#0B4B87]/60 text-white shadow-lg"
                  : "text-blue-100 hover:text-white"}
              `}
            >
              <Image
                className="relative top-[1px]"
                style={{ filter: "brightness(0) invert(1)" }}
                src={src}
                alt={alt}
                width={20}
                height={20}
              />
              <span>{label}</span>
            </Link>
          );
        })}

      </div>

      <Link href="/logout" className="absolute bottom-8 left-3 right-3">
        <div
          className="
            cursor-pointer rounded-xl px-4 py-3 text-[15px] font-medium text-blue-100
            transition-all duration-200 hover:translate-x-1 hover:bg-[#0B4B87] hover:text-white
          "
        >
          Logout
        </div>
      </Link>

    </div>
  );
}