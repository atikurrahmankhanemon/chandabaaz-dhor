import React from "react";
import { useNavigate } from "react-router-dom";
import img1 from "../assets/img1.jpg";
import img2 from "../assets/img2.jpg";
import img3 from "../assets/img3.jpg";
import img4 from "../assets/img4.jpg";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="premium-home">
      <section className="hero-card">
        <div className="hero-text">
          <p className="hero-tag">Safe • Simple • Secure</p>
          <h1>Report Extortion With Confidence</h1>
          <p className="hero-subtext">
            A clear and secure platform to submit complaints, stay anonymous,
            and track case progress without confusion.
          </p>

          <div className="home-actions">
            <button
              className="primary-btn"
              onClick={() => navigate("/submit")}
            >
              Submit Complaint
            </button>

            <button
              className="secondary-btn"
              onClick={() => navigate("/track")}
            >
              Track Complaint
            </button>
          </div>
        </div>

        <div className="hero-side">
          <div className="hero-badge-card">
            <h3>Why use this system?</h3>
            <ul>
              <li>Anonymous complaint option</li>
              <li>Easy complaint tracking</li>
              <li>Simple design for all ages</li>
              <li>Secure admin review process</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="feature-grid">
        <div className="feature-card">
          <div className="feature-icon">1</div>
          <h3>Submit Easily</h3>
          <p>
            Fill out a simple complaint form with clear fields and large text.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">2</div>
          <h3>Get Tracking ID</h3>
          <p>
            Every complaint gets a tracking ID so you can check updates later.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">3</div>
          <h3>Track Progress</h3>
          <p>
            Enter the tracking ID anytime to see current complaint status.
          </p>
        </div>
      </section>

      <section className="trust-section">
        <div className="info-box premium-info">
          <h3>Your safety matters</h3>
          <p>
            You can submit complaints anonymously, and the system is designed to
            keep the process simple, respectful, and secure.
          </p>
        </div>
      </section>

      <section className="bottom-image-gallery">
        <img src={img1} alt="Community safety" />
        <img src={img2} alt="Complaint support" />
        <img src={img3} alt="Reporting process" />
        <img src={img4} alt="Secure tracking" />
      </section>
    </div>
  );
}

export default Home;