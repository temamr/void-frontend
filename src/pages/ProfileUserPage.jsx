import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";

export default function ProfileUserPage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await api.publicProfile(username);
        setData(res);
      } catch (e) {
        setError(e.message || "Ошибка");
      }
    }
    load();
  }, [username]);

  if (error) return <div className="error">{error}</div>;
  if (!data) return <div className="muted">Загружаю…</div>;

  const { user, profile } = data;

  return (
    <section>
      <h1 className="h1">@{user.username}</h1>
      <img
        className="avatar"
        src={profile.profile_picture || "https://via.placeholder.com/160"}
        alt="avatar"
      />
      {profile.bio && <p>{profile.bio}</p>}
    </section>
  );
}