import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Avatar from "../common/Avatar";
import { api } from "../../utils/api";
import { formatProgram, getFullName } from "../../utils/format";

const Topbar = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.data);
  const receivedRequestsCount = useSelector(
    (state) => state.app.receivedRequestsCount
  );

  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const query = search.trim();
    if (!query) {
      setResults([]);
      setSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(query)}`);
        setResults(res.data?.users || []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayName = user ? getFullName(user) : "Orbit User";

  return (
    <header className="fixed left-0 right-0 top-0 z-30 h-[64px] border-b border-[#302e2a] bg-[#1e1d1b]/95 backdrop-blur lg:left-[237px]">
      <div className="flex h-full items-center justify-between px-4 sm:px-6 lg:px-8">
        <div ref={boxRef} className="relative w-full max-w-[353px]">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aaa39a]"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            type="text"
            value={search}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearch(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search people, campuses, streams..."
            className="h-9 w-full rounded-xl border border-[#514d47] bg-[#37342f] pl-10 pr-3 text-xs text-[#eee8df] outline-none placeholder:text-[#aaa39a] focus:border-[#7b6558]"
          />

          {searchOpen && search.trim() && (
            <div className="absolute left-0 right-0 top-11 z-50 max-h-80 overflow-y-auto rounded-xl border border-[#514d47] bg-[#302d29] p-1.5 shadow-2xl shadow-black/40">
              {searching ? (
                <p className="px-3 py-3 text-xs text-[#aaa39a]">Searching…</p>
              ) : results.length > 0 ? (
                results.map((person) => {
                  const name = getFullName(person);
                  return (
                    <button
                      key={person._id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearch("");
                        navigate(`/profile/${person._id}`);
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-[#393631]"
                    >
                      <Avatar
                        src={person.profileImageUrl}
                        name={name}
                        sizeClass="h-8 w-8"
                        roundedClass="rounded-lg"
                        textClass="text-xs font-semibold text-[#292521]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#eee9e2]">
                          {name}
                        </p>
                        <p className="truncate text-[10px] text-[#aaa39a]">
                          {formatProgram(person) || person.campus}
                          {person.campus ? ` · ${person.campus}` : ""}
                        </p>
                      </div>
                    </button>
                  );
                })
              ) : (
                <p className="px-3 py-3 text-xs text-[#aaa39a]">
                  No people match "{search.trim()}".
                </p>
              )}
            </div>
          )}
        </div>

        <div className="ml-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/requests")}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#45413c] bg-[#292723] text-[#d6cec3] hover:bg-[#37342f]"
            aria-label="Notifications"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>
            {receivedRequestsCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#df7659]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate("/profile")}
            aria-label="Profile"
            className="rounded-xl transition hover:opacity-90"
          >
            <Avatar
              src={user?.profileImageUrl}
              name={displayName}
              sizeClass="h-9 w-9"
              roundedClass="rounded-xl"
              textClass="text-xs font-semibold text-[#292723]"
            />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
