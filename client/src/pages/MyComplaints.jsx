import React, { useEffect, useState } from "react";
import API from "../services/api";

function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await API.get("/complaints/my");
        setComplaints(res.data.complaints);
      } catch (error) {
        alert(error.response?.data?.message || "Failed to load complaints");
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  if (loading) {
    return (
      <div className="form-card">
        <h2>Loading complaints...</h2>
      </div>
    );
  }

  return (
    <div className="form-card">
      <h2>My Complaints</h2>
      <p className="help-text">
        Here you can see all the complaints you have submitted.
      </p>

      {complaints.length === 0 ? (
        <div className="info-box">
          <p>No complaints found yet.</p>
        </div>
      ) : (
        complaints.map((complaint) => (
          <div className="complaint-card" key={complaint._id}>
            <p><strong>Tracking ID:</strong> {complaint.trackingId}</p>
            <p><strong>Type:</strong> {complaint.type}</p>
            <p><strong>Location:</strong> {complaint.location}</p>

            <p>
              <strong>Date:</strong>{" "}
              {new Date(complaint.incidentDate).toLocaleString()}
            </p>

            <p><strong>Description:</strong> {complaint.description}</p>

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

            <p><strong>Anonymous:</strong> {complaint.anonymous ? "Yes" : "No"}</p>

            <div style={{ marginTop: "12px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {complaint.status === "Pending" && (
                <button
                  className="secondary-btn"
                  onClick={() => (window.location.href = `/edit-complaint/${complaint._id}`)}
                >
                  Edit Complaint
                </button>
              )}

              <button
                className="secondary-btn"
                onClick={() => (window.location.href = `/complaint-messages/${complaint._id}`)}
              >
                Open Messages
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default MyComplaints;