import React, { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import axios from 'axios';

export const EntrepreneurDashboard: React.FC = () => {
  const [meetings, setMeetings] = useState<any[]>([]);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // 🔥 Fetch meetings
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

  useEffect(() => {
    fetchMeetings();
  }, []);

  // 🔥 Accept / Reject
  const updateStatus = async (id: string, status: string) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/meetings/${id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      fetchMeetings(); // refresh list

    } catch (error) {
      console.log(error);
    }
  };

  if (!user) return null;

  const pendingMeetings = meetings.filter(m => m.status === "pending");
  const acceptedMeetings = meetings.filter(m => m.status === "accepted");

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">
          Welcome, {user.name}
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">

        <Card><CardBody>Pending: {pendingMeetings.length}</CardBody></Card>
        <Card><CardBody>Total: {meetings.length}</CardBody></Card>
        <Card><CardBody>Accepted: {acceptedMeetings.length}</CardBody></Card>
        <Card><CardBody>Views: 24</CardBody></Card>

      </div>

      {/* Meetings */}
      <Card>
        <CardHeader>
          My Meetings <Badge>{meetings.length}</Badge>
        </CardHeader>

        <CardBody>
          {meetings.length > 0 ? (
            meetings.map((meeting) => (
              <div key={meeting._id} className="p-4 border mb-2 rounded">

                <h3>{meeting.title}</h3>
                <p>{meeting.date} | {meeting.time}</p>
                <p>Status: <b>{meeting.status}</b></p>

                {/* 🔥 ACTION BUTTONS */}
                <div className="mt-2 space-x-2">

                  {/* Pending → Accept / Reject */}
                  {meeting.status === "pending" && (
                    <>
                      <button
                        className="bg-green-500 text-white px-3 py-1 rounded"
                        onClick={() => updateStatus(meeting._id, "accepted")}
                      >
                        Accept
                      </button>

                      <button
                        className="bg-red-500 text-white px-3 py-1 rounded"
                        onClick={() => updateStatus(meeting._id, "rejected")}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {/* Accepted → Join Call */}
                  {meeting.status === "accepted" && (
                    <button
                      onClick={() => window.location.href = `/dashboard/video/${meeting._id}`}
                      className="bg-blue-500 text-white px-3 py-1 rounded"
                    >
                      Join Call
                    </button>
                  )}

                </div>

              </div>
            ))
          ) : (
            <div className="text-center py-6">
              <AlertCircle className="mx-auto mb-2" />
              <p>No meetings found</p>
            </div>
          )}
        </CardBody>
      </Card>

    </div>
  );
};