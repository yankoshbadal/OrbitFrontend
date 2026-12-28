import { getAvatarColor, getInitials } from "../../utils/format";

const Avatar = ({
  src,
  name = "",
  color,
  sizeClass = "h-10 w-10",
  roundedClass = "rounded-xl",
  textClass = "text-sm font-semibold text-[#292521]",
  className = "",
}) => {
  const bg = color || getAvatarColor(name);
  const initials = getInitials(name);

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeClass} ${roundedClass} shrink-0 object-cover ${className}`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} ${roundedClass} ${textClass} flex shrink-0 items-center justify-center ${className}`}
      style={{ backgroundColor: bg }}
    >
      {initials}
    </span>
  );
};

export default Avatar;
