import Avatar from "../common/Avatar";

const NearbyPeople = ({ people, loading, selectedPerson, setSelectedPerson }) => {
  return (
    <section className="rounded-[22px] border border-[#45413c] bg-[#302d29] p-4">
      <p className="mb-2 px-1 text-[10px] font-semibold tracking-wide text-[#aaa39a]">
        EVERYONE NEARBY
      </p>

      {loading ? (
        <p className="px-1 py-6 text-center text-xs text-[#aaa39a]">
          Scanning campus…
        </p>
      ) : people.length === 0 ? (
        <p className="px-1 py-6 text-center text-xs text-[#aaa39a]">
          No one within this range yet.
        </p>
      ) : (
        <div className="max-h-72 overflow-y-auto chat-scrollbar pr-1">
          {people.map((person) => {
            const isSelected = selectedPerson?.id === person.id;
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => setSelectedPerson(person)}
                className={`flex w-full items-center gap-3 rounded-xl border-b border-[#47433e] px-2 py-3 text-left last:border-b-0 ${
                  isSelected ? "bg-[#3b352f]" : "hover:bg-[#383530]"
                }`}
              >
                <Avatar
                  src={person.avatarUrl}
                  name={person.name}
                  color={person.color}
                  sizeClass="h-10 w-10"
                  roundedClass="rounded-xl"
                  textClass="text-sm font-semibold text-[#211f1c]"
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{person.name}</p>
                  <p className="truncate text-[10px] text-[#aaa39a]">
                    {person.program} · {person.distance}m away
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default NearbyPeople;
