"use client";
import { useRef, useEffect, useLayoutEffect } from "react";
import Image from "next/image";
import Link from "next/link";

export default function Navbar() {
  const navRef = useRef(null);

  useLayoutEffect(() => {
    if (navRef.current) {
      const h = navRef.current.getBoundingClientRect().height;
      document.documentElement.style.setProperty('--navbar-h', h + 'px');
    }
  }, []);

  useEffect(() => {
    if (navRef.current) {
      const h = navRef.current.getBoundingClientRect().height;
      document.documentElement.style.setProperty('--navbar-h', h + 'px');
    }
  }, []);

  return (
    <div ref={navRef} className="navbar flex items-center justify-center" style={{ position: "sticky", top: 0, zIndex: 9990, }}>
      <Link href="/">
        <Image
          src="/logo/4.png"
          className="shadow-lg bg-white rounded-b-4xl p-4 px-8 -z-1 cursor-pointer"
          width={250}
          height={250}
          alt="PetalPulse logo"
        />
      </Link>
    </div>
  );
}
