import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';


import FeedPage from './pages/FeedPage';
import PostPage from './pages/PostPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import CreatePostPage from './pages/CreatePostPage';
import ProfileMePage from './pages/ProfileMePage';
import ProfileUserPage from './pages/ProfileUserPage';


export default function App() {
return (
<BrowserRouter>
<NavBar />
<main className="container">
<Routes>
<Route path="/" element={<FeedPage />} />
<Route path="/post/:id" element={<PostPage />} />
<Route path="/register" element={<RegisterPage />} />
<Route path="/login" element={<LoginPage />} />


<Route
path="/create"
element={
<ProtectedRoute>
<CreatePostPage />
</ProtectedRoute>
}
/>
<Route
path="/me"
element={
<ProtectedRoute>
<ProfileMePage />
</ProtectedRoute>
}
/>
<Route path="/u/:username" element={<ProfileUserPage />} />
</Routes>
</main>
</BrowserRouter>
);
}