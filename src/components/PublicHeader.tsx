"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function PublicHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1180) {
        setOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    }; n
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header className="public-header">
      <div className="trust-strip"><span>Health &amp; Educational Management Trust</span><span>80G benefits · Transparent giving · Secure donations</span></div>
      <div className="header-inner">
        <Link href="/" className="public-brand" aria-label="HEMT home">
          <Image className="public-logo" src="/hemt-logo.png" alt="HEMT - Health and Educational Management Trust" width={280} height={70} priority />
        </Link>
        <nav id="primary-navigation" className={`public-nav ${open ? 'open' : ''}`} aria-label="Primary navigation">
          <button className="close-menu" type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
            <X size={22} />
          </button>
          <Link href="/" onClick={() => setOpen(false)}>Home</Link>
          <Link href="/about" onClick={() => setOpen(false)}>About Us</Link>
          <Link href="/causes" onClick={() => setOpen(false)}>Our Causes</Link>
          <Link href="/programs" onClick={() => setOpen(false)}>Our Programs</Link>
          <Link href="/events" onClick={() => setOpen(false)}>Events</Link>
          <Link href="/resources" onClick={() => setOpen(false)}>Resources</Link>
          <Link href="/gallery" onClick={() => setOpen(false)}>Gallery</Link>
          <Link href="/contact" onClick={() => setOpen(false)}>Contact Us</Link>
          <Link href="/donate" className="header-donate" onClick={() => setOpen(false)}>Donate Now</Link>
        </nav>
        <button className="mobile-menu" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(value => !value)}>
          {open ? <X size={22}/> : <Menu size={22}/>} 
        </button>
      </div>
    </header>
  );
}
