import PageHero from "@/components/PageHero";
import TeamDirectory from "@/components/TeamDirectory";

export default function Page() {
  return (
    <main>
      <PageHero
        eyebrow="Our Team"
        title="People committed to lasting change."
        description="Meet the people working alongside communities to expand access to education, health, and opportunity."
      />
      <section className="gallery-public-section">
        <TeamDirectory group="TEAM" />
      </section>
    </main>
  );
}
