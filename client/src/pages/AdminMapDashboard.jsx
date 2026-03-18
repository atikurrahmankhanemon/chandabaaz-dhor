import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import API from "../services/api";

function AdminMapDashboard() {
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await API.get("/complaints");
        setComplaints(res.data.complaints);
      } catch (err) {
        console.error(err);
      }
    };

    fetchComplaints();
  }, []);

  const validComplaints = complaints.filter(
    (c) => c.latitude && c.longitude
  );

  return (
    <div className="form-card">
      <h2>Complaint Map Dashboard</h2>

      <MapContainer
        center={[23.8103, 90.4125]} // Dhaka default
        zoom={12}
        style={{ height: "500px", width: "100%", borderRadius: "12px" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validComplaints.map((complaint) => (
          <Marker
            key={complaint._id}
            position={[complaint.latitude, complaint.longitude]}
          >
            <Popup>
              <strong>ID:</strong> {complaint.trackingId} <br />
              <strong>Type:</strong> {complaint.type} <br />
              <strong>Status:</strong> {complaint.status} <br />
              <strong>Location:</strong> {complaint.location} <br />
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default AdminMapDashboard;