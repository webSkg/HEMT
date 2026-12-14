import Link from "next/link";
import PageHero from "@/components/PageHero";
import { getPublishedEvents } from "@/lib/site-data";

export const instant = false;

export default async function EventsPage() {
  const events = await getPublishedEvents();
  return (
    <main>
      <PageHero eyebrow="Events" title="Join moments of community action." description="Upcoming and past HEMT gatherings, programmes, and partner activities." />
      <section className="content-section">
        <div className="card-grid">
          {events.length ? events.map((event) => (
            <article className="content-card" key={event.id}>
              <p className="eyebrow">{event.status}</p>
              <h2>{event.title}</h2>
              <p>{event.description}</p>
              <p>{event.startAt.toLocaleString("en-IN")}</p>
              <Link href={`/events/${event.slug}`}>Event details →</Link>
            </article>
          )) : <p>No events are published yet.</p>}
        </div>
      </section>
    </main>
  );
}
