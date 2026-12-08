import React, { useEffect, useState } from "react";

import {
    Download,
    FileText,
    CalendarDays,
    CarFront,
    CheckCircle2,
    Clock3,
    IndianRupee,
    XCircle,
    RefreshCw
} from "lucide-react";

import API, { errorMessage } from "../api";

import {
    PageHeading,
    Loading,
    money
} from "../components/UI";

// =====================================
// GET LOCAL DATE
// =====================================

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

// =====================================
// FORMAT DATE
// =====================================

const formatDate = (value) => {

    if (!value) return "";

    const [year, month, day] = value.split("-");

    return `${day}-${month}-${year}`;
};

// =====================================
// REPORT PAGE
// =====================================

export default function Reports() {

    const [date, setDate] = useState(getLocalDate());

    const [report, setReport] = useState(null);

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // =====================================
    // LOAD REPORT SUMMARY
    // =====================================

    const loadReport = async (selectedDate = date) => {

        setLoading(true);
        setError("");
        setSuccess("");

        try {

            const response = await API.get(
                "/admin/reports/summary",
                {
                    params: {
                        date: selectedDate
                    }
                }
            );

            setReport(response.data);

        } catch (err) {

            setReport(null);
            setError(errorMessage(err));

        } finally {

            setLoading(false);
        }
    };

    // Load automatically when selected date changes.
    useEffect(() => {

        loadReport(date);

    }, [date]);

    // =====================================
    // DOWNLOAD PDF REPORT
    // =====================================

    const downloadReport = async () => {

        if (!date) {
            setError("Please select a report date.");
            return;
        }

        setBusy(true);
        setError("");
        setSuccess("");

        let pdfUrl = null;

        try {

            const response = await API.get(
                "/admin/reports/pdf",
                {
                    params: {
                        date
                    },
                    responseType: "blob"
                }
            );

            const blob = response.data;

            if (!(blob instanceof Blob) || blob.size < 5) {
                throw new Error("Invalid PDF report received.");
            }

            const signature = await blob.slice(0, 5).text();

            if (signature !== "%PDF-") {

                const text = await blob.text();

                try {

                    const data = JSON.parse(text);

                    throw new Error(
                        data.message ||
                        data.error ||
                        "Server did not return a PDF."
                    );

                } catch (parseError) {

                    if (parseError instanceof SyntaxError) {
                        throw new Error(
                            "Server did not return a valid PDF."
                        );
                    }

                    throw parseError;
                }
            }

            const pdfBlob = new Blob(
                [blob],
                {
                    type: "application/pdf"
                }
            );

            pdfUrl = window.URL.createObjectURL(pdfBlob);

            const link = document.createElement("a");

            link.href = pdfUrl;

            link.download =
                `Velora-Daily-Report-${date}.pdf`;

            document.body.appendChild(link);

            link.click();

            document.body.removeChild(link);

            setSuccess(
                `Report for ${formatDate(date)} downloaded successfully.`
            );

        } catch (err) {

            if (err.response?.data instanceof Blob) {

                try {

                    const text =
                        await err.response.data.text();

                    const data = JSON.parse(text);

                    setError(
                        data.message ||
                        data.error ||
                        "Unable to download report."
                    );

                } catch {

                    setError("Unable to download PDF report.");
                }

            } else {

                setError(
                    err.message || errorMessage(err)
                );
            }

        } finally {

            if (pdfUrl) {
                window.URL.revokeObjectURL(pdfUrl);
            }

            setBusy(false);
        }
    };

    // =====================================
    // STATISTIC CARD
    // =====================================

    const statistics = [

        {
            label: "Total cars",
            value: report?.totalCars ?? 0,
            icon: CarFront
        },

        {
            label: "Today's bookings",
            value: report?.todayBookings ?? 0,
            icon: CalendarDays
        },

        {
            label: "Approved today",
            value: report?.approvedToday ?? 0,
            icon: CheckCircle2
        },

        {
            label: "Rejected today",
            value: report?.rejectedToday ?? 0,
            icon: XCircle
        },

        {
            label: "Available today",
            value: report?.availableToday ?? 0,
            icon: Clock3
        },

        {
            label: "Today's revenue",
            value: money(report?.todayRevenue ?? 0),
            icon: IndianRupee
        }

    ];

    // =====================================
    // PAGE
    // =====================================

    return (

        <>

            <PageHeading
                eyebrow="BUSINESS INSIGHTS"
                title="Reports & analytics."
                description="View daily business performance and download professional PDF reports for today or previous dates."
            />

            {error && (
                <div className="alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="alert success">
                    {success}
                </div>
            )}

            {/* DATE FILTER */}

            <div className="panel report-filter">

                <div className="report-filter-info">

                    <CalendarDays size={23} />

                    <div>
                        <h3>Select report date</h3>

                        <p>
                            Choose today or any previous date.
                        </p>
                    </div>

                </div>

                <div className="report-date-control">

                    <label htmlFor="report-date">
                        Report date
                    </label>

                    <input
                        id="report-date"
                        type="date"
                        value={date}
                        max={getLocalDate()}
                        onChange={e => setDate(e.target.value)}
                    />

                </div>

                <button
                    className="btn btn-outline"
                    type="button"
                    onClick={() => loadReport(date)}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {/* REPORT SUMMARY */}

            <div className="panel report-summary-panel">

                <div className="panel-heading spread">

                    <div>
                        <div className="eyebrow">
                            DAILY BUSINESS REPORT
                        </div>

                        <h3>
                            Report for {formatDate(date)}
                        </h3>

                        <p>
                            Business performance summary for the selected date.
                        </p>
                    </div>

                    <div className="report-heading-icon">
                        <FileText size={25} />
                    </div>

                </div>

                {loading ? (

                    <Loading />

                ) : report ? (

                    <>

                        <div className="stats-grid report-stats-grid">

                            {statistics.map((item) => {

                                const Icon = item.icon;

                                return (

                                    <div
                                        className="stat-card"
                                        key={item.label}
                                    >

                                        <div className="stat-top">

                                            <span>{item.label}</span>

                                            <i>
                                                <Icon size={18} />
                                            </i>

                                        </div>

                                        <strong>
                                            {item.value}
                                        </strong>

                                    </div>
                                );
                            })}

                        </div>

                        <div className="report-download-area">

                            <div>
                                <h3>Download your report</h3>

                                <p>
                                    Save the selected date's business report as a PDF.
                                </p>
                            </div>

                            <button
                                className="btn btn-gold"
                                type="button"
                                onClick={downloadReport}
                                disabled={busy}
                            >

                                {busy ? (
                                    <RefreshCw
                                        size={17}
                                        className="spin"
                                    />
                                ) : (
                                    <Download size={17} />
                                )}

                                {busy
                                    ? "Generating PDF..."
                                    : "Download PDF Report"
                                }

                            </button>

                        </div>

                    </>

                ) : (

                    <div className="empty-state">
                        Unable to load report information.
                    </div>

                )}

            </div>

        </>
    );
}