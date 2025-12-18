import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function CreatePostPage() {
  const { token, role } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fileRef = useRef(null);

  if (role !== "designer") {
    return <div className="error">Создание постов доступно только дизайнерам</div>;
  }

  function onPickFile(file) {
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function onFileChange(e) {
    onPickFile(e.target.files[0]);
  }

  function onDrop(e) {
    e.preventDefault();
    onPickFile(e.dataTransfer.files[0]);
  }

  async function onSubmit() {
    if (!imageFile || !title.trim()) {
      setError("Добавь изображение и заголовок");
      return;
    }

    try {
      setLoading(true);
      const created = await api.createItem(token, {
        title,
        description,
        imageFile,
      });
      navigate(`/post/${created.id}`);
    } catch (e) {
      setError(e.message || "Ошибка публикации");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="createWrap">
      <h1 className="h1">Создание поста</h1>

      {error && <div className="error">{error}</div>}

      <div className="createGrid">
        {/* LEFT — IMAGE */}
        <div
          className="uploadBox"
          onClick={() => fileRef.current.click()}
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          {preview ? (
            <img src={preview} alt="preview" className="uploadPreview" />
          ) : (
            <div className="uploadPlaceholder">
              <div className="uploadIcon">⬇️</div>
              <div>Выберите файл или перетащите его сюда</div>
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={onFileChange}
          />
        </div>

        {/* RIGHT — TEXT */}
        <div className="createSide">
          <label className="field">
            <span>Заголовок</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Введите заголовок"
            />
          </label>

          <label className="field">
            <span>Описание</span>
            <textarea
              className="descArea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Добавить описание"
            />
          </label>

          <div className="createActions">
            <button
              className="primary"
              onClick={onSubmit}
              disabled={loading}
            >
              {loading ? "Публикую…" : "Опубликовать"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}