import React, { useState } from "react";
import API from "../services/api";
import LocationPicker from "../components/LocationPicker";

function SubmitComplaint() {
  const [formData, setFormData] = useState({
    type: "",
    location: "",
    incidentDate: "",
    description: "",
    anonymous: false,
    latitude: null,
    longitude: null,
  });

  const [mapPosition, setMapPosition] = useState(null);
  const [evidence, setEvidence] = useState(null);
  const [trackingId, setTrackingId] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleFileChange = (e) => {
    setEvidence(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const submitData = new FormData();
      submitData.append("type", formData.type);
      submitData.append("location", formData.location);
      submitData.append("incidentDate", formData.incidentDate);
      submitData.append("description", formData.description);
      submitData.append("anonymous", formData.anonymous);

      if (mapPosition) {
        submitData.append("latitude", mapPosition[0]);
        submitData.append("longitude", mapPosition[1]);
      }

      if (evidence) {
        submitData.append("evidence", evidence);
      }

      const res = await API.post("/complaints", submitData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setTrackingId(res.data.complaint.trackingId);
      setSuccessMessage("Complaint submitted successfully.");

      setFormData({
        type: "",
        location: "",
        incidentDate: "",
        description: "",
        anonymous: false,
        latitude: null,
        longitude: null,
      });
      setMapPosition(null);
      setEvidence(null);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Error submitting complaint"
      );
    }
  };

  return (
    <div className="form-card">
      <h2>Submit Complaint</h2>
      <p className="help-text">
        Fill in the information below. You can stay anonymous and add one evidence file.
      </p>

      <form onSubmit={handleSubmit}>
        <label>Complaint Type</label>
        <input
          type="text"
          name="type"
          value={formData.type}
          onChange={handleChange}
        />

        <label>Location</label>
        <input
          type="text"
          name="location"
          value={formData.location}
          onChange={handleChange}
        />

        <label>Select Location on Map</label>
        <LocationPicker
          position={mapPosition}
          setPosition={setMapPosition}
        />

        {mapPosition && (
          <p style={{ marginTop: "8px" }}>
            Selected: {mapPosition[0].toFixed(5)}, {mapPosition[1].toFixed(5)}
          </p>
        )}

        <label>Incident Date</label>
        <input
          type="date"
          name="incidentDate"
          value={formData.incidentDate}
          onChange={handleChange}
        />

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
        />

        <label>Evidence File (JPG, PNG, PDF)</label>
        <input
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          onChange={handleFileChange}
        />

        <label>
          <input
            type="checkbox"
            name="anonymous"
            checked={formData.anonymous}
            onChange={handleChange}
            style={{ width: "auto", marginRight: "10px" }}
          />
          Submit anonymously
        </label>

        <button type="submit" className="primary-btn">
          Submit Complaint
        </button>
      </form>

      {successMessage && <div className="success-message">{successMessage}</div>}
      {errorMessage && <div className="error-message">{errorMessage}</div>}

      {trackingId && (
        <div className="info-box">
          <h3>Complaint Submitted Successfully</h3>
          <p><strong>Your Tracking ID:</strong></p>

          <div className="tracking-box">
            <span>{trackingId}</span>
            <button
              type="button"
              className="copy-btn"
              onClick={() => {
                navigator.clipboard.writeText(trackingId);
                setSuccessMessage("Tracking ID copied.");
              }}
            >
              Copy
            </button>
          </div>

          <p>Please save this ID to track your complaint later.</p>
        </div>
      )}
    </div>
  );
}

export default SubmitComplaint;