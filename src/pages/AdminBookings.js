import React, { useEffect, useState } from "react";

import {
    Check,
    XCircle,
    RefreshCw,
    CalendarDays,
    IndianRupee
} from "lucide-react";

import API, { errorMessage } from "../api";

import {
    PageHeading,
    Loading,
    Empty,
    Status,
    Alert,
    money
} from "../components/UI";

// Get local date without UTC conversion.
const getLocalDate = () => {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

export default function AdminBookings() {

    const [items, setItems] = useState([]);
    const [date, setDate] = useState(getLocalDate());

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(null);

    // =====================================
    // LOAD BOOKINGS BY CREATION DATE
    // =====================================

    const load = async (selectedDate = date) => {

        setLoading(true);
        setError("");

        try {

            const response = await API.get(
                "/admin/bookings",
                {
                    params: {
                        date: selectedDate
                    }
                }
            );

            setItems(
                Array.isArray(response.data)
                    ? response.data
                    : []
            );

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {

        load(date);

    }, [date]);

    // =====================================
    // APPROVE / REJECT BOOKING
    // =====================================

    const update = async (id, value) => {

        setBusy(id);
        setError("");

        try {

            await API.patch(
                `/admin/bookings/${id}/status`,
                null,
                {
                    params: { value }
                }
            );

            await load(date);

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            setBusy(null);
        }
    };

    // =====================================
    // CONFIRM PAYMENT
    // =====================================

    const confirmPayment = async (booking) => {

        if (
            booking.status === "REJECTED" ||
            booking.status === "CANCELLED"
        ) {
            setError(
                "Payment cannot be updated for rejected or cancelled bookings."
            );
            return;
        }

        const confirmed = window.confirm(
            `Have you verified receipt of ${money(
                booking.totalAmount
            )} for booking #${booking.id}?`
        );

        if (!confirmed) return;

        setBusy(booking.id);
        setError("");

        try {

            await API.patch(
                `/admin/bookings/${booking.id}/payment`,
                null,
                {
                    params: {
                        value: "PAID"
                    }
                }
            );

            await load(date);

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            setBusy(null);
        }
    };

    return (
        <>
            <PageHeading
                eyebrow="RESERVATION MANAGEMENT"
                title="Booking requests."
                description="Review customer reservations, payment status and booking decisions."
                action={
                    <button
                        className="btn btn-outline"
                        onClick={() => load(date)}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                }
            />

            <Alert>{error}</Alert>

            {/* DATE FILTER */}

            <div className="panel admin-booking-filter">

                <div className="admin-filter-info">

                    <CalendarDays size={20} />

                    <div>
                        <h3>Filter bookings by creation date</h3>

                        <p>
                            Today's newly created bookings are displayed by default.
                        </p>
                    </div>

                </div>

                <div className="admin-filter-input">

                    <label htmlFor="booking-date">
                        Select creation date
                    </label>

                    <input
                        id="booking-date"
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        max={getLocalDate()}
                    />

                </div>

            </div>

            {/* BOOKING TABLE */}

            <div className="panel table-panel">

                <div className="panel-heading spread">

                    <div>
                        <h3>Bookings created on {date}</h3>

                        <p>
                            {items.length} booking(s) found
                        </p>
                    </div>

                </div>

                {loading ? (

                    <Loading />

                ) : items.length ? (

                    <div className="table-scroll">

                        <table>

                            <thead>
                                <tr>
                                    <th>Booking</th>
                                    <th>Customer</th>
                                    <th>Vehicle</th>
                                    <th>Rental period</th>
                                    <th>Payment</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Decision</th>
                                </tr>
                            </thead>

                            <tbody>

                                {items.map(b => (

                                    <tr key={b.id}>

                                        <td>
                                            #{b.id}

                                            <small className="table-sub">
                                                {b.createdAt
                                                    ? new Date(
                                                        b.createdAt
                                                    ).toLocaleString("en-IN")
                                                    : ""}
                                            </small>
                                        </td>

                                        <td>
                                            <b>
                                                {b.user?.name || "Customer"}
                                            </b>

                                            <small className="table-sub">
                                                {b.user?.mobile ||
                                                    b.user?.email}
                                            </small>
                                        </td>

                                        <td>
                                            {b.car?.company} {b.car?.name}
                                        </td>

                                        <td>
                                            {b.fromDate}

                                            <small className="table-sub">
                                                to {b.toDate}
                                            </small>
                                        </td>

                                        {/* PAYMENT */}

                                        <td>

                                            <Status
                                                value={b.paymentStatus}
                                            />

                                            <small className="table-sub">
                                                {b.paymentMethod}
                                            </small>

                                            {b.paymentStatus === "PENDING" &&
                                             b.status !== "REJECTED" &&
                                             b.status !== "CANCELLED" && (

                                                <button
                                                    className="btn btn-gold btn-small admin-payment-btn"
                                                    disabled={busy === b.id}
                                                    onClick={() =>
                                                        confirmPayment(b)
                                                    }
                                                >
                                                    <IndianRupee size={13} />

                                                    {busy === b.id
                                                        ? "Processing..."
                                                        : "Mark paid"
                                                    }
                                                </button>
                                            )}

                                            {(b.status === "REJECTED" ||
                                              b.status === "CANCELLED") && (
                                                <small className="table-sub">
                                                    Payment unavailable
                                                </small>
                                            )}

                                        </td>

                                        <td>
                                            {money(b.totalAmount)}
                                        </td>

                                        {/* BOOKING STATUS */}

                                        <td>
                                            <Status value={b.status} />
                                        </td>

                                        {/* APPROVE / REJECT */}

                                        <td>

                                            {b.status === "PENDING" ? (

                                                <div className="action-row">

                                                    <button
                                                        className="icon-button approve-icon"
                                                        disabled={busy === b.id}
                                                        onClick={() =>
                                                            update(
                                                                b.id,
                                                                "APPROVED"
                                                            )
                                                        }
                                                        title="Approve booking"
                                                        aria-label={`Approve booking ${b.id}`}
                                                    >
                                                        <Check size={17} />
                                                    </button>

                                                    <button
                                                        className="icon-button danger-icon"
                                                        disabled={busy === b.id}
                                                        onClick={() =>
                                                            update(
                                                                b.id,
                                                                "REJECTED"
                                                            )
                                                        }
                                                        title="Reject booking"
                                                        aria-label={`Reject booking ${b.id}`}
                                                    >
                                                        <XCircle size={17} />
                                                    </button>

                                                </div>

                                            ) : (

                                                <span className="muted">
                                                    —
                                                </span>
                                            )}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                ) : (

                    <Empty
                        title="No bookings found"
                        text={`There are no bookings created on ${date}.`}
                    />
                )}

            </div>
        </>
    );
}