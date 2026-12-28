import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { api, getErrorMessage } from "../../utils/api";
import { fileToDataUrl } from "../../utils/format";

const GRADIENTS = [
  "linear-gradient(135deg, #8c5a35, #d09a48)",
  "linear-gradient(135deg, #517968, #91b49e)",
  "linear-gradient(135deg, #504461, #82709a)",
  "linear-gradient(135deg, #654b48, #a77d76)",
  "linear-gradient(135deg, #455866, #70899d)",
  "linear-gradient(135deg, #5b4657, #8d7185)",
];

const EMOJIS = ["☕", "✨", "🎶", "💻", "📚", "🏸", "🎬", "🍕", "🌿", "🎨"];

const CreatePostDialog = ({ onClose, onCreated }) => {
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [tag, setTag] = useState("");
  const [visibility, setVisibility] = useState("Public");
  const [emoji, setEmoji] = useState("☕");
  const [background, setBackground] = useState(GRADIENTS[0]);
  const [mediaUrl, setMediaUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleImageSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file, 1000, 0.78);
      setMediaUrl(dataUrl);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err, "Could not load image."));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!caption.trim() && !mediaUrl) {
      setError("Add a caption or upload an image.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await api.post("/post/upload", {
        caption: caption.trim(),
        location: location.trim(),
        tag: tag.trim(),
        visibility,
        emoji: mediaUrl ? "" : emoji,
        background,
        mediaUrl: mediaUrl || null,
        mediaType: mediaUrl ? "Image" : null,
      });
      if (res.data?.success && res.data?.post) {
        onCreated?.(res.data.post);
        onClose();
      }
    } catch (err) {
      setError(getErrorMessage(err, "Failed to publish post."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:justify-center sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-[24px] border border-[#514d47] bg-[#302d29] p-5 shadow-2xl sm:max-w-[540px] sm:rounded-[24px] sm:p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.1em] text-[#c0ab91]">
              NEW POST
            </p>
            <h2 className="mt-1 font-[Space_Grotesk] text-2xl font-semibold text-[#f3eee7]">
              Share a moment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close create post"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#aaa39a] hover:bg-[#393631] hover:text-[#eee9e2]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Preview */}
        <div
          className="relative mt-5 flex aspect-[16/9] items-center justify-center overflow-hidden rounded-2xl border border-[#45413c]"
          style={{ background }}
        >
          {mediaUrl ? (
            <>
              <img
                src={mediaUrl}
                alt="Post preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setMediaUrl("")}
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                aria-label="Remove image"
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <span className="select-none text-6xl">{emoji}</span>
          )}
          {tag && (
            <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
              {tag}
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#514d47] bg-[#393631] px-3 py-2 text-xs font-semibold text-[#eee9e2] hover:border-[#a66450]">
            <ImagePlus size={15} />
            {mediaUrl ? "Change image" : "Upload image"}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="sr-only"
            />
          </label>

          {!mediaUrl && (
            <div className="flex items-center gap-1.5">
              {GRADIENTS.map((grad) => (
                <button
                  key={grad}
                  type="button"
                  onClick={() => setBackground(grad)}
                  aria-label="Choose background"
                  className={`h-6 w-6 rounded-full border-2 ${
                    background === grad ? "border-white scale-110" : "border-transparent"
                  }`}
                  style={{ background: grad }}
                />
              ))}
            </div>
          )}
        </div>

        {!mediaUrl && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {EMOJIS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setEmoji(item)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-base transition ${
                  emoji === item
                    ? "bg-[#513a31] ring-1 ring-[#df6e51]"
                    : "bg-[#393631] hover:bg-[#44403a]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 space-y-3">
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="What's happening on campus?"
            rows={3}
            className="w-full resize-none rounded-xl border border-[#514d47] bg-[#393631] px-3 py-2.5 text-sm text-[#eee9e2] outline-none placeholder:text-[#8e857b] focus:border-[#a66450]"
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g. Café)"
              className="rounded-xl border border-[#514d47] bg-[#393631] px-3 py-2 text-xs text-[#eee9e2] outline-none placeholder:text-[#8e857b] focus:border-[#a66450]"
            />
            <input
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="Short tag"
              className="rounded-xl border border-[#514d47] bg-[#393631] px-3 py-2 text-xs text-[#eee9e2] outline-none placeholder:text-[#8e857b] focus:border-[#a66450]"
            />
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className="rounded-xl border border-[#514d47] bg-[#393631] px-3 py-2 text-xs text-[#eee9e2] outline-none focus:border-[#a66450]"
            >
              <option value="Public">Public</option>
              <option value="Campus">Campus only</option>
              <option value="Connections">Connections</option>
              <option value="Private">Private</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-[#51312c] px-3 py-2 text-xs text-[#f3ac98]">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2 border-t border-[#45413c] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl px-4 text-sm font-semibold text-[#c1b8ae] hover:bg-[#393631]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 rounded-xl bg-[#df6e51] px-5 text-sm font-semibold text-white hover:bg-[#ec7d60] disabled:opacity-60"
          >
            {submitting ? "Posting…" : "Publish"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePostDialog;
