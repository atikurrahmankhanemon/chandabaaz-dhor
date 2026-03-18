import React, { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate, useParams } from "react-router-dom";

function EditComplaint() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    type: "",
    location: "",
    incidentDate: "",
    description: "",
    anonymous: false,
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const res = await API.get("/complaints/my");
        const complaint = res.data.complaints.find((c) => c._id === id);

        if (!complaint) {
          setMessage("Complaint not found");
          return;
        }

        setFormData({
          type: complaint.type || "",
          location: complaint.location || "",
          incidentDate: complaint.incidentDate
            ? complaint.incidentDate.split("T")[0]
            : "",
          description: complaint.description || "",
          anonymous: complaint.anonymous || false,
        });
      } catch (error) {
        setMessage(error.response?.data?.message || "Failed to load complaint");
      }
    };

    fetchComplaint();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.put(`/complaints/edit/${id}`, formData);
      alert("Complaint updated successfully");
      navigate("/my-complaints");
    } catch (error) {
      setMessage(error.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="form-card">
      <h2>Edit Complaint</h2>

      {message && <div className="error-message">{message}</div>}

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
          Save Changes
        </button>
      </form>
    </div>
  );
}

export default EditComplaint;