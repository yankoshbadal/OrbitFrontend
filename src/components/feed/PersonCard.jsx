import {
  Heart,
  X,
  Coffee,
  Music2,
  BookOpen,
  Dumbbell,
  Palette,
  MessageCircle,
  Clapperboard,
  Pizza,
  Gamepad2,
  Code2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const iconMap = {
  Coffee,
  Music2,
  BookOpen,
  Dumbbell,
  Palette,
  MessageCircle,
  Clapperboard,
  Pizza,
  Gamepad2,
  Code2,
};

const PersonCard = ({ person, onLike, onPass }) => {
  const navigate = useNavigate();
  const {
    id,
    name,
    age,
    branch,
    initials,
    color,
    avatarUrl,
    mutuals,
    tags = [],
    bio,
  } = person;

  return (
    <article
      role="link"
      tabIndex={0}
      onClick={() => navigate(`/profile/${id}`)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigate(`/profile/${id}`);
        }
      }}
      className="relative flex h-[388px] w-full cursor-pointer flex-col justify-end overflow-hidden rounded-[22px] border bg-[#171512] shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e99a82]"
      style={{
        borderColor: `${color}99`,
      }}
    >
      {avatarUrl ? (
        <>
          <img
            src={avatarUrl}
            alt={name}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171512] via-[#171512]/50 to-transparent" />
        </>
      ) : (
        <>
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, ${color}cc 0%, ${color}88 30%, ${color}44 52%, #171512 82%)`,
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="select-none text-[120px] font-bold leading-none text-white/[0.13]">
              {initials}
            </span>
          </div>
        </>
      )}

      <div className="relative z-10 px-5 pb-4">
        <div className="mb-3 flex items-end gap-2">
          <h2 className="truncate text-xl font-bold text-[#eee9e2]">
            {name}
            {age ? "," : ""}
          </h2>
          {age && (
            <span className="text-xl font-bold text-[#eee9e2]">{age}</span>
          )}
        </div>

        <div className="mb-3 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide">
          <span style={{ color }}>{branch}</span>
          <span className="text-stone-500">•</span>
          <span style={{ color }}>
            {mutuals} {mutuals === 1 ? "Mutual" : "Mutuals"}
          </span>
        </div>

        {tags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => {
              const Icon = iconMap[tag.icon];
              return (
                <span
                  key={tag.label}
                  className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium text-stone-300 backdrop-blur-sm"
                >
                  {Icon && <Icon size={11} />}
                  {tag.label}
                </span>
              );
            })}
          </div>
        )}

        <p className="line-clamp-2 min-h-[34px] text-xs leading-4 text-stone-300">
          {bio || "No bio yet."}
        </p>

        <div className="mt-3 flex justify-center gap-3">
          <button
            type="button"
            aria-label={`Pass ${name}`}
            onClick={(event) => {
              event.stopPropagation();
              onPass(person);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-700 bg-stone-800 text-[#df7659] transition hover:scale-105 hover:bg-stone-700"
          >
            <X size={19} />
          </button>

          <button
            type="button"
            aria-label={`Like ${name}`}
            onClick={(event) => {
              event.stopPropagation();
              onLike(person);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#df7659] text-white shadow-lg shadow-[#df7659]/20 transition hover:scale-105 hover:bg-[#e98267]"
          >
            <Heart size={20} fill="currentColor" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default PersonCard;
