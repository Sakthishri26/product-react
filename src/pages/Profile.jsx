import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";
import { readError, readData } from "../utils/api";
import Button from "../components/Button";

const inputClass =
  "w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white";
const cardClass = "rounded-lg bg-white p-6 shadow-md dark:bg-gray-800";

function Profile() {
  const { user, setUser, authFetch } = useAuth();
  const imageInput = useRef(null);
  const [name, setName] = useState(user?.name || "");
  const [nameMsg, setNameMsg] = useState({ text: "", error: false });
  const [imageMsg, setImageMsg] = useState({ text: "", error: false });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [passwords, setPasswords] = useState({ oldPassword: "", newPassword: "" });
  const [passMsg, setPassMsg] = useState({ text: "", error: false });

  async function uploadProfileImage(e) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setImageMsg({ text: "", error: false });
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setImageMsg({ text: "Choose a JPG, PNG, or WebP image.", error: true });
      input.value = "";
      return;
    }
    if (file.size > 512 * 1024) {
      setImageMsg({ text: "Image must be 512 KB or smaller.", error: true });
      input.value = "";
      return;
    }

    setUploadingImage(true);
    try {
      const image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read the selected image."));
        reader.readAsDataURL(file);
      });
      const response = await authFetch("/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileImage: image }),
      });
      if (!response.ok) throw new Error(await readError(response, "Image upload failed"));
      const data = await readData(response);
      setUser(data.user);
      setImageMsg({ text: "Profile photo updated.", error: false });
    } catch (err) {
      setImageMsg({ text: err.message, error: true });
    } finally {
      setUploadingImage(false);
      input.value = "";
    }
  }

  async function saveName(e) {
  e.preventDefault();
  try {
    const response = await authFetch("/auth/me", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!response.ok) throw new Error(await readError(response, "Update failed"));
    const data = await readData(response);
    setUser(data.user);
    setNameMsg({ text: "Name updated", error: false });
  } catch (err) {
    setNameMsg({ text: err.message, error: true });
  }
}

  async function changePassword(e) {
  e.preventDefault();
  try {
    const response = await authFetch("/auth/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(passwords),
    });
    if (!response.ok) throw new Error(await readError(response, "Update failed"));
    setPasswords({ oldPassword: "", newPassword: "" });
    setPassMsg({ text: "Password changed", error: false });
  } catch (err) {
    setPassMsg({ text: err.message, error: true });
  }
}
  function handlePasswordChange(e) {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <form onSubmit={saveName} className={`${cardClass} flex flex-col gap-3`}>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-gray-500 dark:text-gray-400">
          {user?.email} ({user?.role})
        </p>
        <div className="flex items-center gap-4 py-2">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-lg font-bold text-white shadow-md">
            {user?.profileImage ? (
              <img src={user.profileImage} alt="Your profile" className="h-full w-full object-cover" />
            ) : (
              user?.name?.slice(0, 1).toUpperCase() || "U"
            )}
          </div>
          <div className="flex flex-col items-start gap-1">
            <input
              ref={imageInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={uploadProfileImage}
              className="hidden"
            />
            <Button
              type="button"
              variant="secondary"
              loading={uploadingImage}
              loadingText="Uploading..."
              onClick={() => imageInput.current?.click()}
            >
              {user?.profileImage ? "Change photo" : "Upload photo"}
            </Button>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              JPG, PNG, or WebP · up to 512 KB
            </span>
          </div>
        </div>
        {imageMsg.text && (
          <p className={imageMsg.error ? "text-sm text-red-600" : "text-sm text-green-600"}>
            {imageMsg.text}
          </p>
        )}
        <label className="flex flex-col gap-1 font-medium">
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </label>
        {nameMsg.text && (
          <p className={nameMsg.error ? "text-red-600" : "text-green-600"}>{nameMsg.text}</p>
        )}
        <Button type="submit">
          Save name
        </Button>
      </form>

      <form onSubmit={changePassword} className={`${cardClass} flex flex-col gap-3`}>
        <h2 className="text-xl font-bold">Change password</h2>
        <PasswordInput
          name="oldPassword"
          value={passwords.oldPassword}
          onChange={handlePasswordChange}
          placeholder="Old password"
          className={inputClass}
        />
        <PasswordInput
          name="newPassword"
          value={passwords.newPassword}
          onChange={handlePasswordChange}
          placeholder="New password (6+ characters)"
          className={inputClass}
        />
        {passMsg.text && (
          <p className={passMsg.error ? "text-red-600" : "text-green-600"}>{passMsg.text}</p>
        )}
        <Button type="submit">
          Change password
        </Button>
      </form>
    </div>
  );
}

export default Profile;