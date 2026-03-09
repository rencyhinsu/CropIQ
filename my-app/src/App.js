import React, { useState } from "react";
import "./App.css";
import { useTranslation } from "react-i18next";

function App() {
  const { i18n } = useTranslation(); // ✅ now i18n is available
  const [page, setPage] = useState("signin");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState(""); // store logged-in user's name

  const [formData, setFormData] = useState({
    location: "",
    farmSize: "",
    soilType: "",
    climate: "",
    budget: "",
    previousCrop: "",
    notes: "",
  });

  const [result, setResult] = useState(null);
  const [refreshList, setRefreshList] = useState(false);

  const EquipmentList = () => {
    const [equipmentList, setEquipmentList] = useState([]);

    React.useEffect(() => {
      const fetchEquipment = async () => {
        try {
          const res = await fetch("http://localhost:5000/equipment/list");
          const data = await res.json();
          setEquipmentList(data.equipment || []);
        } catch (err) {
          console.error(err);
        }
      };
      fetchEquipment();
    }, [refreshList]);

    if (!equipmentList.length) return <p>No equipment available.</p>;

    return (
      <div className="equipment-list">
        {equipmentList.map((eq) => (
          <div key={eq.id} className="equipment-card">
            <h4>
              {eq.equipmentName} ({eq.type})
            </h4>
            <p>Price: ₹{eq.price}</p>
            <p>Owner: {eq.ownerName}</p>
            <p>Contact: {eq.contact}</p>
          </div>
        ))}
      </div>
    );
  };

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);

  // Sample crop data
  const cropsData = [
    { name: "Wheat", icon: "🌾", yield: "3.5 - 4.2 tons/acre", growth: "4-6 months", price: "₹650-750/ton" },
    { name: "Rice", icon: "🌾", yield: "2.8 - 3.5 tons/acre", growth: "3-5 months", price: "₹400-500/ton" },
    { name: "Maize", icon: "🌽", yield: "4 - 5 tons/acre", growth: "3-4 months", price: "₹300-400/ton" },
    { name: "Soybean", icon: "🌱", yield: "2 - 3 tons/acre", growth: "3-4 months", price: "₹500-600/ton" },
  ];

  // Form change handler
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Search handler
  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.length > 0) {
      const filtered = cropsData.filter((crop) =>
        crop.name.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  };

  // Image upload handler
  const handleImageUpload = async (e) => {
    if (e.target.files.length === 0) return;

    const file = e.target.files[0];
    const formDataObj = new FormData();
    formDataObj.append("image", file);

    try {
      const res = await fetch("/upload-image", {
        method: "POST",
        body: formDataObj,
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Upload failed!");
        return;
      }

      alert("Image uploaded! Detecting crop...");

      setUploadedImage(data.imageUrl);
      const detectedCrop =
        data.crop || cropsData.find((c) => c.name.toLowerCase() === "wheat") || cropsData[0];
      setSelectedCrop(detectedCrop);
      setPage("cropDetails");
    } catch (err) {
      console.error(err);
      alert("Error uploading image. Try again.");
    }
  };

  // Signup
  const handleSignup = async (e) => {
    e.preventDefault();
    const name = e.target.name.value;
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const res = await fetch("/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Signup failed!");
        return;
      }

      alert(data.message);
      setPage("signin");
    } catch (err) {
      console.error(err);
      alert("Cannot connect to server. Please try again later.");
    }
  };

  // Signin
  const handleSignin = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const res = await fetch("/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.message || "Login failed!");
        return;
      }

      const data = await res.json();
      alert(data.message);
      setUserName(data.name);
      setIsAuthenticated(true);
      setPage("home");
    } catch (err) {
      console.error(err);
      alert("Cannot connect to server. Please try again later.");
    }
  };

  // Form submission (AI recommendation simulation)
  const handleSubmit = (e) => {
    e.preventDefault();
    setResult({
      crop: "Organic Wheat",
      confidence: "95%",
      yield: "3.5 - 4.2 tons/acre",
      growth: "4-6 months",
      investment: "₹800-1,200/acre",
      water: "Medium",
      benefits: ["High market value", "Sustainable farming", "Govt subsidies"],
      risks: ["Weather dependency", "Pest management"],
      price: "$650-750/ton",
    });
    setPage("result");
  };

  return (
    <div className="app">
      {/* NAVBAR */}
      {isAuthenticated && (
        <nav className="navbar">
          <h2 onClick={() => setPage("home")} className="logo">
            CropIQ
          </h2>

          <div className="nav-search" style={{ position: "relative" }}>
            <input
              type="text"
              placeholder="Search crop..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
            {searchResults.length > 0 && (
              <div className="search-dropdown">
                {searchResults.map((crop, index) => (
                  <div
                    key={index}
                    className="search-item"
                    onClick={() => {
                      setSelectedCrop(crop);
                      setPage("cropDetails");
                    }}
                  >
                    <span>
                      {crop.icon} {crop.name}
                    </span>
                    <span>
                      {crop.yield}, {crop.growth}, {crop.price} → View Details
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* 🌍 Language Switcher in Navbar */}
            <div className="lang-switcher">
              <button onClick={() => i18n.changeLanguage("en")}>🇬🇧 English</button>
              <button onClick={() => i18n.changeLanguage("hi")}>🇮🇳 हिंदी</button>
              <button onClick={() => i18n.changeLanguage("gu")}>🇮🇳 ગુજરાતી</button>
            </div>
          </div>

          <div className="nav-actions">
            <button onClick={() => setPage("connectFarmers")}>🤝 Connect Farmers</button>
            <label htmlFor="cameraInput" className="camera-btn">
              📷 Capture / Upload
            </label>
            <input
              type="file"
              id="cameraInput"
              accept="image/*"
              capture="environment"
              style={{ display: "none" }}
              onChange={handleImageUpload}
            />

            <button
              onClick={() => {
                setIsAuthenticated(false);
                setPage("signin");
              }}
            >
              Logout
            </button>
          </div>
        </nav>
      )}

      {/* SIGN IN */}
      {page === "signin" && !isAuthenticated && (
        <div className="auth">
          <h2>Sign In</h2>
          <form onSubmit={handleSignin}>
            <input type="email" name="email" placeholder="Email" required />
            <input type="password" name="password" placeholder="Password" required />
            <button type="submit" className="primary">
              Login
            </button>
          </form>
          <p>
            Don't have an account?{" "}
            <span onClick={() => setPage("signup")}>Sign Up</span>
          </p>
        </div>
      )}

      {/* SIGN UP */}
      {page === "signup" && !isAuthenticated && (
        <div className="auth">
          <h2>Create Account</h2>
          <form onSubmit={handleSignup}>
            <input type="text" name="name" placeholder="Full Name" required />
            <input type="email" name="email" placeholder="Email" required />
            <input type="password" name="password" placeholder="Password" required />
            <button type="submit" className="primary">
              Register
            </button>
          </form>
          <p>
            Already have an account?{" "}
            <span onClick={() => setPage("signin")}>Sign In</span>
          </p>
        </div>
      )}

      {/* HOME PAGE */}
      {page === "home" && isAuthenticated && (
        <div className="hero">
          <h1>
            Smart Crop <span>Recommendations</span>
          </h1>
          <p>
            Harness AI to get personalized crop recommendations based on soil, climate, and market
            conditions.
          </p>
          <div className="hero-buttons">
            <button className="primary" onClick={() => setPage("form")}>
              Get Crop Recommendations →
            </button>
            <button>Learn More</button>
          </div>
          <div className="stats">
            <div>
              <h3>98%</h3>
              <p>Accuracy Rate</p>
            </div>
            <div>
              <h3>45%</h3>
              <p>Avg Yield Increase</p>
            </div>
            <div>
              <h3>10K+</h3>
              <p>Farmers Helped</p>
            </div>
            <div>
              <h3>24/7</h3>
              <p>AI Support</p>
            </div>
          </div>
        </div>
      )}

      {/* FORM PAGE */}
      {page === "form" && isAuthenticated && (
        <form className="form" onSubmit={handleSubmit}>
          <h2>
            Get Your <span>Personalized</span> Recommendations
          </h2>
          <label>Location*</label>
          <input name="location" value={formData.location} onChange={handleChange} required />
          <label>Farm Size (acres)*</label>
          <input name="farmSize" value={formData.farmSize} onChange={handleChange} required />
          <label>Soil Type*</label>
          <select name="soilType" onChange={handleChange} required>
            <option>Silt</option>
            <option>Clay</option>
            <option>Sandy</option>
          </select>
          <label>Climate Type*</label>
          <select name="climate" onChange={handleChange} required>
            <option>Arid</option>
            <option>Tropical</option>
            <option>Temperate</option>
          </select>
          <label>Budget Range</label>
          <input name="budget" value={formData.budget} onChange={handleChange} />
          <label>Previous Crop</label>
          <input name="previousCrop" value={formData.previousCrop} onChange={handleChange} />
          <label>Additional Notes</label>
          <textarea name="notes" value={formData.notes} onChange={handleChange}></textarea>
          <button type="submit" className="primary">
            Analyze →
          </button>
        </form>
      )}

      {/* RESULT PAGE */}
      {page === "result" && result && isAuthenticated && (
        <div className="result-container">
          <h2>Your AI-Generated Crop Recommendation</h2>
          <div className="card">
            <h3>
              🌱 {result.crop} <span className="tag">Best Match</span>
            </h3>
            <p className="confidence">Confidence Score: {result.confidence}</p>
            <ul className="details-list">
              <li>
                <strong>Expected Yield:</strong> {result.yield}
              </li>
              <li>
                <strong>Growth Period:</strong> {result.growth}
              </li>
              <li>
                <strong>Investment:</strong> {result.investment}
              </li>
              <li>
                <strong>Water Need:</strong> {result.water}
              </li>
            </ul>
            <div className="info-section">
              <p>
                <strong>Benefits:</strong> {result.benefits.join(", ")}
              </p>
            </div>
            <div className="info-section risks">
              <p>
                <strong>Risks:</strong> {result.risks.join(", ")}
              </p>
            </div>
            <div className="market-price">Market Price: {result.price}</div>
          </div>
        </div>
      )}

      {/* CROP DETAILS PAGE */}
      {page === "cropDetails" && selectedCrop && isAuthenticated && (
        <div className="result-container">
          <h2>Crop Details: {selectedCrop.name}</h2>
          <div className="card">
            {uploadedImage && (
              <img
                src={uploadedImage}
                alt="Uploaded Crop"
                style={{
                  width: "100%",
                  maxHeight: "300px",
                  objectFit: "cover",
                  marginBottom: "10px",
                  borderRadius: "8px",
                }}
              />
            )}
            <h3>
              {selectedCrop.icon} {selectedCrop.name} <span className="tag">Info</span>
            </h3>
            <ul className="details-list">
              <li>
                <strong>Expected Yield:</strong> {selectedCrop.yield}
              </li>
              <li>
                <strong>Growth Period:</strong> {selectedCrop.growth}
              </li>
              <li>
                <strong>Market Price:</strong> {selectedCrop.price}
              </li>
            </ul>
            <button className="primary" onClick={() => setPage("home")}>
              ← Back to Home
            </button>
          </div>
        </div>
      )}

      {/* CONNECT FARMERS PAGE */}
      {page === "connectFarmers" && isAuthenticated && (
        <div className="connect-farmers">
          <h2>🤝 Connect Farmers - Rent or Sell Equipment</h2>

          {/* Add Equipment Form */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = {
                ownerName: userName,
                equipmentName: e.target.equipmentName.value,
                type: e.target.type.value,
                price: e.target.price.value,
                contact: e.target.contact.value,
              };

              try {
                const res = await fetch("http://localhost:5000/equipment/add", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(data),
                });
                const result = await res.json();
                if (!res.ok) throw new Error(result.message || "Failed to add equipment");
                alert("Equipment added successfully!");
                e.target.reset();
                setRefreshList((prev) => !prev);
              } catch (err) {
                console.error(err);
                alert("Error adding equipment.");
              }
            }}
          >
            <input name="equipmentName" placeholder="Equipment Name" required />
            <select name="type" required>
              <option value="">Select Type</option>
              <option value="rent">Rent</option>
              <option value="sell">Sell</option>
            </select>
            <input name="price" placeholder="Price (₹)" required />
            <input name="contact" placeholder="Contact Info" required />
            <button type="submit" className="primary">
              Add Equipment
            </button>
          </form>

          {/* List all equipment */}
          <h3>Available Equipment</h3>
          <EquipmentList />

          <button className="primary" onClick={() => setPage("home")}>
            ← Back to Home
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
