import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    CarFront,
    CalendarDays,
    CheckCircle2,
    Clock3,
    IndianRupee,
    ArrowUpRight,
    Plus
} from "lucide-react";

import API from "../api";
import { useAuth } from "../context/AuthContext";

import {
    PageHeading,
    Loading,
    Empty,
    Status,
    money
} from "../components/UI";

export default function Dashboard({ admin = false }) {

    const { user } = useAuth();

    const [data, setData] = useState(null);
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        let active = true;

        const loadDashboard = async () => {

            setLoading(true);
            setError("");

            try {

                if (admin) {

                    const response = await API.get(
                        "/admin/dashboard"
                    );

                    if (active) {
                        setData(response.data);
                    }

                } else {

                    const response = await API.get(
                        "/bookings/my"
                    );

                    if (active) {
                        setBookings(
                            Array.isArray(response.data)
                                ? response.data
                                : []
                        );
                    }
                }

            } catch (err) {

                if (active) {
                    setError(
                        "Unable to load dashboard information."
                    );
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        loadDashboard();

        return () => {
            active = false;
        };

    }, [admin]);

    if (loading) {
        return <Loading />;
    }

    return (
        <>
            <PageHeading
                eyebrow={admin
                    ? "ADMIN OVERVIEW"
                    : "YOUR DRIVE, YOUR WAY"
                }
                title={admin
                    ? "Dashboard overview"
                    : `Welcome back, ${
                        user?.name?.split(" ")[0] || "there"
                    }.`
                }
                description={admin
                    ? "Here's what's happening across your rental business today."
                    : "Your rental activity and upcoming journeys at a glance."
                }
                action={
                    !admin && (
                        <Link
                            className="btn btn-gold"
                            to="/cars"
                        >
                            <Plus size={17} />
                            Book a car
                        </Link>
                    )
                }
            />

            {error && (
                <div className="alert error">
                    {error}
                </div>
            )}

            {admin ? (

                <div className="stats-grid">

                    <Stat
                        icon={CarFront}
                        label="Total cars"
                        value={data?.totalCars ?? 0}
                    />

                    <Stat
                        icon={CalendarDays}
                        label="Today's bookings"
                        value={data?.todayBookings ?? 0}
                    />

                    <Stat
                        icon={CheckCircle2}
                        label="Approved today"
                        value={data?.approvedBookings ?? 0}
                    />

                    <Stat
                        icon={Clock3}
                        label="Rejected today"
                        value={data?.rejectedBookings ?? 0}
                    />

                    <Stat
                        icon={CarFront}
                        label="Available today"
                        value={data?.availableCars ?? 0}
                    />

                    <Stat
                        icon={IndianRupee}
                        label="Today's revenue"
                        value={money(data?.todayRevenue ?? 0)}
                    />

                </div>

            ) : (

                <>
                    <div className="stats-grid">

                        <Stat
                            icon={CalendarDays}
                            label="Total bookings"
                            value={bookings.length}
                        />

                        <Stat
                            icon={CheckCircle2}
                            label="Approved"
                            value={bookings.filter(
                                b => b.status === "APPROVED"
                            ).length}
                        />

                        <Stat
                            icon={Clock3}
                            label="Pending"
                            value={bookings.filter(
                                b => b.status === "PENDING"
                            ).length}
                        />

                    </div>

                    <div className="panel table-panel">

                        <div className="panel-heading spread">

                            <div>
                                <h3>Your recent bookings</h3>
                                <p>
                                    Keep track of your rental requests
                                </p>
                            </div>

                            <Link
                                className="subtle-link"
                                to="/my-bookings"
                            >
                                View all
                                <ArrowUpRight size={15} />
                            </Link>

                        </div>

                        {bookings.length ? (

                            <div className="table-scroll">

                                <table>

                                    <thead>
                                        <tr>
                                            <th>Booking</th>
                                            <th>Vehicle</th>
                                            <th>Dates</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {bookings.slice(0, 5).map(b => (

                                            <tr key={b.id}>

                                                <td>#{b.id}</td>

                                                <td>
                                                    {b.car?.company}{" "}
                                                    {b.car?.name}
                                                </td>

                                                <td>
                                                    {b.fromDate}
                                                    {" – "}
                                                    {b.toDate}
                                                </td>

                                                <td>
                                                    {money(b.totalAmount)}
                                                </td>

                                                <td>
                                                    <Status value={b.status} />
                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        ) : (

                            <Empty
                                title="No bookings yet"
                                text="Explore the fleet and book your first car."
                            />
                        )}

                    </div>
                </>
            )}
        </>
    );
}

function Stat({ icon: Icon, label, value }) {

    return (
        <div className="stat-card">

            <div className="stat-top">
                <span>{label}</span>

                <i>
                    <Icon size={18} />
                </i>
            </div>

            <strong>{value}</strong>

        </div>
    );
}