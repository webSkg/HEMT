import Image from "next/image";
import Link from "next/link";

export default function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="footer-grid">
        <div>
          <h3>HEMT</h3>
          <Image className="footer-logo" src="/hemt-logo.png" alt="HEMT - Health and Educational Management Trust" width={260} height={65} />
          <p>Health and Educational Management Trust works with communities to expand education, health access, and livelihood opportunities.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link href="/about">About Us</Link>
          <Link href="/causes">Our Causes</Link>
          <Link href="/programs">Our Programs</Link>
          <Link href="/events">Events</Link>
        </div>
        <div>
          <h4>Resources</h4>
          <Link href="/resources">News & Reports</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/donate">Donate Now</Link>
        </div>
        <div>
          <h4>Legal</h4>
          <Link href="/resources/privacy-policy">Privacy Policy</Link>
          <Link href="/resources/terms">Terms & Conditions</Link>
          <Link href="/resources/donation-policy">Donation Policy</Link>
        </div>
      </div>
      <div className="footer-bottom"><span>© 2026 HEMT</span><span>Health and Educational Management Trust</span></div>
    </footer>
  );
}
