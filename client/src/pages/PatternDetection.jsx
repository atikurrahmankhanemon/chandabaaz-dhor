import React, { useEffect, useState } from "react";
import API from "../services/api";

function PatternDetection() {
  const [patterns, setPatterns] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatterns = async () => {
      try {
        const res = await API.get("/complaints/patterns/summary");
        setPatterns(res.data.patterns);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load pattern data");
      } finally {
        setLoading(false);
      }
    };

    fetchPatterns();
  }, []);

  if (loading) {
    return (
      <div className="form-card">
        <h2>Loading pattern detection...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="form-card">
        <h2>Pattern Detection</h2>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="form-card">
      <h2>Pattern Detection Dashboard</h2>
      <p className="help-text">
        This view helps identify common complaint locations, frequent complaint types,
        and high-priority hotspot areas.
      </p>

      <div className="pattern-grid">
        <div className="pattern-card">
          <h3>Top Complaint Locations</h3>
          {patterns?.byLocation?.length > 0 ? (
            patterns.byLocation.map((item, index) => (
              <div className="pattern-row" key={index}>
                <span>{item._id || "Unknown Location"}</span>
                <strong>{item.count}</strong>
              </div>
            ))
          ) : (
            <p>No data available.</p>
          )}
        </div>

        <div className="pattern-card">
          <h3>Top Complaint Types</h3>
          {patterns?.byType?.length > 0 ? (
            patterns.byType.map((item, index) => (
              <div className="pattern-row" key={index}>
                <span>{item._id || "Unknown Type"}</span>
                <strong>{item.count}</strong>
              </div>
            ))
          ) : (
            <p>No data available.</p>
          )}
        </div>

        <div className="pattern-card">
          <h3>High Priority Areas</h3>
          {patterns?.highPriorityAreas?.length > 0 ? (
            patterns.highPriorityAreas.map((item, index) => (
              <div className="pattern-row" key={index}>
                <span>{item._id || "Unknown Area"}</span>
                <strong>{item.count}</strong>
              </div>
            ))
          ) : (
            <p>No data available.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default PatternDetection;