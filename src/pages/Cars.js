import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowUpRight,
    SlidersHorizontal,
    Users,
    Wind,
    Settings2,
    Search
} from "lucide-react";

import API from "../api";

import {
    PageHeading,
    Loading,
    Empty,
    money
} from "../components/UI";

export default function Cars() {

    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [q, setQ] = useState("");

    const nav = useNavigate();

    // =====================================
    // LOAD AVAILABLE CARS
    // =====================================

    useEffect(() => {

        let active = true;

        API.get("/cars")
            .then(response => {

                if (active) {
                    setCars(
                        Array.isArray(response.data)
                            ? response.data.filter(car => car.active === true)
                            : []
                    );
                }

            })
            .catch(() => {

                if (active) {
                    setError(
                        "Could not load available cars. Check that the backend is running."
                    );
                }

            })
            .finally(() => {

                if (active) {
                    setLoading(false);
                }

            });

        return () => {
            active = false;
        };

    }, []);

    // =====================================
    // SEARCH
    // =====================================

    const filtered = cars.filter(car =>
        `${car.name} ${car.company} ${car.fuelType}`
            .toLowerCase()
            .includes(q.toLowerCase())
    );

    return (
        <>
            <PageHeading
                eyebrow="THE VELORA COLLECTION"
                title="Find your next drive."
                description="Explore available cars and choose the right vehicle for your journey."
            />

            <div className="toolbar">

                <div className="search-box">

                    <Search size={17} />

                    <input
                        placeholder="Search by car or company..."
                        value={q}
                        onChange={e => setQ(e.target.value)}
                    />

                </div>

                <span className="result-count">
                    <SlidersHorizontal size={15} />
                    {filtered.length} available vehicles
                </span>

            </div>

            {loading ? (

                <Loading />

            ) : error ? (

                <div className="alert error">
                    {error}
                </div>

            ) : filtered.length ? (

                <div className="car-grid dashboard-car-grid">

                    {filtered.map(car => (

                        <article
                            className="vehicle-card"
                            key={car.id}
                        >

                            <div className="vehicle-image">

                                <img
                                    src={
                                        car.imageUrl ||
                                        "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80"
                                    }
                                    alt={car.name}
                                />

                                <span className="availability-pill">
                                    Available
                                </span>

                            </div>

                            <div className="vehicle-body">

                                <div className="vehicle-title">

                                    <div>
                                        <small>{car.company}</small>
                                        <h3>{car.name}</h3>
                                    </div>

                                    <b>
                                        {money(car.pricePerDay)}
                                        <small>/day</small>
                                    </b>

                                </div>

                                <div className="vehicle-specs">

                                    <span>
                                        <Users size={15} />
                                        {car.seats} seats
                                    </span>

                                    <span>
                                        <Wind size={15} />
                                        {car.ac ? "AC" : "Non-AC"}
                                    </span>

                                    <span>
                                        <Settings2 size={15} />
                                        {car.transmission}
                                    </span>

                                </div>

                                <div className="vehicle-bottom">

                                    <span>{car.fuelType}</span>

                                    <button
                                        className="btn btn-gold btn-small"
                                        onClick={() => nav(`/cars/${car.id}`)}
                                    >
                                        View details
                                        <ArrowUpRight size={15} />
                                    </button>

                                </div>

                            </div>

                        </article>

                    ))}

                </div>

            ) : (

                <Empty
                    title="No available cars"
                    text="There are currently no vehicles available. Please check again later."
                />

            )}

        </>
    );
}