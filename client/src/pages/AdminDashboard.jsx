import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const fetchComplaints = async () => {
    try {
      const res = await API.get("/complaints");
      setComplaints(res.data.complaints);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleUpdate = async (
    id,
    status,
    priority,
    investigationNotes = "",
    closureRemarks = ""
  ) => {
    try {
      await API.put(`/complaints/${id}`, {
        status,
        priority,
        investigationNotes,
        closureRemarks,
      });
      setMessage("Complaint updated successfully");
      fetchComplaints();
    } catch (error) {
      setMessage(error.response?.data?.message || "Update failed");
    }
  };

  const handleFieldChange = (id, field, value) => {
    setComplaints((prev) =>
      prev.map((complaint) =>
        complaint._id === id ? { ...complaint, [field]: value } : complaint
      )
    );
  };

  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === "Pending").length;
  const review = complaints.filter((c) => c.status === "Under Review").length;
  const resolved = complaints.filter((c) => c.status === "Resolved").length;

  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      c.trackingId.toLowerCase().includes(search.toLowerCase()) ||
      c.type.toLowerCase().includes(search.toLowerCase()) ||
      c.location.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || c.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="form-card">
        <h2>Loading admin dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="form-card">
      <h2>Admin Dashboard</h2>

      <p className="help-text">
        Review complaints and update their status, priority, notes, and remarks.
      </p>

      {message && <div className="success-message">{message}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{total}</h3>
          <p>Total Complaints</p>
        </div>

        <div className="stat-card">
          <h3>{pending}</h3>
          <p>Pending</p>
        </div>

        <div className="stat-card">
          <h3>{review}</h3>
          <p>Under Review</p>
        </div>

        <div className="stat-card">
          <h3>{resolved}</h3>
          <p>Resolved</p>
        </div>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by ID, type, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Under Review">Under Review</option>
          <option value="Resolved">Resolved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {filteredComplaints.length === 0 ? (
        <div className="info-box">
          <p>No complaints found.</p>
        </div>
      ) : (
        filteredComplaints.map((complaint) => (
          <div className="complaint-card" key={complaint._id}>
            <p><strong>Tracking ID:</strong> {complaint.trackingId}</p>

            <p>
              <strong>Date:</strong>{" "}
              {new Date(complaint.incidentDate).toLocaleString()}
            </p>

            <p>
              <strong>User:</strong>{" "}
              {typeof complaint.user === "string"
                ? complaint.user
                : complaint.user?.name}
            </p>

            <p><strong>Type:</strong> {complaint.type}</p>
            <p><strong>Location:</strong> {complaint.location}</p>

            {complaint.latitude && complaint.longitude && (
              <p>
                <strong>Map:</strong>{" "}
                <a
                  href={`https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="map-link"
                >
                  Open in Maps
                </a>
              </p>
            )}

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

            <label>Investigation Notes</label>
            <textarea
              placeholder="Write investigation notes..."
              value={complaint.investigationNotes || ""}
              onChange={(e) =>
                handleFieldChange(
                  complaint._id,
                  "investigationNotes",
                  e.target.value
                )
              }
            />

            <label>Closure Remarks</label>
            <textarea
              placeholder="Write closure remarks..."
              value={complaint.closureRemarks || ""}
              onChange={(e) =>
                handleFieldChange(
                  complaint._id,
                  "closureRemarks",
                  e.target.value
                )
              }
            />

            <div className="admin-btn-group">
              <button
                className="secondary-btn"
                onClick={() =>
                  handleUpdate(
                    complaint._id,
                    "Under Review",
                    complaint.priority,
                    complaint.investigationNotes,
                    complaint.closureRemarks
                  )
                }
              >
                Mark Under Review
              </button>

              <button
                className="secondary-btn"
                onClick={() =>
                  handleUpdate(
                    complaint._id,
                    "Resolved",
                    complaint.priority,
                    complaint.investigationNotes,
                    complaint.closureRemarks
                  )
                }
              >
                Mark Resolved
              </button>

              <button
                className="secondary-btn"
                onClick={() =>
                  handleUpdate(
                    complaint._id,
                    complaint.status,
                    "High",
                    complaint.investigationNotes,
                    complaint.closureRemarks
                  )
                }
              >
                Set High Priority
              </button>

              <button
                className="secondary-btn"
                onClick={() => navigate(`/complaint-messages/${complaint._id}`)}
              >
                Open Messages
              </button>

              <button
                className="secondary-btn"
                onClick={() =>
                  handleUpdate(
                    complaint._id,
                    complaint.status,
                    complaint.priority,
                    complaint.investigationNotes,
                    complaint.closureRemarks
                  )
                }
              >
                Save Notes / Remarks
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminDashboard;