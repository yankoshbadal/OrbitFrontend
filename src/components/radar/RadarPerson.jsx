import Avatar from "../common/Avatar";

const RadarPerson = ({ person, left, top, selected, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
      style={{ left, top }}
    >
      <div
        className={`rounded-full p-0.5 transition hover:scale-110 ${
          selected ? "ring-2 ring-[#f3eee7] ring-offset-2 ring-offset-[#302d29]" : ""
        }`}
      >
        <Avatar
          src={person.avatarUrl}
          name={person.name}
          color={person.color}
          sizeClass="h-12 w-12 sm:h-14 sm:w-14"
          roundedClass="rounded-full"
          textClass="text-sm font-semibold text-[#211f1c]"
        />
      </div>

      <div className="absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded bg-[#24221f] px-1.5 py-0.5 text-[10px]">
        {person.shortName} · {person.distance}m
      </div>
    </button>
  );
};

export default RadarPerson;
