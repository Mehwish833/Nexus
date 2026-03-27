import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { Button } from "../../components/ui/Button";

export const EntrepreneurProfile = () => {

  const { id } = useParams();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/users/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setUser(res.data);

      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchUser();
  }, [id]);

  if (loading) {
    return <p className="text-center mt-10">Loading profile...</p>;
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold">Entrepreneur not found</h2>
        <Link to="/dashboard">
          <Button className="mt-4">Back</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 border rounded">

      <h1 className="text-2xl font-bold mb-4">
        {user.name}
      </h1>

      <p><b>Email:</b> {user.email}</p>
      <p><b>Role:</b> {user.role}</p>

      <p><b>Bio:</b> {user.bio || "No bio available"}</p>
      <p><b>Startup:</b> {user.startup || "Not provided"}</p>

    </div>
  );
};