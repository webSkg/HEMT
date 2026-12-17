import PageHero from "@/components/PageHero";
import TeamDirectory from "@/components/TeamDirectory";

export default function BoardMembersPage() {
  return (
    <main>
      <PageHero eyebrow="Board Members" title="Guidance grounded in service." description="Meet the board members providing governance and strategic direction for HEMT." />
      <section className="gallery-public-section">
        <TeamDirectory group="BOARD" />
      </section>
    </main>
  );
}
