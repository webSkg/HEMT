import ContactForm from "@/components/ContactForm";
import { Mail, MessageCircle, Phone } from "lucide-react";
import "./contact.css";

export default function ContactPage() {
  const whatsappUrl =
    "https://wa.me/916303353514?text=Hello%20HEMT,%20I%20would%20like%20to%20connect.";

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <div>
          <p>Connect with HEMT</p>
          <h1>Contact HEMT</h1>
          <span>
            Looking for a CSR partnership, volunteering opportunity, donation
            information, or community support? Our team is ready to connect.
          </span>
        </div>
      </section>

      <section className="contact-content">
        <div className="contact-layout">
          <aside className="contact-info">
            <h2>Let&apos;s Create Impact Together.</h2>

            <a className="contact-card" href="tel:+916303353514">
              <span className="contact-card-icon">
                <Phone size={18} />
              </span>
              <div>
                <h3>Call HEMT</h3>
                <strong>+91 63033 53514</strong>
                <p>Reach our team for programme and support enquiries.</p>
              </div>
            </a>

            <a
              className="contact-card"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              <span className="contact-card-icon">
                <MessageCircle size={18} />
              </span>
              <div>
                <h3>WhatsApp support</h3>
                <strong>Chat on WhatsApp</strong>
                <p>Open a direct conversation with the HEMT team.</p>
              </div>
            </a>

            <a className="contact-card" href="mailto:healthandeducationalioma@gmail.com">
              <span className="contact-card-icon">
                <Mail size={18} />
              </span>
              <div>
                <h3>Official email</h3>
                <strong>healthandeducationalioma@gmail.com</strong>
                <p>Write to us for CSR partnerships and collaborations.</p>
              </div>
            </a>

            <div className="contact-social">
              <h3>Connect With Us Online</h3>
              <p>Follow HEMT for community updates and programme progress.</p>
              <div>
                <a href="https://www.facebook.com/share/1Cb7U4nKUJ/" target="_blank" rel="noreferrer" aria-label="Facebook">
                  f
                </a>
                <a href="#" aria-label="Instagram">
                  â—Ž
                </a>
                <a href="#" aria-label="X">
                  X
                </a>
              </div>
            </div>
          </aside>

          <ContactForm />
        </div>
      </section>

      <a
        className="whatsapp-float"
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with HEMT on WhatsApp"
      >
        <MessageCircle size={20} />
        <span>WhatsApp</span>
      </a>
    </main>
  );
}
