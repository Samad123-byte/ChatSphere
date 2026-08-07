import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, CalendarDays, Mail, ShieldCheck, User } from "lucide-react";

const ProfilePage = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const [selectedImg, setSelectedImg] = useState(null);

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = async () => {
      const base64Image = reader.result;
      setSelectedImg(base64Image);
      await updateProfile({ profilePic: base64Image });
    };
  };

  return (
    <main className="cs-page">
      <section className="cs-page-card">
        <header className="cs-page-heading">
          <h1>Profile</h1>
          <p>Manage the identity people see in your conversations.</p>
        </header>

        <div className="cs-profile-hero">
          <div className="cs-profile-avatar-wrap">
            <img
              src={selectedImg || authUser.profilePic || "/avatar.png"}
              alt="Profile"
              className="cs-profile-avatar"
            />

            <label
              htmlFor="avatar-upload"
              className={`cs-profile-camera ${
                isUpdatingProfile ? "animate-pulse pointer-events-none" : ""
              }`}
              title="Update profile picture"
            >
              <Camera size={18} />
              <input
                type="file"
                id="avatar-upload"
                hidden
                accept="image/*"
                onChange={handleImageUpload}
                disabled={isUpdatingProfile}
              />
            </label>
          </div>

          <div className="cs-profile-copy">
            <h2>{authUser?.fullName}</h2>
            <p>
              {isUpdatingProfile
                ? "Uploading your new photo…"
                : "Your ChatSphere account is active and ready."}
            </p>
          </div>
        </div>

        <div className="cs-profile-grid">
          <article className="cs-info-card">
            <span className="cs-info-label">
              <User size={14} />
              Full name
            </span>
            <div className="cs-info-value">{authUser?.fullName}</div>
          </article>

          <article className="cs-info-card">
            <span className="cs-info-label">
              <Mail size={14} />
              Email address
            </span>
            <div className="cs-info-value">{authUser?.email}</div>
          </article>

          <article className="cs-info-card">
            <span className="cs-info-label">
              <CalendarDays size={14} />
              Member since
            </span>
            <div className="cs-info-value">
              {authUser?.createdAt?.split("T")[0] || "—"}
            </div>
          </article>

          <article className="cs-info-card">
            <span className="cs-info-label">
              <ShieldCheck size={14} />
              Account status
            </span>
            <div className="cs-info-value text-emerald-500">Active</div>
          </article>
        </div>
      </section>
    </main>
  );
};

export default ProfilePage;
