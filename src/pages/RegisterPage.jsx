import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";

const ROLE = {
  USER: "user",
  DESIGNER: "designer",
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setFrontendRole, setSession } = useAuth();

  const [step, setStep] = useState(1);

  const [role, setRole] = useState(ROLE.USER);
  const [brandName, setBrandName] = useState("");

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isDesigner = role === ROLE.DESIGNER;

  const canSubmit = useMemo(() => {
    if (!username.trim()) return false;
    if (!password) return false;
    if (isDesigner && !brandName.trim()) return false;
    return true;
  }, [username, password, isDesigner, brandName]);

  function selectRole(nextRole) {
    setRole(nextRole);
    setError("");
    if (nextRole !== ROLE.DESIGNER) setBrandName("");
  }

  function goNext() {
    setError("");
    setStep(2);
  }

  function goBack() {
    setError("");
    setStep(1);
  }

  function buildBioLine() {
    const dob = birthDate ? birthDate : "—";
    if (isDesigner) {
      const brand = brandName.trim() ? brandName.trim() : "—";
      return `ROLE:designer; BRAND:${brand}; DOB:${dob}`;
    }
    return `ROLE:user; DOB:${dob}`;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    try {
      setLoading(true);
      setError("");

      const reg = await api.register({
        username: username.trim(),
        password,
        email: email.trim() ? email.trim() : "",
      });

      // сохраняем роль
      setFrontendRole(role);

      // сохраняем сессию (token + username) и обновляем стейт, чтобы сразу появился logout
      setSession({ token: reg.token, username: reg.username, role });

      // чисто фронтовая мета (по желанию)
      if (birthDate) localStorage.setItem("void_birthDate", birthDate);
      if (isDesigner) localStorage.setItem("void_brandName", brandName.trim());

      // временный костыль: роль/бренд в bio, пока в бэке нет отдельных полей
      try {
        await api.updateMe(reg.token, { bio: buildBioLine() });
      } catch {
        // не критично
      }

      navigate("/");
    } catch (err) {
      setError(err?.message || "Ошибка регистрации");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth">
      <h1 className="h1">Регистрация</h1>

      {step === 1 && (
        <div className="cardPanel">
          <div className="label">Уточните вашу роль</div>

          <div className="roleGrid">
            <button
              type="button"
              className={`roleBtn ${role === ROLE.USER ? "active" : ""}`}
              onClick={() => selectRole(ROLE.USER)}
            >
              Обычный пользователь
            </button>

            <button
              type="button"
              className={`roleBtn ${role === ROLE.DESIGNER ? "active" : ""}`}
              onClick={() => selectRole(ROLE.DESIGNER)}
            >
              Дизайнер
            </button>
          </div>

          <button type="button" className="primary" onClick={goNext}>
            Дальше
          </button>

          <div className="authFooter muted">
            Уже есть аккаунт? <Link to="/login">Войти</Link>
          </div>
        </div>
      )}

      {step === 2 && (
        <form className="cardPanel" onSubmit={handleSubmit}>
          {error && <div className="error">{error}</div>}

          <label className="field">
            <span>Username</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </label>          <label className="field">
            <span>Email (опционально)</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>

          <label className="field">
            <span>Пароль</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </label>

          <label className="field">
            <span>Дата рождения</span>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </label>

          {isDesigner && (
            <label className="field">
              <span>Название бренда</span>
              <input
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="VOID Studio"
                required
              />
            </label>
          )}

          <div className="row">
            <button type="button" className="ghost" onClick={goBack}>
              Назад
            </button>

            <button type="submit" className="primary" disabled={loading || !canSubmit}>
              {loading ? "Создаю…" : "Создать аккаунт"}
            </button>
          </div>

          <div className="authFooter muted">
            Уже есть аккаунт? <Link to="/login">Войти</Link>
          </div>
        </form>
      )}
    </section>
  );
}