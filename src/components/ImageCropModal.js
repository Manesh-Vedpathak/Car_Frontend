import React, { useEffect, useRef, useState } from "react";
import {
  X,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Check,
  LoaderCircle
} from "lucide-react";

import "../ImageCropModal.css";

const PREVIEW_SIZE = 320;
const OUTPUT_SIZE = 512;

export default function ImageCropModal({
  image,
  onCancel,
  onCrop
}) {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const dragRef = useRef(null);

  const [loaded, setLoaded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load selected image.
  useEffect(() => {
    let active = true;
    const img = new Image();

    img.onload = () => {
      if (!active) return;

      imageRef.current = img;
      setLoaded(true);
    };

    img.onerror = () => {
      if (active) {
        setError("Unable to load this image. Please try another image.");
      }
    };

    img.src = image;

    return () => {
      active = false;
      img.onload = null;
      img.onerror = null;
    };
  }, [image]);

  // Draw the cropped image on canvas.
  const drawImage = (ctx, size) => {
    const img = imageRef.current;

    if (!img) return;

    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = "#0a0c10";
    ctx.fillRect(0, 0, size, size);

    const factor = size / PREVIEW_SIZE;

    const angle = ((rotation % 360) + 360) % 360;
    const sideways = angle === 90 || angle === 270;

    const displayWidth = sideways ? img.height : img.width;
    const displayHeight = sideways ? img.width : img.height;

    const baseScale = Math.max(
      size / displayWidth,
      size / displayHeight
    );

    const scale = baseScale * zoom;

    ctx.save();

    ctx.translate(
      size / 2 + offset.x * factor,
      size / 2 + offset.y * factor
    );

    ctx.rotate((rotation * Math.PI) / 180);

    ctx.scale(scale, scale);

    ctx.drawImage(
      img,
      -img.width / 2,
      -img.height / 2,
      img.width,
      img.height
    );

    ctx.restore();
  };

  // Update preview whenever crop settings change.
  useEffect(() => {
    if (!loaded || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    drawImage(ctx, PREVIEW_SIZE);
  }, [loaded, zoom, rotation, offset]);

  // Start dragging.
  const handlePointerDown = (event) => {
    event.preventDefault();

    event.currentTarget.setPointerCapture(event.pointerId);

    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y
    };
  };

  // Move image inside crop area.
  const handlePointerMove = (event) => {
    if (!dragRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();

    const scaleX = PREVIEW_SIZE / rect.width;
    const scaleY = PREVIEW_SIZE / rect.height;

    const deltaX =
      (event.clientX - dragRef.current.startX) * scaleX;

    const deltaY =
      (event.clientY - dragRef.current.startY) * scaleY;

    setOffset({
      x: dragRef.current.offsetX + deltaX,
      y: dragRef.current.offsetY + deltaY
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  // Zoom controls.
  const zoomIn = () => {
    setZoom((previous) => Math.min(3, previous + 0.1));
  };

  const zoomOut = () => {
    setZoom((previous) => Math.max(1, previous - 0.1));
  };

  // Rotation controls.
  const rotateLeft = () => {
    setRotation((previous) => (previous - 90 + 360) % 360);
    setOffset({ x: 0, y: 0 });
  };

  const rotateRight = () => {
    setRotation((previous) => (previous + 90) % 360);
    setOffset({ x: 0, y: 0 });
  };

  // Reset all crop settings.
  const resetCrop = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    setError("");
  };

  // Export cropped image as JPG.
  const handleSave = () => {
    if (!loaded || saving || !imageRef.current) return;

    setSaving(true);
    setError("");

    try {
      const outputCanvas = document.createElement("canvas");

      outputCanvas.width = OUTPUT_SIZE;
      outputCanvas.height = OUTPUT_SIZE;

      const ctx = outputCanvas.getContext("2d");

      if (!ctx) {
        throw new Error("Unable to create image canvas.");
      }

      drawImage(ctx, OUTPUT_SIZE);

      outputCanvas.toBlob(
        async (blob) => {
          if (!blob) {
            setError("Unable to crop image. Please try again.");
            setSaving(false);
            return;
          }

          const croppedFile = new File(
            [blob],
            "velora-profile.jpg",
            {
              type: "image/jpeg",
              lastModified: Date.now()
            }
          );

          try {
            await onCrop(croppedFile);
          } catch (err) {
            setError("Unable to save cropped image.");
          } finally {
            setSaving(false);
          }
        },
        "image/jpeg",
        0.92
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setSaving(false);
    }
  };

  return (
    <div
      className="image-crop-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onCancel();
        }
      }}
    >
      <div
        className="image-crop-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-modal-title"
      >
        {/* HEADER */}

        <div className="image-crop-header">
          <div>
            <h2 id="crop-modal-title">Adjust your photo</h2>
            <p>
              Position your photo and adjust the crop.
            </p>
          </div>

          <button
            type="button"
            className="image-crop-close"
            onClick={onCancel}
            disabled={saving}
            aria-label="Close crop editor"
          >
            <X size={19} />
          </button>
        </div>

        {/* IMAGE CROP AREA */}

        <div className="image-crop-area">
          {loaded ? (
            <canvas
              ref={canvasRef}
              width={PREVIEW_SIZE}
              height={PREVIEW_SIZE}
              className="image-crop-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
          ) : (
            <div className="image-crop-loading">
              {error || "Loading your photo..."}
            </div>
          )}
        </div>

        <p className="crop-instruction">
          Drag your photo to adjust its position.
        </p>

        {/* ERROR */}

        {error && loaded && (
          <div className="image-crop-error">
            {error}
          </div>
        )}

        {/* ZOOM CONTROLS */}

        <div className="image-crop-controls">
          <div className="crop-control-group">
            <ZoomOut size={17} />

            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(event) =>
                setZoom(Number(event.target.value))
              }
              disabled={!loaded || saving}
              aria-label="Zoom image"
            />

            <ZoomIn size={17} />
          </div>

          <div className="crop-rotation-buttons">
            <button
              type="button"
              onClick={zoomOut}
              disabled={!loaded || zoom <= 1 || saving}
            >
              Zoom out
            </button>

            <button
              type="button"
              onClick={zoomIn}
              disabled={!loaded || zoom >= 3 || saving}
            >
              Zoom in
            </button>

            <button
              type="button"
              onClick={rotateLeft}
              disabled={!loaded || saving}
            >
              <RotateCcw size={13} />
              Rotate left
            </button>

            <button
              type="button"
              onClick={rotateRight}
              disabled={!loaded || saving}
            >
              <RotateCw size={13} />
              Rotate right
            </button>

            <button
              type="button"
              onClick={resetCrop}
              disabled={!loaded || saving}
            >
              Reset
            </button>
          </div>
        </div>

        {/* FOOTER */}

        <div className="image-crop-footer">
          <button
            type="button"
            className="image-crop-cancel"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="button"
            className="image-crop-confirm"
            onClick={handleSave}
            disabled={!loaded || saving}
          >
            {saving ? (
              <>
                <LoaderCircle
                  size={16}
                  className="spin"
                />
                Saving...
              </>
            ) : (
              <>
                <Check size={16} />
                Crop & Save
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}