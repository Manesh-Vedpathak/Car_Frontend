import React, { useEffect, useState } from "react";

import {
    useNavigate,
    useParams,
    Link
} from "react-router-dom";

import {
    CalendarDays,
    ArrowLeft,
    CheckCircle2,
    AlertCircle
} from "lucide-react";

import API, { errorMessage } from "../api";

import {
    PageHeading,
    Loading,
    Alert,
    money
} from "../components/UI";

export default function Booking() {

    const { id } = useParams();
    const nav = useNavigate();

    const [car, setCar] = useState(null);

    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");

    const [method, setMethod] = useState("CASH");

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // =====================================
    // LOAD CAR DETAILS
    // =====================================

    useEffect(() => {

        setCar(null);
        setError("");

        API.get(`/cars/${id}`)
            .then(r => {
                setCar(r.data);
            })
            .catch(() => {
                setError("Unable to load this car.");
            });

    }, [id]);

    // =====================================
    // DATE AND PRICE CALCULATION
    // =====================================

    const days =
        from && to && new Date(to) > new Date(from)
            ? Math.round(
                (new Date(to) - new Date(from)) / 86400000
            )
            : 0;

    const total =
        days * (Number(car?.pricePerDay) || 0);

    const today = new Date().toLocaleDateString("en-CA");

    // =====================================
    // SUBMIT BOOKING
    // =====================================

    const submit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (!days) {

            setError(
                "Please select a valid return date after your pickup date."
            );

            return;
        }

        setBusy(true);

        try {

            const { data } = await API.post(
                "/bookings",
                {
                    carId: Number(id),
                    fromDate: from,
                    toDate: to,
                    paymentMethod: method
                }
            );

            setSuccess(
                `Booking request #${data.bookingId} submitted successfully. Total: ${money(data.totalAmount)}. Status: ${data.status}.`
            );

            setTimeout(() => {
                nav("/my-bookings");
            }, 1600);

        } catch (err) {

            // =====================================
            // BOOKING DATE CONFLICT
            // =====================================

            if (err.response?.status === 409) {

                setError(
                    "This car is already booked for the selected dates. Please choose another date or another car."
                );

            }

            // =====================================
            // OTHER ERRORS
            // =====================================

            else {

                setError(
                    errorMessage(err) ||
                    "Unable to create your booking. Please try again."
                );

            }

        } finally {

            setBusy(false);

        }
    };

    // =====================================
    // LOADING / CAR ERROR
    // =====================================

    if (!car && !error) {
        return <Loading />;
    }

    if (!car) {
        return <Alert>{error}</Alert>;
    }

    // =====================================
    // BOOKING PAGE
    // =====================================

    return (

        <>

            <Link
                to={`/cars/${id}`}
                className="back-link inline-back"
            >
                <ArrowLeft size={16} />
                Back to vehicle
            </Link>

            <PageHeading
                eyebrow="RESERVE YOUR VEHICLE"
                title="Plan your journey."
                description="Choose your rental dates and payment preference."
            />

            <div className="booking-layout">

                {/* =================================
                    BOOKING FORM
                ================================= */}

                <form
                    className="panel booking-form"
                    onSubmit={submit}
                >

                    <div className="panel-heading">

                        <div className="panel-icon">
                            <CalendarDays />
                        </div>

                        <div>
                            <h3>Rental details</h3>
                            <p>When would you like to drive?</p>
                        </div>

                    </div>

                    {/* BOOKING ERROR */}

                    {error && (

                        <div
                            className="booking-conflict-alert"
                            role="alert"
                        >

                            <AlertCircle size={21} />

                            <div>
                                <strong>Car not available</strong>

                                <p>{error}</p>
                            </div>

                        </div>

                    )}

                    {/* BOOKING SUCCESS */}

                    {success && (

                        <Alert type="success">
                            {success}
                        </Alert>

                    )}

                    {/* RENTAL DATES */}

                    <div className="form-grid">

                        <label>
                            Pickup date

                            <input
                                type="date"
                                min={today}
                                required
                                value={from}
                                onChange={e => {
                                    setFrom(e.target.value);
                                    setError("");
                                    setSuccess("");

                                    if (
                                        to &&
                                        e.target.value >= to
                                    ) {
                                        setTo("");
                                    }
                                }}
                            />

                        </label>

                        <label>
                            Return date

                            <input
                                type="date"
                                min={from || today}
                                required
                                value={to}
                                onChange={e => {
                                    setTo(e.target.value);
                                    setError("");
                                    setSuccess("");
                                }}
                            />

                        </label>

                    </div>

                    {/* PAYMENT PREFERENCE */}

                    <div className="field-label">
                        Payment preference
                    </div>

                    <div className="payment-options">

                        <label
                            className={
                                method === "CASH"
                                    ? "payment-choice selected"
                                    : "payment-choice"
                            }
                        >

                            <input
                                type="radio"
                                value="CASH"
                                checked={method === "CASH"}
                                onChange={e =>
                                    setMethod(e.target.value)
                                }
                            />

                            <span>
                                <b>Pay by cash</b>

                                <small>
                                    Payment pending until received
                                </small>
                            </span>

                        </label>

                        <label
                            className={
                                method === "ONLINE"
                                    ? "payment-choice selected"
                                    : "payment-choice"
                            }
                        >

                            <input
                                type="radio"
                                value="ONLINE"
                                checked={method === "ONLINE"}
                                onChange={e =>
                                    setMethod(e.target.value)
                                }
                            />

                            <span>
                                <b>Online payment</b>

                                <small>
                                    Gateway integration required
                                </small>
                            </span>

                        </label>

                    </div>

                    {/* SUBMIT BUTTON */}

                    <button
                        className="btn btn-gold btn-full"
                        disabled={busy}
                        type="submit"
                    >

                        {busy
                            ? "Checking availability..."
                            : "Send booking request"
                        }

                        <CheckCircle2 size={17} />

                    </button>

                    <p className="form-footnote">
                        Your booking will be pending until reviewed
                        by the administrator. Online payment is not
                        enabled yet.
                    </p>

                </form>

                {/* =================================
                    BOOKING SUMMARY
                ================================= */}

                <aside className="panel booking-summary">

                    <div className="eyebrow">
                        YOUR SELECTION
                    </div>

                    <img
                        src={
                            car.imageUrl ||
                            "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80"
                        }
                        alt={car.name}
                    />

                    <small>{car.company}</small>

                    <h3>{car.name}</h3>

                    <div className="summary-row">

                        <span>Daily rate</span>

                        <b>{money(car.pricePerDay)}</b>

                    </div>

                    <div className="summary-row">

                        <span>Rental duration</span>

                        <b>
                            {days ? `${days} days` : "—"}
                        </b>

                    </div>

                    <div className="summary-total">

                        <span>Estimated total</span>

                        <b>{money(total)}</b>

                    </div>

                    <p>
                        Calculated automatically from pickup and
                        return dates.
                    </p>

                </aside>

            </div>

        </>

    );
}