import React, { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function stripServiceBio(bio) {
  if (!bio) return "";
  if (bio.trim().startsWith("ROLE:")) return "";
  return bio;
}

function displayNameKey(username) {
  return `void_displayName:${username}`;
}

export default function ProfileMePage() {
  const { token, username, role, logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  // Display name (персонально на аккаунт)
  const [displayName, setDisplayName] = useState("");

  const [about, setAbout] = useState("");
  const [telegram, setTelegram] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  // Аватар (оставляем как есть, раз с ним “потом”)
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const fileRef = useRef(null);

  const titleName = useMemo(() => {
    const dn = (displayName || "").trim();
    return dn ? dn : username || "Профиль";
  }, [displayName, username]);

  const displayAvatar = useMemo(() => {
    if (avatarPreview) return avatarPreview;
    if (profile?.profile_picture) return profile.profile_picture;
    return "https://via.placeholder.com/160";
  }, [avatarPreview, profile]);

  // Подтягиваем профиль + displayName для конкретного username
  useEffect(() => {
    if (!token) return;

    async function loadProfile() {
      try {
        const data = await api.me(token);
        setProfile(data);

        setAbout(stripServiceBio(data.bio));
        setTelegram(data.telegram || "");
        setPhone(data.phone || "");
        setWhatsapp(data.whatsapp || "");

        // email может приходить из разных мест (зависит от сериалайзера на бэке)
        setContactEmail(
          data.contact_email || data.email || data.user?.email || ""
        );

        // displayName персональный (по логину)
        const u = data?.user?.username || username;
        if (u) {
          setDisplayName(localStorage.getItem(displayNameKey(u)) || "");
        }
      } catch (e) {
        setError(e.message || "Ошибка загрузки профиля");
      }
    }

    loadProfile();
  }, [token, username]);

  function onPickAvatarClick() {
    fileRef.current?.click();
  }

  function onAvatarChange(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setAvatarFile(f);
    setAvatarPreview(URL.createObjectURL(f));
  }

  async function saveProfile() {
    try {
      setError("");

      // сохраняем displayName персонально
      if (username) {
        localStorage.setItem(displayNameKey(username), displayName);
      }

      const payload = {
        bio: about,
        telegram,
        phone,
        whatsapp,
        contact_email: contactEmail,
      };

      if (avatarFile) payload.profile_picture = avatarFile;

      await api.updateMe(token, payload);

      // Перезапрос профиля (можно оставить; с аватаром разберёмся позже)
      const refreshed = await api.me(token);
      setProfile(refreshed);

      // сбрасываем выбранный файл, превью пока не трогаем (чтобы “не мигало”)
      setAvatarFile(null);

      // если бэк реально вернул URL аватарки, можно убрать превью
      if (refreshed?.profile_picture) {
        setAvatarPreview("");
      }
    } catch (e) {
      setError(e.message || "Ошибка сохранения");
    }
  }

  async function onLogout() {
    await logout();
  }

  if (error) return <div className="error">{error}</div>;
  if (!profile) return <div className="muted">Загружаю…</div>;  return (
    <section>
      <div className="profileHeader">
        <div className="profileTop">
          <div
            className="avatarTG"
            onClick={onPickAvatarClick}
            role="button"
            tabIndex={0}
          >
            <img src={displayAvatar} alt="avatar" className="avatarImg" />
            <div className="avatarHint">Изменить фото</div>
          </div>

          <div className="profileTitle">
            <h1 className="h1" style={{ margin: 0 }}>{titleName}</h1>
            <div className="muted">
              @{username} · {role === "designer" ? "дизайнер" : "пользователь"}
            </div>
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={onAvatarChange}
          style={{ display: "none" }}
        />
      </div>

      <div className="cardPanel">
        {error && <div className="error">{error}</div>}

        <label className="field">
          <span>Отображаемое имя</span>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Например: VovaTheVoid"
          />
        </label>

        <label className="field">
          <span>О себе</span>
          <textarea
            className="aboutFixed"
            value={about}
            onChange={(e) => setAbout(e.target.value.slice(0, 300))}
            placeholder="Пара слов о себе"
            maxLength={300}
          />
          <div className="muted" style={{ fontSize: 12 }}>
            {about.length}/300
          </div>
        </label>

        <label className="field">
          <span>Email для связи</span>
          <input
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </label>

        <label className="field">
          <span>Телефон</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>

        <label className="field">
          <span>Telegram</span>
          <input
            value={telegram}
            onChange={(e) => setTelegram(e.target.value)}
            placeholder="@username"
          />
        </label>

        <label className="field">
          <span>WhatsApp</span>
          <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
        </label>

        <div className="row">
          <button className="primary" onClick={saveProfile}>
            Сохранить
          </button>
          <button className="ghost" onClick={onLogout}>
            Выйти
          </button>
        </div>
      </div>
    </section>
  );
}