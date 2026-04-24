import React, { useEffect, useState } from "react";
import axios from "axios";
import Login from "./Login";

function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState("");
  const [editId, setEditId] = useState(null);
  const [isAuth, setIsAuth] = useState(false);

  // 🔐 Check if user is logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsAuth(true);
      fetchStudents();
    }
  }, []);

  // 🔑 Axios config with token
  const getAuthConfig = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: token
      }
    };
  };

  // 🔹 Fetch students
  const fetchStudents = () => {
    axios.get("http://localhost:5000/students", getAuthConfig())
      .then(res => {
        setStudents(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        alert("Unauthorized or server error");
      });
  };

  // 🔹 Add / Update
  const handleSubmit = () => {
    const data = { name, address, location };

    if (!name || !address || !location) {
      alert("All fields required");
      return;
    }

    if (editId === null) {
      axios.post("http://localhost:5000/students", data, getAuthConfig())
        .then(() => resetForm());
    } else {
      axios.put(`http://localhost:5000/students/${editId}`, data, getAuthConfig())
        .then(() => {
          setEditId(null);
          resetForm();
        });
    }
  };

  const resetForm = () => {
    fetchStudents();
    setName("");
    setAddress("");
    setLocation("");
  };

  // 🔹 Delete
  const deleteStudent = (id) => {
    axios.delete(`http://localhost:5000/students/${id}`, getAuthConfig())
      .then(() => fetchStudents());
  };

  // 🔹 Edit
  const editStudent = (s) => {
    setName(s.name);
    setAddress(s.address);
    setLocation(s.location);
    setEditId(s.id);
  };

  // 📄 REPORT (Print)
  const generateReport = () => {
    const printWindow = window.open("", "_blank");

    const html = `
      <html>
      <head>
        <title>Student Report</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css">
      </head>
      <body class="p-4">
        <h2 class="text-center mb-4">Student Report</h2>
        <table class="table table-bordered">
          <thead class="table-dark">
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Address</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody>
            ${students.map(s => `
              <tr>
                <td>${s.id}</td>
                <td>${s.name}</td>
                <td>${s.address}</td>
                <td>${s.location}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
        <script>window.print();</script>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  // 🔐 Logout
  const logout = () => {
    localStorage.removeItem("token");
    setIsAuth(false);
  };

  // 🔒 Show login if not authenticated
  if (!isAuth) {
    return <Login setAuth={setIsAuth} />;
  }

  return (
    <div className="container mt-5">

      {/* HEADER */}
      <div className="d-flex justify-content-between mb-3">
        <h2>Student CRUD App</h2>
        <button className="btn btn-danger" onClick={logout}>
          Logout
        </button>
      </div>

      <div className="card shadow p-4">

        {/* FORM */}
        <div className="row mb-3">
          <div className="col">
            <input
              className="form-control"
              placeholder="Name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          <div className="col">
            <input
              className="form-control"
              placeholder="Address"
              value={address}
              onChange={e => setAddress(e.target.value)}
            />
          </div>

          <div className="col">
            <input
              className="form-control"
              placeholder="Location"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>
        </div>

        {/* BUTTONS */}
        <div className="text-center mb-3">
          <button className="btn btn-primary me-2" onClick={handleSubmit}>
            {editId ? "Update" : "Add"}
          </button>

          <button className="btn btn-success" onClick={generateReport}>
            Generate Report
          </button>
        </div>

        {/* TABLE */}
        <table className="table table-striped table-bordered">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Address</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {students.map(s => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.name}</td>
                <td>{s.address}</td>
                <td>{s.location}</td>
                <td>
                  <button
                    className="btn btn-warning btn-sm me-2"
                    onClick={() => editStudent(s)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteStudent(s.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>
  );
}

export default App;