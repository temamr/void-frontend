import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function NavBar() {
  const { isAuthed, role } = useAuth();

  return (
    <header className="nav">
      <Link className="brand noUnderline" to="/">VOID</Link>

      <nav className="navLinks">
        {!isAuthed && <Link className="ctaLink noUnderline" to="/login">Войти в VOID</Link>}
        {isAuthed && <Link className="ctaLink noUnderline" to="/me">Профиль</Link>}
        {isAuthed && role === "designer" && <Link className="noUnderline" to="/create">Создать пост</Link>}
      </nav>
    </header>
  );
}