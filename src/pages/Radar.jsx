import { useCallback, useEffect, useState } from "react";
import { Sidebar } from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import MobileNav from "../components/layout/MobileNav";
import RadarHeader from "../components/radar/RadarHeader";
import RadarControls from "../components/radar/RadarControls";
import RadarMap from "../components/radar/RadarMap";
import SelectedPerson from "../components/radar/SelectedPerson";
import NearbyPeople from "../components/radar/NearbyPeople";
import { api, getErrorMessage } from "../utils/api";
import { toProfileView } from "../utils/format";

const Radar = () => {
  const [range, setRange] = useState(50);
  const [people, setPeople] = useState([]);
  const [campus, setCampus] = useState("");
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  const loadRadar = useCallback(async (selectedRange) => {
    setLoading(true);
    try {
      const res = await api.get(`/radar?range=${selectedRange}`);
      const list = (res.data?.people || []).map((user) => ({
        ...toProfileView(user),
        distance: user.distance,
        angle: user.angle,
      }));
      setCampus(res.data?.campus || "");
      setPeople(list);
      setSelectedPerson((prev) =>
        prev ? list.find((p) => p.id === prev.id) || list[0] || null : list[0] || null
      );
    } catch {
      setPeople([]);
      setSelectedPerson(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRadar(range);
  }, [range, loadRadar]);

  const handleAction = async (person, status, label) => {
    if (!person || actionBusy) return;
    setActionBusy(true);
    setFeedback("");
    try {
      const res = await api.post(`/request/send/${status}/${person.id}`);
      const next = people.filter((p) => p.id !== person.id);
      setPeople(next);
      setSelectedPerson(next[0] || null);
      setFeedback(res.data?.matched ? `It's a match with ${person.shortName}!` : label);
      setTimeout(() => setFeedback(""), 3000);
    } catch (err) {
      setFeedback(getErrorMessage(err, "Action failed."));
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1e1d1b] text-[#eee9e2]">
      <Sidebar />
      <Topbar />

      <main className="pt-20 pb-24 lg:ml-[237px] lg:pb-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <RadarHeader count={people.length} campus={campus} />

          {feedback && (
            <div className="mb-4 rounded-xl border border-[#754638] bg-[#513a31] px-4 py-2.5 text-xs font-medium text-[#f0d5bf]">
              {feedback}
            </div>
          )}

          <div className="grid gap-5 xl:grid-cols-[1fr_352px]">
            <section className="rounded-[22px] border border-[#45413c] bg-[#302d29] p-5 sm:p-7">
              <RadarControls range={range} setRange={setRange} />

              <RadarMap
                people={people}
                range={range}
                selectedPerson={selectedPerson}
                setSelectedPerson={setSelectedPerson}
              />

              <div className="text-center">
                <p className="text-xl font-semibold">
                  {loading ? "…" : people.length}
                </p>
                <p className="text-[11px] text-[#aaa39a]">
                  {people.length === 1 ? "person" : "people"} on your radar right now
                </p>
              </div>
            </section>

            <div className="space-y-5">
              <SelectedPerson
                person={selectedPerson}
                busy={actionBusy}
                onReject={(p) => handleAction(p, "Ignored", `Skipped ${p.shortName}`)}
                onMaybe={(p) => handleAction(p, "Pending", `Sent friend request to ${p.shortName}`)}
                onAccept={(p) => handleAction(p, "Date", `Sent date invite to ${p.shortName}`)}
              />

              <NearbyPeople
                people={people}
                loading={loading}
                selectedPerson={selectedPerson}
                setSelectedPerson={setSelectedPerson}
              />
            </div>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
};

export default Radar;
