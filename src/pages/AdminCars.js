import React, { useEffect, useState } from "react";

import {
    Plus,
    Edit2,
    X,
    Save,
    Upload,
    Image,
    Power,
    Trash2
} from "lucide-react";

import API, { errorMessage } from "../api";

import {
    PageHeading,
    Loading,
    Empty,
    Alert,
    money
} from "../components/UI";

const blank = {
    name: "",
    company: "",
    seats: 5,
    ac: true,
    fuelType: "Petrol",
    transmission: "Manual",
    pricePerDay: "",
    imageUrl: "",
    description: "",
    active: true
};

export default function AdminCars() {

    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);

    const [form, setForm] = useState(blank);
    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [busy, setBusy] = useState(false);
    const [busyCarId, setBusyCarId] = useState(null);

    // LOAD ALL CARS
    const load = async () => {
        try {
            const response = await API.get("/admin/cars");

            setCars(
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
        load();
    }, []);

    // ADD / EDIT FORM
    const start = (car = null) => {

        setEditing(car ? car.id : "new");

        setForm(
            car
                ? {
                    ...car,
                    pricePerDay: String(car.pricePerDay)
                }
                : { ...blank }
        );

        setImageFile(null);
        setPreview(car?.imageUrl || "");

        setError("");
        setSuccess("");
    };

    const closeForm = () => {

        if (preview.startsWith("blob:")) {
            URL.revokeObjectURL(preview);
        }

        setEditing(null);
        setImageFile(null);
        setPreview("");
    };

    const change = (e) => {

        const { name, value, type, checked } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    // IMAGE UPLOAD
    const handleImage = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select a JPG, PNG or WEBP image.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB.");
            e.target.value = "";
            return;
        }

        if (preview.startsWith("blob:")) {
            URL.revokeObjectURL(preview);
        }

        setImageFile(file);
        setPreview(URL.createObjectURL(file));
        setError("");
    };

    // SAVE CAR
    const submit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (editing === "new" && !imageFile) {
            setError("Please select a car image.");
            return;
        }

        setBusy(true);

        try {

            const payload = {
                ...form,
                seats: Number(form.seats),
                pricePerDay: Number(form.pricePerDay)
            };

            const formData = new FormData();

            formData.append(
                "car",
                new Blob(
                    [JSON.stringify(payload)],
                    { type: "application/json" }
                )
            );

            if (imageFile) {
                formData.append("image", imageFile);
            }

            if (editing === "new") {

                await API.post("/admin/cars", formData);
                setSuccess("Car added successfully!");

            } else {

                await API.put(
                    `/admin/cars/${editing}`,
                    formData
                );

                setSuccess("Car updated successfully!");
            }

            closeForm();
            setLoading(true);
            await load();

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            setBusy(false);
        }
    };

    // ACTIVATE / DEACTIVATE
    const toggleAvailability = async (car) => {

        const nextActive = !car.active;

        const message = nextActive
            ? `Make ${car.company} ${car.name} available to customers?`
            : `Deactivate ${car.company} ${car.name}? Customers will not be able to book this car.`;

        if (!window.confirm(message)) return;

        setBusyCarId(car.id);
        setError("");
        setSuccess("");

        try {

            await API.patch(
                `/admin/cars/${car.id}/availability`,
                null,
                {
                    params: { active: nextActive }
                }
            );

            setSuccess(
                nextActive
                    ? `${car.company} ${car.name} is now available.`
                    : `${car.company} ${car.name} is now unavailable.`
            );

            await load();

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            setBusyCarId(null);
        }
    };

    // PERMANENT DELETE
    const removeCar = async (car) => {

        const confirmed = window.confirm(
            `Permanently delete ${car.company} ${car.name} (Car ID: ${car.id})?\n\nThis action cannot be undone. Cars with booking history cannot be deleted.`
        );

        if (!confirmed) return;

        setBusyCarId(car.id);
        setError("");
        setSuccess("");

        try {

            await API.delete(`/admin/cars/${car.id}`);

            setSuccess(
                `${car.company} ${car.name} was permanently deleted.`
            );

            await load();

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            setBusyCarId(null);
        }
    };

    return (
        <>
            <PageHeading
                eyebrow="FLEET MANAGEMENT"
                title="Manage your cars."
                description="Add vehicles, upload photographs and control vehicle availability."
                action={
                    <button
                        className="btn btn-gold"
                        onClick={() => start()}
                    >
                        <Plus size={17} />
                        Add a car
                    </button>
                }
            />

            <Alert>{error}</Alert>
            <Alert type="success">{success}</Alert>

            {/* ADD / EDIT FORM */}
            {editing !== null && (

                <div className="panel editor-panel">

                    <div className="panel-heading spread">

                        <div>
                            <h3>
                                {editing === "new"
                                    ? "Add a vehicle"
                                    : "Edit vehicle"}
                            </h3>

                            <p>
                                Enter vehicle details and upload an image.
                            </p>
                        </div>

                        <button
                            className="icon-button"
                            onClick={closeForm}
                            type="button"
                        >
                            <X />
                        </button>

                    </div>

                    <form
                        className="profile-form"
                        onSubmit={submit}
                    >

                        <label>
                            Car name
                            <input
                                name="name"
                                required
                                value={form.name}
                                onChange={change}
                            />
                        </label>

                        <label>
                            Company
                            <input
                                name="company"
                                required
                                value={form.company}
                                onChange={change}
                            />
                        </label>

                        <label>
                            Seats
                            <input
                                name="seats"
                                type="number"
                                min="1"
                                required
                                value={form.seats}
                                onChange={change}
                            />
                        </label>

                        <label>
                            Fuel type
                            <select
                                name="fuelType"
                                value={form.fuelType}
                                onChange={change}
                            >
                                <option>Petrol</option>
                                <option>Diesel</option>
                                <option>CNG</option>
                                <option>Electric</option>
                                <option>Hybrid</option>
                            </select>
                        </label>

                        <label>
                            Transmission
                            <select
                                name="transmission"
                                value={form.transmission}
                                onChange={change}
                            >
                                <option>Manual</option>
                                <option>Automatic</option>
                            </select>
                        </label>

                        <label>
                            Daily price (₹)
                            <input
                                name="pricePerDay"
                                type="number"
                                min="1"
                                required
                                value={form.pricePerDay}
                                onChange={change}
                            />
                        </label>

                        {/* IMAGE UPLOAD */}
                        <div className="full-field image-upload-section">

                            <label>
                                <Image size={17} />
                                Upload car image
                            </label>

                            <label className="upload-box">
                                <Upload size={28} />
                                <b>Click to select car image</b>
                                <span>
                                    JPG, PNG or WEBP · Maximum 5 MB
                                </span>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImage}
                                    hidden
                                />
                            </label>

                            {preview && (
                                <div className="image-preview">

                                    <img
                                        src={preview}
                                        alt="Car preview"
                                    />

                                    <div>
                                        <b>Image preview</b>
                                        <span>
                                            {imageFile
                                                ? imageFile.name
                                                : "Previously uploaded image"}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        className="icon-button danger-icon"
                                        onClick={() => {
                                            if (preview.startsWith("blob:")) {
                                                URL.revokeObjectURL(preview);
                                            }

                                            setImageFile(null);
                                            setPreview("");
                                        }}
                                    >
                                        <X size={16} />
                                    </button>

                                </div>
                            )}
                        </div>

                        <label className="checkbox-field">
                            <input
                                name="ac"
                                type="checkbox"
                                checked={!!form.ac}
                                onChange={change}
                            />
                            Air conditioning
                        </label>

                        <label className="full-field">
                            Description
                            <textarea
                                name="description"
                                rows="3"
                                value={form.description || ""}
                                onChange={change}
                            />
                        </label>

                        <div className="full-field">
                            <button
                                className="btn btn-gold"
                                disabled={busy}
                            >
                                <Save size={16} />
                                {busy ? "Saving..." : "Save vehicle"}
                            </button>
                        </div>

                    </form>
                </div>
            )}

            {/* CAR LIST */}
            {loading ? (

                <Loading />

            ) : cars.length ? (

                <div className="panel table-panel">

                    <div className="table-scroll">

                        <table>

                            <thead>
                                <tr>
                                    <th>Vehicle</th>
                                    <th>Specs</th>
                                    <th>Daily rate</th>
                                    <th>Availability</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {cars.map(car => (

                                    <tr key={car.id}>

                                        <td>
                                            <div className="car-cell">

                                                <img
                                                    src={car.imageUrl}
                                                    alt={car.name}
                                                />

                                                <span>
                                                    <b>
                                                        {car.company} {car.name}
                                                    </b>
                                                    <small>#{car.id}</small>
                                                </span>

                                            </div>
                                        </td>

                                        <td>
                                            {car.seats} seats · {car.fuelType} · {car.transmission}
                                        </td>

                                        <td>
                                            {money(car.pricePerDay)}
                                        </td>

                                        <td>
                                            <span
                                                className={`status ${
                                                    car.active
                                                        ? "status-approved"
                                                        : "status-rejected"
                                                }`}
                                            >
                                                {car.active ? "ACTIVE" : "INACTIVE"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="action-row">

                                                {/* EDIT */}
                                                <button
                                                    className="icon-button"
                                                    onClick={() => start(car)}
                                                    title="Edit car"
                                                    disabled={busyCarId === car.id}
                                                >
                                                    <Edit2 size={16} />
                                                </button>

                                                {/* ACTIVATE / DEACTIVATE */}
                                                <button
                                                    className={`btn btn-small ${
                                                        car.active
                                                            ? "btn-outline"
                                                            : "btn-gold"
                                                    }`}
                                                    disabled={busyCarId === car.id}
                                                    onClick={() =>
                                                        toggleAvailability(car)
                                                    }
                                                    title={
                                                        car.active
                                                            ? "Deactivate car"
                                                            : "Activate car"
                                                    }
                                                >
                                                    <Power size={14} />

                                                    {busyCarId === car.id
                                                        ? "Updating..."
                                                        : car.active
                                                            ? "Deactivate"
                                                            : "Activate"
                                                    }
                                                </button>

                                                {/* PERMANENT DELETE */}
                                                <button
                                                    className="icon-button danger-icon"
                                                    disabled={busyCarId === car.id}
                                                    onClick={() => removeCar(car)}
                                                    title="Permanently delete car"
                                                    aria-label={`Delete ${car.company} ${car.name}`}
                                                >
                                                    <Trash2 size={16} />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                </div>

            ) : (

                <Empty
                    title="Your fleet is empty"
                    text="Add your first car to manage your fleet."
                />
            )}
        </>
    );
}