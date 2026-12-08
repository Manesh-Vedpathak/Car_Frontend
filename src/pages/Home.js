import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    ArrowUpRight,
    ShieldCheck,
    Gauge,
    Headphones,
    ArrowRight
} from "lucide-react";

import API from "../api";
import { money } from "../components/UI";

export default function Home() {

    const [cars, setCars] = useState([]);

    useEffect(() => {
        API.get("/cars")
            .then(r => setCars(r.data.slice(0, 3)))
            .catch(() => {});
    }, []);

    return (
        <div className="home-page">

            {/* NAVBAR */}
            <header className="home-nav">

                <Link className="brand home-brand" to="/">

                    <span className="brand-mark">
                        <span>V</span>
                    </span>

                    <span>
                        VELORA
                        <small>DRIVE YOUR WAY</small>
                    </span>

                </Link>

                <nav>
                    <a href="#fleet">Our fleet</a>
                    <a href="#why">Why Velora</a>
                </nav>

                <div className="home-actions">

                    <Link className="text-link" to="/login">
                        Sign in
                    </Link>

                    <Link
                        className="btn btn-gold btn-small"
                        to="/register"
                    >
                        Get started
                        <ArrowUpRight size={16} />
                    </Link>

                </div>

            </header>


            {/* HERO SECTION */}
            <section className="hero">

                <div className="hero-copy">

                    <div className="eyebrow">
                        <span className="live-dot" />
                        PREMIUM CAR RENTALS, REIMAGINED
                    </div>

                    <h1>
                        Make every
                        <br />
                        journey <em>matter.</em>
                    </h1>

                    <p>
                        Find the right car for every road ahead.
                        A seamless rental experience, transparent
                        pricing, and the freedom to go further.
                    </p>

                    <div className="hero-actions">

                        <Link to="/cars" className="btn btn-gold">
                            Explore our fleet
                            <ArrowRight size={17} />
                        </Link>

                        <Link
                            to="/register"
                            className="btn btn-outline"
                        >
                            Create an account
                        </Link>

                    </div>

                    <div className="hero-proof">

                        <div className="proof-avatars">
                            <i>V</i>
                            <i>R</i>
                            <i>M</i>
                        </div>

                        <span>
                            <b>Simple. Secure. Reliable.</b>
                            <small>Your next journey starts here.</small>
                        </span>

                    </div>

                </div>


                {/* HERO IMAGE */}
                <div className="hero-visual">

                    <div className="hero-glow" />

                    <img
                        src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=85"
                        alt="Premium sports car"
                    />

                    <div className="hero-index">
                        01 <span>/ 03</span>
                    </div>

                </div>

            </section>


            {/* TRUST STRIP */}
            <section className="trust-strip">

                <div>
                    <b>01</b>
                    <span>Curated fleet</span>
                </div>

                <div>
                    <b>02</b>
                    <span>Clear daily pricing</span>
                </div>

                <div>
                    <b>03</b>
                    <span>Easy booking process</span>
                </div>

                <div>
                    <b>04</b>
                    <span>Customer-first support</span>
                </div>

            </section>


            {/* FLEET SECTION */}
            <section className="section fleet-section" id="fleet">

                <div className="section-heading">

                    <div>

                        <div className="eyebrow">
                            FIND YOUR PERFECT RIDE
                        </div>

                        <h2>
                            Explore the <em>fleet.</em>
                        </h2>

                        <p>
                            Choose a car that matches your plans,
                            your pace, and your style.
                        </p>

                    </div>

                    <Link to="/cars" className="btn btn-outline">
                        View all cars
                        <ArrowUpRight size={16} />
                    </Link>

                </div>


                <div className="car-grid">

                    {cars.length ? (

                        cars.map(c => (

                            <Link
                                className="public-car-card"
                                to="/cars"
                                key={c.id}
                            >

                                <div className="public-car-image">

                                    <img
                                        src={
                                            c.imageUrl ||
                                            "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80"
                                        }
                                        alt={c.name}
                                    />

                                    <span>AVAILABLE</span>

                                </div>


                                <div className="public-car-info">

                                    <div>

                                        <h3>
                                            {c.company} {c.name}
                                        </h3>

                                        <p>
                                            {c.seats} seats ·
                                            {c.fuelType} ·
                                            {c.transmission}
                                        </p>

                                    </div>

                                    <b>
                                        {money(c.pricePerDay)}
                                        <small> / day</small>
                                    </b>

                                </div>

                            </Link>

                        ))

                    ) : (

                        <div className="fleet-placeholder">

                            <div className="eyebrow">
                                YOUR NEXT RIDE AWAITS
                            </div>

                            <h3>
                                Discover a fleet built around you.
                            </h3>

                            <p>
                                Our available cars will appear here
                                once the administrator adds them.
                            </p>

                            <Link
                                to="/cars"
                                className="btn btn-gold"
                            >
                                Explore fleet
                                <ArrowRight size={16} />
                            </Link>

                        </div>

                    )}

                </div>

            </section>


            {/* WHY VELORA SECTION */}
            <section className="why-section" id="why">

                <div>

                    <div className="eyebrow">
                        THE VELORA DIFFERENCE
                    </div>

                    <h2>
                        More than a car.
                        <br />
                        <em>A better way to move.</em>
                    </h2>

                </div>


                <div className="why-grid">

                    <article>

                        <Gauge />

                        <h3>Effortless booking</h3>

                        <p>
                            Explore vehicles, choose your dates,
                            and send a booking request in just a few steps.
                        </p>

                    </article>


                    <article>

                        <ShieldCheck />

                        <h3>Clear and transparent</h3>

                        <p>
                            Know your daily rate and rental total
                            before you confirm your booking.
                        </p>

                    </article>


                    <article>

                        <Headphones />

                        <h3>Designed around you</h3>

                        <p>
                            Manage bookings, track status,
                            and keep your rental details in one place.
                        </p>

                    </article>

                </div>

            </section>


            {/* UPDATED FOOTER */}
            <footer className="home-footer">

                <span className="footer-credit">
                    Project Developed by Manesh Vedpathak
                </span>

            </footer>

        </div>
    );
}