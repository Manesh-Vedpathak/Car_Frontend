import React, { useEffect, useState } from "react";

import {
    Download,
    CalendarDays,
    LoaderCircle
} from "lucide-react";

import API, { errorMessage } from "../api";

import {
    PageHeading,
    Loading,
    Empty,
    Status,
    money
} from "../components/UI";

export default function MyBookings() {

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [downloadingId, setDownloadingId] = useState(null);

    // LOAD CUSTOMER BOOKINGS
    useEffect(() => {

        let active = true;

        const loadBookings = async () => {

            try {

                const response = await API.get("/bookings/my");

                if (active) {
                    setItems(Array.isArray(response.data)
                        ? response.data
                        : []);
                }

            } catch (err) {

                if (active) {
                    setError(errorMessage(err));
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        loadBookings();

        return () => {
            active = false;
        };

    }, []);

    // DOWNLOAD PDF RECEIPT
    const downloadReceipt = async (booking) => {

        if (downloadingId !== null) return;

        setDownloadingId(booking.id);
        setError("");

        let pdfUrl = null;

        try {

            const response = await API.get(
                `/bookings/${booking.id}/receipt`,
                {
                    responseType: "blob"
                }
            );

            const blob = response.data;

            if (!(blob instanceof Blob) || blob.size < 5) {
                throw new Error("Invalid PDF receipt received.");
            }

            // Verify actual PDF file signature.
            const signature = await blob.slice(0, 5).text();

            if (signature !== "%PDF-") {

                const responseText = await blob.text();

                try {
                    const data = JSON.parse(responseText);

                    throw new Error(
                        data.message || data.error ||
                        "The server did not return a valid PDF."
                    );

                } catch (parseError) {

                    if (parseError instanceof SyntaxError) {
                        throw new Error(
                            "The server did not return a valid PDF."
                        );
                    }

                    throw parseError;
                }
            }

            const pdfBlob = new Blob(
                [blob],
                { type: "application/pdf" }
            );

            pdfUrl = window.URL.createObjectURL(pdfBlob);

            const link = document.createElement("a");

            link.href = pdfUrl;
            link.download = `Velora-Booking-${booking.id}-Receipt.pdf`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

        } catch (err) {

            let message = "Unable to download PDF receipt.";

            if (err.response?.data instanceof Blob) {

                try {

                    const responseText =
                        await err.response.data.text();

                    const data = JSON.parse(responseText);

                    message =
                        data.message || data.error || message;

                } catch {
                    message = "Unable to download PDF receipt.";
                }

            } else {

                message = err.message || errorMessage(err);
            }

            setError(message);

        } finally {

            if (pdfUrl) {
                window.URL.revokeObjectURL(pdfUrl);
            }

            setDownloadingId(null);
        }
    };

    return (
        <>
            <PageHeading
                eyebrow="YOUR RENTAL ACTIVITY"
                title="My bookings."
                description="Review your reservations, payment status, and download your PDF booking receipts."
            />

            {error && (
                <div className="alert error">
                    {error}
                </div>
            )}

            <div className="panel table-panel">

                {loading ? (

                    <Loading />

                ) : items.length > 0 ? (

                    <div className="table-scroll">

                        <table>

                            <thead>
                                <tr>
                                    <th>Booking</th>
                                    <th>Vehicle</th>
                                    <th>Rental dates</th>
                                    <th>Total</th>
                                    <th>Booking</th>
                                    <th>Payment</th>
                                    <th>Receipt</th>
                                </tr>
                            </thead>

                            <tbody>

                                {items.map((b) => (

                                    <tr key={b.id}>

                                        <td>
                                            <strong>#{b.id}</strong>
                                        </td>

                                        <td>
                                            {b.car?.company} {b.car?.name}
                                        </td>

                                        <td>
                                            <div>{b.fromDate}</div>

                                            <small className="muted">
                                                <CalendarDays
                                                    size={11}
                                                    style={{
                                                        display: "inline",
                                                        marginRight: 4
                                                    }}
                                                />
                                                to {b.toDate}
                                            </small>
                                        </td>

                                        <td>
                                            <strong>
                                                {money(b.totalAmount)}
                                            </strong>
                                        </td>

                                        <td>
                                            <Status value={b.status} />
                                        </td>

                                        <td>
                                            <Status value={b.paymentStatus} />
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="icon-button"
                                                title="Download PDF receipt"
                                                aria-label={`Download receipt for booking ${b.id}`}
                                                onClick={() => downloadReceipt(b)}
                                                disabled={downloadingId !== null}
                                            >

                                                {downloadingId === b.id ? (

                                                    <LoaderCircle
                                                        size={17}
                                                        className="spin"
                                                    />

                                                ) : (

                                                    <Download size={17} />
                                                )}

                                            </button>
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
    );
}