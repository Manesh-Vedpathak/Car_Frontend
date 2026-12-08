import React, { useEffect, useRef, useState } from "react";

import {
  Save,
  UserRound,
  Camera,
  Trash2,
  LoaderCircle
} from "lucide-react";

import API from "../api";
import { PageHeading, Loading, Alert } from "../components/UI";
import ImageCropModal from "../components/ImageCropModal";

// Convert backend image paths into full image URLs.
const getPhotoSrc = (photoUrl) => {
  if (!photoUrl) return "";

  if (
    photoUrl.startsWith("http://") ||
    photoUrl.startsWith("https://") ||
    photoUrl.startsWith("data:")
  ) {
    return photoUrl;
  }

  const baseURL = API.defaults.baseURL.replace(/\/api\/?$/, "");

  return `${baseURL}${photoUrl.startsWith("/") ? "" : "/"}${photoUrl}`;
};

export default function Profile() {
  const fileInputRef = useRef(null);
  const previewUrlRef = useRef(null);

  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [photoUrl, setPhotoUrl] = useState("");
  const [cropImage, setCropImage] = useState(null);

  const [uploading, setUploading] = useState(false);

  // LOAD PROFILE
  useEffect(() => {
    let active = true;

    API.get("/profile")
      .then(({ data }) => {
        if (!active) return;

        setForm(data);
        setPhotoUrl(data.photoUrl || "");
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load profile."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  // FORM INPUT CHANGE
  const change = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // SELECT PROFILE IMAGE
  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    setMessage("");
    setError("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const previewURL = URL.createObjectURL(file);

    previewUrlRef.current = previewURL;

    setCropImage(previewURL);
  };

  // UPLOAD CROPPED IMAGE
  const handleCrop = async (croppedFile) => {
    setUploading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("file", croppedFile);

      const { data } = await API.post(
        "/profile/photo",
        formData
      );

      setForm(data);
      setPhotoUrl(data.photoUrl || "");
      setCropImage(null);

      setMessage("Profile photo updated successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to upload profile photo."
      );
    } finally {
      setUploading(false);
    }
  };

  // REMOVE PROFILE PHOTO
  const removePhoto = async () => {
    if (!photoUrl || uploading) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove your profile photo?"
    );

    if (!confirmed) return;

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const { data } = await API.delete("/profile/photo");

      setForm(data);
      setPhotoUrl(data.photoUrl || "");

      setMessage("Profile photo removed successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to remove profile photo."
      );
    } finally {
      setUploading(false);
    }
  };

  // SAVE PERSONAL INFORMATION
  const submit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    try {
      const { data } = await API.put("/profile", {
        name: form.name,
        mobile: form.mobile,
        gender: form.gender,
        age: form.age ? Number(form.age) : null,
        address: form.address
      });

      setForm(data);
      setPhotoUrl(data.photoUrl || "");

      setMessage("Profile updated successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update profile."
      );
    }
  };

  if (loading) return <Loading />;

  const imageSrc = getPhotoSrc(photoUrl);

  return (
    <>
      <PageHeading
        eyebrow="ACCOUNT SETTINGS"
        title="My profile."
        description="Manage your personal information and profile photo."
      />

      <div className="panel profile-panel">

        {/* TOP PROFILE HEADER */}

        <div className="profile-header">

          {/* KEEP THIS CIRCULAR PROFILE IMAGE */}

          <div className="profile-large">

            {imageSrc ? (
              <img
                src={imageSrc}
                alt="Customer profile"
              />
            ) : (
              <UserRound size={32} />
            )}

          </div>

          <div className="profile-heading-info">

            <h3>{form.name || "Customer"}</h3>

            <p>{form.email}</p>

            <span className="profile-photo-status">
              <span className="profile-status-dot" />

              {photoUrl
                ? "Profile photo added"
                : "Default profile photo"}
            </span>

          </div>

        </div>

        {/* ALERT MESSAGES */}

        <Alert type="success">{message}</Alert>
        <Alert>{error}</Alert>

        {/* PERSONAL INFORMATION */}

        <div className="profile-form-heading">

          <h3>Personal information</h3>

          <p>Update your account details below.</p>

        </div>

        <form
          onSubmit={submit}
          className="profile-form"
        >

          {/* FULL NAME */}

          <label>
            Full name

            <input
              name="name"
              value={form.name || ""}
              onChange={change}
              placeholder="Enter your full name"
              required
            />
          </label>

          {/* EMAIL */}

          <label>
            Email address

            <input
              value={form.email || ""}
              disabled
            />
          </label>

          {/* MOBILE */}

          <label>
            Mobile number

            <input
              name="mobile"
              type="tel"
              value={form.mobile || ""}
              onChange={change}
              placeholder="Enter mobile number"
            />
          </label>

          {/* GENDER */}

          <label>
            Gender

            <select
              name="gender"
              value={form.gender || ""}
              onChange={change}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </label>

          {/* AGE */}

          <label>
            Age

            <input
              name="age"
              type="number"
              min="1"
              max="120"
              value={form.age ?? ""}
              onChange={change}
              placeholder="Enter your age"
            />
          </label>

          {/* PROFILE PHOTO CONTROLS BESIDE AGE */}

          <div className="profile-photo-field">

            <div className="profile-photo-controls">

              <div className="profile-photo-title">

                <Camera size={20} />

                <strong>Profile photograph</strong>

              </div>

              <span>
                {photoUrl
                  ? "Your profile photo is uploaded."
                  : "Upload a clear photo to personalize your account."}
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageSelect}
                hidden
                disabled={uploading}
              />

              <div className="profile-photo-buttons">

                <button
                  type="button"
                  className="btn btn-gold btn-small"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >

                  {uploading ? (
                    <LoaderCircle
                      size={15}
                      className="spin"
                    />
                  ) : (
                    <Camera size={15} />
                  )}

                  {photoUrl ? "Change photo" : "Upload photo"}

                </button>

                {photoUrl && (
                  <button
                    type="button"
                    className="btn btn-outline btn-small profile-remove-btn"
                    onClick={removePhoto}
                    disabled={uploading}
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>
                )}

              </div>

              <small className="profile-upload-hint">
                JPG, PNG or WebP · Maximum 5 MB
              </small>

            </div>

          </div>

          {/* ADDRESS */}

          <label className="full-field">
            Address

            <textarea
              name="address"
              rows="3"
              value={form.address || ""}
              onChange={change}
              placeholder="Enter your address"
            />
          </label>

          {/* SAVE BUTTON */}

          <div className="full-field profile-save-area">

            <button
              type="submit"
              className="btn btn-gold"
              disabled={uploading}
            >
              <Save size={17} />
              Save changes
            </button>

          </div>

        </form>

      </div>

      {/* IMAGE CROP MODAL */}

      {cropImage && (
        <ImageCropModal
          image={cropImage}
          onCancel={() => {
            if (!uploading) {
              setCropImage(null);
            }
          }}
          onCrop={handleCrop}
        />
      )}

    </>
  );
}