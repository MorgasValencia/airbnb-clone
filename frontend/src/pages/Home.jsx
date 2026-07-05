import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";

const locations = [
  { name: "Bali", image: "/images/Bali/cover.jpeg" },
  { name: "Japan", image: "/images/Japan/cover.jpeg" },
  { name: "Thailand", image: "/images/Thailand/cover.jpeg" },
  { name: "Korea", image: "/images/Korea/cover.jpeg" },
  { name: "Vietnam", image: "/images/Vietnam/cover.jpeg" },
  { name: "Taiwan", image: "/images/Taiwan/cover.jpeg" },
];

// fades a section in once it scrolls into view
function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, visible];
}

function Home() {
  const [heroVisible, setHeroVisible] = useState(false);
  const [inspirationRef, inspirationVisible] = useReveal();
  const [experiencesRef, experiencesVisible] = useReveal();
  const [giftRef, giftVisible] = useReveal();

  useEffect(() => {
    setHeroVisible(true);
  }, []);

  return (
    <div>
      <section className={`hero reveal ${heroVisible ? "in-view" : ""}`}>
        <h1>Find your next stay</h1>
        <p>Search low prices on hotels, homes and much more...</p>
      </section>

      <section
        ref={inspirationRef}
        className={`inspiration reveal ${inspirationVisible ? "in-view" : ""}`}
      >
        <h2>Inspiration for your next trip</h2>
        <div className="location-cards">
          {locations.map((loc) => (
            <Link
              to={`/location/${loc.name}`}
              key={loc.name}
              className="location-card"
            >
              <img src={loc.image} alt={loc.name} />
              <p>{loc.name}</p>
            </Link>
          ))}
        </div>
      </section>

      <section
        ref={experiencesRef}
        className={`experiences reveal ${experiencesVisible ? "in-view" : ""}`}
      >
        <h2>Discover Airbnb Experiences</h2>
        <div className="experience-cards">
          <div className="experience-card">
            <img
              src="/images/experiences/yacht.jpeg"
              alt="things to do on your trip"
            />
            <button>Things to do on your trip</button>
          </div>
          <div className="experience-card">
            <img
              src="/images/experiences/cooking-class.jpeg"
              alt="things to do at home"
            />
            <button>Things to do at home</button>
          </div>
        </div>
      </section>

      <section
        ref={giftRef}
        className={`shop-airbnb reveal ${giftVisible ? "in-view" : ""}`}
      >
        <div className="shop-text">
          <h2>Give the gift of Airbnb</h2>
          <p>
            Surprise someone with a gift card they can use on a stay,
            anywhere in the world.
          </p>
          <button>Learn more</button>
        </div>
        <img src="/images/experiences/gift-giving.jpeg" alt="gift giving" />
      </section>

      <Footer />
    </div>
  );
}

export default Home;
