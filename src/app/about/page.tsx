import PageHero from "@/components/PageHero";

export default function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow="About Us"
        title="Human dignity at the centre of every decision."
        description="HEMT partners with communities to create practical and lasting access to education, health, and livelihood opportunities."
      />
      <section className="content-section">
        <div className="card-grid">
          <article className="content-card">
            <h2>Our Story</h2>
            <p>
              Community-led action guides HEMT from listening and planning through
              transparent delivery.
            </p>
          </article>
          <article className="content-card">
            <h2>Mission & Vision</h2>
            <p>
              Our mission is to expand meaningful opportunity with dignity. Our
              vision is a future where every family can thrive.
            </p>
          </article>
          <article className="content-card">
            <h2>Our Team</h2>
            <p>
              Trustees, staff, volunteers, educators, health partners, and community
              representatives work together.
            </p>
          </article>
        </div>
      </section>
      <section className="impact-band">
        <div className="impact-band-inner">
          <div>
            <p className="eyebrow">Objectives</p>
            <h2>Practical support. Local leadership. Durable outcomes.</h2>
          </div>
          <div>
            <p>
              HEMT maintains transparent planning, accountable reporting, and a clear
              focus on community priorities.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
