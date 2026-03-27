import React, { useEffect, useState } from 'react';
import { Card, CardBody } from '../../components/ui/Card';
import axios from 'axios';

export const InvestorDashboard: React.FC = () => {

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [meetings, setMeetings] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  // FORM STATE
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [entrepreneur, setEntrepreneur] = useState("");

  // 🔥 FETCH MEETINGS
  const fetchMeetings = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/meetings/my",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMeetings(res.data);

    } catch (error) {
      console.log(error);
    }
  };

  // 🔥 FETCH USERS (Entrepreneurs)
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/users",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const entrepreneurs = res.data.filter(
        (u: any) => u.role === "entrepreneur"
      );

      setUsers(entrepreneurs);

    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchMeetings();
    fetchUsers();
  }, []);

  // 🔥 CREATE MEETING
  const createMeeting = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/meetings/create",
        {
          title,
          date,
          time,
          entrepreneur
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Meeting created ✅");

      // reset form
      setTitle("");
      setDate("");
      setTime("");
      setEntrepreneur("");

      fetchMeetings();

    } catch (error: any) {
      alert(error.response?.data?.message || "Error creating meeting");
    }
  };

  if (!user) return null;

  const pendingMeetings = meetings.filter(m => m.status === "pending");
  const acceptedMeetings = meetings.filter(m => m.status === "accepted");

  return (
    <div className="space-y-6">

      {/* Header */}
      <h1 className="text-2xl font-bold">
        Welcome, {user.name}
      </h1>

      {/* 🔥 CREATE MEETING FORM */}
      <Card>
        <CardBody>
          <h2 className="mb-4 font-semibold">Create Meeting</h2>

          <div className="grid gap-2">

            <input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border p-2 rounded"
            />

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border p-2 rounded"
            />

            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="border p-2 rounded"
            />

            {/* 🔥 DROPDOWN INSTEAD OF ID */}
            <select
              value={entrepreneur}
              onChange={(e) => setEntrepreneur(e.target.value)}
              className="border p-2 rounded"
            >
              <option value="">Select Entrepreneur</option>

              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}

            </select>

            <button
              onClick={createMeeting}
              className="bg-blue-500 text-white p-2 rounded"
            >
              Create Meeting
            </button>

          </div>
        </CardBody>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card><CardBody>Total: {meetings.length}</CardBody></Card>
        <Card><CardBody>Pending: {pendingMeetings.length}</CardBody></Card>
        <Card><CardBody>Accepted: {acceptedMeetings.length}</CardBody></Card>
      </div>

      {/* Meetings */}
      <Card>
        <CardBody>
          <h2 className="mb-4">My Meetings</h2>

          {meetings.length > 0 ? (
            meetings.map((m) => (
              <div key={m._id} className="border p-3 mb-2 rounded">

                <h3>{m.title}</h3>
                <p>{m.date} | {m.time}</p>
                <p>Status: {m.status}</p>

                {m.status === "accepted" && (
                  <button
                    onClick={() => window.location.href = `/dashboard/video/${m._id}`}
                    className="bg-green-500 text-white px-3 py-1 rounded mt-2"
                  >
                    Join Call
                  </button>
                )}

              </div>
            ))
          ) : (
            <p>No meetings</p>
          )}

        </CardBody>
      </Card>

    </div>
  );
};