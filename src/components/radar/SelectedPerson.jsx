import { Check, X, Circle } from "lucide-react";
import { Link } from "react-router-dom";
import Avatar from "../common/Avatar";

const SelectedPerson = ({ person, busy, onReject, onMaybe, onAccept }) => {
  if (!person) {
    return (
      <section className="rounded-[22px] border border-[#45413c] bg-[#302d29] p-6 text-center">
        <p className="text-sm font-semibold text-[#eee9e2]">No one selected</p>
        <p className="mt-1 text-xs text-[#aaa39a]">
          Try expanding your radar distance to discover more students nearby.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-[22px] border border-[#45413c] bg-[#302d29] p-5">
      <Link
        to={`/profile/${person.id}`}
        className="flex items-center gap-3 rounded-xl transition hover:opacity-90"
      >
        <Avatar
          src={person.avatarUrl}
          name={person.name}
          color={person.color}
          sizeClass="h-14 w-14"
          roundedClass="rounded-xl"
          textClass="text-xl font-semibold text-[#211f1c]"
        />

        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold">
            {person.name}
            {person.age ? `, ${person.age}` : ""}
          </h2>

          <p className="truncate text-[11px] text-[#aaa39a]">
            {person.program} · {person.distance}m away
          </p>
        </div>
      </Link>

      {person.about && (
        <p className="mt-4 text-sm leading-5 text-[#c8c0b6]">
          {person.about}
        </p>
      )}

      <div className="mt-4 grid grid-cols-3 gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => onReject?.(person)}
          className="flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl border border-[#48433e] text-[#df7659] transition hover:bg-[#3a3631] disabled:opacity-50"
        >
          <X size={22} />
          <span className="text-[10px]">Reject</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => onMaybe?.(person)}
          className="flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl border border-[#48433e] text-[#dca849] transition hover:bg-[#3a3631] disabled:opacity-50"
        >
          <Circle size={19} />
          <span className="text-[10px]">Let's see</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => onAccept?.(person)}
          className="flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl bg-[#91bea6] text-[#20211e] transition hover:bg-[#9fcbb3] disabled:opacity-50"
        >
          <Check size={20} />
          <span className="text-[10px] font-semibold">Accept</span>
        </button>
      </div>
    </section>
  );
};

export default SelectedPerson;
