import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminDashboard({ user, onLogout }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  const isSuperAdmin = user?.role === "super_admin";

  // Create/Edit Admin Modal State
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [adminForm, setAdminForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "admin",
  });

  // Edit Room State
  const [editingRoom, setEditingRoom] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    code: "",
    category: "Academic",
    floor: "Bawah",
    status: "Available",
    description: "",
  });

  const [notification, setNotification] = useState("");

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes, locRes] = await Promise.all([
        axios.get("/api/admin/stats").catch(() => ({ data: null })),
        axios.get("/api/admin/users").catch(() => ({ data: [] })),
        axios.get("/api/admin/locations").catch(() => ({ data: [] })),
      ]);

      setStats(statsRes.data);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
      setLocations(Array.isArray(locRes.data) ? locRes.data : []);
    } catch (err) {
      console.error("Error loading admin data:", err);
    }
  };

  const showNotice = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  // --- CREATE / UPDATE ADMIN ---
  const handleOpenCreateAdmin = () => {
    setEditingAdmin(null);
    setAdminForm({ name: "", email: "", password: "", role: "admin" });
    setShowAdminModal(true);
  };

  const handleOpenEditAdmin = (targetUser) => {
    setEditingAdmin(targetUser);
    setAdminForm({
      name: targetUser.name,
      email: targetUser.email,
      password: "", // Optional for password reset
      role: targetUser.role,
    });
    setShowAdminModal(true);
  };

  const handleSaveAdmin = async (e) => {
    e.preventDefault();
    try {
      if (editingAdmin) {
        const res = await axios.put(
          `/api/admin/manage-admins/${editingAdmin.id}`,
          adminForm,
        );
        setUsers(
          users.map((u) => (u.id === editingAdmin.id ? res.data.user : u)),
        );
        showNotice(`Admin "${adminForm.name}" updated successfully.`);
      } else {
        const res = await axios.post("/api/admin/manage-admins", adminForm);
        setUsers([res.data.user, ...users]);
        showNotice(`New Admin "${adminForm.name}" created successfully.`);
      }
      setShowAdminModal(false);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save admin account.");
    }
  };

  // --- DELETE USER / ADMIN ---
  const handleDeleteUser = async (userId, userName) => {
    if (
      !window.confirm(
        `Are you sure you want to delete user/admin "${userName}"?`,
      )
    )
      return;

    try {
      await axios.delete(`/api/admin/users/${userId}`);
      setUsers(users.filter((u) => u.id !== userId));
      showNotice(`Account "${userName}" deleted successfully.`);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete account.");
    }
  };

  // --- ROOM MANAGEMENT ---
  const handleOpenEditRoom = (room) => {
    setEditingRoom(room);
    setEditForm({
      name: room.name || "",
      code: room.code || "",
      category: room.category || "Academic",
      floor: room.floor || "Bawah",
      status: room.status || "Available",
      description: room.description || "",
    });
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(
        `/api/admin/locations/${editingRoom.id}`,
        editForm,
      );
      setLocations(
        locations.map((loc) =>
          loc.id === editingRoom.id ? res.data.location : loc,
        ),
      );
      setEditingRoom(null);
      showNotice(`Room "${editForm.name}" updated successfully.`);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update room.");
    }
  };

  const handleDeleteRoom = async (roomId, roomName) => {
    if (!window.confirm(`Are you sure you want to delete room "${roomName}"?`))
      return;

    try {
      await axios.delete(`/api/admin/locations/${roomId}`);
      setLocations(locations.filter((loc) => loc.id !== roomId));
      showNotice(`Room "${roomName}" removed from system.`);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete room.");
    }
  };

  const adminList = users.filter(
    (u) => u.role === "admin" || u.role === "super_admin",
  );
  const studentList = users.filter(
    (u) => u.role === "student" || u.role === "guest",
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      {/* HEADER */}
      <header className="bg-slate-900 border-b border-slate-800 px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span
            className={`text-white font-black px-2.5 py-1 rounded-lg text-xs uppercase tracking-widest ${isSuperAdmin ? "bg-amber-600" : "bg-red-600"}`}
          >
            {isSuperAdmin ? "SUPER ADMIN PORTAL" : "ADMIN PORTAL"}
          </span>
          <h1 className="text-lg font-bold">UPTM Campus Nav Directory</h1>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-400">
            Logged in as{" "}
            <strong className="text-white">{user?.name || "User"}</strong> (
            {user?.role})
          </span>
          <button
            onClick={onLogout}
            className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border border-red-500/30"
          >
            Logout
          </button>
        </div>
      </header>

      {/* NOTIFICATION BANNER */}
      {notification && (
        <div className="bg-emerald-600 text-white text-xs font-bold px-8 py-2.5 text-center transition">
          ✅ {notification}
        </div>
      )}

      {/* BODY */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-8 flex flex-col gap-6">
        {/* TABS */}
        <div className="flex gap-3 border-b border-slate-800 pb-3 flex-wrap">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "overview"
                ? "bg-red-600 text-white"
                : "bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            📊 Overview
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => setActiveTab("manage_admins")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                activeTab === "manage_admins"
                  ? "bg-amber-600 text-white border-amber-500"
                  : "bg-slate-900 text-amber-400 border-amber-500/30 hover:bg-slate-800"
              }`}
            >
              ⚙️ Manage Admins ({adminList.length})
            </button>
          )}

          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "users"
                ? "bg-red-600 text-white"
                : "bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            👥 Registered Students ({studentList.length})
          </button>

          <button
            onClick={() => setActiveTab("rooms")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "rooms"
                ? "bg-red-600 text-white"
                : "bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            🏫 Manage Rooms & Facilities ({locations.length})
          </button>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-medium">
                Registered Students
              </p>
              <p className="text-3xl font-black mt-2 text-emerald-400">
                {stats?.total_students || 0}
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-medium">Total Admins</p>
              <p className="text-3xl font-black mt-2 text-amber-400">
                {stats?.total_admins || 0}
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-medium">
                Super Managers
              </p>
              <p className="text-3xl font-black mt-2 text-red-400">
                {stats?.total_super_admins || 0}
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
              <p className="text-xs text-slate-400 font-medium">
                Database Rooms
              </p>
              <p className="text-3xl font-black mt-2 text-blue-400">
                {locations.length}
              </p>
            </div>
          </div>
        )}

        {/* MANAGE ADMINS TAB (SUPER ADMIN ONLY) */}
        {activeTab === "manage_admins" && isSuperAdmin && (
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-white">
                Admin Credentials & Access Control
              </h2>
              <button
                onClick={handleOpenCreateAdmin}
                className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shadow-lg"
              >
                ＋ Add New Admin
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800/60 text-slate-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3">ID</th>
                    <th className="px-6 py-3">Admin Name</th>
                    <th className="px-6 py-3">Email Address</th>
                    <th className="px-6 py-3">Role Level</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {adminList.map((adm) => (
                    <tr key={adm.id} className="hover:bg-slate-800/30">
                      <td className="px-6 py-4 font-mono">{adm.id}</td>
                      <td className="px-6 py-4 font-bold text-white">
                        {adm.name}
                      </td>
                      <td className="px-6 py-4">{adm.email}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            adm.role === "super_admin"
                              ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                              : "bg-red-500/20 text-red-400 border border-red-500/30"
                          }`}
                        >
                          {adm.role === "super_admin" ? "Super Admin" : "Admin"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditAdmin(adm)}
                          className="bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white px-3 py-1 rounded-lg font-bold border border-blue-500/30 transition cursor-pointer"
                        >
                          Edit / Reset Password
                        </button>
                        {adm.id !== user?.id && (
                          <button
                            onClick={() => handleDeleteUser(adm.id, adm.name)}
                            className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white px-3 py-1 rounded-lg font-bold border border-red-500/30 transition cursor-pointer"
                          >
                            Delete Admin
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REGISTERED STUDENTS TAB */}
        {activeTab === "users" && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/60 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">Email Address</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {studentList.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-4 font-mono">{u.id}</td>
                    <td className="px-6 py-4 font-bold text-white">{u.name}</td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white px-3 py-1 rounded-lg font-bold border border-red-500/30 transition cursor-pointer"
                      >
                        Delete Student
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ROOMS TAB */}
        {activeTab === "rooms" && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/60 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Code</th>
                  <th className="px-6 py-3">Room Name</th>
                  <th className="px-6 py-3">Floor</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {locations.map((loc) => (
                  <tr key={loc.id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-4 font-mono font-bold text-red-400">
                      {loc.code || "N/A"}
                    </td>
                    <td className="px-6 py-4 font-bold text-white">
                      {loc.name}
                    </td>
                    <td className="px-6 py-4">{loc.floor}</td>
                    <td className="px-6 py-4">{loc.category}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          loc.status === "Under Construction"
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                            : loc.status === "Maintenance"
                              ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                              : loc.status === "Closed"
                                ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        }`}
                      >
                        {loc.status || "Available"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenEditRoom(loc)}
                        className="bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white px-3 py-1 rounded-lg font-bold border border-blue-500/30 transition cursor-pointer"
                      >
                        Edit / Status
                      </button>
                      <button
                        onClick={() => handleDeleteRoom(loc.id, loc.name)}
                        className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white px-3 py-1 rounded-lg font-bold border border-red-500/30 transition cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT ADMIN MODAL (SUPER ADMIN ONLY) */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">
              {editingAdmin
                ? "Edit Admin Credentials"
                : "Create New Admin Account"}
            </h3>

            <form onSubmit={handleSaveAdmin} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  value={adminForm.name}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  value={adminForm.email}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, email: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">
                  {editingAdmin
                    ? "New Password (Leave blank to keep unchanged)"
                    : "Password"}
                </label>
                <input
                  type="password"
                  required={!editingAdmin}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Min 8 characters"
                  value={adminForm.password}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, password: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">
                  Role Privilege
                </label>
                <select
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                  value={adminForm.role}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, role: e.target.value })
                  }
                >
                  <option value="admin">
                    Admin (Standard Dashboard Access)
                  </option>
                  <option value="super_admin">
                    Super Admin (Manager Access)
                  </option>
                </select>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="w-1/2 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-bold cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-amber-600 hover:bg-amber-500 text-white py-2.5 rounded-xl font-bold cursor-pointer transition"
                >
                  {editingAdmin ? "Save Changes" : "Create Admin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ROOM MODAL */}
      {editingRoom && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">
              Edit Room / Set Construction
            </h3>

            <form onSubmit={handleSaveRoom} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Room Name</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Room Code</label>
                <input
                  type="text"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                  value={editForm.code}
                  onChange={(e) =>
                    setEditForm({ ...editForm, code: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">
                  Status (Construction / Maintenance)
                </label>
                <select
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:ring-2 focus:ring-red-600 cursor-pointer"
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({ ...editForm, status: e.target.value })
                  }
                >
                  <option value="Available">Available / Active</option>
                  <option value="Under Construction">
                    🚧 Under Construction
                  </option>
                  <option value="Maintenance">🛠️ Maintenance</option>
                  <option value="Closed">🔒 Temporarily Closed</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  className="w-1/2 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-bold cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-bold cursor-pointer transition"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
