import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    ArrowLeft,
    Users,
    Wind,
    Settings2,
    Fuel,
    CalendarDays
} from "lucide-react";

import API from "../api";

import {
    Loading,
    money
} from "../components/UI";

export default function CarDetails() {

    const { id } = useParams();

    const [car, setCar] = useState(null);
    const [error, setError] = useState("");
    const [imageError, setImageError] = useState(false);

    useEffect(() => {

        let active = true;

        setCar(null);
        setError("");
        setImageError(false);

        API.get(`/cars/${id}`)
            .then(response => {

                if (active) {
                    setCar(response.data);
                }

            })
            .catch(err => {

                if (active) {

                    setError(
                        err.response?.data?.message ||
                        "Car not found or currently unavailable."
                    );
                }

            });

        return () => {
            active = false;
        };

    }, [id]);

    // =====================================
    // LOADING
    // =====================================

    if (!car && !error) {
        return <Loading />;
    }

    // =====================================
    // UNAVAILABLE / NOT FOUND
    // =====================================

    if (error) {

        return (
            <div className="panel">

                <div className="empty-state">

                    <h2>Car currently unavailable</h2>

                    <p>{error}</p>

                    <Link
                        to="/cars"
                        className="btn btn-gold"
                    >
                        <ArrowLeft size={16} />
                        Explore available cars
                    </Link>

                </div>

            </div>
        );
    }

    const carImage =
        !imageError && car.imageUrl
            ? car.imageUrl
            : "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85";

    return (
        <>
            <Link
                to="/cars"
                className="back-link inline-back"
            >
                <ArrowLeft size={16} />
                Back to cars
            </Link>

            <div className="detail-layout">

                {/* CAR IMAGE */}

                <div className="detail-photo">

                    <div className="detail-image-label">
                        VELORA COLLECTION
                    </div>

                    <img
                        src={carImage}
                        alt={`${car.company} ${car.name}`}
                        className="detail-car-image"
                        onError={() => setImageError(true)}
                    />

                    <div className="detail-image-bottom">
                        {car.company} {car.name}
                    </div>

                </div>

                {/* CAR INFORMATION */}

                <div className="detail-info">

                    <div className="eyebrow">
                        VEHICLE DETAILS
                    </div>

                    <small className="muted">
                        {car.company}
                    </small>

                    <h1>{car.name}</h1>

                    <p>
                        {car.description ||
                            "A comfortable and reliable choice for your next journey."}
                    </p>

                    {/* SPECIFICATIONS */}

                    <div className="detail-spec-grid">

                        <span>
                            <Users />
                            {car.seats} Seats
                        </span>

                        <span>
                            <Wind />
                            {car.ac
                                ? "Air conditioning"
                                : "Non-AC"}
                        </span>

                        <span>
                            <Fuel />
                            {car.fuelType}
                        </span>

                        <span>
                            <Settings2 />
                            {car.transmission}
                        </span>

                    </div>

                    {/* PRICE AND BOOKING */}

                    <div className="detail-price">

                        <div>
                            <b>{money(car.pricePerDay)}</b>
                            <span>per day</span>
                        </div>

                        <Link
                            to={`/book/${car.id}`}
                            className="btn btn-gold"
                        >
                            Book this car
                            <CalendarDays size={17} />
                        </Link>

                    </div>

                    <p className="detail-note">
                        Final rental amount is calculated from your selected dates.
                    </p>

                </div>

            </div>
        </>
    );
}