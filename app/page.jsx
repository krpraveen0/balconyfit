import { Button } from '@radix-ui/themes';
import Image from 'next/image';
import Planner from './planner.jsx';

export default function Home() {
  return (
    <>
      <header className="mast wrap">
        <a className="brand" href="/" aria-label="BalconyFit home">
          <span aria-hidden="true">✿</span> BalconyFit
        </a>
        <nav aria-label="Page navigation">
          <a href="#planner">Planner</a>
          <a href="#assumptions">Assumptions</a>
        </nav>
      </header>
      <main className="wrap">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Hyderabad · Container gardening</p>
            <h1 id="hero-title">A kitchen garden that fits your week.</h1>
            <p>See what fits your balcony, which days need care, and what a weekend away changes.</p>
            <Button asChild radius="full" size="3">
              <a href="#planner">Plan my balcony <span aria-hidden="true">↓</span></a>
            </Button>
          </div>
          <Image src="/cover.svg" alt="Concept image of a compact city balcony with herbs and vegetables in pots"
            width={768} height={432} unoptimized preload />
        </section>
        <Planner />
        <details id="assumptions" className="assumptions panel">
          <summary>Crop assumptions and sources</summary>
          <p>BalconyFit is a planning prototype for Hyderabad’s cool-season trial. The catalogue covers radish, coriander, and leaf lettuce. Its light thresholds, pot sizes, and check times are conservative example inputs. Check local advice, variety, conditions, drainage, lease and balcony restrictions before acting.</p>
          <p>A moisture check means observing the container and deciding whether it needs water. The schedule books one minute of shared setup plus one per pot per day. Real care varies with heat, rain, soil, and plant stage.</p>
          <ul>
            <li><a href="https://horticulture.tg.nic.in/Ufarming/cropinfo.html">Telangana Horticulture urban farming crop guidance</a></li>
            <li><a href="https://content.ces.ncsu.edu/mini-gardening">NC State Extension on growing vegetables in containers</a></li>
          </ul>
          <p>Your dimensions and schedule stay on this page.</p>
        </details>
      </main>
      <footer className="wrap foot">
        <span>BalconyFit</span><a href="https://github.com/krpraveen0/balconyfit">Source on GitHub ↗</a>
      </footer>
    </>
  );
}
