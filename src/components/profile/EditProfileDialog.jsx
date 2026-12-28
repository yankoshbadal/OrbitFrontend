import { useEffect, useState } from "react";
import { Camera, X } from "lucide-react";
import { fileToDataUrl } from "../../utils/format";
import { getErrorMessage } from "../../utils/api";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-[#514d47] bg-[#393631] px-3 py-2.5 text-sm text-[#eee9e2] outline-none placeholder:text-[#8e857b] focus:border-[#a66450]";

const EditProfileDialog = ({ profile, onClose, onSave }) => {
  const [draft, setDraft] = useState({
    firstName: profile.firstName || "",
    lastName: profile.lastName || "",
    dob: profile.dob || "",
    bio: profile.bio || "",
    hobbies: Array.isArray(profile.hobbies) ? profile.hobbies.join(", ") : "",
    homeTown: profile.homeTown || "",
    height: profile.height === "Not specified" ? "" : profile.height || "",
    lookingFor: profile.lookingFor || "",
    campus: profile.campus || "",
    stream: profile.stream || "",
    year: profile.year || 1,
    interestedIn: profile.interestedIn || "Everyone",
    profileImageUrl: profile.avatarUrl || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDraft({
      firstName: profile.firstName || "",
      lastName: profile.lastName || "",
      dob: profile.dob || "",
      bio: profile.bio || "",
      hobbies: Array.isArray(profile.hobbies) ? profile.hobbies.join(", ") : "",
      homeTown: profile.homeTown || "",
      height: profile.height === "Not specified" ? "" : profile.height || "",
      lookingFor: profile.lookingFor || "",
      campus: profile.campus || "",
      stream: profile.stream || "",
      year: profile.year || 1,
      interestedIn: profile.interestedIn || "Everyone",
      profileImageUrl: profile.avatarUrl || "",
    });
  }, [profile]);

  const update = (field, value) =>
    setDraft((current) => ({ ...current, [field]: value }));

  const selectProfilePicture = async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file, 700, 0.78);
      update("profileImageUrl", dataUrl);
    } catch (err) {
      setError(getErrorMessage(err, "Could not read photo."));
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const hobbies = draft.hobbies
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      await onSave({
        firstName: draft.firstName.trim(),
        lastName: draft.lastName.trim(),
        dob: draft.dob || undefined,
        bio: draft.bio.trim(),
        hobbies,
        homeTown: draft.homeTown.trim(),
        height: draft.height.trim(),
        lookingFor: draft.lookingFor.trim(),
        campus: draft.campus.trim(),
        stream: draft.stream.trim(),
        year: Number(draft.year) || 1,
        interestedIn: draft.interestedIn,
        profileImageUrl: draft.profileImageUrl,
      });
    } catch (err) {
      setError(getErrorMessage(err, "Could not update profile."));
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:justify-center sm:p-6">
      <form
        onSubmit={save}
        className="max-h-[90dvh] w-full overflow-y-auto rounded-t-[24px] border border-[#514d47] bg-[#302d29] p-5 shadow-2xl sm:max-w-[600px] sm:rounded-[24px] sm:p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.1em] text-[#c0ab91]">
              PROFILE
            </p>
            <h2 className="mt-1 font-[Space_Grotesk] text-2xl font-semibold">
              Edit profile
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit profile"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#aaa39a] hover:bg-[#393631] hover:text-[#eee9e2]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-4 rounded-2xl border border-[#45413c] bg-[#393631] p-4">
          {draft.profileImageUrl ? (
            <img
              src={draft.profileImageUrl}
              alt="Profile preview"
              className="h-14 w-14 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#a45f49] text-xl font-semibold text-white">
              {profile.initials || "?"}
            </span>
          )}
          <div>
            <p className="text-sm font-semibold text-[#eee9e2]">
              Profile picture
            </p>
            <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#e99a82] hover:text-[#f3b19d]">
              <Camera size={14} /> Choose photo
              <input
                type="file"
                accept="image/*"
                onChange={selectProfilePicture}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-medium text-[#d0c9c0]">
            First name
            <input
              value={draft.firstName}
              onChange={(e) => update("firstName", e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-medium text-[#d0c9c0]">
            Last name
            <input
              value={draft.lastName}
              onChange={(e) => update("lastName", e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-medium text-[#d0c9c0]">
            Date of birth
            <input
              type="date"
              value={draft.dob}
              onChange={(e) => update("dob", e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-medium text-[#d0c9c0]">
            Campus
            <input
              value={draft.campus}
              onChange={(e) => update("campus", e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-medium text-[#d0c9c0]">
            Course / Stream
            <input
              value={draft.stream}
              onChange={(e) => update("stream", e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-medium text-[#d0c9c0]">
            Year
            <select
              value={draft.year}
              onChange={(e) => update("year", e.target.value)}
              className={fieldClass}
            >
              <option value={1}>1st year</option>
              <option value={2}>2nd year</option>
              <option value={3}>3rd year</option>
              <option value={4}>4th year</option>
              <option value={5}>5th year</option>
            </select>
          </label>
          <label className="sm:col-span-2 text-xs font-medium text-[#d0c9c0]">
            About me
            <textarea
              value={draft.bio}
              onChange={(e) => update("bio", e.target.value)}
              className={`${fieldClass} min-h-24 resize-y`}
            />
          </label>
          <label className="sm:col-span-2 text-xs font-medium text-[#d0c9c0]">
            Hobbies{" "}
            <span className="font-normal text-[#aaa39a]">(comma separated)</span>
            <input
              value={draft.hobbies}
              onChange={(e) => update("hobbies", e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-medium text-[#d0c9c0]">
            From
            <input
              value={draft.homeTown}
              onChange={(e) => update("homeTown", e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-medium text-[#d0c9c0]">
            Height
            <input
              value={draft.height}
              onChange={(e) => update("height", e.target.value)}
              placeholder={`e.g. 5'8"`}
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-medium text-[#d0c9c0]">
            Looking for
            <input
              value={draft.lookingFor}
              onChange={(e) => update("lookingFor", e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-medium text-[#d0c9c0]">
            Interested in
            <select
              value={draft.interestedIn}
              onChange={(e) => update("interestedIn", e.target.value)}
              className={fieldClass}
            >
              <option value="Girls">Women</option>
              <option value="Boys">Men</option>
              <option value="Everyone">Everyone</option>
            </select>
          </label>
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-[#51312c] px-3 py-2 text-xs text-[#f3ac98]">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2 border-t border-[#45413c] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl px-4 text-sm font-semibold text-[#c1b8ae] hover:bg-[#393631]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-10 rounded-xl bg-[#df6e51] px-4 text-sm font-semibold text-white hover:bg-[#ec7d60] disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfileDialog;
