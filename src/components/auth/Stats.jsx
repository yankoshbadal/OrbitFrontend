import { useEffect, useState } from "react";
import { api } from "../../utils/api";

const Stats = () => {
  const [stats, setStats] = useState([
    { value: "—", label: "verified students" },
    { value: "—", label: "on radar right now" },
    { value: "—", label: "campuses live" },
  ]);

  useEffect(() => {
    let active = true;
    api
      .get("/stats")
      .then((res) => {
        if (!active || !res.data?.stats) return;
        const { verifiedCount, onRadarCount, campusesCount } = res.data.stats;
        setStats([
          { value: String(verifiedCount ?? 0), label: "verified students" },
          { value: String(onRadarCount ?? 0), label: "on radar right now" },
          { value: String(campusesCount ?? 0), label: "campuses live" },
        ]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-wrap gap-10 sm:gap-14">
      {stats.map((stat) => (
        <div key={stat.label}>
          <div className="text-xl font-semibold text-[#eeeae3]">
            {stat.value}
          </div>
          <div className="mt-1 text-[11px] text-[#918b83]">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Stats;
