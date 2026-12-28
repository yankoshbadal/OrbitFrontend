const AVATAR_COLORS = [
  "#b28b52",
  "#60907a",
  "#dc8c7a",
  "#806c99",
  "#9a6f69",
  "#657d91",
  "#927b5b",
  "#5f817d",
  "#866b80",
  "#d99b3f",
  "#8db69b",
  "#756c61",
];

const POST_GRADIENTS = [
  "linear-gradient(135deg, #8c5a35, #d09a48)",
  "linear-gradient(135deg, #517968, #91b49e)",
  "linear-gradient(135deg, #504461, #82709a)",
  "linear-gradient(135deg, #654b48, #a77d76)",
  "linear-gradient(135deg, #455866, #70899d)",
  "linear-gradient(135deg, #5b4657, #8d7185)",
  "linear-gradient(135deg, #405d59, #6f958f)",
  "linear-gradient(135deg, #65543c, #9c835b)",
];

const hashSeed = (seed = "") => {
  const str = String(seed);
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
};

export const getAvatarColor = (seed) => {
  return AVATAR_COLORS[hashSeed(seed) % AVATAR_COLORS.length];
};

export const getPostGradient = (seed) => {
  return POST_GRADIENTS[hashSeed(seed) % POST_GRADIENTS.length];
};

export const getFullName = (user) => {
  if (!user) return "Orbit User";
  if (user.name) return user.name;
  const full = `${user.firstName || ""} ${user.lastName || ""}`.trim();
  return full || user.username || "Orbit User";
};

export const getShortName = (user) => {
  if (!user) return "User";
  return user.firstName || user.name || user.username || "User";
};

export const getInitials = (userOrName) => {
  if (!userOrName) return "?";
  const name =
    typeof userOrName === "string" ? userOrName : getFullName(userOrName);
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts[0].charAt(0).toUpperCase();
};

export const getAgeFromDob = (dob) => {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age > 0 ? age : null;
};

export const formatYear = (year) => {
  const num = parseInt(year, 10);
  if (!num) return "";
  if (num === 1) return "1st year";
  if (num === 2) return "2nd year";
  if (num === 3) return "3rd year";
  return `${num}th year`;
};

export const formatProgram = (user) => {
  if (!user) return "";
  const parts = [user.stream, formatYear(user.year)].filter(Boolean);
  return parts.join(" · ");
};

export const formatRelativeTime = (isoDate) => {
  if (!isoDate) return "";
  const time = new Date(isoDate).getTime();
  if (Number.isNaN(time)) return "";
  const diffSec = Math.floor((Date.now() - time) / 1000);
  if (diffSec < 60) return "now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return "Yesterday";
  if (diffDay < 7) return `${diffDay}d`;
  const diffWeek = Math.floor(diffDay / 7);
  return `${diffWeek}w`;
};

export const getHobbyIcon = (label = "") => {
  const lower = String(label).toLowerCase();
  if (lower.includes("coffee") || lower.includes("cafe") || lower.includes("café")) return "Coffee";
  if (lower.includes("music") || lower.includes("pop") || lower.includes("song")) return "Music2";
  if (lower.includes("cod") || lower.includes("tech") || lower.includes("dev")) return "Code2";
  if (lower.includes("gam")) return "Gamepad2";
  if (lower.includes("movie") || lower.includes("cinema") || lower.includes("film")) return "Clapperboard";
  if (lower.includes("pizza") || lower.includes("food")) return "Pizza";
  if (lower.includes("sport") || lower.includes("badminton") || lower.includes("football") || lower.includes("gym")) return "Dumbbell";
  if (lower.includes("paint") || lower.includes("art") || lower.includes("sketch") || lower.includes("photo")) return "Palette";
  if (lower.includes("debate") || lower.includes("talk") || lower.includes("chat")) return "MessageCircle";
  return "BookOpen";
};

export const toProfileView = (user) => {
  if (!user) return null;
  const id = user._id || user.id;
  const name = getFullName(user);
  const age = user.age || getAgeFromDob(user.dob);
  const hobbies = Array.isArray(user.hobbies) ? user.hobbies : [];
  return {
    id,
    _id: id,
    userId: id,
    name,
    shortName: getShortName(user),
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    username: user.username || "",
    dob: user.dob ? String(user.dob).slice(0, 10) : "",
    age: age || "",
    gender: user.gender || "",
    pronouns: user.pronouns || "",
    initials: getInitials(user),
    color: getAvatarColor(id || name),
    avatarUrl: user.profileImageUrl || "",
    program: formatProgram(user),
    stream: user.stream || "",
    year: user.year || 1,
    campus: user.campus || "GGV",
    from: user.homeTown || "Not specified",
    homeTown: user.homeTown || "",
    height: user.height || "Not specified",
    lookingFor: user.lookingFor || "Friends & dating",
    interestedIn: user.interestedIn || "Everyone",
    relationshipStatus: user.relationshipStatus || "Single",
    about: user.bio || "No bio yet.",
    bio: user.bio || "",
    interests: hobbies,
    hobbies,
    mutuals: user.mutuals || 0,
    showOnRadar: user.showOnRadar !== false,
    radarDistance: user.radarDistance || 5,
    tags: hobbies.slice(0, 3).map((label) => ({
      label,
      icon: getHobbyIcon(label),
    })),
  };
};

export const toPostView = (post) => {
  if (!post) return null;
  const id = post._id || post.id;
  const author = post.author && typeof post.author === "object" ? post.author : null;
  const authorId = author?._id || (typeof post.author === "string" ? post.author : "");
  const authorName = author ? getFullName(author) : "Orbit User";
  return {
    id,
    _id: id,
    authorId,
    authorName,
    name: authorName,
    initial: getInitials(authorName),
    initials: getInitials(authorName),
    avatarUrl: author?.profileImageUrl || "",
    avatarColor: getAvatarColor(authorId || authorName),
    time: formatRelativeTime(post.createdAt) || "just now",
    createdAt: post.createdAt,
    location: post.location || post.campus || "",
    campus: post.campus || "",
    tag: post.tag || (post.visibility && post.visibility !== "Public" ? post.visibility : ""),
    emoji: post.emoji || (post.mediaUrl ? "" : "✨"),
    mediaUrl: post.mediaUrl || null,
    mediaType: post.mediaType || null,
    background: post.background || getPostGradient(id || authorName),
    caption: post.caption || "",
    visibility: post.visibility || "Public",
    commentsEnabled: post.commentsEnabled !== false,
    liked: Boolean(post.liked),
    likesCount: post.likesCount || 0,
    commentsCount: post.commentsCount || 0,
  };
};

export const fileToDataUrl = (file, maxWidth = 900, quality = 0.78) =>
  new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result || ""));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
