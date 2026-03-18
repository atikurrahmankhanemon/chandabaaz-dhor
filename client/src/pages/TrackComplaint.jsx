import React, { useState } from "react";
import API from "../services/api";

function TrackComplaint() {
  const [trackingId, setTrackingId] = useState("");
  const [complaint, setComplaint] = useState(null);

  const handleSearch = async () => {
    if (!trackingId.trim()) {
      alert("Please enter a tracking ID");
      return;
    }

    try {
      const res = await API.get(`/complaints/track/${trackingId}`);
      setComplaint(res.data.complaint);
    } catch (error) {
      alert(error.response?.data?.message || "Complaint not found");
      setComplaint(null);
    }
  };

  return (
    <div className="form-card">
      <h2>Track Complaint</h2>
      <p className="help-text">
        Enter your tracking ID below to check the complaint status.
      </p>

      <label>Tracking ID</label>
      <input
        type="text"
        placeholder="Enter Tracking ID"
        value={trackingId}
        onChange={(e) => setTrackingId(e.target.value)}
      />

      <button className="primary-btn" onClick={handleSearch}>
        Search
      </button>

      {complaint && (
        <div className="complaint-card" style={{ marginTop: "20px" }}>
          
          <p><strong>Tracking ID:</strong> {complaint.trackingId}</p>

          {/* ✅ NEW DATE LINE */}
          <p>
            <strong>Date:</strong>{" "}
            {new Date(complaint.incidentDate).toLocaleString()}
          </p>

          <p><strong>Type:</strong> {complaint.type}</p>
          <p><strong>Location:</strong> {complaint.location}</p>

          {/* STATUS */}
          <p>
            <strong>Status:</strong>{" "}
            <span
              className={`status-badge ${
                complaint.status === "Pending"
                  ? "status-pending"
                  : complaint.status === "Under Review"
                  ? "status-review"
                  : complaint.status === "Resolved"
                  ? "status-resolved"
                  : "status-rejected"
              }`}
            >
              {complaint.status}
            </span>
          </p>

          {/* PRIORITY */}
          <p>
            <strong>Priority:</strong>{" "}
            <span
              className={`priority-badge ${
                complaint.priority === "High"
                  ? "priority-high"
                  : complaint.priority === "Medium"
                  ? "priority-medium"
                  : "priority-low"
              }`}
            >
              {complaint.priority}
            </span>
          </p>

          <p><strong>Description:</strong> {complaint.description}</p>

          <p>
            <strong>User:</strong>{" "}
            {typeof complaint.user === "string"
              ? complaint.user
              : complaint.user?.name}
          </p>

        </div>
      )}
    </div>
  );
}

export default TrackComplaint;